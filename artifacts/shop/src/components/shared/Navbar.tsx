import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { useAppStore, useTranslation } from '@/store';
import { Search, ShoppingBag, Moon, Sun, User, LogOut, Settings, Heart, Package, X } from 'lucide-react';
import { Button, Input, Badge } from '@/components/ui';
import { useGetCart, useGetMe, useGetProducts } from '@workspace/api-client-react';
import { formatPrice } from '@/lib/utils';

function SearchAutocomplete() {
  const { t, tField } = useTranslation();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [, navigate] = useLocation();
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data } = useGetProducts(
    { search: query, limit: 6 },
    { query: { enabled: query.length >= 2 } }
  );

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
      setOpen(false);
      setQuery('');
    }
  };

  const handleSelect = (id: number) => {
    navigate(`/products/${id}`);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={ref} className="relative flex-1 max-w-2xl hidden md:block">
      <form onSubmit={handleSubmit}>
        <Input
          ref={inputRef}
          icon={<Search className="w-5 h-5 text-muted-foreground" />}
          rightIcon={query ? (
            <button type="button" onClick={() => setQuery('')} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          ) : undefined}
          placeholder={t('search')}
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => query.length >= 2 && setOpen(true)}
          className="bg-secondary/50 border-transparent focus-visible:border-primary focus-visible:bg-background h-12 rounded-2xl"
        />
      </form>

      {open && query.length >= 2 && data?.products && data.products.length > 0 && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-card border border-border/60 rounded-2xl shadow-xl z-50 overflow-hidden">
          {data.products.map((p, i) => (
            <button
              key={p.id}
              onClick={() => handleSelect(p.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary/60 transition-colors text-left ${i < data.products.length - 1 ? 'border-b border-border/30' : ''}`}
            >
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src={p.images[0] || `https://picsum.photos/seed/${p.id}/80`}
                  alt=""
                  className="w-full h-full object-contain p-1"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{tField(p, 'name')}</div>
                <div className="text-xs text-muted-foreground">{p.category?.nameUz}</div>
              </div>
              <div className="text-sm font-bold text-primary shrink-0">{formatPrice(p.price)}</div>
            </button>
          ))}
          <button
            onClick={handleSubmit as any}
            className="w-full px-4 py-3 text-sm text-primary font-semibold hover:bg-primary/5 transition-colors border-t border-border/30 flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            "{query}" uchun barcha natijalar
          </button>
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const { lang, setLang, theme, setTheme, setCartDrawerOpen, setAuthModalOpen } = useAppStore();
  const { t } = useTranslation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  const userRole = typeof window !== 'undefined' ? localStorage.getItem('user_role') : null;

  const { data: cart } = useGetCart({ query: { enabled: !!token } });
  const { data: user } = useGetMe({ query: { enabled: !!token } });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_role');
    window.location.reload();
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b-0 border-x-0 border-t-0 rounded-none shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4 md:gap-6">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 relative">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-8 h-8 object-contain" onError={e => e.currentTarget.style.display='none'} />
              <span className="text-white font-display font-bold text-xl absolute">M</span>
            </div>
            <span className="font-display font-bold text-2xl hidden sm:block tracking-tight">Magazin</span>
          </Link>

          {/* Search with autocomplete */}
          <SearchAutocomplete />

          {/* Right actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language */}
            <div className="hidden sm:flex bg-secondary/50 rounded-xl p-1 border border-border/50">
              {(['uz', 'ru', 'en'] as const).map(l => (
                <button key={l} onClick={() => setLang(l)}
                  className={`px-2.5 py-1.5 text-xs font-bold rounded-lg uppercase transition-all ${lang === l ? 'bg-background shadow text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  {l}
                </button>
              ))}
            </div>

            {/* Dark/Light mode */}
            <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>

            {/* Wishlist */}
            <Link href="/wishlist">
              <Button variant="ghost" size="icon" className="rounded-xl relative hidden sm:flex">
                <Heart className="w-5 h-5" />
              </Button>
            </Link>

            {/* Cart */}
            <Button variant="ghost" size="icon" className="rounded-xl relative" onClick={() => setCartDrawerOpen(true)} id="cart-icon">
              <ShoppingBag className="w-6 h-6" />
              {cart && cart.itemCount > 0 && (
                <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px]">
                  {cart.itemCount}
                </Badge>
              )}
            </Button>

            {/* User */}
            {token && user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setShowUserMenu(v => !v)}
                  className="flex items-center gap-2 pl-2 border-l border-border/50 hover:opacity-80 transition-opacity"
                >
                  <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-sm font-bold text-white">
                    {user.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="hidden lg:block text-left">
                    <div className="text-sm font-bold leading-none">{user.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{user.phone}</div>
                  </div>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-card border border-border/60 rounded-2xl shadow-xl z-50 overflow-hidden">
                    <Link href="/profile">
                      <div className="flex items-center gap-3 px-4 py-3 hover:bg-secondary/60 transition-colors cursor-pointer">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Profilim</span>
                      </div>
                    </Link>
                    <Link href="/orders">
                      <div className="flex items-center gap-3 px-4 py-3 hover:bg-secondary/60 transition-colors cursor-pointer">
                        <Package className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Buyurtmalarim</span>
                      </div>
                    </Link>
                    <Link href="/wishlist">
                      <div className="flex items-center gap-3 px-4 py-3 hover:bg-secondary/60 transition-colors cursor-pointer">
                        <Heart className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Sevimlilar</span>
                      </div>
                    </Link>
                    {userRole === 'admin' && (
                      <Link href="/admin">
                        <div className="flex items-center gap-3 px-4 py-3 hover:bg-secondary/60 transition-colors cursor-pointer border-t border-border/40">
                          <Settings className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Admin panel</span>
                        </div>
                      </Link>
                    )}
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-destructive/10 transition-colors border-t border-border/40">
                      <LogOut className="w-4 h-4 text-destructive" />
                      <span className="text-sm font-medium text-destructive">Chiqish</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Button onClick={() => setAuthModalOpen(true)} variant="default" className="rounded-xl">
                <User className="w-4 h-4 mr-2" />
                {t('login')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
