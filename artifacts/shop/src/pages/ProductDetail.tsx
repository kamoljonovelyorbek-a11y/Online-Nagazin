import React, { useState } from 'react';
import { useRoute } from 'wouter';
import { useGetProduct, useAddToCart } from '@workspace/api-client-react';
import { useTranslation, useAppStore, useCartAnimation } from '@/store';
import { formatPrice, calculateInstallment } from '@/lib/utils';
import { Button, Badge, Card } from '@/components/ui';
import { ShoppingCart, Shield, Truck, CreditCard, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ProductDetail() {
  const [, params] = useRoute('/products/:id');
  const productId = Number(params?.id);
  
  const { t, tField } = useTranslation();
  const { setAuthModalOpen } = useAppStore();
  const { triggerAnimation } = useCartAnimation();
  const { toast } = useToast();
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;

  const { data: product, isLoading } = useGetProduct(productId, { query: { enabled: !!productId } });
  const addToCartMutation = useAddToCart();

  const [activeImage, setActiveImage] = useState(0);
  const [months, setMonths] = useState(12);

  if (isLoading) return <div className="h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"/></div>;
  if (!product) return <div className="text-center py-20 text-2xl font-bold">Mahsulot topilmadi</div>;

  const handleAdd = (e: React.MouseEvent) => {
    if (!token) { setAuthModalOpen(true); return; }
    triggerAnimation(e, product.images[0] || "https://picsum.photos/400");
    addToCartMutation.mutate({ data: { productId: product.id, quantity: 1, useInstallment: true, installmentMonths: months } }, {
      onSuccess: () => toast({ title: "Savatga qo'shildi", description: tField(product, 'name') })
    });
  };

  const monthlyPayment = calculateInstallment(product.price, months, product.installmentRate || 20);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* BREADCRUMB */}
      <div className="flex items-center text-sm text-muted-foreground mb-8">
        <span>Bosh sahifa</span> <ChevronRight className="w-4 h-4 mx-2" />
        <span>Katalog</span> <ChevronRight className="w-4 h-4 mx-2" />
        <span className="text-foreground font-medium truncate">{tField(product, 'name')}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* IMAGES */}
        <div className="space-y-4">
          <div className="aspect-square bg-card rounded-3xl border border-border/50 flex items-center justify-center p-8 relative overflow-hidden">
            {product.installmentAvailable && <Badge variant="success" className="absolute top-6 left-6 text-sm">0-0-12 Muddatli to'lov</Badge>}
            <img src={product.images[activeImage] || `https://picsum.photos/seed/${product.id}/800`} alt="" className="w-full h-full object-contain" />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {(product.images.length > 0 ? product.images : [`https://picsum.photos/seed/${product.id}/800`, `https://picsum.photos/seed/${product.id+1}/800`]).map((img, i) => (
              <button 
                key={i} 
                onClick={() => setActiveImage(i)}
                className={`w-24 h-24 rounded-2xl bg-card border-2 flex-shrink-0 p-2 overflow-hidden transition-all ${activeImage === i ? 'border-primary' : 'border-transparent hover:border-border'}`}
              >
                <img src={img} alt="" className="w-full h-full object-contain" />
              </button>
            ))}
          </div>
        </div>

        {/* INFO */}
        <div className="flex flex-col">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground leading-tight mb-4">
            {tField(product, 'name')}
          </h1>
          <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
            {tField(product, 'description')}
          </p>

          <div className="bg-card border border-border/50 rounded-3xl p-6 sm:p-8 mb-8 shadow-sm">
            <div className="text-sm font-medium text-muted-foreground mb-2">Narx:</div>
            <div className="text-4xl font-display font-bold text-primary mb-6">
              {formatPrice(product.price)}
            </div>

            {product.installmentAvailable && (
              <div className="bg-secondary/50 rounded-2xl p-5 border border-border/50 mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="font-bold">Muddatli to'lov kalkulyatori</div>
                  <div className="text-primary font-bold">{formatPrice(monthlyPayment)} / oy</div>
                </div>
                <div className="flex gap-2">
                  {[6, 9, 12].map(m => (
                    <button
                      key={m}
                      onClick={() => setMonths(m)}
                      className={`flex-1 py-3 rounded-xl font-bold transition-all ${months === m ? 'bg-primary text-primary-foreground shadow-md' : 'bg-background hover:bg-muted text-foreground'}`}
                    >
                      {m} oy
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" variant="gradient" className="flex-1 h-14 text-lg" onClick={handleAdd} isLoading={addToCartMutation.isPending}>
                <ShoppingCart className="w-5 h-5 mr-2" />
                {t('addToCart')}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-auto">
            <div className="flex items-center gap-4 p-4 bg-secondary/30 rounded-2xl">
              <Truck className="w-8 h-8 text-primary" />
              <div>
                <div className="font-bold">Yetkazib berish</div>
                <div className="text-sm text-muted-foreground">1-3 kun ichida</div>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-secondary/30 rounded-2xl">
              <Shield className="w-8 h-8 text-primary" />
              <div>
                <div className="font-bold">Kafolat</div>
                <div className="text-sm text-muted-foreground">1 yillik rasmiy</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
