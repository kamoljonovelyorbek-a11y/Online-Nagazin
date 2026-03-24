import React from 'react';
import { useGetAdminStats, useGetOnlineUsers } from '@workspace/api-client-react';
import { Card } from '@/components/ui';
import { Users, ShoppingCart, DollarSign, Activity, Package } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Mock chart data for visuals
const chartData = [
  { name: 'Dush', total: 12000000 }, { name: 'Sesh', total: 18000000 },
  { name: 'Chor', total: 15000000 }, { name: 'Pay', total: 24000000 },
  { name: 'Jum', total: 21000000 }, { name: 'Shan', total: 32000000 },
  { name: 'Yak', total: 28000000 },
];

export default function Dashboard() {
  const { data: stats, isLoading } = useGetAdminStats();
  const { data: online } = useGetOnlineUsers();

  if (isLoading) return <div className="animate-pulse space-y-8"><div className="h-32 bg-card rounded-2xl"/><div className="h-96 bg-card rounded-2xl"/></div>;

  const cards = [
    { title: "Bugungi tushum", value: formatPrice(stats?.todayRevenue || 0), icon: DollarSign, color: "text-green-500", bg: "bg-green-500/10" },
    { title: "Kutishdagi buyurtmalar", value: stats?.pendingOrders || 0, icon: ShoppingCart, color: "text-orange-500", bg: "bg-orange-500/10" },
    { title: "Onlayn foydalanuvchilar", value: online?.count || 0, icon: Activity, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Jami foydalanuvchilar", value: stats?.totalUsers || 0, icon: Users, color: "text-purple-500", bg: "bg-purple-500/10" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Xush kelibsiz! Do'koningiz statistikasi bilan tanishing.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((c, i) => (
          <Card key={i} className="p-6 rounded-3xl border-border/50 flex items-center gap-5 hover-card-effect">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${c.bg} ${c.color}`}>
              <c.icon className="w-7 h-7" />
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-1">{c.title}</div>
              <div className="text-2xl font-bold text-foreground">{c.value}</div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1 lg:col-span-2 p-6 rounded-3xl border-border/50">
          <h3 className="font-bold text-lg mb-6">Haftalik daromad</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dx={-10} tickFormatter={(v) => `${v/1000000}M`} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }} />
                <Area type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="col-span-1 p-6 rounded-3xl border-border/50">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2"><Package className="w-5 h-5 text-primary"/> Zaxira ma'lumoti</h3>
          <div className="space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-border/50">
              <span className="text-muted-foreground">Jami mahsulotlar</span>
              <span className="font-bold text-xl">{stats?.totalProducts}</span>
            </div>
            {/* Additional mock stats */}
            <div className="flex justify-between items-center pb-4 border-b border-border/50">
              <span className="text-muted-foreground">Faol kategoriyalar</span>
              <span className="font-bold text-xl">12</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
