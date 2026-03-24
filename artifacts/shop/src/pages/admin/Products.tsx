import React, { useState } from 'react';
import { useGetProducts, useDeleteProduct } from '@workspace/api-client-react';
import { Card, Button, Badge } from '@/components/ui';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold">Mahsulotlar</h1>
          <p className="text-muted-foreground">Barcha mahsulotlarni boshqarish</p>
        </div>
        <Button variant="gradient" className="rounded-xl"><Plus className="w-4 h-4 mr-2"/> Yangi qo'shish</Button>
      </div>

      <Card className="rounded-2xl border-border/50 overflow-hidden">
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
                  <td className="px-6 py-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-secondary overflow-hidden shrink-0">
                      <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="font-semibold">{p.nameUz}</div>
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
