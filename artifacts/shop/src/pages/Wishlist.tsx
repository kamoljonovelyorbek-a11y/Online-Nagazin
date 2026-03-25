import React, { useState, useEffect } from 'react';
import { useGetProducts } from '@workspace/api-client-react';
import { ProductCard } from '@/components/shared/ProductCard';
import { Heart, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui';
import { Link } from 'wouter';

function getWishlistIds(): number[] {
  try { return JSON.parse(localStorage.getItem('wishlist') || '[]'); } catch { return []; }
}

export default function Wishlist() {
  const [ids, setIds] = useState<number[]>(getWishlistIds);

  useEffect(() => {
    document.title = "Sevimlilar — TechMart";
    return () => { document.title = "TechMart — Elektronika do'koni"; };
  }, []);

  useEffect(() => {
    const handler = () => setIds(getWishlistIds());
    window.addEventListener('wishlist-updated', handler);
    return () => window.removeEventListener('wishlist-updated', handler);
  }, []);

  const { data: allData, isLoading } = useGetProducts({ limit: 100 });
  const wishlistProducts = allData?.products.filter(p => ids.includes(p.id)) || [];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
            <Heart className="w-5 h-5 fill-red-500 text-red-500" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold">Sevimlilar</h1>
            <p className="text-sm text-muted-foreground">{ids.length} ta mahsulot</p>
          </div>
        </div>
        {ids.length > 0 && (
          <button
            onClick={() => { localStorage.setItem('wishlist', '[]'); setIds([]); window.dispatchEvent(new Event('wishlist-updated')); }}
            className="text-sm text-muted-foreground hover:text-destructive transition-colors"
          >
            Hammasini o'chirish
          </button>
        )}
      </div>

      {ids.length === 0 ? (
        <div className="bg-card border border-border/50 rounded-3xl p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-5">
            <Heart className="w-10 h-10 text-red-400/50" />
          </div>
          <h3 className="text-xl font-bold mb-2">Sevimlilar bo'sh</h3>
          <p className="text-muted-foreground mb-6">Mahsulot kartasidagi yurak ikonini bosib sevimlilarga qo'shing</p>
          <Link href="/products">
            <Button variant="gradient">
              <ShoppingBag className="w-4 h-4 mr-2" />
              Xarid qilish
            </Button>
          </Link>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array(ids.length || 4).fill(0).map((_, i) => (
            <div key={i} className="h-64 bg-muted animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {wishlistProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
