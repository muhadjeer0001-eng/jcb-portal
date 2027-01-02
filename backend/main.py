import re
import sqlite3
import openpyxl
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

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
        # Собираем все очищенные кроссы в одну строку через пробел для быстрого поиска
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

    # Переводим на случай если клиент набрал запрос в английской раскладке
    rus_q = raw_q.translate(ENG_TO_RUS)
    q_clean = clean_art(raw_q)
    rus_clean = clean_art(rus_q)

    # Разбиваем запрос на отдельные слова (например: "фильтр масл" -> ["ФИЛЬТР", "МАСЛ"])
    words_orig = [w.upper() for w in raw_q.split() if len(w) >= 2]
    words_rus = [w.upper() for w in rus_q.split() if len(w) >= 2]

    # Ищем по точному совпадению артикула/кросса ИЛИ по всем словам в названии
    all_rows = c.execute("SELECT * FROM parts").fetchall()
    conn.close()

    matched = []
    for r in all_rows:
        art = r["article_clean"] or ""
        cross = r["cross_clean"] or ""
        name_up = (r["name"] or "").upper()

        # 1. Приоритет: точное совпадение артикула в начале
        if q_clean and (art.startswith(q_clean) or rus_clean and art.startswith(rus_clean)):
            matched.append((0, dict(r)))
            continue

        # 2. Совпадение по артикулу или заменяющим артикулам
        if (q_clean and (q_clean in art or q_clean in cross)) or (rus_clean and (rus_clean in art or rus_clean in cross)):
            matched.append((1, dict(r)))
            continue

        # 3. Умный поиск по словам в названии (учитывает любой порядок слов и раскладку)
        if words_orig and all(w in name_up for w in words_orig):
            matched.append((2, dict(r)))
            continue
        if words_rus and all(w in name_up for w in words_rus):
            matched.append((2, dict(r)))
            continue

    # Сортируем: сначала точные артикулы, потом замены, потом совпадения по названию
    matched.sort(key=lambda x: x[0])
    return [item[1] for item in matched[:150]]

@app.post("/api/upload")
async def upload_price(file: UploadFile = File(...)):
    temp_path = "temp_upload.xlsx"
    with open(temp_path, "wb") as f:
        f.write(await file.read())
    total = import_excel_file(temp_path)
    return {"status": "ok", "loaded": total}

if __name__ == "__main__":
    # При первом запуске автоматически загружаем ваш price.xlsx из корневой папки
    total = import_excel_file("../price.xlsx")
    print(f"Успешно загружено позиций из Excel: {total}")