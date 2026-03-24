import React, { useState } from 'react';
import { Link, useRoute } from 'wouter';
import { LayoutDashboard, Package, Users, ShoppingCart, LogOut, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui';
import { useGetMe, useLogout } from '@workspace/api-client-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  const { data: user, isLoading } = useGetMe({ query: { enabled: !!token } });
  const logoutMutation = useLogout();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  const activeLabel = menu.find(m => m.active)?.name ?? 'Admin Panel';

  const SidebarContent = () => (
    <>
      <div className="h-16 md:h-20 flex items-center px-6 border-b border-border/50 shrink-0">
        <div className="w-8 h-8 rounded bg-primary text-white flex items-center justify-center font-bold mr-3 shadow-md">M</div>
        <span className="font-bold text-xl tracking-tight">Admin Panel</span>
        <button className="ml-auto md:hidden p-1 rounded-lg hover:bg-secondary" onClick={() => setSidebarOpen(false)}>
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {menu.map(m => (
          <Link key={m.path} href={m.path} onClick={() => setSidebarOpen(false)}>
            <div className={`flex items-center gap-3 px-4 py-3.5 rounded-xl cursor-pointer transition-all font-medium ${m.active ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
              <m.icon className="w-5 h-5 shrink-0" />
              {m.name}
            </div>
          </Link>
        ))}
      </div>
      <div className="p-3 border-t border-border/50 shrink-0">
        <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => {
          logoutMutation.mutate(undefined, { onSettled: () => { localStorage.removeItem('auth_token'); localStorage.removeItem('user_role'); window.location.href = '/'; }});
        }}>
          <LogOut className="w-5 h-5 mr-3" /> Chiqish
        </Button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-secondary/20 overflow-hidden font-sans">

      {/* DESKTOP SIDEBAR */}
      <div className="hidden md:flex w-64 lg:w-72 bg-card border-r border-border/50 flex-col shadow-xl z-10 shrink-0">
        <SidebarContent />
      </div>

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setSidebarOpen(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        </div>
      )}

      {/* MOBILE SIDEBAR DRAWER */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-card border-r border-border/50 flex flex-col shadow-2xl transition-transform duration-300 md:hidden ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent />
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto bg-background/50 flex flex-col min-w-0">
        {/* MOBILE TOP BAR */}
        <div className="md:hidden sticky top-0 z-30 bg-card border-b border-border/50 flex items-center gap-3 px-4 h-14 shrink-0 shadow-sm">
          <button
            className="p-2 rounded-xl hover:bg-secondary transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-6 h-6 rounded bg-primary text-white flex items-center justify-center font-bold text-xs">M</div>
          <span className="font-bold text-base">{activeLabel}</span>
        </div>

        <div className="p-4 md:p-8 flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}
