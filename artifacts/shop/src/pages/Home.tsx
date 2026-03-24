import React from 'react';
import { useGetProducts, useGetCategories } from '@workspace/api-client-react';
import { useTranslation } from '@/store';
import { ProductCard } from '@/components/shared/ProductCard';
import { BannerSlider } from '@/components/shared/BannerSlider';
import { FlashSale } from '@/components/shared/FlashSale';
import { Button } from '@/components/ui';
import { Link } from 'wouter';
import { Zap, Shield, CreditCard, ArrowRight, Smartphone, Laptop, Tv, Refrigerator, Tablet } from 'lucide-react';
import { motion } from 'framer-motion';

const CAT_ICONS = [
  { icon: Smartphone, bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400' },
  { icon: Laptop,     bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
  { icon: Tv,         bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400' },
  { icon: Refrigerator, bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400' },
  { icon: Tablet,     bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-600 dark:text-orange-400' },
];

export default function Home() {
  const { t, tField } = useTranslation();
  const { data: productsData, isLoading: loadingProducts } = useGetProducts({ limit: 8, featured: true });
  const { data: categories, isLoading: loadingCats } = useGetCategories();

  React.useEffect(() => {
    document.title = "TechMart — Uzbekiston №1 Elektronika Do'koni";
  }, []);

  return (
    <div className="w-full pb-6">
      {/* BANNER SLIDER */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 pb-2">
        <BannerSlider />
      </section>

      {/* FEATURES STRIP */}
      <section className="bg-card border-y border-border/50 py-3 my-3">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex flex-row items-stretch justify-around divide-x divide-border/50">
            {[
              { icon: Zap,        title: "Tez yetkazish",   desc: "24 soat ichida",      color: "text-orange-500 bg-orange-50 dark:bg-orange-900/20" },
              { icon: CreditCard, title: "Qulay to'lov",    desc: "6–12 oylik",           color: "text-blue-500 bg-blue-50 dark:bg-blue-900/20" },
              { icon: Shield,     title: "Kafolat",         desc: "1 yillik",             color: "text-green-600 bg-green-50 dark:bg-green-900/20" },
            ].map((f, i) => (
              <div key={i} className="flex flex-col items-center justify-center gap-1.5 px-2 py-2 flex-1 text-center">
                <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${f.color}`}>
                  <f.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="font-bold text-[11px] sm:text-sm leading-tight">{f.title}</div>
                  <div className="text-[10px] sm:text-xs text-muted-foreground leading-tight">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl md:text-2xl font-display font-bold">{t('categories')}</h2>
          <Link href="/products">
            <Button variant="ghost" size="sm" className="text-primary font-semibold gap-1 text-sm px-3">
              Barchasi <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {loadingCats
            ? Array(5).fill(0).map((_, i) => <div key={i} className="h-24 bg-muted animate-pulse rounded-2xl" />)
            : categories?.slice(0, 5).map((cat, i) => {
                const meta = CAT_ICONS[i % CAT_ICONS.length];
                const Icon = meta.icon;
                return (
                  <Link key={cat.id} href={`/products?category=${cat.id}`}>
                    <motion.div
                      whileHover={{ y: -4 }}
                      className="group bg-card border border-border/50 rounded-2xl p-4 text-center cursor-pointer flex flex-col items-center justify-center gap-2 shadow-sm hover:shadow-md hover:border-primary/20 transition-all"
                    >
                      <div className={`w-12 h-12 rounded-2xl ${meta.bg} ${meta.text} flex items-center justify-center transition-transform group-hover:scale-110`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="font-semibold text-xs leading-tight text-center">{tField(cat, 'name')}</div>
                      <div className="text-[10px] text-muted-foreground">{cat.productCount} ta</div>
                    </motion.div>
                  </Link>
                );
              })
          }
        </div>
      </section>

      {/* FLASH SALE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <FlashSale />
      </section>

      {/* ALL FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl md:text-2xl font-display font-bold">Ommabop mahsulotlar</h2>
            <p className="text-sm text-muted-foreground">Xaridorlar eng ko'p tanlagan</p>
          </div>
          <Link href="/products">
            <Button variant="ghost" size="sm" className="hidden sm:flex text-primary font-semibold gap-1 text-sm px-3">
              Barchasi <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {loadingProducts
            ? Array(8).fill(0).map((_, i) => <div key={i} className="h-72 bg-muted animate-pulse rounded-2xl" />)
            : productsData?.products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))
          }
        </div>

        <div className="mt-6 text-center sm:hidden">
          <Link href="/products">
            <Button variant="outline" className="w-full rounded-xl">Barchasini ko'rish</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
