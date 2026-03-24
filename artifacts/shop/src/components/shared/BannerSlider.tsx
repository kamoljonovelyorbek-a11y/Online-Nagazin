import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'wouter';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Banner {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
  cta: string;
  href: string;
  bg: string;
  img?: string;
  textColor: string;
  badgeColor: string;
}

const BANNERS: Banner[] = [
  {
    id: 1,
    title: "12 oyga muddatli to'lov",
    subtitle: "Smartfonlar va noutbuklarni hoziroq oling, oyiga arzon to'lang",
    badge: "0-0-12",
    cta: "Batafsil",
    href: "/products",
    bg: "from-red-600 to-orange-500",
    textColor: "text-white",
    badgeColor: "bg-white/20 text-white",
  },
  {
    id: 2,
    title: "Yangi kolleksiya 2025",
    subtitle: "Eng so'nggi Samsung, Apple va Xiaomi modellari keldi",
    badge: "Yangi",
    cta: "Ko'rish",
    href: "/products",
    bg: "from-violet-700 to-blue-600",
    textColor: "text-white",
    badgeColor: "bg-white/20 text-white",
  },
  {
    id: 3,
    title: "Tez yetkazib berish",
    subtitle: "O'zbekiston bo'ylab 24 soat ichida eshigingizga yetkazamiz",
    badge: "Express",
    cta: "Buyurtma",
    href: "/products",
    bg: "from-emerald-600 to-teal-500",
    textColor: "text-white",
    badgeColor: "bg-white/20 text-white",
  },
  {
    id: 4,
    title: "Uzcard & Humo bilan to'lang",
    subtitle: "Barcha mahalliy va xalqaro kartalar qabul qilinadi",
    badge: "Qulay",
    cta: "Xarid qilish",
    href: "/products",
    bg: "from-blue-700 to-cyan-500",
    textColor: "text-white",
    badgeColor: "bg-white/20 text-white",
  },
];

export function BannerSlider() {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const goTo = useCallback((idx: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrent(idx);
    setTimeout(() => setIsTransitioning(false), 400);
  }, [isTransitioning]);

  const prev = () => goTo((current - 1 + BANNERS.length) % BANNERS.length);
  const next = () => goTo((current + 1) % BANNERS.length);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent(c => (c + 1) % BANNERS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const b = BANNERS[current];

  return (
    <div className="relative w-full overflow-hidden rounded-2xl shadow-lg" style={{ aspectRatio: '16/6' }}>
      <div
        className={`absolute inset-0 bg-gradient-to-r ${b.bg} transition-all duration-500`}
      />

      <div className="relative z-10 h-full flex items-center px-8 md:px-16">
        <div className="flex-1">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-4 ${b.badgeColor} backdrop-blur-sm border border-white/20`}>
            {b.badge}
          </span>
          <h2 className={`text-2xl md:text-4xl font-display font-bold ${b.textColor} mb-2 leading-tight`}>
            {b.title}
          </h2>
          <p className={`text-sm md:text-base ${b.textColor} opacity-85 mb-5 max-w-xs`}>
            {b.subtitle}
          </p>
          <Link href={b.href}>
            <button className="bg-white text-gray-900 font-bold px-6 py-2.5 rounded-full text-sm hover:bg-white/90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95">
              {b.cta} →
            </button>
          </Link>
        </div>

        <div className="hidden md:flex items-center justify-end w-40 lg:w-64 shrink-0">
          <div className="w-32 h-32 lg:w-48 lg:h-48 rounded-3xl bg-white/15 flex items-center justify-center backdrop-blur-sm border border-white/20 shadow-2xl">
            <span className="text-7xl lg:text-8xl select-none">
              {['📱', '💻', '🚚', '💳'][b.id - 1]}
            </span>
          </div>
        </div>
      </div>

      <button
        onClick={prev}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-white backdrop-blur-sm transition-all"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        onClick={next}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-white backdrop-blur-sm transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
        {BANNERS.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`rounded-full transition-all ${i === current ? 'w-5 h-2 bg-white' : 'w-2 h-2 bg-white/40 hover:bg-white/70'}`}
          />
        ))}
      </div>
    </div>
  );
}
