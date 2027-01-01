"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const BANNERS = [
  {
    id: 1,
    image: "/banners/banner1.png",
    badge: "ОРИГИНАЛ И АНАЛОГИ",
    title: "Запчасти для экскаваторов-погрузчиков JCB 3CX / 4CX",
    subtitle: "Более 8 000 позиций в наличии. Отправка в день заказа по всей России",
  },
  {
    id: 2,
    image: "/banners/banner2.png",
    badge: "СЕРВИС И ТО",
    title: "Фильтры, масла и ремкомплекты для двигателей JCB Dieselmax и Perkins",
    subtitle: "Подбор по VIN-номеру и быстрая процентовка списком через Fast Price",
  },
  {
    id: 3,
    image: "/banners/banner3.png",
    badge: "СПЕЦПРЕДЛОЖЕНИЕ",
    title: "Пальцы, втулки и коронки ковша повышенной износостойкости",
    subtitle: "Оптовые цены для сервисных центров и снабженцев",
  },
];

export default function BannerSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const active = BANNERS[currentSlide];

  return (
    <div className="relative border-t border-slate-100 bg-white h-44 sm:h-64 md:h-70 lg:h-70 flex items-center overflow-hidden">
      {!imgErrors[active.id] ? (
        <img
          src={active.image}
          alt={active.title}
          onError={() => setImgErrors((prev) => ({ ...prev, [active.id]: true }))}
          className="w-full h-full object-cover object-center"
        />
      ) : (
        <div className="relative z-10 px-10 sm:px-14 max-w-4xl">
          <span className="inline-block bg-amber-400 text-slate-950 text-[10px] sm:text-xs font-black px-2 py-0.5 sm:px-2.5 sm:py-1 rounded mb-2 sm:mb-3 tracking-wider">
            {active.badge}
          </span>
          <h2 className="text-base sm:text-2xl md:text-3xl font-bold text-slate-900 mb-1 sm:mb-2 leading-tight">
            {active.title}
          </h2>
          <p className="text-slate-600 text-xs sm:text-base line-clamp-2">{active.subtitle}</p>
        </div>
      )}

      <button
        onClick={() => setCurrentSlide((prev) => (prev - 1 + BANNERS.length) % BANNERS.length)}
        className="absolute left-2 sm:left-4 z-20 bg-slate-900/60 hover:bg-amber-400 hover:text-slate-950 text-white p-1.5 sm:p-2 rounded-full transition"
      >
        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>
      <button
        onClick={() => setCurrentSlide((prev) => (prev + 1) % BANNERS.length)}
        className="absolute right-2 sm:right-4 z-20 bg-slate-900/60 hover:bg-amber-400 hover:text-slate-950 text-white p-1.5 sm:p-2 rounded-full transition"
      >
        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 sm:gap-2">
        {BANNERS.map((b, idx) => (
          <button
            key={b.id}
            onClick={() => setCurrentSlide(idx)}
            className={`h-1.5 sm:h-2 rounded-full transition-all ${currentSlide === idx ? "w-6 sm:w-8 bg-amber-400" : "w-1.5 sm:w-2 bg-slate-400"}`}
          />
        ))}
      </div>
    </div>
  );
}
