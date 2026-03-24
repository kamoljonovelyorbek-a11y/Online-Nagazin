import React from 'react';
import { Link } from 'wouter';
import { Instagram, Youtube, Send } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-20 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg">
                <span className="text-white font-display font-bold text-xl">M</span>
              </div>
              <span className="font-display font-bold text-2xl tracking-tight">Magazin</span>
            </div>
            <p className="text-muted-foreground max-w-sm">
              Sizning ishonchli onlayn do'koningiz. Eng sifatli mahsulotlar va qulay muddatli to'lov imkoniyatlari faqat bizda.
            </p>
          </div>
          
          <div>
            <h4 className="font-display font-bold text-lg mb-6">Havolalar</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li><Link href="/" className="hover:text-primary transition-colors">Bosh sahifa</Link></li>
              <li><Link href="/products" className="hover:text-primary transition-colors">Barcha mahsulotlar</Link></li>
              <li><a href="#" className="hover:text-primary transition-colors">Biz haqimizda</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-6">Ijtimoiy tarmoqlar</h4>
            <div className="flex gap-4">
              <a href="https://t.me/" target="_blank" rel="noreferrer" className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300">
                <Send className="w-5 h-5" />
              </a>
              <a href="https://instagram.com/" target="_blank" rel="noreferrer" className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-foreground hover:bg-pink-600 hover:text-white transition-all duration-300">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://youtube.com/" target="_blank" rel="noreferrer" className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-foreground hover:bg-red-600 hover:text-white transition-all duration-300">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
        
        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Magazin. Barcha huquqlar himoyalangan.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-foreground">Maxfiylik siyosati</a>
            <a href="#" className="hover:text-foreground">Foydalanish shartlari</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
