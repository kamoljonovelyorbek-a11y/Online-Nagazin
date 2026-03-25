import React from 'react';
import { useGetMe } from '@workspace/api-client-react';
import { useTranslation } from '@/store';
import { Link } from 'wouter';
import {
  User, Phone, Mail, Package, Heart, LogOut,
  ChevronRight, Shield, Bell, HelpCircle, Star
} from 'lucide-react';
import { Button } from '@/components/ui';

export default function Profile() {
  const { t } = useTranslation();
  const { data: user, isLoading } = useGetMe();

  React.useEffect(() => {
    document.title = "Mening profilim — TechMart";
    return () => { document.title = "TechMart — Elektronika do'koni"; };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_role');
    window.location.href = '/';
  };

  if (isLoading) {
    return (
      <div className="h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
          <User className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-2xl font-display font-bold mb-2">Kirish kerak</h2>
        <p className="text-muted-foreground mb-6">Profilingizni ko'rish uchun tizimga kiring</p>
        <Button variant="gradient" onClick={() => window.dispatchEvent(new CustomEvent('open-auth-modal'))}>
          Kirish
        </Button>
      </div>
    );
  }

  const menuItems = [
    { icon: Package, label: "Buyurtmalarim", href: "/orders", badge: null },
    { icon: Heart, label: "Sevimlilar", href: "/wishlist", badge: null },
    { icon: Star, label: "Sharhlarim", href: "#", badge: null },
    { icon: Bell, label: "Bildirishnomalar", href: "#", badge: "3" },
    { icon: Shield, label: "Xavfsizlik", href: "#", badge: null },
    { icon: HelpCircle, label: "Yordam", href: "#", badge: null },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Profile header */}
      <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-3xl p-6 mb-6 border border-border/50">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-3xl font-bold text-white shadow-lg">
            {user.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold">{user.name}</h1>
            <div className="flex items-center gap-1.5 text-muted-foreground text-sm mt-1">
              <Phone className="w-3.5 h-3.5" />
              <span>{user.phone}</span>
            </div>
            {user.email && (
              <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                <Mail className="w-3.5 h-3.5" />
                <span>{user.email}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Buyurtma", value: "—" },
          { label: "Sevimli", value: (() => {
            try { return JSON.parse(localStorage.getItem('wishlist') || '[]').length; } catch { return 0; }
          })() },
          { label: "Ball", value: "0" },
        ].map(stat => (
          <div key={stat.label} className="bg-card border border-border/50 rounded-2xl p-4 text-center">
            <div className="text-2xl font-display font-bold text-primary">{stat.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Menu items */}
      <div className="bg-card border border-border/50 rounded-2xl overflow-hidden mb-4">
        {menuItems.map(({ icon: Icon, label, href, badge }, i) => (
          <Link key={label} href={href}>
            <div className={`flex items-center gap-4 px-5 py-4 hover:bg-secondary/50 transition-colors cursor-pointer ${i < menuItems.length - 1 ? 'border-b border-border/40' : ''}`}>
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <Icon className="w-4.5 h-4.5 text-primary" />
              </div>
              <span className="flex-1 font-medium text-sm">{label}</span>
              {badge && (
                <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {badge}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </div>
          </Link>
        ))}
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-destructive/30 text-destructive font-semibold hover:bg-destructive/5 transition-colors"
      >
        <LogOut className="w-4 h-4" />
        Chiqish
      </button>
    </div>
  );
}
