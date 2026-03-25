import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Home, LayoutGrid, ShoppingBag, Heart, User } from 'lucide-react';
import { useAppStore } from '@/store';
import { useGetCart } from '@workspace/api-client-react';

function getWishlistCount(): number {
  try { return JSON.parse(localStorage.getItem('wishlist') || '[]').length; } catch { return 0; }
}

export function BottomNav() {
  const [location] = useLocation();
  const { setCartDrawerOpen, setAuthModalOpen } = useAppStore();
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  const { data: cart } = useGetCart({ query: { enabled: !!token } });
  const [wishlistCount, setWishlistCount] = useState(getWishlistCount);

  useEffect(() => {
    const handler = () => setWishlistCount(getWishlistCount());
    window.addEventListener('wishlist-updated', handler);
    return () => window.removeEventListener('wishlist-updated', handler);
  }, []);

  const navItems = [
    { href: '/', icon: Home, label: 'Bosh sahifa', badge: null },
    { href: '/products', icon: LayoutGrid, label: 'Katalog', badge: null },
    { href: null, icon: ShoppingBag, label: 'Savat', badge: cart?.itemCount || null, onClick: () => setCartDrawerOpen(true) },
    { href: '/wishlist', icon: Heart, label: 'Sevimli', badge: wishlistCount || null, heartStyle: true },
    { href: token ? '/profile' : null, icon: User, label: 'Profil', badge: null, onClick: !token ? () => setAuthModalOpen(true) : undefined },
  ];

  const isActive = (href: string | null) => {
    if (!href) return false;
    if (href === '/') return location === '/';
    return location.startsWith(href);
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border/60 shadow-2xl safe-bottom">
      <div className="flex items-stretch h-[60px]">
        {navItems.map((item, i) => {
          const active = isActive(item.href);
          const Icon = item.icon;

          const content = (
            <div className={`relative flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-all cursor-pointer
              ${active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${active ? 'scale-110' : ''} ${(item as any).heartStyle && active ? 'fill-current' : ''}`} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-1.5 bg-primary text-primary-foreground text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                ) : null}
              </div>
              <span className={`text-[10px] font-medium leading-none ${active ? 'font-bold' : ''}`}>{item.label}</span>
              {active && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />}
            </div>
          );

          if (item.onClick || !item.href) {
            return (
              <button key={i} onClick={item.onClick} className="flex-1 flex items-stretch">
                {content}
              </button>
            );
          }

          return (
            <Link key={i} href={item.href} className="flex-1 flex items-stretch">
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
