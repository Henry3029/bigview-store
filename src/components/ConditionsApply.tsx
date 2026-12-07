'use client';

import React from 'react';
import { X } from 'lucide-react';
import { CartItem } from '@/types';
import { calculateDiscount } from '@/lib/pricing';

interface ConditionsApplyProps {
  isOpen: boolean;
  onClose: () => void;
  item?: CartItem | null;
}

export default function ConditionsApply({
  isOpen,
  onClose,
  item,
}: ConditionsApplyProps) {
  if (!isOpen || !item) return null;

  const quantity = item.quantity ?? 1;
  const extraQty = Math.max(0, quantity - 1);
  const pricing = calculateDiscount(item.price);
  const extraTotal = extraQty * pricing.originalPrice;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-[40dvh] bg-skin-card text-skin-base border-t border-skin-base rounded-t-2xl p-3.5 shadow-2xl flex flex-col justify-between gap-2.5 overflow-hidden animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative flex flex-col items-center justify-center border-b border-skin-base/30 pb-2 pr-7 shrink-0">
          <h2 className="text-base font-bold">Conditions Apply</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close conditions modal"
            className="p-1.5 rounded-full absolute top-0 right-0 text-skin-muted hover:text-skin-base hover:bg-skin-base active:scale-95 transition"
          >
            <X className="w-5 h-5" />
          </button>
          <p className="text-xs text-skin-muted text-center mt-1 line-clamp-2">
            Discount only applies to one item. You will be charged the regular
            price for each additional quantity.
          </p>
        </div>

        {/* 1. Discounted Item (Limit 1) — 35% Image / 65% Details */}
        <div className="w-full flex flex-row items-center gap-3 border border-skin-base/40 rounded-xl p-2 bg-skin-base/30">
          <div className="w-[35%] shrink-0">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-16 object-cover rounded-lg"
            />
          </div>

          <div className="w-[65%] flex-1 flex flex-col justify-between gap-1.5 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-bold line-clamp-1">
                {item.description || item.name}
              </p>
              <span className="text-xs font-extrabold text-brand-yellow shrink-0">
                x1
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold border border-blue-500/50 bg-blue-500/20 text-blue-500 px-2 py-0.5 rounded-sm">
                Discount limit: 1
              </span>
              <span className="text-sm font-bold text-brand-yellow">
                ₦{pricing.finalPrice.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* 2. Additional Quantity (Regular Price) — 35% Image / 65% Details */}
        <div className="w-full flex flex-row items-center gap-3 border border-skin-base/40 rounded-xl p-2 bg-skin-base/30">
          <div className="w-[35%] shrink-0">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-16 object-cover rounded-lg"
            />
          </div>

          <div className="w-[65%] flex-1 flex flex-col justify-between gap-1.5 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-bold line-clamp-1">
                {item.description || item.name}
              </p>
              <span className="text-xs font-bold text-skin-base shrink-0">
                x{extraQty}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-skin-muted truncate">
                Regular (₦{pricing.originalPrice.toLocaleString()} each)
              </span>
              <span className="text-sm font-bold text-skin-base shrink-0">
                ₦{extraTotal.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
