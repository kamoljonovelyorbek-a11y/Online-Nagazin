import React, { useRef } from 'react';
import { Link, useLocation } from 'wouter';
import { useGetCategories } from '@workspace/api-client-react';
import { useTranslation } from '@/store';
import {
  Smartphone, Laptop, Tv, Refrigerator, Tablet, Headphones,
  Camera, Watch, Gamepad2, Shirt, Home, ChevronLeft, ChevronRight,
  Grid3X3
} from 'lucide-react';

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  phones: Smartphone,
  laptops: Laptop,
  tvs: Tv,
  appliances: Refrigerator,
  tablets: Tablet,
  headphones: Headphones,
  cameras: Camera,
  watches: Watch,
  gaming: Gamepad2,
  fashion: Shirt,
  home: Home,
};

const CATEGORY_COLORS: string[] = [
  'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
  'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400',
  'bg-cyan-100 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400',
  'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
];

export function CategoryNav() {
  const { data: categories } = useGetCategories();
  const { tField } = useTranslation();
  const [location] = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === 'left' ? -200 : 200, behavior: 'smooth' });
    }
  };

  const isActive = (catId: number) => location.includes(`category=${catId}`);

  return (
    <div className="w-full bg-card border-b border-border/60 sticky top-[80px] z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 relative">
        <div className="flex items-center gap-1">
          <button
            onClick={() => scroll('left')}
            className="hidden sm:flex shrink-0 w-8 h-8 items-center justify-center rounded-full hover:bg-secondary transition-colors text-muted-foreground"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={scrollRef}
            className="flex items-center gap-1 overflow-x-auto scrollbar-hide py-2 px-1 flex-1"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <Link href="/products">
              <button
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all shrink-0 ${
                  location === '/products' && !location.includes('category')
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'hover:bg-secondary text-foreground/70 hover:text-foreground'
                }`}
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                Barchasi
              </button>
            </Link>

            {categories?.map((cat, i) => {
              const IconComp = CATEGORY_ICONS[cat.slug] || Smartphone;
              const colorClass = CATEGORY_COLORS[i % CATEGORY_COLORS.length];
              const active = isActive(cat.id);
              return (
                <Link key={cat.id} href={`/products?category=${cat.id}`}>
                  <button
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all shrink-0 ${
                      active
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'hover:bg-secondary text-foreground/70 hover:text-foreground'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center ${active ? 'bg-white/20' : colorClass}`}>
                      <IconComp className="w-3 h-3" />
                    </span>
                    {tField(cat, 'name')}
                    <span className="text-xs opacity-60">({cat.productCount})</span>
                  </button>
                </Link>
              );
            })}
          </div>

          <button
            onClick={() => scroll('right')}
            className="hidden sm:flex shrink-0 w-8 h-8 items-center justify-center rounded-full hover:bg-secondary transition-colors text-muted-foreground"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
