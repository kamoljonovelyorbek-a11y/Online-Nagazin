import React from 'react';
import { useGetProducts, useGetCategories } from '@workspace/api-client-react';
import { useTranslation } from '@/store';
import { ProductCard } from '@/components/shared/ProductCard';
import { Button } from '@/components/ui';
import { Link } from 'wouter';
import { ArrowRight, Zap, Shield, CreditCard } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const { t, tField } = useTranslation();
  const { data: productsData, isLoading: loadingProducts } = useGetProducts({ limit: 8, featured: true });
  const { data: categories, isLoading: loadingCats } = useGetCategories();

  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section className="relative pt-10 pb-20 md:pt-20 md:pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img src={`${import.meta.env.BASE_URL}images/hero-bg.png`} alt="Hero Background" className="w-full h-full object-cover opacity-90 dark:opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/60 to-background" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary font-bold text-sm mb-6 border border-primary/20 backdrop-blur-md">
                <Zap className="w-4 h-4" fill="currentColor" /> Yangi mavsum 2025
              </div>
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-display font-extrabold text-foreground leading-[1.1] mb-6">
                Orzuingizdagi <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Texnikalar</span> olami
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-xl leading-relaxed">
                Eng so'nggi texnikalar, smartfonlar va gadjetlarni 20% gacha bo'lib to'lash imkoniyati bilan xarid qiling.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/products">
                  <Button variant="gradient" size="lg" className="w-full sm:w-auto group">
                    Katalogni ko'rish
                    <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-12 bg-card border-y border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-border/50">
            {[
              { icon: Zap, title: "Tez yetkazib berish", desc: "O'zbekiston bo'ylab 24 soat ichida" },
              { icon: CreditCard, title: "Qulay to'lov", desc: "6-12 oylik muddatli to'lov imkoniyati" },
              { icon: Shield, title: "Rasmiy kafolat", desc: "Barcha mahsulotlar uchun 1 yillik kafolat" }
            ].map((f, i) => (
              <div key={i} className="flex flex-col items-center text-center p-6 sm:p-2">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                  <f.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                <p className="text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">{t('categories')}</h2>
            <p className="text-muted-foreground">O'zingizga kerakli bo'limni tanlang</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {loadingCats ? Array(4).fill(0).map((_, i) => <div key={i} className="h-32 bg-muted animate-pulse rounded-2xl" />) 
          : categories?.slice(0, 4).map(cat => (
            <Link key={cat.id} href={`/products?category=${cat.id}`}>
              <div className="group bg-card border border-border/50 rounded-3xl p-6 text-center hover-card-effect cursor-pointer flex flex-col items-center justify-center h-full aspect-video sm:aspect-auto sm:h-48">
                {/* Fallback to simple circle if no icon */}
                <div className="w-16 h-16 rounded-full bg-secondary text-primary flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                  📦
                </div>
                <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{tField(cat, 'name')}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="py-20 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">Ommabop mahsulotlar</h2>
              <p className="text-muted-foreground">Xaridorlar tomonidan eng ko'p tanlanganlar</p>
            </div>
            <Link href="/products">
              <Button variant="outline" className="hidden sm:flex rounded-full px-6">Barchasini ko'rish</Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loadingProducts ? Array(8).fill(0).map((_, i) => <div key={i} className="h-[400px] bg-muted animate-pulse rounded-3xl" />)
            : productsData?.products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          
          <div className="mt-10 text-center sm:hidden">
            <Link href="/products">
              <Button variant="outline" className="w-full rounded-xl">Barchasini ko'rish</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
