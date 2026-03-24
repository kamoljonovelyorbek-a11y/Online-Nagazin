import React from 'react';
import { useGetProducts, useDeleteProduct } from '@workspace/api-client-react';
import { Card, Button, Badge } from '@/components/ui';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function AdminProducts() {
  const { data, isLoading, refetch } = useGetProducts({ limit: 50 });
  const deleteMutation = useDeleteProduct();
  const { toast } = useToast();

  const handleDelete = (id: number) => {
    if (confirm('Rostdan ham o\'chirmoqchimisiz?')) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => { toast({ title: "O'chirildi" }); refetch(); }
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold">Mahsulotlar</h1>
          <p className="text-muted-foreground text-sm md:text-base">Barcha mahsulotlarni boshqarish</p>
        </div>
        <Button variant="gradient" className="rounded-xl shrink-0"><Plus className="w-4 h-4 mr-1 md:mr-2"/><span className="hidden sm:inline">Yangi qo'shish</span><span className="sm:hidden">Qo'shish</span></Button>
      </div>

      {/* MOBILE CARDS */}
      <div className="space-y-3 md:hidden">
        {isLoading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-24 bg-card rounded-2xl animate-pulse"/>)}
          </div>
        ) : data?.products.map((p) => (
          <Card key={p.id} className="rounded-2xl border-border/50 p-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-secondary overflow-hidden shrink-0">
                <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">{p.nameUz}</div>
                <div className="text-primary font-bold text-sm">{formatPrice(p.price)}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">{p.category?.nameUz}</span>
                  <Badge variant={p.inStock ? 'success' : 'destructive'} className="text-xs">
                    {p.inStock ? 'Sotuvda' : 'Tugagan'}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-col gap-1 shrink-0">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-500 hover:bg-blue-500/10"><Edit className="w-4 h-4"/></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-500/10" onClick={() => handleDelete(p.id)} disabled={deleteMutation.isPending}><Trash2 className="w-4 h-4"/></Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* DESKTOP TABLE */}
      <Card className="hidden md:block rounded-2xl border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-secondary/50 border-b border-border/50">
              <tr>
                <th className="px-6 py-4 rounded-tl-2xl">Rasm & Nom</th>
                <th className="px-6 py-4">Narx</th>
                <th className="px-6 py-4">Kategoriya</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 rounded-tr-2xl text-right">Harakat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground animate-pulse">Yuklanmoqda...</td></tr>
              ) : data?.products.map((p) => (
                <tr key={p.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-secondary overflow-hidden shrink-0">
                        <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="font-semibold">{p.nameUz}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-primary">{formatPrice(p.price)}</td>
                  <td className="px-6 py-4 text-muted-foreground">{p.category?.nameUz}</td>
                  <td className="px-6 py-4">
                    <Badge variant={p.inStock ? 'success' : 'destructive'} className="font-medium">
                      {p.inStock ? 'Sotuvda' : 'Tugagan'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-500 hover:bg-blue-500/10 hover:text-blue-600"><Edit className="w-4 h-4"/></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-500/10 hover:text-red-600" onClick={() => handleDelete(p.id)} disabled={deleteMutation.isPending}><Trash2 className="w-4 h-4"/></Button>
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
