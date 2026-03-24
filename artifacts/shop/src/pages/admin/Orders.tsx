import React from 'react';
import { useAdminGetOrders, useUpdateOrderStatus } from '@workspace/api-client-react';
import { Card, Badge } from '@/components/ui';
import { formatPrice } from '@/lib/utils';
import { format } from 'date-fns';

export default function AdminOrders() {
  const { data, isLoading, refetch } = useAdminGetOrders({ limit: 50 });
  const updateStatus = useUpdateOrderStatus();

  const handleStatusChange = (id: number, status: any) => {
    updateStatus.mutate({ id, data: { status } }, { onSuccess: () => refetch() });
  };

  const statusColors: Record<string, 'default'|'success'|'destructive'|'secondary'> = {
    pending: 'secondary', confirmed: 'default', processing: 'default',
    shipped: 'default', delivered: 'success', cancelled: 'destructive'
  };

  const statusLabels: Record<string, string> = {
    pending: 'Kutilmoqda', confirmed: 'Tasdiqlandi', processing: 'Jarayonda',
    shipped: "Jo'natildi", delivered: 'Yetkazildi', cancelled: 'Bekor qilindi'
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold">Buyurtmalar</h1>
        <p className="text-muted-foreground text-sm md:text-base">Kelim tushgan buyurtmalarni nazorat qilish</p>
      </div>

      {/* MOBILE CARDS */}
      <div className="space-y-3 md:hidden">
        {isLoading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-32 bg-card rounded-2xl animate-pulse"/>)}
          </div>
        ) : data?.orders.map((o) => (
          <Card key={o.id} className="rounded-2xl border-border/50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-base">#{o.id}</span>
                <span className="text-xs text-muted-foreground ml-2">{format(new Date(o.createdAt), 'dd.MM.yyyy HH:mm')}</span>
              </div>
              <Badge variant={statusColors[o.status]}>{statusLabels[o.status] ?? o.status}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <div className="text-xs text-muted-foreground">Mijoz</div>
                <div className="font-medium">{o.phone}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Summa</div>
                <div className="font-bold text-primary">{formatPrice(o.totalAmount)}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">To'lov</div>
                <div className="font-medium uppercase text-xs">{o.paymentMethod}</div>
              </div>
            </div>
            <select
              value={o.status}
              onChange={(e) => handleStatusChange(o.id, e.target.value)}
              className="w-full text-sm border border-border/50 rounded-xl px-3 py-2 bg-background"
              disabled={updateStatus.isPending}
            >
              {Object.entries(statusLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Card>
        ))}
      </div>

      {/* DESKTOP TABLE */}
      <Card className="hidden md:block rounded-2xl border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-secondary/50 border-b border-border/50">
              <tr>
                <th className="px-6 py-4 rounded-tl-2xl">ID & Sana</th>
                <th className="px-6 py-4">Mijoz (Tel)</th>
                <th className="px-6 py-4">Summa</th>
                <th className="px-6 py-4">To'lov</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 rounded-tr-2xl">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground animate-pulse">Yuklanmoqda...</td></tr>
              ) : data?.orders.map((o) => (
                <tr key={o.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold">#{o.id}</div>
                    <div className="text-xs text-muted-foreground">{format(new Date(o.createdAt), 'dd.MM.yyyy HH:mm')}</div>
                  </td>
                  <td className="px-6 py-4 font-medium">{o.phone}</td>
                  <td className="px-6 py-4 font-bold text-primary">{formatPrice(o.totalAmount)}</td>
                  <td className="px-6 py-4 uppercase text-xs font-bold">{o.paymentMethod}</td>
                  <td className="px-6 py-4">
                    <Badge variant={statusColors[o.status]}>{statusLabels[o.status] ?? o.status}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      className="text-xs border border-border/50 rounded-lg px-2 py-1 bg-background"
                      disabled={updateStatus.isPending}
                    >
                      {Object.entries(statusLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
