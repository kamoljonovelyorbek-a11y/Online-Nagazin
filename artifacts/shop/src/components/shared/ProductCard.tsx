import React from 'react';
import { Product } from '@workspace/api-client-react';
import { useTranslation, useCartAnimation, useAppStore } from '@/store';
import { formatPrice, calculateInstallment } from '@/lib/utils';
import { Button } from '@/components/ui';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { useAddToCart } from '@workspace/api-client-react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';

interface ProductCardProps {
  product: Product;
}

const DEMO_RATINGS: Record<number, { score: number; count: number }> = {};
function getDemoRating(id: number) {
  if (!DEMO_RATINGS[id]) {
    const val = ((id * 9301 + 49297) % 233280) / 233280;
    DEMO_RATINGS[id] = {
      score: Math.round((4.0 + val * 1.0) * 10) / 10,
      count: 10 + (id * 37) % 290,
    };
  }
  return DEMO_RATINGS[id];
}

function useWishlist(productId: number) {
  const key = 'wishlist';
  const getList = (): number[] => {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
  };
  const [liked, setLiked] = React.useState(() => getList().includes(productId));

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    const list = getList();
    const updated = liked ? list.filter(id => id !== productId) : [...list, productId];
    localStorage.setItem(key, JSON.stringify(updated));
    setLiked(!liked);
    window.dispatchEvent(new Event('wishlist-updated'));
  };
  return { liked, toggle };
}

function StarRating({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map(i => (
          <Star key={i} className="w-3 h-3"
            fill={i <= Math.round(score) ? 'currentColor' : 'none'}
            strokeWidth={1.5}
            style={{ color: i <= Math.round(score) ? '#f97316' : '#d1d5db' }}
          />
        ))}
      </div>
      <span className="text-xs text-muted-foreground font-medium">{score}</span>
    </div>
  );
}

export function ProductCard({ product }: ProductCardProps) {
  const { t, tField } = useTranslation();
  const { triggerAnimation } = useCartAnimation();
  const { setAuthModalOpen } = useAppStore();
  const { toast } = useToast();
  const { liked, toggle } = useWishlist(product.id);

  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  const addToCartMutation = useAddToCart();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!token) { setAuthModalOpen(true); return; }
    const imgUrl = product.images[0] || "https://picsum.photos/400";
    triggerAnimation(e, imgUrl);
    addToCartMutation.mutate({ data: { productId: product.id, quantity: 1 } }, {
      onSuccess: () => toast({ title: "Savatga qo'shildi ✓", description: tField(product, 'name') })
    });
  };

  const monthly = product.installmentAvailable
    ? calculateInstallment(product.price, 12, product.installmentRate || 20)
    : null;

  const rating = getDemoRating(product.id);
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round((1 - product.price / product.originalPrice!) * 100)
    : null;

  return (
    <Link href={`/products/${product.id}`}>
      <div className="group flex flex-col h-full bg-card rounded-2xl border border-border/60 shadow-sm hover-card-effect cursor-pointer">
        <div className="relative overflow-hidden rounded-t-2xl bg-[#f5f5f5] dark:bg-zinc-800 flex items-center justify-center" style={{ aspectRatio: '1/1' }}>
          {product.installmentAvailable && (
            <span className="absolute top-2 left-2 z-10 bg-primary/90 text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full">
              0-0-12
            </span>
          )}
          {discountPct && (
            <span className="absolute top-2 right-10 z-10 bg-accent text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              -{discountPct}%
            </span>
          )}
          <button
            onClick={toggle}
            className="absolute top-1.5 right-1.5 z-10 w-7 h-7 rounded-full bg-white/80 dark:bg-zinc-700/80 backdrop-blur-sm flex items-center justify-center hover:scale-110 transition-transform shadow-sm"
          >
            <Heart className={`w-3.5 h-3.5 transition-colors ${liked ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
          </button>
          <img
            src={product.images[0] || `https://picsum.photos/seed/${product.id}/400`}
            alt={tField(product, 'name')}
            className="w-4/5 h-4/5 object-contain transition-transform duration-500 group-hover:scale-105 mix-blend-multiply dark:mix-blend-normal"
          />
        </div>

        <div className="p-3 flex flex-col flex-1">
          <div className="text-[11px] text-muted-foreground mb-1 font-medium truncate">
            {product.category?.nameUz || 'Kategoriya'}
          </div>

          <h3 className="font-semibold text-foreground line-clamp-2 mb-2 leading-tight text-sm group-hover:text-primary transition-colors">
            {tField(product, 'name')}
          </h3>

          <StarRating score={rating.score} />
          <div className="text-[10px] text-muted-foreground mb-2">{rating.count} ta sharh</div>

          <div className="mt-auto">
            {monthly && (
              <div className="text-[11px] text-accent font-bold mb-1">
                {formatPrice(monthly)} / 12 {t('months')}
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-base font-display font-bold text-foreground leading-none">
                  {formatPrice(product.price)}
                </div>
                {hasDiscount && (
                  <div className="text-xs text-muted-foreground line-through leading-none mt-0.5">
                    {formatPrice(product.originalPrice!)}
                  </div>
                )}
              </div>
              <Button
                size="icon"
                variant="default"
                className="rounded-xl h-9 w-9 shadow-sm shrink-0 bg-primary hover:bg-primary/90"
                onClick={handleAdd}
                isLoading={addToCartMutation.isPending}
              >
                <ShoppingCart className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
