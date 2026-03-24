import React from 'react';
import { Product } from '@workspace/api-client-react';
import { useTranslation, useCartAnimation, useAppStore } from '@/store';
import { formatPrice, calculateInstallment } from '@/lib/utils';
import { Button, Badge } from '@/components/ui';
import { ShoppingCart } from 'lucide-react';
import { useAddToCart } from '@workspace/api-client-react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';

export function ProductCard({ product }: { product: Product }) {
  const { t, tField } = useTranslation();
  const { triggerAnimation } = useCartAnimation();
  const { setAuthModalOpen } = useAppStore();
  const { toast } = useToast();
  
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  const addToCartMutation = useAddToCart();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!token) {
      setAuthModalOpen(true);
      return;
    }
    
    const imgUrl = product.images[0] || "https://picsum.photos/400";
    triggerAnimation(e, imgUrl);
    
    addToCartMutation.mutate({ data: { productId: product.id, quantity: 1 } }, {
      onSuccess: () => toast({ title: "Savatga qo'shildi", description: tField(product, 'name') })
    });
  };

  const monthly = product.installmentAvailable ? calculateInstallment(product.price, 12, product.installmentRate || 20) : null;

  return (
    <Link href={`/products/${product.id}`}>
      <div className="group flex flex-col h-full bg-card rounded-3xl border border-border/60 shadow-sm hover-card-effect overflow-hidden cursor-pointer">
        <div className="relative aspect-square overflow-hidden bg-secondary/50 p-6 flex items-center justify-center">
          {product.installmentAvailable && (
            <Badge variant="success" className="absolute top-4 left-4 z-10 backdrop-blur-md">
              0-0-12
            </Badge>
          )}
          <img 
            src={product.images[0] || `https://picsum.photos/seed/${product.id}/400`} 
            alt={tField(product, 'name')}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
          />
        </div>
        
        <div className="p-5 flex flex-col flex-1">
          <div className="text-xs text-muted-foreground mb-2 font-medium">
            {product.category?.nameUz || 'Kategoriya'}
          </div>
          <h3 className="font-semibold text-foreground line-clamp-2 mb-4 leading-tight group-hover:text-primary transition-colors">
            {tField(product, 'name')}
          </h3>
          
          <div className="mt-auto space-y-3">
            {monthly && (
              <div className="inline-block bg-accent/10 text-accent dark:text-accent-foreground px-3 py-1.5 rounded-lg text-sm font-bold">
                {formatPrice(monthly)} / 12 {t('months')}
              </div>
            )}
            <div className="flex items-center justify-between">
              <div className="text-xl font-display font-bold text-foreground">
                {formatPrice(product.price)}
              </div>
              <Button 
                size="icon" 
                variant="gradient" 
                className="rounded-xl h-10 w-10 shadow-md group-hover:scale-110"
                onClick={handleAdd}
                isLoading={addToCartMutation.isPending}
              >
                <ShoppingCart className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
