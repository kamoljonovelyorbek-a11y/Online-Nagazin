import React, { useState } from 'react';
import { useAppStore, useTranslation } from '@/store';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button, Input, Label } from '@/components/ui';
import { useLogin, useRegister } from '@workspace/api-client-react';
import { Phone, Lock, User, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen } = useAppStore();
  const { t } = useTranslation();
  const { toast } = useToast();
  
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('+998');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        localStorage.setItem('auth_token', data.token);
        localStorage.setItem('user_role', data.user.role);
        toast({ title: "Muvaffaqiyatli!", description: "Tizimga kirdingiz" });
        setAuthModalOpen(false);
        window.location.reload();
      },
      onError: () => toast({ title: "Xatolik", description: "Telefon yoki parol noto'g'ri", variant: "destructive" })
    }
  });

  const registerMutation = useRegister({
    mutation: {
      onSuccess: (data) => {
        localStorage.setItem('auth_token', data.token);
        localStorage.setItem('user_role', data.user.role);
        toast({ title: "Muvaffaqiyatli!", description: "Ro'yxatdan o'tdingiz" });
        setAuthModalOpen(false);
        window.location.reload();
      },
      onError: () => toast({ title: "Xatolik", description: "Xatolik yuz berdi", variant: "destructive" })
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      loginMutation.mutate({ data: { phone, password } });
    } else {
      registerMutation.mutate({ data: { phone, password, name } });
    }
  };

  return (
    <Dialog open={authModalOpen} onOpenChange={setAuthModalOpen}>
      <DialogContent className="sm:max-w-[400px] rounded-2xl p-0 overflow-hidden border-0">
        <div className="bg-gradient-to-br from-primary/10 to-accent/10 p-8 pb-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display font-bold text-center">
              {isLogin ? t('login') : t('register')}
            </DialogTitle>
            <DialogDescription className="text-center pt-2">
              Davom etish uchun ma'lumotlarni kiriting
            </DialogDescription>
          </DialogHeader>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 pt-6 space-y-5">
          {!isLogin && (
            <div className="space-y-2">
              <Label>Ism familiya</Label>
              <Input 
                icon={<User className="w-4 h-4" />} 
                placeholder="Ali Valiyev" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required 
              />
            </div>
          )}
          <div className="space-y-2">
            <Label>{t('phone')}</Label>
            <Input 
              icon={<Phone className="w-4 h-4" />} 
              placeholder="+998 90 123 45 67" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              required 
            />
          </div>
          <div className="space-y-2">
            <Label>{t('password')}</Label>
            <Input 
              type={showPassword ? "text" : "password"}
              icon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-0.5"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              placeholder="••••••••" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>
          
          <Button 
            type="submit" 
            variant="gradient" 
            className="w-full h-12 text-base mt-2"
            isLoading={loginMutation.isPending || registerMutation.isPending}
          >
            {isLogin ? t('login') : t('register')}
          </Button>
          
          <div className="text-center text-sm text-muted-foreground mt-4">
            {isLogin ? "Akkauntingiz yo'qmi?" : "Akkauntingiz bormi?"}{' '}
            <button 
              type="button" 
              onClick={() => setIsLogin(!isLogin)} 
              className="text-primary font-semibold hover:underline"
            >
              {isLogin ? t('register') : t('login')}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
