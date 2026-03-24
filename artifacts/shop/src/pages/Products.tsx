import React, { useState } from 'react';
import { useGetProducts, useGetCategories } from '@workspace/api-client-react';
import { useTranslation } from '@/store';
import { ProductCard } from '@/components/shared/ProductCard';
import { Input, Button } from '@/components/ui';
import { Search, SlidersHorizontal, PackageX } from 'lucide-react';
import { useLocation, useSearch } from 'wouter';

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
    limit: 20
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row items-end justify-between mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-display font-bold mb-3">{t('allProducts')}</h1>
          <p className="text-muted-foreground">Jami {productsData?.total || 0} ta mahsulot topildi</p>
        </div>
        
        <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4">
          <Input 
            icon={<Search className="w-4 h-4" />} 
            placeholder={t('search')} 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-80 bg-card"
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* FILTERS SIDEBAR */}
        <div className="w-full lg:w-64 shrink-0 space-y-8">
          <div className="bg-card rounded-3xl p-6 border border-border/50 shadow-sm">
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-primary" />
              {t('categories')}
            </h3>
            <div className="space-y-2">
              <button 
                onClick={() => setCategoryId(undefined)}
                className={`w-full text-left px-4 py-3 rounded-xl transition-colors text-sm font-medium ${!categoryId ? 'bg-primary text-primary-foreground shadow-md' : 'hover:bg-secondary text-foreground'}`}
              >
                Barchasi
              </button>
              {categories?.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => setCategoryId(cat.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-colors text-sm font-medium ${categoryId === cat.id ? 'bg-primary text-primary-foreground shadow-md' : 'hover:bg-secondary text-foreground'}`}
                >
                  {tField(cat, 'name')}
                  <span className="float-right opacity-60 text-xs">{cat.productCount}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PRODUCTS GRID */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => <div key={i} className="h-[400px] bg-muted animate-pulse rounded-3xl" />)}
            </div>
          ) : productsData?.products.length === 0 ? (
            <div className="bg-card rounded-3xl border border-border/50 border-dashed p-16 flex flex-col items-center justify-center text-center">
              <PackageX className="w-16 h-16 text-muted-foreground/40 mb-4" />
              <h3 className="text-xl font-bold mb-2">Mahsulot topilmadi</h3>
              <p className="text-muted-foreground">Boshqa qidiruv so'zini kiritib ko'ring yoki filtrlarni o'zgartiring.</p>
              <Button variant="outline" className="mt-6" onClick={() => {setSearch(''); setCategoryId(undefined);}}>Filtrlarni tozalash</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
