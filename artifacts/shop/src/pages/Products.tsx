import React, { useState } from 'react';
import { useGetProducts, useGetCategories } from '@workspace/api-client-react';
import { useTranslation } from '@/store';
import { ProductCard } from '@/components/shared/ProductCard';
import { Input, Button } from '@/components/ui';
import { Search, SlidersHorizontal, PackageX } from 'lucide-react';
import { useSearch } from 'wouter';

export default function Products() {
  const { t, tField } = useTranslation();
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const initialCategory = searchParams.get('category') ? Number(searchParams.get('category')) : undefined;

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | undefined>(initialCategory);

  const { data: categories } = useGetCategories();
  const { data: productsData, isLoading } = useGetProducts({
    search: search || undefined,
    categoryId: categoryId || undefined,
    limit: 40
  });

  React.useEffect(() => {
    document.title = "Barcha mahsulotlar — TechMart";
    return () => { document.title = "TechMart — Elektronika do'koni"; };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-10">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-4 sm:mb-8 gap-3">
        <div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold">{t('allProducts')}</h1>
          <p className="text-sm text-muted-foreground mt-1">Jami {productsData?.total || 0} ta mahsulot</p>
        </div>
        <Input
          icon={<Search className="w-4 h-4" />}
          placeholder={t('search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72 bg-card"
        />
      </div>

      {/* MOBILE: horizontal scrollable category pills */}
      <div className="lg:hidden mb-4 overflow-x-auto scrollbar-hide -mx-3 px-3" style={{ scrollbarWidth: 'none' }}>
        <div className="flex gap-2 w-max pb-1">
          <button
            onClick={() => setCategoryId(undefined)}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all border ${
              !categoryId
                ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                : 'bg-card border-border text-foreground/70 hover:border-primary/40'
            }`}
          >
            Barchasi
          </button>
          {categories?.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoryId(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all border ${
                categoryId === cat.id
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-card border-border text-foreground/70 hover:border-primary/40'
              }`}
            >
              {tField(cat, 'name')}
              <span className="ml-1 opacity-60 text-xs">({cat.productCount})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-6">
        {/* DESKTOP SIDEBAR */}
        <div className="hidden lg:block w-60 shrink-0">
          <div className="bg-card rounded-2xl p-5 border border-border/50 shadow-sm sticky top-[130px]">
            <h3 className="font-bold text-base mb-4 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-primary" />
              {t('categories')}
            </h3>
            <div className="space-y-1">
              <button
                onClick={() => setCategoryId(undefined)}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors text-sm font-medium ${
                  !categoryId ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-secondary text-foreground'
                }`}
              >
                Barchasi
              </button>
              {categories?.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryId(cat.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors text-sm font-medium ${
                    categoryId === cat.id ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-secondary text-foreground'
                  }`}
                >
                  {tField(cat, 'name')}
                  <span className="float-right opacity-60 text-xs">{cat.productCount}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PRODUCTS GRID */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="h-64 bg-muted animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : productsData?.products.length === 0 ? (
            <div className="bg-card rounded-2xl border border-border/50 border-dashed p-12 flex flex-col items-center justify-center text-center">
              <PackageX className="w-12 h-12 text-muted-foreground/40 mb-3" />
              <h3 className="text-lg font-bold mb-1">Mahsulot topilmadi</h3>
              <p className="text-sm text-muted-foreground mb-4">Boshqa qidiruv so'zini kiriting yoki filtrni o'zgartiring.</p>
              <Button variant="outline" size="sm" onClick={() => { setSearch(''); setCategoryId(undefined); }}>
                Filtrlarni tozalash
              </Button>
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
