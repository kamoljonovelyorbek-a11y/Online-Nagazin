import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'wouter';
import {
  ChevronLeft, ChevronRight,
  Smartphone, Laptop, Truck, CreditCard
} from 'lucide-react';

interface Banner {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
  cta: string;
  href: string;
  bg: string;
  Icon: React.ElementType;
  iconBg: string;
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
    Icon: Smartphone,
    iconBg: "bg-white/15",
  },
  {
    id: 2,
    title: "Yangi kolleksiya 2025",
    subtitle: "Eng so'nggi Samsung, Apple va Xiaomi modellari keldi",
    badge: "Yangi",
    cta: "Ko'rish",
    href: "/products",
    bg: "from-violet-700 to-blue-600",
    Icon: Laptop,
    iconBg: "bg-white/15",
  },
  {
    id: 3,
    title: "Tez yetkazib berish",
    subtitle: "O'zbekiston bo'ylab 24 soat ichida eshigingizga yetkazamiz",
    badge: "Express",
    cta: "Buyurtma",
    href: "/products",
    bg: "from-emerald-600 to-teal-500",
    Icon: Truck,
    iconBg: "bg-white/15",
  },
  {
    id: 4,
    title: "Uzcard & Humo bilan to'lang",
    subtitle: "Barcha mahalliy va xalqaro kartalar qabul qilinadi",
    badge: "Qulay",
    cta: "Xarid qilish",
    href: "/products",
    bg: "from-blue-700 to-cyan-500",
    Icon: CreditCard,
    iconBg: "bg-white/15",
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
  const BannerIcon = b.Icon;

  return (
    <div className="relative w-full overflow-hidden rounded-2xl shadow-lg min-h-[210px] sm:min-h-0 sm:[aspect-ratio:16/6]">
      <div className={`absolute inset-0 bg-gradient-to-r ${b.bg} transition-all duration-500`} />

      <div className="relative z-10 h-full flex items-center px-5 sm:px-8 md:px-16 py-5 sm:py-0">
        <div className="flex-1">
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-2 sm:mb-3 bg-white/20 text-white backdrop-blur-sm border border-white/20">
            {b.badge}
          </span>
          <h2 className="text-lg sm:text-2xl md:text-4xl font-display font-bold text-white mb-1 sm:mb-2 leading-tight">
            {b.title}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-white/85 mb-3 sm:mb-5 max-w-xs leading-snug">
            {b.subtitle}
          </p>
          <Link href={b.href}>
            <button className="bg-white text-gray-900 font-bold px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm hover:bg-white/90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95">
              {b.cta} →
            </button>
          </Link>
        </div>

        <div className="hidden sm:flex items-center justify-end w-32 md:w-40 lg:w-64 shrink-0">
          <div className={`w-24 h-24 md:w-32 md:h-32 lg:w-48 lg:h-48 rounded-3xl ${b.iconBg} flex items-center justify-center backdrop-blur-sm border border-white/20 shadow-2xl`}>
            <BannerIcon className="w-12 h-12 md:w-16 md:h-16 lg:w-24 lg:h-24 text-white/90" strokeWidth={1.25} />
          </div>
        </div>
      </div>

      <button
        onClick={prev}
        className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-white backdrop-blur-sm transition-all"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        onClick={next}
        className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-white backdrop-blur-sm transition-all"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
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
