"use client";

import React, { useState, useEffect } from "react";
import { Search, ShoppingCart, Upload, FileSpreadsheet, Plus, Minus, CheckCircle2, Trophy, Phone, Mail } from "lucide-react";
import CartDrawer, { CartItem } from "./CartDrawer";
import JcbQuiz from "./JcbQuiz";
import FastPriceTab from "./FastPriceTab";
import AccessGate from "./AccessGate";

interface Part {
  id: number;
  article_raw: string;
  article_clean: string;
  cross_raw: string;
  name: string;
  price: number;
}

const BG_BANNERS = [
  "/banners/banner1.jpg",
  "/banners/banner2.jpg",
  "/banners/banner3.jpg",
];

export default function JcbPortal() {
  const [tab, setTab] = useState<"catalog" | "fastprice" | "quiz" | "admin">("catalog");
  const [discountUnlocked, setDiscountUnlocked] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [query, setQuery] = useState("");
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(false);
  const [bgIndex, setBgIndex] = useState(0);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminPass, setAdminPass] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");

  const API_URL =
    typeof window !== "undefined" && window.location.hostname === "localhost"
      ? ["http://127.0.0.1", "8000"].join(":")
      : "https://jcb-backend-yzou" + ".onrender.com";

  useEffect(() => {
    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % BG_BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const fetchParts = async (searchStr: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/parts?q=${encodeURIComponent(searchStr)}`);
      const data = await res.json();
      setParts(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchParts(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchParts(query);
  };

  const addToCart = (part: Part, qty: number = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === part.id);
      if (existing) {
        return prev.map((item) => (item.id === part.id ? { ...item, qty: item.qty + qty } : item));
      }
      return [...prev, { ...part, qty }];
    });
  };

  const decreaseFromCart = (partId: number) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === partId);
      if (!existing) return prev;
      if (existing.qty <= 1) {
        return prev.filter((item) => item.id !== partId);
      }
      return prev.map((item) => (item.id === partId ? { ...item, qty: item.qty - 1 } : item));
    });
  };

  const getCartQty = (partId: number) => {
    return cart.find((item) => item.id === partId)?.qty || 0;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const formData = new FormData();
    formData.append("password", adminPass);
    formData.append("file", e.target.files[0]);
    setUploadStatus("Загрузка прайса...");
    const res = await fetch(`${API_URL}/api/upload`, { method: "POST", body: formData });
    if (!res.ok) {
      setUploadStatus("Ошибка: неверный пароль!");
      return;
    }
    const data = await res.json();
    setUploadStatus(`Готово! Загружено: ${data.loaded}. ${data.sync || ""}`);
    fetchParts("");
  };

  return (
    <AccessGate onAdminUnlock={() => setIsAdminMode(true)}>
      <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-20">
          <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2 sm:h-16 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setTab("catalog")}>
              <div className="bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded text-base tracking-tight shadow-xs">JCB</div>
              <span className="font-bold text-sm sm:text-base tracking-wide text-slate-900">PARTS PORTAL</span>
            </div>

            <div className="sm:order-3 flex items-center gap-3">
              <div className="hidden md:flex flex-col items-end text-xs leading-tight">
                <a href="tel:+79028656719" className="font-bold text-slate-900 hover:text-amber-600 flex items-center gap-1 transition">
                  <Phone className="w-3.5 h-3.5 text-amber-500" />
                  +7 (902) 865-67-19
                </a>
                <a href="mailto:traktor-jcb@mail.ru" className="text-slate-500 hover:text-slate-800 flex items-center gap-1 transition mt-0.5">
                  <Mail className="w-3 h-3 text-slate-400" />
                  traktor-jcb@mail.ru
                </a>
              </div>

              <button onClick={() => setCartOpen(true)} className="relative bg-slate-100 hover:bg-amber-400 text-slate-800 hover:text-slate-950 border border-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs sm:text-sm font-semibold transition">
                <ShoppingCart className="w-4 h-4 text-amber-500" />
                <span>Корзина</span>
                {cart.length > 0 && (
                  <span className="bg-amber-400 text-slate-950 text-xs font-bold px-1.5 py-0.5 rounded-full">
                    {cart.reduce((s, i) => s + i.qty, 0)}
                  </span>
                )}
              </button>
            </div>

            <div className="w-full md:hidden flex items-center justify-between text-[11px] text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
              <a href="tel:+79028656719" className="font-bold text-slate-900 flex items-center gap-1">
                <Phone className="w-3 h-3 text-amber-500" />
                +7 (902) 865-67-19
              </a>
              <a href="mailto:traktor-jcb@mail.ru" className="text-slate-500 flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-400" />
                traktor-jcb@mail.ru
              </a>
            </div>

            <nav className="w-full sm:w-auto sm:order-2 flex items-center gap-1 overflow-x-auto pt-0.5 sm:pt-0">
              <button onClick={() => setTab("catalog")} className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${tab === "catalog" ? "bg-amber-400 text-slate-950 shadow-xs" : "hover:bg-slate-100 text-slate-600"}`}>
                Каталог и поиск
              </button>
              <button onClick={() => setTab("fastprice")} className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition ${tab === "fastprice" ? "bg-amber-400 text-slate-950 shadow-xs" : "hover:bg-slate-100 text-slate-600"}`}>
                <FileSpreadsheet className="w-3.5 h-3.5" /> Fast Price
              </button>
              <button onClick={() => setTab("quiz")} className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition ${tab === "quiz" ? "bg-amber-400 text-slate-950 shadow-xs" : "hover:bg-slate-100 text-slate-600"}`}>
                <Trophy className="w-3.5 h-3.5 text-amber-500" /> Викторина −100 ₽
              </button>
              {isAdminMode && (
                <button onClick={() => setTab("admin")} className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition ${tab === "admin" ? "bg-amber-400 text-slate-950 shadow-xs" : "hover:bg-slate-100 text-slate-600"}`}>
                  <Upload className="w-3.5 h-3.5" /> Обновить прайс
                </button>
              )}
            </nav>
          </div>
        </header>
        <div className="pt-3 sm:pt-4">
          {tab === "catalog" && (
            <div>
              <div className="max-w-5xl mx-auto px-3 sm:px-4 mb-3 sm:mb-4">
                <div
                  className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900 bg-cover bg-center transition-all duration-700"
                  style={{ backgroundImage: `url(${BG_BANNERS[bgIndex]})` }}
                >
                  <div className="bg-slate-950/60 backdrop-blur-[1px] p-5 sm:px-8 sm:py-16 min-h-[210px] sm:min-h-[340px] flex flex-col justify-center">
                    <h1 className="text-lg sm:text-2xl font-bold text-white mb-1.5">
                      Поиск запчастей JCB по артикулу, кроссу или названию
                    </h1>
                    <p className="text-slate-200 text-xs sm:text-sm mb-4">
                      Поддерживается поиск без учёта слешей и тире (например: 320/08657 или 32008657)
                    </p>
                    <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="Введите артикул, замену или название..."
                          className="w-full bg-white/95 border border-white/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm transition shadow-sm"
                      >
                        Найти
                      </button>
                    </form>

                    <div className="flex items-center gap-2 mt-4">
                      {BG_BANNERS.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setBgIndex(idx)}
                          className={`h-1.5 rounded-full transition-all ${
                            bgIndex === idx ? "w-7 bg-amber-400" : "w-2 bg-white/50 hover:bg-white"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="max-w-5xl mx-auto px-3 sm:px-4 pb-8">
                <div className="md:hidden space-y-2.5">
                  {loading ? (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-400">Загрузка...</div>
                  ) : parts.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-400">Ничего не найдено</div>
                  ) : (
                    parts.map((part) => {
                      const qty = getCartQty(part.id);
                      return (
                        <div key={part.id} className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-xs">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <span className="font-mono font-bold text-sm text-amber-600">{part.article_raw}</span>
                            <span className="font-bold text-base text-slate-900 whitespace-nowrap">{part.price.toLocaleString("ru-RU")} ₽</span>
                          </div>
                          <div className="text-sm font-medium text-slate-800 mb-1.5">{part.name}</div>
                          {part.cross_raw && (
                            <div className="text-xs text-slate-500 bg-slate-50 rounded-lg p-2 mb-2.5 break-words leading-relaxed">
                              <span className="font-semibold text-slate-600">Замены: </span>
                              {part.cross_raw}
                            </div>
                          )}
                          <div className="flex items-center justify-end">
                            {qty === 0 ? (
                              <button
                                onClick={() => addToCart(part)}
                                className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                              >
                                <Plus className="w-4 h-4" /> Добавить в корзину
                              </button>
                            ) : (
                              <div className="w-full flex items-center justify-between bg-amber-50 border border-amber-300 rounded-xl px-2 py-1">
                                <button
                                  onClick={() => decreaseFromCart(part.id)}
                                  className="bg-white hover:bg-amber-400 text-slate-900 w-8 h-8 rounded-lg flex items-center justify-center font-bold shadow-xs transition"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <span className="font-bold text-sm text-slate-900">В корзине: {qty} шт.</span>
                                <button
                                  onClick={() => addToCart(part)}
                                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 w-8 h-8 rounded-lg flex items-center justify-center font-bold shadow-xs transition"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
                <div className="hidden md:block bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 text-xs uppercase">
                        <th className="py-3 px-4">Артикул</th>
                        <th className="py-3 px-4">Наименование</th>
                        <th className="py-3 px-4">Заменяющие артикулы</th>
                        <th className="py-3 px-4 text-right">Цена</th>
                        <th className="py-3 px-4 text-right w-36">Действие</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {loading ? (
                        <tr><td colSpan={5} className="py-8 text-center text-slate-400">Загрузка...</td></tr>
                      ) : parts.length === 0 ? (
                        <tr><td colSpan={5} className="py-8 text-center text-slate-400">Ничего не найдено</td></tr>
                      ) : (
                        parts.map((part) => {
                          const qty = getCartQty(part.id);
                          return (
                            <tr key={part.id} className="hover:bg-amber-50/40 transition align-top">
                              <td className="py-3 px-4 font-mono font-bold text-amber-600 whitespace-nowrap">{part.article_raw}</td>
                              <td className="py-3 px-4 font-medium text-slate-800">{part.name}</td>
                              <td className="py-3 px-4 text-xs text-slate-500 max-w-sm break-words leading-relaxed">
                                {part.cross_raw || "—"}
                              </td>
                              <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                                {part.price.toLocaleString("ru-RU")} ₽
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                {qty === 0 ? (
                                  <button
                                    onClick={() => addToCart(part)}
                                    className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition"
                                  >
                                    <Plus className="w-3.5 h-3.5" /> В корзину
                                  </button>
                                ) : (
                                  <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-300 rounded-lg px-1.5 py-1">
                                    <button
                                      onClick={() => decreaseFromCart(part.id)}
                                      className="bg-white hover:bg-amber-400 text-slate-900 w-6 h-6 rounded flex items-center justify-center shadow-xs transition"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="font-bold text-xs text-slate-900 min-w-[20px] text-center">{qty}</span>
                                    <button
                                      onClick={() => addToCart(part)}
                                      className="bg-amber-400 hover:bg-amber-300 text-slate-950 w-6 h-6 rounded flex items-center justify-center shadow-xs transition"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "fastprice" && (
            <FastPriceTab apiUrl={API_URL} onAddToCart={addToCart} />
          )}

          {tab === "quiz" && (
            <JcbQuiz
              discountUnlocked={discountUnlocked}
              onUnlockDiscount={() => setDiscountUnlocked(true)}
            />
          )}

          {tab === "admin" && isAdminMode && (
            <div className="max-w-5xl mx-auto px-3 sm:px-4 pb-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 max-w-xl shadow-xs">
                <h2 className="text-lg sm:text-xl font-bold mb-2">Загрузка нового прайс-листа (.xlsx)</h2>
                <p className="text-slate-500 text-xs sm:text-sm mb-4">Колонки должны идти в порядке: Артикул | Заменяющие артикулы | Название | Цена.</p>
                <input
                  type="password"
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  placeholder="Введите пароль администратора..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm mb-4 focus:outline-none focus:border-amber-400"
                />
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-amber-400 rounded-xl p-8 cursor-pointer transition">
                  <Upload className="w-8 h-8 text-amber-500 mb-2" />
                  <span className="font-medium text-sm text-center">Нажмите, чтобы выбрать файл Excel (.xlsx)</span>
                  <input type="file" accept=".xlsx" onChange={handleFileUpload} className="hidden" />
                </label>
                {uploadStatus && (
                  <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    {uploadStatus}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <footer className="max-w-5xl mx-auto px-3 sm:px-4 py-6 border-t border-slate-200 text-xs text-slate-500 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="font-semibold text-slate-700 mb-0.5">JCB PARTS PORTAL — Информационный справочник запчастей</div>
            <div>
              Вся информация на сайте носит исключительно справочно-информационный характер и не является публичной офертой (ст. 437 ГК РФ). Сайт не осуществляет сбор персональных данных и приём онлайн-оплат.
            </div>
          </div>
          <div className="whitespace-nowrap text-right">
            <a href="tel:+79028656719" className="block font-bold text-slate-800 hover:text-amber-600">+7 (902) 865-67-19</a>
            <a href="mailto:traktor-jcb@mail.ru" className="block text-slate-500 hover:text-slate-800">traktor-jcb@mail.ru</a>
          </div>
        </footer>

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          cart={cart}
          onIncrease={(item) => addToCart({ ...item, article_clean: "", cross_raw: "" }, 1)}
          onDecrease={(id) => decreaseFromCart(id)}
          onRemove={(id) => setCart(cart.filter((c) => c.id !== id))}
          onClearCart={() => setCart([])}
          discountUnlocked={discountUnlocked}
        />
              </div>
                  </AccessGate>
  );
}

