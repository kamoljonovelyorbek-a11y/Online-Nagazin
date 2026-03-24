import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useAppStore, useTranslation } from '@/store';
import { useGetCart, useRemoveCartItem, useUpdateCartItem } from '@workspace/api-client-react';
import { Button } from '@/components/ui';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { Link } from 'wouter';

export function CartDrawer() {
  const { cartDrawerOpen, setCartDrawerOpen } = useAppStore();
  const { t, tField } = useTranslation();
  
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  const { data: cart, isLoading } = useGetCart({ query: { enabled: !!token && cartDrawerOpen } });
  
  const updateMutation = useUpdateCartItem();
  const removeMutation = useRemoveCartItem();

  const handleUpdate = (itemId: number, quantity: number) => {
    if (quantity < 1) return;
    updateMutation.mutate({ itemId, data: { quantity } });
  };

  const handleRemove = (itemId: number) => {
    removeMutation.mutate({ itemId });
  };

  return (
    <Sheet open={cartDrawerOpen} onOpenChange={setCartDrawerOpen}>
      <SheetContent className="w-full sm:max-w-md border-l-border/50 shadow-2xl flex flex-col p-0">
        <SheetHeader className="p-6 border-b border-border/50">
          <SheetTitle className="flex items-center gap-2 font-display text-2xl">
            <ShoppingBag className="w-6 h-6 text-primary" />
            {t('cart')}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!token ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <ShoppingBag className="w-16 h-16 text-muted-foreground/30" />
              <p className="text-muted-foreground">Savatni ko'rish uchun tizimga kiring</p>
              <Button onClick={() => { setCartDrawerOpen(false); useAppStore.getState().setAuthModalOpen(true); }}>
                {t('login')}
              </Button>
            </div>
          ) : isLoading ? (
            <div className="space-y-4">
              {[1,2,3].map(i => <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />)}
            </div>
          ) : cart?.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <ShoppingBag className="w-16 h-16 text-muted-foreground/30" />
              <p className="text-muted-foreground text-lg">Savatchangiz bo'sh</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart?.items.map(item => (
                <div key={item.id} className="flex gap-4 p-4 rounded-2xl border border-border/50 bg-card hover-card-effect">
                  <div className="w-20 h-20 rounded-xl bg-secondary overflow-hidden shrink-0">
                    <img src={item.product.images[0] || "https://picsum.photos/200"} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold line-clamp-2 text-sm">{tField(item.product, 'name')}</h4>
                      <button onClick={() => handleRemove(item.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="font-bold text-primary">{formatPrice(item.product.price)}</div>
                      <div className="flex items-center gap-2 bg-secondary rounded-lg p-1">
                        <button onClick={() => handleUpdate(item.id, item.quantity - 1)} className="w-6 h-6 flex items-center justify-center rounded bg-background shadow-sm hover:text-primary transition-colors"><Minus className="w-3 h-3" /></button>
                        <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                        <button onClick={() => handleUpdate(item.id, item.quantity + 1)} className="w-6 h-6 flex items-center justify-center rounded bg-background shadow-sm hover:text-primary transition-colors"><Plus className="w-3 h-3" /></button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {token && cart && cart.items.length > 0 && (
          <div className="p-6 border-t border-border/50 bg-card/50 backdrop-blur-md space-y-4">
            <div className="flex justify-between items-center text-lg font-bold">
              <span>{t('total')}:</span>
              <span className="text-primary text-2xl">{formatPrice(cart.total)}</span>
            </div>
            <Link href="/checkout" onClick={() => setCartDrawerOpen(false)}>
              <Button variant="gradient" className="w-full h-14 text-lg">{t('checkout')}</Button>
            </Link>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
