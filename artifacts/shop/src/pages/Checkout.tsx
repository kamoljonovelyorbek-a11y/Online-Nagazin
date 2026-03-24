import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useGetCart, useCreateOrder, useGetMe } from '@workspace/api-client-react';
import { useTranslation } from '@/store';
import { formatPrice } from '@/lib/utils';
import { Button, Input, Label, Card } from '@/components/ui';
import { Phone, MapPin, CreditCard, ShoppingBag, CheckCircle2, Truck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { t } = useTranslation();
  const { toast } = useToast();
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;

  const { data: cart } = useGetCart({ query: { enabled: !!token } });
  const { data: user } = useGetMe({ query: { enabled: !!token } });
  
  const createOrderMutation = useCreateOrder();

  const [phone, setPhone] = useState(user?.phone || '+998');
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'uzcard' | 'click' | 'payme'>('click');
  const [success, setSuccess] = useState(false);

  if (!token) {
    setLocation('/');
    return null;
  }

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-32 text-center">
        <CheckCircle2 className="w-32 h-32 text-green-500 mx-auto mb-8" />
        <h1 className="text-4xl font-display font-bold mb-4">Buyurtma qabul qilindi!</h1>
        <p className="text-xl text-muted-foreground mb-8">Tez orada operatorlarimiz siz bilan bog'lanishadi.</p>
        <Button variant="gradient" size="lg" onClick={() => setLocation('/products')}>Xaridni davom ettirish</Button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || cart.items.length === 0) return;

    createOrderMutation.mutate({
      data: {
        phone,
        deliveryType,
        paymentMethod,
        deliveryAddress: deliveryType === 'delivery' ? address : undefined,
        pickupPoint: deliveryType === 'pickup' ? 'Markaziy filial (Toshkent)' : undefined,
      }
    }, {
      onSuccess: () => setSuccess(true),
      onError: () => toast({ title: "Xatolik", variant: "destructive", description: "Buyurtma shakllantirishda xatolik" })
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-display font-bold mb-8 flex items-center gap-3">
        <ShoppingBag className="w-8 h-8 text-primary" />
        {t('checkout')}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="col-span-1 lg:col-span-2 space-y-8">
          
          {/* STEP 1: CONTACT */}
          <Card className="p-6 md:p-8 rounded-3xl border-border/50">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm">1</span>
              Kontakt ma'lumotlari
            </h2>
            <div className="space-y-4 max-w-md">
              <Label>{t('phone')}</Label>
              <Input icon={<Phone className="w-4 h-4"/>} value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
          </Card>

          {/* STEP 2: DELIVERY */}
          <Card className="p-6 md:p-8 rounded-3xl border-border/50">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm">2</span>
              Yetkazib berish usuli
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <button type="button" onClick={() => setDeliveryType('delivery')} className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${deliveryType === 'delivery' ? 'border-primary bg-primary/5 text-primary' : 'border-border/50 hover:border-border'}`}>
                <Truck className="w-6 h-6" />
                <span className="font-bold text-foreground">Yetkazib berish</span>
              </button>
              <button type="button" onClick={() => setDeliveryType('pickup')} className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${deliveryType === 'pickup' ? 'border-primary bg-primary/5 text-primary' : 'border-border/50 hover:border-border'}`}>
                <MapPin className="w-6 h-6" />
                <span className="font-bold text-foreground">Olib ketish</span>
              </button>
            </div>
            
            {deliveryType === 'delivery' && (
              <div className="space-y-4 animate-in">
                <Label>Manzil</Label>
                <Input icon={<MapPin className="w-4 h-4"/>} placeholder="Toshkent sh, Yunusobod tumani..." value={address} onChange={(e) => setAddress(e.target.value)} required />
              </div>
            )}
          </Card>

          {/* STEP 3: PAYMENT */}
          <Card className="p-6 md:p-8 rounded-3xl border-border/50">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm">3</span>
              {t('paymentMethod')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { id: 'click', name: 'Click' },
                { id: 'payme', name: 'Payme' },
                { id: 'uzcard', name: 'Karta orqali' }
              ].map(p => (
                <button type="button" key={p.id} onClick={() => setPaymentMethod(p.id as any)} className={`p-4 rounded-2xl border-2 flex items-center justify-center gap-2 transition-all ${paymentMethod === p.id ? 'border-primary bg-primary/5 font-bold text-primary' : 'border-border/50 font-medium hover:border-border text-foreground'}`}>
                  <CreditCard className="w-5 h-5" /> {p.name}
                </button>
              ))}
            </div>
          </Card>

        </form>

        {/* SUMMARY */}
        <div className="col-span-1">
          <div className="bg-card rounded-3xl p-6 md:p-8 border border-border/50 shadow-lg sticky top-28">
            <h3 className="text-xl font-bold mb-6">Buyurtma xulosasi</h3>
            
            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
              {cart?.items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <div className="text-muted-foreground truncate mr-4 flex-1">
                    {item.quantity}x {item.product.nameUz}
                  </div>
                  <div className="font-bold">{formatPrice(item.product.price * item.quantity)}</div>
                </div>
              ))}
            </div>
            
            <div className="border-t border-border/50 pt-4 mb-8 space-y-2">
              <div className="flex justify-between text-muted-foreground">
                <span>Yetkazib berish</span>
                <span>{deliveryType === 'pickup' ? 'Bepul' : 'Hisoblanadi'}</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>{t('total')}</span>
                <span className="text-primary text-2xl">{formatPrice(cart?.total || 0)}</span>
              </div>
            </div>

            <Button size="lg" variant="gradient" className="w-full h-14 text-lg" onClick={handleSubmit} isLoading={createOrderMutation.isPending} disabled={!cart || cart.items.length === 0}>
              Buyurtma berish
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
