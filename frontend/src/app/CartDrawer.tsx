"use client";

import React, { useState } from "react";
import { Trash2, CheckCircle2 } from "lucide-react";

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
  apiUrl: string;
  discountUnlocked?: boolean;
}

export default function CartDrawer({
  open,
  onClose,
  cart,
  onRemove,
  onClearCart,
  apiUrl,
  discountUnlocked = false,
}: CartDrawerProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (!open) return null;

  const rawSum = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discount = discountUnlocked && rawSum > 100 ? 100 : 0;
  const totalSum = rawSum - discount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setSending(true);
    try {
      await fetch(`${apiUrl}/api/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name || "Без имени",
          phone,
          comment,
          discount,
          total: totalSum,
          items: cart.map((c) => ({
            article_raw: c.article_raw,
            name: c.name,
            price: c.price,
            qty: c.qty,
          })),
        }),
      });
      setSent(true);
      onClearCart();
    } catch {
      alert("Ошибка отправки. Попробуйте ещё раз.");
    }
    setSending(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex justify-end">
      <div className="bg-white text-slate-900 w-full max-w-md h-full p-4 sm:p-6 flex flex-col border-l border-slate-200 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h3 className="text-lg font-bold">Корзина заказа</h3>
          <button
            onClick={() => {
              setSent(false);
              onClose();
            }}
            className="text-slate-400 hover:text-slate-800 text-sm"
          >
            Закрыть
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
          {sent ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-center my-8">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
              <div className="font-bold text-base mb-1">Заявка отправлена!</div>
              <p className="text-xs text-emerald-700">Менеджер свяжется с вами в ближайшее время.</p>
            </div>
          ) : cart.length === 0 ? (
            <p className="text-slate-400 text-center py-10">Корзина пока пуста</p>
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

        {cart.length > 0 && !sent && (
          <form onSubmit={handleSubmit} className="pt-3 border-t border-slate-200 space-y-2.5">
            <input
              type="text"
              placeholder="Ваше имя или организация"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
            />
            <input
              type="tel"
              required
              placeholder="Телефон для связи *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
            />
            <input
              type="text"
              placeholder="Комментарий или VIN техники (необязательно)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
            />

            {discount > 0 && (
              <div className="flex justify-between text-xs text-emerald-600 font-semibold pt-1">
                <span>Скидка за викторину JCB:</span>
                <span>−{discount} ₽</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold pt-1">
              <span>Итого:</span>
              <span className="text-amber-600">{totalSum.toLocaleString("ru-RU")} ₽</span>
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-2.5 rounded-xl text-sm transition"
            >
              {sending ? "Отправка..." : "Отправить заказ"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
