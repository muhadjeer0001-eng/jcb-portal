import os
import re
import base64
import sqlite3
import openpyxl
import requests
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# Пароль администратора берётся из настроек Render (или запасной по умолчанию)
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "SuperAdmin2027")
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")
GITHUB_REPO = "muhadjeer0001-eng/jcb-portal"
GITHUB_DB_PATH = "backend/jcb_parts.db"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "jcb_parts.db"

def clean_art(text: str) -> str:
    if not text:
        return ""
    return re.sub(r"[^A-ZА-Я0-9]", "", str(text).upper())

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS parts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            article_raw TEXT,
            article_clean TEXT,
            cross_raw TEXT,
            cross_clean TEXT,
            name TEXT,
            price REAL
        )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_art ON parts(article_clean)")
    conn.commit()
    conn.close()

init_db()

def sync_db_to_github():
    if not GITHUB_TOKEN:
        return "Локально обновлено (GITHUB_TOKEN не задан)"
    api_url = f"https://github.com{GITHUB_REPO}/contents/{GITHUB_DB_PATH}"
    headers = {
        "Authorization": f"token {GITHUB_TOKEN}",
        "Accept": "application/vnd.github.v3+json",
    }
    # Узнаём текущий SHA файла в репозитории
    get_res = requests.get(api_url, headers=headers, timeout=15)
    sha = get_res.json().get("sha") if get_res.status_code == 200 else None

    with open(DB_PATH, "rb") as f:
        encoded = base64.b64encode(f.read()).decode("utf-8")

    payload = {
        "message": "Auto-update price database from admin panel",
        "content": encoded,
    }
    if sha:
        payload["sha"] = sha

    put_res = requests.put(api_url, json=payload, headers=headers, timeout=30)
    if put_res.status_code in (200, 201):
        return "Сохранено в облаке навсегда!"
    return f"Обновлено в памяти (ошибка GitHub: {put_res.status_code})"

def import_excel_file(filepath: str) -> int:
    wb = openpyxl.load_workbook(filepath, data_only=True)
    sheet = wb.active
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("DELETE FROM parts")

    count = 0
    for row in sheet.iter_rows(min_row=2, values_only=True):
        if not row or not row[0]:
            continue
        art_raw = str(row[0]).strip()
        cross_raw = str(row[1]).strip() if len(row) > 1 and row[1] else ""
        name = str(row[2]).strip() if len(row) > 2 and row[2] else "Без названия"
        try:
            price = float(str(row[3]).replace(" ", "").replace(",", ".")) if len(row) > 3 and row[3] else 0.0
        except ValueError:
            price = 0.0

        art_clean = clean_art(art_raw)
        cross_list = [clean_art(x) for x in cross_raw.split(",") if clean_art(x)]
        cross_clean = " ".join(dict.fromkeys(cross_list))

        c.execute(
            "INSERT INTO parts (article_raw, article_clean, cross_raw, cross_clean, name, price) VALUES (?, ?, ?, ?, ?, ?)",
            (art_raw, art_clean, cross_raw, cross_clean, name, price),
        )
        count += 1

    conn.commit()
    conn.close()
    return count

ENG_TO_RUS = str.maketrans(
    "qwertyuiop[]asdfghjkl;'zxcvbnm,.`QWERTYUIOP{}ASDFGHJKL:\"ZXCVBNM<>~",
    "йцукенгшщзхъфывапролджэячсмитьбюёЙЦУКЕНГШЩЗХЪФЫВАПРОЛДЖЭЯЧСМИТЬБЮЁ"
)

@app.get("/api/parts")
def search_parts(q: str = ""):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()

    raw_q = q.strip()
    if not raw_q:
        rows = c.execute("SELECT * FROM parts LIMIT 50").fetchall()
        conn.close()
        return [dict(r) for r in rows]

    rus_q = raw_q.translate(ENG_TO_RUS)
    q_clean = clean_art(raw_q)
    rus_clean = clean_art(rus_q)

    words_orig = [w.upper() for w in raw_q.split() if len(w) >= 2]
    words_rus = [w.upper() for w in rus_q.split() if len(w) >= 2]

    all_rows = c.execute("SELECT * FROM parts").fetchall()
    conn.close()

    matched = []
    for r in all_rows:
        art = r["article_clean"] or ""
        cross = r["cross_clean"] or ""
        name_up = (r["name"] or "").upper()

        if q_clean and (art.startswith(q_clean) or (rus_clean and art.startswith(rus_clean))):
            matched.append((0, dict(r)))
            continue
        if (q_clean and (q_clean in art or q_clean in cross)) or (rus_clean and (rus_clean in art or rus_clean in cross)):
            matched.append((1, dict(r)))
            continue
        if words_orig and all(w in name_up for w in words_orig):
            matched.append((2, dict(r)))
            continue
        if words_rus and all(w in name_up for w in words_rus):
            matched.append((2, dict(r)))
            continue

    matched.sort(key=lambda x: x[0])
    return [item[1] for item in matched[:150]]

@app.post("/api/upload")
async def upload_price(password: str = Form(...), file: UploadFile = File(...)):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Неверный пароль администратора")
    temp_path = "temp_upload.xlsx"
    with open(temp_path, "wb") as f:
        f.write(await file.read())
    total = import_excel_file(temp_path)
    sync_msg = sync_db_to_github()
    return {"status": "ok", "loaded": total, "sync": sync_msg}
