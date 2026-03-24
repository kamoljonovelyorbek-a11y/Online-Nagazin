import React from 'react';
import { Link } from 'wouter';
import { useAppStore, useTranslation } from '@/store';
import { Search, ShoppingBag, Moon, Sun, User, LogOut, Settings } from 'lucide-react';
import { Button, Input, Badge } from '@/components/ui';
import { useGetCart, useGetMe, useLogout } from '@workspace/api-client-react';

export function Navbar() {
  const { lang, setLang, theme, setTheme, setCartDrawerOpen, setAuthModalOpen } = useAppStore();
  const { t } = useTranslation();
  
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  const userRole = typeof window !== 'undefined' ? localStorage.getItem('user_role') : null;
  
  const { data: cart } = useGetCart({ query: { enabled: !!token } });
  const { data: user } = useGetMe({ query: { enabled: !!token } });
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_role');
        window.location.reload();
      }
    });
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b-0 border-x-0 border-t-0 rounded-none shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4 md:gap-8">
          
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              {/* Fallback if generated image fails, but we should use the generated one */}
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-8 h-8 object-contain" onError={(e) => e.currentTarget.style.display='none'} />
              <span className="text-white font-display font-bold text-xl absolute">M</span>
            </div>
            <span className="font-display font-bold text-2xl hidden sm:block tracking-tight">Magazin</span>
          </Link>

          <div className="flex-1 max-w-2xl hidden md:block">
            <Input 
              icon={<Search className="w-5 h-5 text-muted-foreground" />} 
              placeholder={t('search')} 
              className="bg-secondary/50 border-transparent focus-visible:border-primary focus-visible:bg-background h-12 rounded-2xl"
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="flex bg-secondary/50 rounded-xl p-1 border border-border/50 hidden sm:flex">
              {['uz', 'ru', 'en'].map(l => (
                <button
                  key={l}
                  onClick={() => setLang(l as 'uz')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg uppercase transition-all ${lang === l ? 'bg-background shadow text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {l}
                </button>
              ))}
            </div>

            <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>

            <Button variant="ghost" size="icon" className="rounded-xl relative" onClick={() => setCartDrawerOpen(true)} id="cart-icon">
              <ShoppingBag className="w-6 h-6" />
              {cart && cart.itemCount > 0 && (
                <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px]">
                  {cart.itemCount}
                </Badge>
              )}
            </Button>

            {token && user ? (
              <div className="flex items-center gap-3 pl-2 border-l border-border/50">
                <div className="hidden lg:block text-right">
                  <div className="text-sm font-bold leading-none">{user.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">{user.phone}</div>
                </div>
                {userRole === 'admin' && (
                  <Link href="/admin">
                    <Button variant="secondary" size="icon" className="rounded-xl" title="Admin Panel">
                      <Settings className="w-5 h-5" />
                    </Button>
                  </Link>
                )}
                <Button variant="outline" size="icon" className="rounded-xl border-border/50" onClick={handleLogout}>
                  <LogOut className="w-5 h-5 text-muted-foreground" />
                </Button>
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
