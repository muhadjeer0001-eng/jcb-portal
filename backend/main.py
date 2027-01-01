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

@app.get("/api/parts")
def search_parts(q: str = ""):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()

    q_clean = clean_art(q)
    if not q_clean:
        rows = c.execute("SELECT * FROM parts LIMIT 50").fetchall()
    else:
        like_q = f"%{q_clean}%"
        rows = c.execute(
            "SELECT * FROM parts WHERE article_clean LIKE ? OR cross_clean LIKE ? OR UPPER(name) LIKE ? LIMIT 50",
            (like_q, like_q, f"%{q.upper()}%"),
        ).fetchall()

    conn.close()
    return [dict(r) for r in rows]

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