"use client";

import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import { Download, Copy, Share2, Check, Trash2 } from "lucide-react";

export interface Part {
  id: number;
  article_raw: string;
  article_clean: string;
  cross_raw: string;
  name: string;
  price: number;
}

interface BulkRow {
  input: string;
  qty: number;
  part: Part | null;
}

interface FastPriceTabProps {
  apiUrl: string;
  onAddToCart: (part: Part, qty: number) => void;
}

function parseLine(rawLine: string): { art: string; qty: number } {
  const line = rawLine.trim();
  const match = line.match(/^([A-Za-zА-Яа-я0-9\/._-]+?)(?:[\s\-—–*xхXХ;:\t]+(\d+)\s*(?:шт\.?|pcs|ед\.?)?)$/i);
  if (match) {
    return { art: match[1], qty: Math.max(1, parseInt(match[2], 10)) };
  }
  const tokens = line.split(/[\s\t;]+/);
  if (tokens.length >= 2 && /^\d+$/.test(tokens[1])) {
    return { art: tokens[0], qty: Math.max(1, parseInt(tokens[1], 10)) };
  }
  return { art: tokens[0], qty: 1 };
}

export default function FastPriceTab({ apiUrl, onAddToCart }: FastPriceTabProps) {
  const [bulkText, setBulkText] = useState("");
  const [bulkResults, setBulkResults] = useState<BulkRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const savedText = localStorage.getItem("jcb_fastprice_text");
    const savedRes = localStorage.getItem("jcb_fastprice_results");
    if (savedText) setBulkText(savedText);
    if (savedRes) {
      try {
        setBulkResults(JSON.parse(savedRes));
      } catch {}
    }
  }, []);

  const handleTextChange = (val: string) => {
    setBulkText(val);
    localStorage.setItem("jcb_fastprice_text", val);
  };

  const handleClear = () => {
    setBulkText("");
    setBulkResults([]);
    localStorage.removeItem("jcb_fastprice_text");
    localStorage.removeItem("jcb_fastprice_results");
  };

  const handleFastPrice = async () => {
    const lines = bulkText.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return;
    setLoading(true);
    const results: BulkRow[] = [];
    for (const line of lines) {
      const { art, qty } = parseLine(line);
      try {
        const res = await fetch(`${apiUrl}/api/parts?q=${encodeURIComponent(art)}`);
        const data: Part[] = await res.json();
        results.push({ input: line, qty, part: data.length > 0 ? data[0] : null });
      } catch {
        results.push({ input: line, qty, part: null });
      }
    }
    setBulkResults(results);
    localStorage.setItem("jcb_fastprice_results", JSON.stringify(results));
    setLoading(false);
  };

  const grandTotal = bulkResults.reduce(
    (sum, r) => sum + (r.part ? r.part.price * r.qty : 0),
    0
  );

  const formatShareText = () => {
    const rows = ["zmb-01", "----", ""];
    bulkResults.forEach((r, i) => {
      if (!r.part) {
        rows.push(`${i + 1}) ${r.input} — Не найдено`);
      } else {
        rows.push(`${i + 1}) ${r.part.article_raw}=${r.part.price} ₽*${r.qty}шт - ${r.part.name}`);
      }
    });
    rows.push("", `Сумма: ${grandTotal.toLocaleString("ru-RU")} ₽`);
    return rows.join("\n");
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formatShareText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const text = formatShareText();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Расценка запчастей JCB", text });
        return;
      } catch {}
    }
    handleCopy();
  };

  const handleDownloadExcel = () => {
    const sheetData = bulkResults.map((r) => ({
      "Запрос": r.input,
      "Найденный артикул": r.part ? r.part.article_raw : "Не найдено",
      "Наименование": r.part ? r.part.name : "—",
      "Кол-во": r.qty,
      "Цена за шт. (₽)": r.part ? r.part.price : 0,
      "Сумма (₽)": r.part ? r.part.price * r.qty : 0,
    }));
    sheetData.push({
      "Запрос": "",
      "Найденный артикул": "",
      "Наименование": "ИТОГО:",
      "Кол-во": bulkResults.reduce((s, r) => s + (r.part ? r.qty : 0), 0),
      "Цена за шт. (₽)": 0,
      "Сумма (₽)": grandTotal,
    });

    const ws = XLSX.utils.json_to_sheet(sheetData);
    ws["!cols"] = [{ wch: 20 }, { wch: 18 }, { wch: 42 }, { wch: 10 }, { wch: 16 }, { wch: 16 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Расценка JCB");
    XLSX.writeFile(wb, "rascenka_jcb.xlsx");
  };
  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 pb-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h2 className="text-lg sm:text-xl font-bold">Fast Price — массовая процентовка списком</h2>
          {(bulkText || bulkResults.length > 0) && (
            <button
              onClick={handleClear}
              className="text-xs text-slate-400 hover:text-red-500 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" /> Очистить
            </button>
          )}
        </div>
        <p className="text-slate-500 text-xs sm:text-sm mb-4">
          Вставьте список артикулов (каждый с новой строки). Можно указывать количество, например: <span className="font-mono text-slate-700">320/08530-2шт</span> или <span className="font-mono text-slate-700">320/08564 4 шт</span>.
        </p>
        <textarea
          rows={6}
          value={bulkText}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder={"320/08530-2шт\n320/08564\n320/08628 3 шт"}
          className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 sm:p-4 font-mono text-sm mb-4 focus:outline-none focus:bg-white focus:border-amber-400"
        />
        <button
          onClick={handleFastPrice}
          disabled={loading}
          className="w-full sm:w-auto bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-2.5 rounded-xl transition mb-6"
        >
          {loading ? "Считаем..." : "Рассчитать список"}
        </button>

        {bulkResults.length > 0 && (
          <div>
            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[680px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 text-xs uppercase">
                    <th className="py-3 px-3 sm:px-4">Запрос</th>
                    <th className="py-3 px-3 sm:px-4">Найденный артикул</th>
                    <th className="py-3 px-3 sm:px-4">Наименование</th>
                    <th className="py-3 px-3 sm:px-4 text-center">Кол-во</th>
                    <th className="py-3 px-3 sm:px-4 text-right">Цена</th>
                    <th className="py-3 px-3 sm:px-4 text-right">Сумма</th>
                    <th className="py-3 px-3 sm:px-4 text-right">Действие</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bulkResults.map((row, idx) => (
                    <tr key={idx} className="hover:bg-amber-50/40">
                      <td className="py-3 px-3 sm:px-4 font-mono text-slate-600">{row.input}</td>
                      <td className="py-3 px-3 sm:px-4 font-mono font-bold text-amber-600">
                        {row.part ? row.part.article_raw : "Не найдено"}
                      </td>
                      <td className="py-3 px-3 sm:px-4">{row.part ? row.part.name : "—"}</td>
                      <td className="py-3 px-3 sm:px-4 text-center font-semibold">{row.qty} шт.</td>
                      <td className="py-3 px-3 sm:px-4 text-right whitespace-nowrap text-slate-600">
                        {row.part ? `${row.part.price.toLocaleString("ru-RU")} ₽` : "—"}
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-right font-bold whitespace-nowrap text-slate-900">
                        {row.part ? `${(row.part.price * row.qty).toLocaleString("ru-RU")} ₽` : "—"}
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">
                        {row.part && (
                          <button
                            onClick={() => onAddToCart(row.part!, row.qty)}
                            className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-3 py-1 rounded-lg text-xs font-bold transition"
                          >
                            + В корзину
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="text-base sm:text-lg font-bold text-slate-900">
                Сумма:{" "}
                <span className="text-amber-600 text-xl">{grandTotal.toLocaleString("ru-RU")} ₽</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={handleDownloadExcel}
                  className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Download className="w-4 h-4" /> Скачать Excel
                </button>
                <button
                  onClick={handleCopy}
                  className="flex-1 sm:flex-none bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Скопировано!" : "Скопировать список"}
                </button>
                <button
                  onClick={handleShare}
                  className="flex-1 sm:flex-none bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Share2 className="w-4 h-4" /> Поделиться
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
