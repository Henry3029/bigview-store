'use client';

import React from 'react';
import { calculateDiscount } from '@/lib/pricing';
import { Item } from '@/types';

interface ItemCardProps {
  item: Item;
  onAddToCart: (item: Item) => void;
  onSelectItem?: (item: Item) => void;
}

export default function ItemCard({
  item,
  onAddToCart,
  onSelectItem,
}: ItemCardProps) {
  const pricing = calculateDiscount(item.price);

  const handleOpenDetails = () => {
    if (onSelectItem) {
      onSelectItem(item);
    }
  };

  return (
    <div
      onClick={handleOpenDetails}
      role={onSelectItem ? 'button' : undefined}
      tabIndex={onSelectItem ? 0 : undefined}
      onKeyDown={(e) => {
        if (onSelectItem && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelectItem(item);
        }
      }}
      className="bg-skin-card border border-skin-base rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col cursor-pointer"
    >
      <div className="h-44 sm:h-48 w-full bg-gray-100 overflow-hidden">
        <img
          src={item.imageUrl}
          alt={item.name}
          className="w-full h-full object-cover hover:scale-105 transition duration-300"
        />
      </div>

      <div className="p-3 sm:p-4 flex flex-col flex-grow">
        {/* Description block including the item name */}
        <div className="mb-3 space-y-1">
          <p className="font-bold text-sm sm:text-base text-skin-base line-clamp-1">
            {item.name}
          </p>
          <p className="text-xs text-skin-muted line-clamp-2">
            {item.description ||
              `${item.name} — durable ${item.category || 'store'} item available for instant pickup or delivery.`}
          </p>
        </div>

        <div className="mt-auto pt-2 flex flex-wrap items-baseline gap-1.5 sm:gap-2 mb-3 sm:mb-4">
          <span className="text-lg sm:text-xl font-black text-brand-yellow">
            ₦{pricing.finalPrice.toLocaleString()}
          </span>
          <span className="text-xs sm:text-sm line-through text-skin-muted">
            ₦{pricing.originalPrice.toLocaleString()}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(item);
          }}
          className="w-full bg-brand-yellow hover:bg-[#e5be28] active:bg-[#d4ae1a] text-black font-bold py-2.5 rounded-xl transition-colors text-xs sm:text-sm"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
