import React from 'react';
import { Link, useRoute } from 'wouter';
import { LayoutDashboard, Package, Users, ShoppingCart, LogOut } from 'lucide-react';
import { Button } from '@/components/ui';
import { useGetMe, useLogout } from '@workspace/api-client-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  const { data: user, isLoading } = useGetMe({ query: { enabled: !!token } });
  const logoutMutation = useLogout();
  
  const [isDash] = useRoute('/admin');
  const [isProd] = useRoute('/admin/products');
  const [isOrd] = useRoute('/admin/orders');
  const [isUsers] = useRoute('/admin/users');

  if (isLoading) return <div className="h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"/></div>;
  
  if (!user || user.role !== 'admin') {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-background text-center p-4">
        <h1 className="text-4xl font-bold mb-4 text-destructive">Kirish taqiqlangan</h1>
        <p className="text-muted-foreground mb-8">Bu sahifaga faqat administratorlar kira oladi.</p>
        <Link href="/"><Button variant="default">Bosh sahifaga qaytish</Button></Link>
      </div>
    );
  }

  const menu = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, active: isDash },
    { name: 'Mahsulotlar', path: '/admin/products', icon: Package, active: isProd },
    { name: 'Buyurtmalar', path: '/admin/orders', icon: ShoppingCart, active: isOrd },
    { name: 'Foydalanuvchilar', path: '/admin/users', icon: Users, active: isUsers },
  ];

  return (
    <div className="flex h-screen bg-secondary/20 overflow-hidden font-sans">
      {/* SIDEBAR */}
      <div className="w-72 bg-card border-r border-border/50 flex flex-col shadow-xl z-10">
        <div className="h-20 flex items-center px-8 border-b border-border/50">
          <div className="w-8 h-8 rounded bg-primary text-white flex items-center justify-center font-display font-bold mr-3 shadow-md">M</div>
          <span className="font-display font-bold text-xl tracking-tight">Admin Panel</span>
        </div>
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          {menu.map(m => (
            <Link key={m.path} href={m.path}>
              <div className={`flex items-center gap-3 px-4 py-3.5 rounded-xl cursor-pointer transition-all font-medium ${m.active ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
                <m.icon className="w-5 h-5" />
                {m.name}
              </div>
            </Link>
          ))}
        </div>
        <div className="p-4 border-t border-border/50">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => {
            logoutMutation.mutate(undefined, { onSettled: () => { localStorage.removeItem('auth_token'); localStorage.removeItem('user_role'); window.location.href = '/'; }});
          }}>
            <LogOut className="w-5 h-5 mr-3" /> Chiqish
          </Button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto bg-background/50">
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
