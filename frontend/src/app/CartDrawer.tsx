"use client";

import React, { useState } from "react";
import { Trash2, Copy, Check, Phone, Mail } from "lucide-react";

export interface CartItem {
  id: number;
  article_raw: string;
  name: string;
  price: number;
  qty: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  onRemove: (id: number) => void;
  onClearCart: () => void;
  discountUnlocked?: boolean;
}

export default function CartDrawer({
  open,
  onClose,
  cart,
  onRemove,
  onClearCart,
  discountUnlocked = false,
}: CartDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const rawSum = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discount = discountUnlocked && rawSum > 100 ? 100 : 0;
  const totalSum = rawSum - discount;

  const formatOrderText = () => {
    const lines = ["Здравствуйте! Интересуют запчасти JCB из каталога:\n"];
    cart.forEach((item, idx) => {
      lines.push(
        `${idx + 1}. ${item.article_raw} — ${item.name} (${item.qty} шт. × ${item.price.toLocaleString("ru-RU")} ₽)`
      );
    });
    if (discount > 0) {
      lines.push(`\nПромокод викторины: JCB100 (−${discount} ₽)`);
    }
    lines.push(`Ориентировочная сумма: ${totalSum.toLocaleString("ru-RU")} ₽`);
    return lines.join("\n");
  };

  const handleCopyOrder = async () => {
    await navigator.clipboard.writeText(formatOrderText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex justify-end">
      <div className="bg-white text-slate-900 w-full max-w-md h-full p-4 sm:p-6 flex flex-col border-l border-slate-200 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h3 className="text-lg font-bold">Блокнот / Подборка запчастей</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800 text-sm">
            Закрыть
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
          {cart.length === 0 ? (
            <p className="text-slate-400 text-center py-10 text-sm">
              Список пуст. Добавьте нужные детали из каталога для расчёта.
            </p>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between gap-3"
              >
                <div>
                  <div className="font-mono text-xs text-amber-600 font-bold">{item.article_raw}</div>
                  <div className="text-sm font-medium text-slate-900">{item.name}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    {item.qty} шт. × {item.price.toLocaleString("ru-RU")} ₽
                  </div>
                </div>
                <button
                  onClick={() => onRemove(item.id)}
                  className="text-slate-400 hover:text-red-500 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="pt-3 border-t border-slate-200 space-y-3">
            {discount > 0 && (
              <div className="flex justify-between text-xs text-emerald-600 font-semibold">
                <span>Бонус за викторину JCB (код JCB100):</span>
                <span>−{discount} ₽</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold">
              <span>Итого (справочно):</span>
              <span className="text-amber-600">{totalSum.toLocaleString("ru-RU")} ₽</span>
            </div>

            <button
              onClick={handleCopyOrder}
              className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? "Список скопирован!" : "Скопировать список для отправки"}
            </button>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 space-y-1.5">
              <div className="font-semibold text-slate-800">Для уточнения наличия свяжитесь с нами:</div>
              <a href="tel:+79028656719" className="flex items-center gap-1.5 font-bold text-slate-900 hover:text-amber-600">
                <Phone className="w-3.5 h-3.5 text-amber-500" /> +7 (902) 865-67-19
              </a>
              <a href="mailto:traktor-jcb@mail.ru" className="flex items-center gap-1.5 text-slate-700 hover:text-slate-950">
                <Mail className="w-3.5 h-3.5 text-slate-400" /> traktor-jcb@mail.ru
              </a>
            </div>

            <button
              onClick={onClearCart}
              className="w-full text-center text-xs text-slate-400 hover:text-red-500 py-1"
            >
              Очистить список
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
