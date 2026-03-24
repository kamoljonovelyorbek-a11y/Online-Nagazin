import React, { useState, useEffect } from 'react';
import { Zap } from 'lucide-react';
import { useGetProducts } from '@workspace/api-client-react';
import { ProductCard } from './ProductCard';

function useCountdown(targetHour: number) {
  const getRemaining = () => {
    const now = new Date();
    const end = new Date();
    end.setHours(targetHour, 0, 0, 0);
    if (end <= now) end.setDate(end.getDate() + 1);
    const diff = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
    return {
      h: Math.floor(diff / 3600),
      m: Math.floor((diff % 3600) / 60),
      s: diff % 60,
    };
  };
  const [time, setTime] = useState(getRemaining);
  useEffect(() => {
    const id = setInterval(() => setTime(getRemaining()), 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function Pad({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5">
      <span className="w-7 h-8 bg-foreground text-background text-sm font-bold rounded flex items-center justify-center">
        {String(Math.floor(n / 10))}
      </span>
      <span className="w-7 h-8 bg-foreground text-background text-sm font-bold rounded flex items-center justify-center">
        {String(n % 10)}
      </span>
    </span>
  );
}

export function FlashSale() {
  const { data: productsData, isLoading } = useGetProducts({ limit: 4, featured: true });
  const time = useCountdown(23);

  return (
    <section className="py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl font-bold text-lg shadow-md shadow-primary/20">
            <Zap className="w-5 h-5" fill="currentColor" />
            Tezkor sotuv
          </div>
          <span className="text-muted-foreground text-sm font-medium hidden sm:block">Bugun tugaydi</span>
        </div>

        <div className="flex items-center gap-1.5 text-foreground font-display">
          <Pad n={time.h} />
          <span className="text-lg font-bold text-primary">:</span>
          <Pad n={time.m} />
          <span className="text-lg font-bold text-primary">:</span>
          <Pad n={time.s} />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading
          ? Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-72 bg-muted animate-pulse rounded-2xl" />
            ))
          : productsData?.products.slice(0, 4).map(product => (
              <ProductCard key={product.id} product={product} showDiscount />
            ))
        }
      </div>
    </section>
  );
}
