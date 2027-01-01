"use client";

import React, { useState, useEffect } from "react";
import { Lock } from "lucide-react";

// === ВАШ СЕКРЕТНЫЙ КОД ДОСТУПА ДЛЯ КЛИЕНТОВ ===
const SECRET_CODE = "JCB7770113";
// ==============================================

export default function AccessGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [checked, setChecked] = useState(false);
  const [inputCode, setInputCode] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("jcb_portal_access");
    if (saved === SECRET_CODE) {
      setUnlocked(true);
    }
    setChecked(true);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputCode.trim() === SECRET_CODE) {
      localStorage.setItem("jcb_portal_access", SECRET_CODE);
      setUnlocked(true);
      setError(false);
    } else {
      setError(true);
    }
  };

  if (!checked) return null;

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4 font-sans">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-sm w-full shadow-sm text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded text-sm">JCB</span>
            <span className="font-bold text-slate-900">PARTS PORTAL</span>
          </div>
          <p className="text-slate-500 text-xs sm:text-sm mb-5">
            Закрытый B2B-портал. Введите код доступа, полученный у менеджера.
          </p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="password"
              value={inputCode}
              onChange={(e) => {
                setInputCode(e.target.value);
                setError(false);
              }}
              placeholder="Введите код доступа..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-center font-mono tracking-widest focus:outline-none focus:bg-white focus:border-amber-400"
            />
            {error && (
              <p className="text-red-500 text-xs font-medium">Неверный код доступа</p>
            )}
            <button
              type="submit"
              className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-2.5 rounded-xl text-sm transition"
            >
              Войти на портал
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
