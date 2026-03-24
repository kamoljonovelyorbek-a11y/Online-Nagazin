import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Language = 'uz' | 'ru' | 'en';
type Theme = 'light' | 'dark';

interface AppState {
  lang: Language;
  theme: Theme;
  cartDrawerOpen: boolean;
  authModalOpen: boolean;
  setLang: (lang: Language) => void;
  setTheme: (theme: Theme) => void;
  setCartDrawerOpen: (open: boolean) => void;
  setAuthModalOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      lang: 'uz',
      theme: 'light',
      cartDrawerOpen: false,
      authModalOpen: false,
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => {
        set({ theme });
        if (theme === 'dark') document.documentElement.classList.add('dark');
        else document.documentElement.classList.remove('dark');
      },
      setCartDrawerOpen: (open) => set({ cartDrawerOpen: open }),
      setAuthModalOpen: (open) => set({ authModalOpen: open }),
    }),
    {
      name: 'shop-preferences',
      partialize: (state) => ({ lang: state.lang, theme: state.theme }),
      onRehydrateStorage: () => (state) => {
        if (state?.theme === 'dark') document.documentElement.classList.add('dark');
      },
    }
  )
);

export const translations = {
  uz: {
    home: 'Bosh sahifa',
    products: 'Mahsulotlar',
    cart: 'Savatcha',
    login: 'Kirish',
    search: 'Qidirish...',
    addToCart: 'Savatga qo\'shish',
    buyNow: 'Xarid qilish',
    installment: 'Muddatli to\'lov',
    months: 'oy',
    monthly: 'oyiga',
    total: 'Jami',
    checkout: 'Rasmiylashtirish',
    phone: 'Telefon raqam',
    password: 'Parol',
    register: 'Ro\'yxatdan o\'tish',
    admin: 'Admin panel',
    categories: 'Kategoriyalar',
    allProducts: 'Barcha mahsulotlar',
    delivery: 'Yetkazib berish',
    pickup: 'Punktdan olish',
    paymentMethod: 'To\'lov usuli',
  },
  ru: {
    home: 'Главная',
    products: 'Товары',
    cart: 'Корзина',
    login: 'Войти',
    search: 'Поиск...',
    addToCart: 'В корзину',
    buyNow: 'Купить',
    installment: 'В рассрочку',
    months: 'мес',
    monthly: 'в месяц',
    total: 'Итого',
    checkout: 'Оформить',
    phone: 'Номер телефона',
    password: 'Пароль',
    register: 'Регистрация',
    admin: 'Админ панель',
    categories: 'Категории',
    allProducts: 'Все товары',
    delivery: 'Доставка',
    pickup: 'Самовывоз',
    paymentMethod: 'Способ оплаты',
  },
  en: {
    home: 'Home',
    products: 'Products',
    cart: 'Cart',
    login: 'Login',
    search: 'Search...',
    addToCart: 'Add to cart',
    buyNow: 'Buy now',
    installment: 'Installment',
    months: 'months',
    monthly: 'per month',
    total: 'Total',
    checkout: 'Checkout',
    phone: 'Phone number',
    password: 'Password',
    register: 'Register',
    admin: 'Admin panel',
    categories: 'Categories',
    allProducts: 'All products',
    delivery: 'Delivery',
    pickup: 'Pickup',
    paymentMethod: 'Payment method',
  }
};

export const useTranslation = () => {
  const lang = useAppStore((s) => s.lang);
  
  const t = (key: keyof typeof translations.uz) => {
    return translations[lang][key] || translations.uz[key];
  };

  const tField = (obj: any, fieldPrefix: string) => {
    if (!obj) return '';
    const langCap = lang.charAt(0).toUpperCase() + lang.slice(1);
    return obj[`${fieldPrefix}${langCap}`] || obj[`${fieldPrefix}Uz`] || '';
  };

  return { t, tField, lang };
};

// Cart Animation State
interface CartAnimationState {
  animations: { id: string; x: number; y: number; imgUrl: string }[];
  triggerAnimation: (event: React.MouseEvent, imgUrl: string) => void;
  removeAnimation: (id: string) => void;
}

export const useCartAnimation = create<CartAnimationState>((set) => ({
  animations: [],
  triggerAnimation: (e, imgUrl) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const newAnim = { id: Math.random().toString(), x: rect.left, y: rect.top, imgUrl };
    set((state) => ({ animations: [...state.animations, newAnim] }));
  },
  removeAnimation: (id) => 
    set((state) => ({ animations: state.animations.filter(a => a.id !== id) }))
}));
