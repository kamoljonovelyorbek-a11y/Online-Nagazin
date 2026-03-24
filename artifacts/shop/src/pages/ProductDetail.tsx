import React, { useState } from 'react';
import { useRoute, Link } from 'wouter';
import { useGetProduct, useAddToCart, useGetProducts } from '@workspace/api-client-react';
import { useTranslation, useAppStore, useCartAnimation } from '@/store';
import { formatPrice, calculateInstallment } from '@/lib/utils';
import { Button, Badge, Card } from '@/components/ui';
import {
  ShoppingCart, Shield, Truck, CreditCard, ChevronRight,
  Star, StarHalf, Share2, Heart, CheckCircle2, Package,
  Zap, RotateCcw, Award
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ProductCard } from '@/components/shared/ProductCard';

function StarRating({ rating, count }: { rating: number; count: number }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center">
        {Array(full).fill(0).map((_, i) => <Star key={`f${i}`} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
        {half && <StarHalf className="w-4 h-4 fill-amber-400 text-amber-400" />}
        {Array(empty).fill(0).map((_, i) => <Star key={`e${i}`} className="w-4 h-4 text-muted-foreground/30" />)}
      </div>
      <span className="text-sm font-semibold">{rating}</span>
      <span className="text-sm text-muted-foreground">({count} ta sharh)</span>
    </div>
  );
}

function getSpecsForCategory(categorySlug: string | undefined, descUz: string) {
  const baseSpecs: { label: string; value: string }[] = [];
  if (!categorySlug) return baseSpecs;
  const s = categorySlug.toLowerCase();
  if (s === 'phones') return [
    { label: "Operatsion tizim", value: "Android 13 / iOS 17" },
    { label: "Ekran o'lchami", value: "6.4\"–6.7\" AMOLED" },
    { label: "Protsessor", value: "Snapdragon 8 / A15 Bionic" },
    { label: "RAM", value: "8–12 GB" },
    { label: "Xotira", value: "128–256 GB" },
    { label: "Batareya", value: "4000–5000 mAh" },
    { label: "SIM", value: "Dual SIM (nano)" },
    { label: "5G", value: "Ha" },
  ];
  if (s === 'laptops') return [
    { label: "Protsessor", value: "Intel Core i5-i7 / AMD Ryzen 7" },
    { label: "Ekran", value: "15.6\" FHD IPS / OLED" },
    { label: "RAM", value: "8–16 GB DDR5" },
    { label: "SSD", value: "256–512 GB NVMe" },
    { label: "Grafika", value: "Integrated / GTX 1650" },
    { label: "Operatsion tizim", value: "Windows 11" },
    { label: "Batareya", value: "56–72 Wh" },
    { label: "Og'irligi", value: "1.6–2.1 kg" },
  ];
  if (s === 'tvs') return [
    { label: "Ekran o'lchami", value: "50\"–65\"" },
    { label: "Ekran turi", value: "OLED / QLED / LED" },
    { label: "Ruxsat", value: "4K UHD (3840×2160)" },
    { label: "Yangilanish tezligi", value: "60–120 Hz" },
    { label: "Smart TV", value: "Google TV / webOS" },
    { label: "HDMI", value: "3 × HDMI 2.1" },
    { label: "Wi-Fi", value: "Wi-Fi 6" },
    { label: "Bluetooth", value: "5.0" },
  ];
  if (s === 'tablets') return [
    { label: "Ekran", value: "11\"–12.6\" AMOLED" },
    { label: "Ruxsat", value: "2K / 2.8K" },
    { label: "Protsessor", value: "Snapdragon 870+ / MediaTek" },
    { label: "RAM", value: "8 GB" },
    { label: "Xotira", value: "128–256 GB" },
    { label: "Batareya", value: "8000–10090 mAh" },
    { label: "Kamera", value: "13 MP" },
    { label: "Ulanish", value: "Wi-Fi 6, Bluetooth 5.0" },
  ];
  if (s === 'appliances') return [
    { label: "Energiya sinfi", value: "A++" },
    { label: "Kafolat", value: "2 yil rasmiy" },
    { label: "Rangi", value: "Oq / Kumush" },
    { label: "O'lchamlari", value: "standart" },
  ];
  return baseSpecs;
}

function getProductRating(id: number) {
  const ratings = [4.8, 4.6, 4.9, 4.5, 4.7, 4.3, 4.8, 4.6, 4.9, 4.4];
  const counts = [128, 87, 203, 45, 312, 67, 156, 94, 271, 38];
  const i = id % 10;
  return { rating: ratings[i], count: counts[i] };
}

const PAYMENT_METHODS = [
  { name: "Uzcard", color: "bg-blue-100 text-blue-700" },
  { name: "Humo", color: "bg-orange-100 text-orange-700" },
  { name: "Visa", color: "bg-slate-100 text-slate-700" },
  { name: "Click", color: "bg-teal-100 text-teal-700" },
  { name: "Payme", color: "bg-emerald-100 text-emerald-700" },
];

export default function ProductDetail() {
  const [, params] = useRoute('/products/:id');
  const productId = Number(params?.id);

  const { t, tField } = useTranslation();
  const { setAuthModalOpen } = useAppStore();
  const { triggerAnimation } = useCartAnimation();
  const { toast } = useToast();
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;

  const { data: product, isLoading } = useGetProduct(productId, { query: { enabled: !!productId } });
  const { data: relatedData } = useGetProducts(
    { categoryId: product?.category?.id, limit: 5 },
    { query: { enabled: !!product?.category?.id } }
  );
  const addToCartMutation = useAddToCart();

  const [activeImage, setActiveImage] = useState(0);
  const [months, setMonths] = useState(12);
  const [wishlist, setWishlist] = useState(false);

  React.useEffect(() => {
    if (product) document.title = `${tField(product, 'name')} — TechMart`;
    return () => { document.title = 'TechMart — Elektronika do\'koni'; };
  }, [product]);

  if (isLoading) return (
    <div className="h-[70vh] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!product) return (
    <div className="text-center py-20">
      <p className="text-2xl font-bold mb-4">Mahsulot topilmadi</p>
      <Link href="/products"><Button variant="outline">Katalogga qaytish</Button></Link>
    </div>
  );

  const { rating, count } = getProductRating(product.id);
  const monthlyPayment = calculateInstallment(product.price, months, product.installmentRate || 20);
  const specs = getSpecsForCategory(product.category?.slug, tField(product, 'description'));
  const relatedProducts = relatedData?.products.filter(p => p.id !== product.id).slice(0, 4) || [];
  const images = product.images.length > 0
    ? product.images
    : [`https://picsum.photos/seed/${product.id}/800`, `https://picsum.photos/seed/${product.id + 10}/800`];

  const handleAdd = (e: React.MouseEvent) => {
    if (!token) { setAuthModalOpen(true); return; }
    triggerAnimation(e, images[0]);
    addToCartMutation.mutate(
      { data: { productId: product.id, quantity: 1, useInstallment: true, installmentMonths: months } },
      { onSuccess: () => toast({ title: "Savatga qo'shildi ✓", description: tField(product, 'name') }) }
    );
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: tField(product, 'name'), url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({ title: "Havola nusxalandi!" });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* BREADCRUMB */}
      <nav className="flex items-center text-sm text-muted-foreground mb-6 flex-wrap gap-1">
        <Link href="/" className="hover:text-primary transition-colors">Bosh sahifa</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/products" className="hover:text-primary transition-colors">{t('allProducts')}</Link>
        {product.category && (<>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href={`/products?category=${product.category.id}`} className="hover:text-primary transition-colors">
            {tField(product.category, 'name')}
          </Link>
        </>)}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium truncate max-w-[180px] sm:max-w-none">{tField(product, 'name')}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
        {/* ── LEFT: IMAGES ── */}
        <div className="space-y-3">
          <div className="relative aspect-square bg-card rounded-3xl border border-border/50 overflow-hidden flex items-center justify-center p-6 sm:p-10">
            {product.installmentAvailable && (
              <Badge variant="success" className="absolute top-4 left-4 z-10 text-xs font-bold">0-0-12</Badge>
            )}
            {!product.inStock && (
              <Badge variant="destructive" className="absolute top-4 right-4 z-10">Tugagan</Badge>
            )}
            <button
              onClick={() => setWishlist(w => !w)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-primary/10 transition-colors"
            >
              <Heart className={`w-4 h-4 ${wishlist ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
            </button>
            <img
              src={images[activeImage]}
              alt={tField(product, 'name')}
              className="w-full h-full object-contain transition-all duration-300"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-card border-2 flex-shrink-0 p-2 overflow-hidden transition-all ${
                    activeImage === i ? 'border-primary shadow-md' : 'border-transparent hover:border-border'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT: INFO ── */}
        <div className="flex flex-col gap-5">
          {/* Title & rating */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold leading-tight mb-2">
              {tField(product, 'name')}
            </h1>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <StarRating rating={rating} count={count} />
              <div className="flex gap-2">
                <button onClick={handleShare} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors">
                  <Share2 className="w-4 h-4" /> Ulashish
                </button>
              </div>
            </div>
          </div>

          {/* Description */}
          <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
            {tField(product, 'description')}
          </p>

          {/* PRICE CARD */}
          <div className="bg-card border border-border/50 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Narx</div>
              <div className="text-3xl sm:text-4xl font-display font-bold text-primary">
                {formatPrice(product.price)}
              </div>
              {product.inStock ? (
                <div className="flex items-center gap-1.5 text-emerald-600 text-sm mt-1 font-medium">
                  <CheckCircle2 className="w-4 h-4" /> Mavjud
                </div>
              ) : (
                <div className="text-sm text-destructive mt-1 font-medium">Tugagan</div>
              )}
            </div>

            {/* Installment Calculator */}
            {product.installmentAvailable && (
              <div className="bg-secondary/50 rounded-2xl p-4 border border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-bold text-sm">Muddatli to'lov</div>
                  <div className="text-primary font-bold text-lg">{formatPrice(monthlyPayment)}<span className="text-sm font-normal text-muted-foreground">/oy</span></div>
                </div>
                <div className="flex gap-2">
                  {[3, 6, 9, 12].map(m => (
                    <button
                      key={m}
                      onClick={() => setMonths(m)}
                      className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all ${
                        months === m
                          ? 'bg-primary text-primary-foreground shadow-md'
                          : 'bg-background hover:bg-muted text-foreground border border-border'
                      }`}
                    >
                      {m} oy
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <Button
              size="lg"
              variant="gradient"
              className="w-full h-13 text-base font-bold"
              onClick={handleAdd}
              isLoading={addToCartMutation.isPending}
              disabled={!product.inStock}
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              {t('addToCart')}
            </Button>

            {/* Payment methods */}
            <div>
              <div className="text-xs text-muted-foreground mb-2">To'lov usullari:</div>
              <div className="flex gap-1.5 flex-wrap">
                {PAYMENT_METHODS.map(pm => (
                  <span key={pm.name} className={`px-2.5 py-1 rounded-lg text-xs font-bold ${pm.color}`}>{pm.name}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Guarantees */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Truck, title: "Yetkazib berish", sub: "1–3 kun ichida" },
              { icon: Shield, title: "Kafolat", sub: "1 yil rasmiy" },
              { icon: RotateCcw, title: "Qaytarish", sub: "14 kun ichida" },
              { icon: Award, title: "Original", sub: "100% original" },
            ].map(({ icon: Icon, title, sub }) => (
              <div key={title} className="flex items-center gap-3 p-3.5 bg-secondary/30 rounded-2xl">
                <Icon className="w-6 h-6 text-primary shrink-0" />
                <div>
                  <div className="font-bold text-sm">{title}</div>
                  <div className="text-xs text-muted-foreground">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── SPECIFICATIONS TABLE ── */}
      {specs.length > 0 && (
        <div className="mb-12">
          <h2 className="text-xl sm:text-2xl font-display font-bold mb-4">Texnik xususiyatlar</h2>
          <div className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-sm">
            {specs.map((spec, i) => (
              <div
                key={i}
                className={`flex items-start gap-4 px-5 py-3.5 ${i % 2 === 0 ? 'bg-secondary/20' : ''} ${i < specs.length - 1 ? 'border-b border-border/40' : ''}`}
              >
                <span className="text-sm text-muted-foreground w-40 shrink-0">{spec.label}</span>
                <span className="text-sm font-medium">{spec.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── REVIEWS SUMMARY ── */}
      <div className="mb-12">
        <h2 className="text-xl sm:text-2xl font-display font-bold mb-4">Xaridorlar sharhlari</h2>
        <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-6 sm:items-center">
            <div className="flex flex-col items-center sm:items-start">
              <div className="text-6xl font-display font-bold text-primary">{rating}</div>
              <StarRating rating={rating} count={count} />
            </div>
            <div className="flex-1 space-y-2">
              {[5, 4, 3, 2, 1].map(star => {
                const pct = star === 5 ? 68 : star === 4 ? 22 : star === 3 ? 7 : star === 2 ? 2 : 1;
                return (
                  <div key={star} className="flex items-center gap-2">
                    <span className="text-xs w-4 text-right text-muted-foreground">{star}</span>
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground w-8">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-5 pt-5 border-t border-border/40 space-y-4">
            {[
              { name: "Sardor T.", stars: 5, date: "15 mart 2025", text: "Juda zo'r mahsulot! Sifati yuqori, tez keldi. Hammaga maslahat beraman." },
              { name: "Dilnoza M.", stars: 5, date: "8 mart 2025", text: "TechMartdan xarid qilganimdan xursandman. Original mahsulot, kafolat bilan." },
              { name: "Bobur K.", stars: 4, date: "1 mart 2025", text: "Yaxshi mahsulot, lekin yetkazib berish bir kun kechikdi. Umuman olganda rozi." },
            ].map((r, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                  {r.name[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">{r.name}</span>
                    <div className="flex">
                      {Array(r.stars).fill(0).map((_, si) => <Star key={si} className="w-3 h-3 fill-amber-400 text-amber-400" />)}
                    </div>
                    <span className="text-xs text-muted-foreground">{r.date}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{r.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RELATED PRODUCTS ── */}
      {relatedProducts.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold">O'xshash mahsulotlar</h2>
            {product.category && (
              <Link href={`/products?category=${product.category.id}`}>
                <Button variant="outline" size="sm">Barchasini ko'rish</Button>
              </Link>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {relatedProducts.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
