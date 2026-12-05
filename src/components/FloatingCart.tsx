'use client';

import React from 'react';
import { ShoppingCart } from 'lucide-react';

interface FloatingCartProps {
  cartItemCount: number;
  setIsCartOpen: (open: boolean) => void;
}

export default function FloatingCart({
  cartItemCount,
  setIsCartOpen,
}: FloatingCartProps) {
  if (cartItemCount <= 0) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => setIsCartOpen(true)}
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 bg-brand-yellow hover:bg-[#e5be28] active:bg-[#d4ae1a] text-black font-extrabold px-5 py-3.5 rounded-full shadow-2xl transition-colors active:scale-95"
    >
      <ShoppingCart className="w-5 h-5" />
      <span>View Cart ({cartItemCount})</span>
    </button>
  );
}
