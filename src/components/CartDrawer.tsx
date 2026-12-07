'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingCart, Trash2, ChevronDown } from 'lucide-react';
import { CartItem } from '@/types';
import Header from '@/components/Header';
import BottomAlert from '@/components/BottomAlert';
import { calculateDiscount } from '@/lib/pricing';
import QuantityButtonModal from '@/components/QuantityButtonModal';
import ConditionsApply from '@/components/ConditionsApply';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  currentCustomer: { name?: string; email: string; phone?: string } | null;
  onCheckout: (phone: string) => void;
  onRequireAuth: () => void;
  onRemoveItem?: (itemId: string) => void;
  onUpdateQuantity?: (itemId: string, quantity: number) => void;
}

const getCartItemKey = (item: CartItem, idx: number) =>
  String(item.id || item._id || `cart-item-${idx}`);

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  currentCustomer,
  onCheckout,
  onRequireAuth,
  onRemoveItem,
  onUpdateQuantity,
}: CartDrawerProps) {
  const [customerPhone, setCustomerPhone] = useState(currentCustomer?.phone || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(
    () => new Set(cart.map((item, idx) => getCartItemKey(item, idx)))
  );
  const [quantityModalItem, setQuantityModalItem] = useState<CartItem | null>(null);
  const [conditionItem, setConditionItem] = useState<CartItem | null>(null);

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'error' as 'success' | 'error' | 'info',
  });

  const allItemKeys = cart.map((item, idx) => getCartItemKey(item, idx));
  const isAllSelected =
    allItemKeys.length > 0 && allItemKeys.every((key) => selectedKeys.has(key));

const limitedItems = ['cement', 'granite', 'sand', 'iron'];

const hasLimitOne = (item: CartItem) => {
  const text = `${item.name} ${item.category ?? ''}`.toLowerCase();
  return limitedItems.some((keyword) => text.includes(keyword));
};


  const handleToggleAll = () => {
    if (isAllSelected) {
      setSelectedKeys(new Set());
    } else {
      setSelectedKeys(new Set(allItemKeys));
    }
  };

  const handleToggleItem = (key: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  useEffect(() => {
    setSelectedKeys(new Set(cart.map((item, idx) => getCartItemKey(item, idx))));
  }, [cart]);

  useEffect(() => {
    if (currentCustomer?.phone && !customerPhone) {
      setCustomerPhone(currentCustomer.phone);
    }
  }, [currentCustomer?.phone, customerPhone]);

  if (!isOpen) return null;

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCustomer) {
      onRequireAuth();
      return;
    }
    if (!customerPhone.trim()) {
      setAlertConfig({
        isOpen: true,
        title: 'Phone Number Required',
        message: 'Please enter your phone number for pickup/delivery updates.',
        type: 'error',
      });
      return;
    }
    onCheckout(customerPhone.trim());
  };

  return (
    <>
      <div className="fixed inset-0 bg-skin-base z-50 flex flex-col overflow-y-auto animate-in fade-in duration-150">
        <Header
          onBack={onClose}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <div className="w-full max-w-2xl mx-auto bg-skin-card flex-1 p-6 flex flex-col shadow-sm">
          <div className="flex items-center justify-center mb-6 border-b border-skin-base pb-4 relative">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={handleToggleAll}
                className="absolute left-0 flex items-center gap-1.5 text-xs font-bold"
              >
                <span
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    isAllSelected
                      ? 'bg-blue-500 border-blue-500 text-white'
                      : 'border-skin-muted'
                  }`}
                >
                  {isAllSelected ? '✓' : ''}
                </span>
                <span>All</span>
              </button>
            )}

            <h2 className="text-lg font-bold">
              Cart {cartItemCount > 0 && `(${cartItemCount})`}
            </h2>
          </div>

          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-4">
              <div className="flex items-center gap-3">
                <ShoppingCart className="w-12 h-12 text-skin-muted shrink-0" />
                <div className="text-left space-y-1">
                  <h3 className="font-bold text-base text-skin-base">
                    Your shopping cart is empty
                  </h3>
                  <p className="text-xs text-skin-muted">
                    Add your favourite items in it!
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="py-2.5 px-5 rounded-full border border-skin-base text-sm font-bold text-skin-base hover:bg-skin-base transition-colors"
              >
                Start shopping
              </button>
            </div>
          ) : (
            <>
              <div className="w-full space-y-4 flex-grow mb-6 overflow-y-auto">
                {cart.map((item, index) => {
                  const pricing = calculateDiscount(item.price);
                  const itemKey = getCartItemKey(item, index);
                  const isSelected = selectedKeys.has(itemKey);

                  return (
                    <div
                      key={itemKey}
                      className="flex items-center justify-between gap-3 border-b border-skin-base pb-3"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleItem(itemKey)}
                        aria-label={`Select ${item.name}`}
                        className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center text-xs font-bold transition-colors ${
                          isSelected
                            ? 'bg-blue-500 border-blue-500 text-white'
                            : 'border-skin-muted'
                        }`}
                      >
                        {isSelected ? '✓' : ''}
                      </button>

                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-14 h-14 object-cover rounded-none shrink-0"
                      />

                      <div className="flex-grow min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="font-bold text-sm line-clamp-1">
                            {item.description || item.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onRemoveItem?.(itemKey)}
                            aria-label={`Remove ${item.name}`}
                            className="text-skin-muted hover:text-red-500 transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-skin-muted line-through">
                          ₦{(pricing.originalPrice * item.quantity).toLocaleString()}
                        </p>
                        {hasLimitOne(item) && (
  <button
    type="button"
    onClick={() => setConditionItem(item)}
    className="mt-1 bg-blue-600 text-white border border-blue-600 text-xs font-bold px-2.5 py-0.5 rounded-md hover:bg-blue-700 transition"
  >
    limit-1 ?
  </button>
)}


                        <div className="flex justify-between items-center mt-1">
                          <p className="text-sm font-bold text-brand-yellow">
                            ₦{(pricing.finalPrice * item.quantity).toLocaleString()}
                          </p>

                          <button
                            type="button"
                            onClick={() => setQuantityModalItem(item)}
                            className="flex items-center gap-1 px-2 py-0.5 text-xs font-bold border border-skin-base active:scale-95 transition-transform rounded-none"
                          >
                            <span>{item.quantity}</span>
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="border-t border-skin-base pt-4 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm">Checkout Details</h3>
                  {currentCustomer && (
                    <span className="text-[11px] text-green-600 font-bold bg-green-500/10 px-2 py-0.5 rounded-full">
                      Signed in as {currentCustomer.name || currentCustomer.email}
                    </span>
                  )}
                </div>

                <div>
                  <label className="text-xs text-skin-muted block mb-1">
                    Phone Number for Pickup
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 08012345678"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-skin-base border border-skin-base p-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-yellow text-skin-base"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand-yellow text-black font-extrabold py-3 rounded-xl hover:opacity-90 transition shadow-lg mt-2"
                >
                  {currentCustomer
                    ? 'Pay Online & Get App Discount'
                    : 'Sign In / Register to Checkout'}
                </button>
                <p className="text-[11px] text-center text-skin-muted">
                  Secured by BIGVIEW. Generates instant 6-digit PIN for store pickup.
                </p>
              </form>
            </>
          )}
        </div>
      </div>
      
      <ConditionsApply
  isOpen={Boolean(conditionItem)}
  onClose={() => setConditionItem(null)}
  item={conditionItem}
/>

      {quantityModalItem && (
        <QuantityButtonModal
          isOpen={!!quantityModalItem}
          onClose={() => setQuantityModalItem(null)}
          item={quantityModalItem}
          onSelectQuantity={(qty: number) => {
            const key = String(quantityModalItem.id || quantityModalItem._id);
            onUpdateQuantity?.(key, qty);
            setQuantityModalItem(null);
          }}
        />
      )}

      <BottomAlert
        isOpen={alertConfig.isOpen}
        onClose={() => setAlertConfig((p) => ({ ...p, isOpen: false }))}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />
    </>
  );
}
