import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartAnimation } from '@/store';

export function CartAnimation() {
  const { animations, removeAnimation } = useCartAnimation();
  const [cartPos, setCartPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const updateCartPos = () => {
      const cartIcon = document.getElementById('cart-icon');
      if (cartIcon) {
        const rect = cartIcon.getBoundingClientRect();
        setCartPos({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }
    };
    updateCartPos();
    window.addEventListener('resize', updateCartPos);
    return () => window.removeEventListener('resize', updateCartPos);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100]">
      <AnimatePresence>
        {animations.map((anim) => (
          <motion.div
            key={anim.id}
            initial={{ x: anim.x, y: anim.y, scale: 1, opacity: 1 }}
            animate={{ 
              x: cartPos.x - 20, 
              y: cartPos.y - 20, 
              scale: 0.2, 
              opacity: 0.5 
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, type: "spring", bounce: 0.2 }}
            onAnimationComplete={() => removeAnimation(anim.id)}
            className="absolute w-12 h-12 rounded-full overflow-hidden shadow-2xl border-2 border-primary bg-background"
          >
            <img src={anim.imgUrl} alt="" className="w-full h-full object-cover" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
