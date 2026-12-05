'use client';

import React from 'react';
import { ArrowLeft, ShoppingBag, Tag } from 'lucide-react';
import { calculateDiscount } from '@/lib/pricing';
import { Item } from '@/types';

interface ItemDetailViewProps {
  item: Item;
  onBack: () => void;
  onAddToCart: (item: Item) => void;
}

export default function ItemDetailView({
  item,
  onBack,
  onAddToCart,
}: ItemDetailViewProps) {
  const pricing = calculateDiscount(item.price);
  const discountAmt =
    pricing.discountAmount ??
    Math.max(0, pricing.originalPrice - pricing.finalPrice);

  const descriptionText =
    item.description ||
    `${item.name} — reliable ${item.category || 'store'} item available for pickup or delivery.`;

  return (
    <div className="fixed inset-0 z-50 bg-skin-base text-skin-base overflow-y-auto">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3.5 bg-skin-base/95 backdrop-blur-md border-b border-skin-base/20">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-bold text-skin-base hover:text-brand-yellow transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Store</span>
        </button>

        {item.category && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-skin-card border border-skin-base/30 text-skin-muted">
            <Tag className="w-3.5 h-3.5 text-brand-yellow" />
            {item.category}
          </span>
        )}
      </div>

      {/* Full Page Content */}
      <div className="max-w-3xl mx-auto px-4 py-6 pb-28">
        <div className="bg-skin-card border border-skin-base rounded-3xl overflow-hidden shadow-md">
          <div className="h-64 sm:h-80 w-full bg-skin-base overflow-hidden">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-5 sm:p-7 space-y-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-skin-base">
                {item.name}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-skin-muted leading-relaxed">
                {descriptionText}
              </p>
            </div>

            {/* Pricing & App Discount */}
            <div className="pt-4 border-t border-skin-base/20 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-black text-brand-yellow">
                ₦{pricing.finalPrice.toLocaleString()}
              </span>
              <span className="text-base line-through text-skin-muted">
                ₦{pricing.originalPrice.toLocaleString()}
              </span>
              {discountAmt > 0 && (
                <span className="text-xs bg-brand-yellow/20 text-brand-yellow px-2.5 py-1 rounded-lg font-bold">
                  Save ₦{discountAmt.toLocaleString()} with app discount
                </span>
              )}
            </div>

            {/* Primary Action */}
            <button
              type="button"
              onClick={() => onAddToCart(item)}
              className="w-full flex items-center justify-center gap-2 bg-brand-yellow hover:bg-[#e5be28] active:bg-[#d4ae1a] text-black font-extrabold py-3.5 rounded-2xl transition-colors text-sm sm:text-base shadow-md"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
