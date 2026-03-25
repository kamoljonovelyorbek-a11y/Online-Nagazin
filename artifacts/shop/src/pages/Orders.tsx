import React from 'react';
import { useGetOrders } from '@workspace/api-client-react';
import { useTranslation } from '@/store';
import { Link } from 'wouter';
import { Package, ChevronRight, ShoppingBag, Clock, CheckCircle2, Truck, XCircle } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui';

const STATUS_CONFIG = {
  pending:    { label: "Kutilmoqda",    icon: Clock,         color: "text-yellow-500 bg-yellow-500/10" },
  confirmed:  { label: "Tasdiqlandi",   icon: CheckCircle2,  color: "text-blue-500 bg-blue-500/10" },
  processing: { label: "Tayyorlanmoqda", icon: Package,      color: "text-purple-500 bg-purple-500/10" },
  shipped:    { label: "Jo'natildi",    icon: Truck,         color: "text-primary bg-primary/10" },
  delivered:  { label: "Yetkazildi",   icon: CheckCircle2,  color: "text-emerald-500 bg-emerald-500/10" },
  cancelled:  { label: "Bekor qilindi", icon: XCircle,      color: "text-destructive bg-destructive/10" },
} as const;

const PAYMENT_LABELS: Record<string, string> = {
  uzcard: "Uzcard", humo: "Humo", visa: "Visa", click: "Click", payme: "Payme", paynet: "Paynet",
};

export default function Orders() {
  const { tField } = useTranslation();
  const { data: orders, isLoading } = useGetOrders();

  React.useEffect(() => {
    document.title = "Buyurtmalarim — TechMart";
    return () => { document.title = "TechMart — Elektronika do'koni"; };
  }, []);

  if (isLoading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold">Buyurtmalarim</h1>
        {orders && orders.length > 0 && (
          <span className="text-sm text-muted-foreground">{orders.length} ta buyurtma</span>
        )}
      </div>

      {/* Empty state */}
      {(!orders || orders.length === 0) && (
        <div className="bg-card border border-border/50 rounded-3xl p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-10 h-10 text-muted-foreground/40" />
          </div>
          <h3 className="text-xl font-bold mb-2">Buyurtmalar yo'q</h3>
          <p className="text-muted-foreground mb-6">Hali birorta buyurtma bermagansiz</p>
          <Link href="/products">
            <Button variant="gradient">Xarid qilish</Button>
          </Link>
        </div>
      )}

      {/* Orders list */}
      <div className="space-y-4">
        {orders?.map(order => {
          const statusKey = order.status as keyof typeof STATUS_CONFIG;
          const status = STATUS_CONFIG[statusKey] || STATUS_CONFIG.pending;
          const StatusIcon = status.icon;

          return (
            <div key={order.id} className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              {/* Order header */}
              <div className="flex items-center justify-between p-4 border-b border-border/40">
                <div>
                  <span className="text-xs text-muted-foreground">Buyurtma</span>
                  <div className="font-bold text-sm">#{order.id}</div>
                </div>
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${status.color}`}>
                  <StatusIcon className="w-3.5 h-3.5" />
                  {status.label}
                </div>
              </div>

              {/* Order items */}
              <div className="p-4 space-y-3">
                {order.items?.slice(0, 3).map((item: any) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-secondary/50 flex items-center justify-center overflow-hidden shrink-0">
                      <img
                        src={item.product?.images?.[0] || `https://picsum.photos/seed/${item.productId}/100`}
                        alt=""
                        className="w-full h-full object-contain p-1"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{tField(item.product, 'name')}</div>
                      <div className="text-xs text-muted-foreground">{item.quantity} ta</div>
                    </div>
                    <div className="text-sm font-bold">{formatPrice(item.product?.price * item.quantity)}</div>
                  </div>
                ))}
                {(order.items?.length || 0) > 3 && (
                  <div className="text-xs text-muted-foreground">+{(order.items?.length || 0) - 3} ta boshqa mahsulot</div>
                )}
              </div>

              {/* Order footer */}
              <div className="px-4 py-3 bg-secondary/20 border-t border-border/40 flex items-center justify-between">
                <div>
                  <span className="text-xs text-muted-foreground">Jami: </span>
                  <span className="font-bold text-primary">{formatPrice(order.totalAmount)}</span>
                  {order.paymentMethod && (
                    <span className="ml-2 text-xs text-muted-foreground">• {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString('uz-UZ') : ''}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
