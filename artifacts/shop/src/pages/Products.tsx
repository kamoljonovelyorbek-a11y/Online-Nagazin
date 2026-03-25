import React, { useState, useCallback } from 'react';
import { useGetProducts, useGetCategories } from '@workspace/api-client-react';
import { useTranslation } from '@/store';
import { ProductCard } from '@/components/shared/ProductCard';
import { Input, Button } from '@/components/ui';
import { Search, SlidersHorizontal, PackageX, ChevronDown, X } from 'lucide-react';
import { useSearch } from 'wouter';
import { formatPrice } from '@/lib/utils';

const SORT_OPTIONS = [
  { value: 'popular', label: "Mashhur" },
  { value: 'newest', label: "Yangi" },
  { value: 'price_asc', label: "Arzon" },
  { value: 'price_desc', label: "Qimmat" },
];

const PRICE_PRESETS = [
  { label: "1 mln gacha", min: 0, max: 1000000 },
  { label: "1–5 mln", min: 1000000, max: 5000000 },
  { label: "5–15 mln", min: 5000000, max: 15000000 },
  { label: "15 mln+", min: 15000000, max: 100000000 },
];

export default function Products() {
  const { t, tField } = useTranslation();
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const initialCategory = searchParams.get('category') ? Number(searchParams.get('category')) : undefined;

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | undefined>(initialCategory);
  const [sort, setSort] = useState<'popular' | 'newest' | 'price_asc' | 'price_desc'>('popular');
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [showFilters, setShowFilters] = useState(false);

  const { data: categories } = useGetCategories();
  const { data: productsData, isLoading } = useGetProducts({
    search: search || undefined,
    categoryId: categoryId || undefined,
    sort,
    minPrice,
    maxPrice,
    limit: 40,
  });

  React.useEffect(() => {
    document.title = "Barcha mahsulotlar — TechMart";
    return () => { document.title = "TechMart — Elektronika do'koni"; };
  }, []);

  const hasFilters = !!(search || categoryId || minPrice || maxPrice || sort !== 'popular');

  const clearFilters = () => {
    setSearch('');
    setCategoryId(undefined);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setSort('popular');
  };

  const setPricePreset = (min: number, max: number) => {
    setMinPrice(min === 0 ? undefined : min);
    setMaxPrice(max >= 100000000 ? undefined : max);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-10">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-4 gap-3">
        <div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold">{t('allProducts')}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Jami {productsData?.total || 0} ta mahsulot
            {hasFilters && (
              <button onClick={clearFilters} className="ml-2 text-primary hover:underline text-xs">
                Filtrlarni tozalash ×
              </button>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Input
            icon={<Search className="w-4 h-4" />}
            placeholder={t('search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-56 bg-card"
          />
          <button
            onClick={() => setShowFilters(f => !f)}
            className={`lg:hidden px-3 py-2 rounded-xl border-2 transition-colors ${showFilters ? 'border-primary text-primary bg-primary/5' : 'border-border'}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SORT BAR */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <span className="text-sm text-muted-foreground font-medium hidden sm:block">Saralash:</span>
        {SORT_OPTIONS.map(opt => (
          <button
            key={opt.value}
            onClick={() => setSort(opt.value as any)}
            className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition-all border ${
              sort === opt.value
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card border-border text-foreground/70 hover:border-primary/40'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* MOBILE: category pills */}
      <div className="lg:hidden mb-4 overflow-x-auto scrollbar-hide -mx-3 px-3" style={{ scrollbarWidth: 'none' }}>
        <div className="flex gap-2 w-max pb-1">
          <button onClick={() => setCategoryId(undefined)}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap border transition-all ${!categoryId ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-foreground/70'}`}>
            Barchasi
          </button>
          {categories?.map(cat => (
            <button key={cat.id} onClick={() => setCategoryId(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap border transition-all ${categoryId === cat.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-foreground/70'}`}>
              {tField(cat, 'name')} <span className="opacity-60 text-xs">({cat.productCount})</span>
            </button>
          ))}
        </div>
      </div>

      {/* MOBILE price filter (collapsible) */}
      {showFilters && (
        <div className="lg:hidden mb-4 bg-card border border-border/50 rounded-2xl p-4 space-y-3">
          <h4 className="font-bold text-sm">Narx oralig'i</h4>
          <div className="grid grid-cols-2 gap-2">
            {PRICE_PRESETS.map(p => (
              <button key={p.label} onClick={() => setPricePreset(p.min, p.max)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  minPrice === (p.min === 0 ? undefined : p.min) && maxPrice === (p.max >= 100000000 ? undefined : p.max)
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border'
                }`}>
                {p.label}
              </button>
            ))}
          </div>
          {(minPrice || maxPrice) && (
            <button onClick={() => { setMinPrice(undefined); setMaxPrice(undefined); }} className="text-xs text-primary hover:underline">
              Narx filtrini tozalash
            </button>
          )}
        </div>
      )}

      <div className="flex gap-6">
        {/* DESKTOP SIDEBAR */}
        <div className="hidden lg:block w-60 shrink-0">
          <div className="bg-card rounded-2xl p-5 border border-border/50 shadow-sm sticky top-[130px] space-y-6">
            {/* Categories */}
            <div>
              <h3 className="font-bold text-base mb-3 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-primary" />
                {t('categories')}
              </h3>
              <div className="space-y-1">
                <button onClick={() => setCategoryId(undefined)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${!categoryId ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>
                  Barchasi
                </button>
                {categories?.map(cat => (
                  <button key={cat.id} onClick={() => setCategoryId(cat.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${categoryId === cat.id ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>
                    {tField(cat, 'name')}
                    <span className="float-right opacity-60 text-xs">{cat.productCount}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price filter */}
            <div>
              <h3 className="font-bold text-sm mb-3">Narx oralig'i</h3>
              <div className="space-y-2">
                {PRICE_PRESETS.map(p => (
                  <button key={p.label} onClick={() => setPricePreset(p.min, p.max)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all border ${
                      minPrice === (p.min === 0 ? undefined : p.min) && maxPrice === (p.max >= 100000000 ? undefined : p.max)
                        ? 'bg-primary/10 border-primary text-primary font-semibold'
                        : 'border-transparent hover:bg-secondary'
                    }`}>
                    {p.label}
                  </button>
                ))}
                {(minPrice || maxPrice) && (
                  <button onClick={() => { setMinPrice(undefined); setMaxPrice(undefined); }} className="text-xs text-primary hover:underline px-3">
                    Tozalash ×
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* PRODUCTS GRID */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {Array(6).fill(0).map((_, i) => <div key={i} className="h-64 bg-muted animate-pulse rounded-2xl" />)}
            </div>
          ) : productsData?.products.length === 0 ? (
            <div className="bg-card rounded-2xl border border-border/50 border-dashed p-12 flex flex-col items-center text-center">
              <PackageX className="w-12 h-12 text-muted-foreground/40 mb-3" />
              <h3 className="text-lg font-bold mb-1">Mahsulot topilmadi</h3>
              <p className="text-sm text-muted-foreground mb-4">Boshqa qidiruv so'zini kiriting yoki filtrni o'zgartiring.</p>
              <Button variant="outline" size="sm" onClick={clearFilters}>Filtrlarni tozalash</Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {productsData?.products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
