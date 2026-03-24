import React from 'react';
import { useAdminGetUsers } from '@workspace/api-client-react';
import { Card, Badge } from '@/components/ui';
import { format } from 'date-fns';

export default function AdminUsers() {
  const { data, isLoading } = useAdminGetUsers({ limit: 50 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold">Foydalanuvchilar</h1>
        <p className="text-muted-foreground">Ro'yxatdan o'tgan mijozlar</p>
      </div>

      <Card className="rounded-2xl border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-secondary/50 border-b border-border/50">
              <tr>
                <th className="px-6 py-4 rounded-tl-2xl">ID</th>
                <th className="px-6 py-4">Ism</th>
                <th className="px-6 py-4">Telefon</th>
                <th className="px-6 py-4">Rol</th>
                <th className="px-6 py-4 rounded-tr-2xl">Sana</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground animate-pulse">Yuklanmoqda...</td></tr>
              ) : data?.users.map((u) => (
                <tr key={u.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4 text-muted-foreground font-mono">#{u.id}</td>
                  <td className="px-6 py-4 font-bold">{u.name}</td>
                  <td className="px-6 py-4 font-medium">{u.phone}</td>
                  <td className="px-6 py-4">
                    <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>{u.role}</Badge>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">
                    {format(new Date(u.createdAt), 'dd.MM.yyyy')}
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
