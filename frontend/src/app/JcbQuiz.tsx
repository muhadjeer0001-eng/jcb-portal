"use client";

import React, { useState } from "react";
import { Trophy, CheckCircle2, XCircle, RotateCcw, Sparkles } from "lucide-react";

interface Question {
  q: string;
  options: string[];
  answer: number;
}

const QUESTIONS: Question[] = [
  {
    q: "В каком году Джозеф Сирил Бэмфорд основал компанию JCB?",
    options: ["1935", "1945", "1953", "1961"],
    answer: 1,
  },
  {
    q: "В каком городе Великобритании началось производство JCB в небольшом гараже?",
    options: ["Манчестер", "Бирмингем", "Аттоксетер (Uttoxeter)", "Ливерпуль"],
    answer: 2,
  },
  {
    q: "Что стало самым первым изделием, собранным основателем JCB?",
    options: ["Гусеничный бульдозер", "Самосвальный сельскохозяйственный прицеп", "Вилочный погрузчик", "Дизельный генератор"],
    answer: 1,
  },
  {
    q: "В каком году JCB выпустила первый в мире экскаватор-погрузчик (модель Mk I)?",
    options: ["1953", "1964", "1971", "1980"],
    answer: 0,
  },
  {
    q: "Как называется знаменитый телескопический погрузчик JCB, впервые представленный в 1977 году?",
    options: ["Fastrac", "Loadall", "Hydradig", "Robot"],
    answer: 1,
  },
  {
    q: "Какой рекорд скорости установил дизельный автомобиль JCB Dieselmax в 2006 году?",
    options: ["412 км/ч", "485 км/ч", "563 км/ч", "620 км/ч"],
    answer: 2,
  },
  {
    q: "Какая серия экскаваторов-погрузчиков JCB является самой массовой в мире?",
    options: ["1CX / 2CX", "3CX / 4CX", "JS160 / JS220", "8018 / 8026"],
    answer: 1,
  },
  {
    q: "Что означает аббревиатура JCB?",
    options: ["Joint Construction Builders", "Joseph Cyril Bamford", "Junior Crane British", "Jet Caterpillar Britain"],
    answer: 1,
  },
  {
    q: "Какой уникальный скоростной трактор с полной подвеской выпускает JCB?",
    options: ["Fastrac", "Teletruk", "Skid Steer", "Vibromax"],
    answer: 0,
  },
  {
    q: "Какой цвет является фирменным основным цветом техники JCB?",
    options: ["Оранжевый", "Жёлтый", "Красный", "Зелёный"],
    answer: 1,
  },
];

interface JcbQuizProps {
  discountUnlocked: boolean;
  onUnlockDiscount: () => void;
}

export default function JcbQuiz({ discountUnlocked, onUnlockDiscount }: JcbQuizProps) {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const current = QUESTIONS[step];

  const handleAnswer = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    const isRight = idx === current.answer;
    const nextScore = isRight ? score + 1 : score;
    if (isRight) setScore(nextScore);

    setTimeout(() => {
      if (step + 1 < QUESTIONS.length) {
        setStep(step + 1);
        setSelected(null);
      } else {
        setFinished(true);
        if (nextScore === QUESTIONS.length) {
          onUnlockDiscount();
        }
      }
    }, 650);
  };

  const resetQuiz = () => {
    setStep(0);
    setScore(0);
    setSelected(null);
    setFinished(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 pb-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="bg-amber-400 p-2 rounded-xl text-slate-950">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">Викторина JCB: проверь знания и получи скидку 100 ₽</h2>
              <p className="text-xs sm:text-sm text-slate-500">Ответьте правильно на все 10 вопросов об истории и технике бренда</p>
            </div>
          </div>
          {discountUnlocked && (
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
              Скидка 100 ₽ активна!
            </span>
          )}
        </div>

        {!finished ? (
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-500 mb-2">
              <span>Вопрос {step + 1} из {QUESTIONS.length}</span>
              <span>Правильных ответов: {score}</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full mb-6 overflow-hidden">
              <div
                className="bg-amber-400 h-full transition-all duration-300"
                style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>

            <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-4">{current.q}</h3>

            <div className="space-y-2.5">
              {current.options.map((opt, idx) => {
                let btnStyle = "bg-slate-50 hover:bg-amber-50 border-slate-200 text-slate-800";
                if (selected !== null) {
                  if (idx === current.answer) {
                    btnStyle = "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold";
                  } else if (idx === selected) {
                    btnStyle = "bg-red-50 border-red-400 text-red-900";
                  } else {
                    btnStyle = "bg-slate-50 border-slate-200 text-slate-400";
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(idx)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {selected !== null && idx === current.answer && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    {selected !== null && idx === selected && idx !== current.answer && <XCircle className="w-4 h-4 text-red-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            {score === QUESTIONS.length || discountUnlocked ? (
              <div>
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mb-3">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Поздравляем! Вы ответили на 10 из 10!</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Ваша скидка <span className="font-bold text-emerald-700">100 ₽</span> (промокод <span className="font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">JCB100</span>) автоматически применена в корзине!
                </p>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Результат: {score} из {QUESTIONS.length}</h3>
                <p className="text-sm text-slate-500 mb-5">
                  Для получения скидки 100 ₽ нужно ответить правильно на все 10 вопросов. Попробуйте ещё раз!
                </p>
                <button
                  onClick={resetQuiz}
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 transition"
                >
                  <RotateCcw className="w-4 h-4" /> Пройти викторину заново
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
