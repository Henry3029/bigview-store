'use client';

import React, { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { calculateDiscount } from '@/lib/pricing';
import { ShoppingBag, CheckCircle } from 'lucide-react';
import CustomerAuthModal from '@/components/CustomerAuthModal';
import CartDrawer from '@/components/CartDrawer';
import BottomAlert from '@/components/BottomAlert';
import { UserAccount } from '@/types';

interface StorefrontProps {
  searchQuery?: string;
}

type CategoryTab = 'all' | 'building-materials' | 'household-tools';

export default function Storefront({ searchQuery = '' }: StorefrontProps) {
  const { store, items, cart, addToCart, placeOrder } = useStore();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showCustomerAuthModal, setShowCustomerAuthModal] = useState(false);
  const [currentCustomer, setCurrentCustomer] = useState<UserAccount | null>(
    null
  );
  const [lastOrderPin, setLastOrderPin] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<CategoryTab>('all');

  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'success' as 'success' | 'error' | 'info',
  });

  // Filter items based on active tab and search query
  const filteredItems = items.filter((item) => {
    const categoryLower = item.category.toLowerCase();

    const matchesTab =
      activeTab === 'all'
        ? true
        : activeTab === 'building-materials'
        ? categoryLower.includes('building') ||
          categoryLower.includes('material')
        : categoryLower.includes('tool') ||
          categoryLower.includes('household');

    const matchesSearch =
      searchQuery === '' ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      categoryLower.includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const handleCheckout = async (phone: string) => {
    if (!currentCustomer) return;
    const order = await placeOrder(currentCustomer.name || currentCustomer.email, phone);
    setLastOrderPin(order.verificationPin);
    setIsCartOpen(false);
  };

  // 1 item -> 1 column; 2+ items -> 2 columns
  const gridColumnClass =
    filteredItems.length <= 1 ? 'grid-cols-1' : 'grid-cols-2';

  return (
    <div className="min-h-screen pb-20">
      {/* Store Banner */}
      <div className="relative h-36 sm:h-48 w-full bg-skin-card border-b border-skin-base overflow-hidden">
        <img
          src={store.bannerUrl}
          alt={store.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />

        {/* Profile Box & Store Name inside Banner */}
        <div className="absolute bottom-3 left-4 sm:left-8 flex items-center gap-3 sm:gap-4">
          <img
            src={store.profileUrl}
            alt="Store Owner"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-white object-cover shadow-2xl bg-skin-card"
          />
          <div className="text-white">
            <h1 className="text-xl sm:text-2xl font-black drop-shadow-md tracking-tight">
              {store.name}
            </h1>
            <p className="text-xs text-gray-200 font-medium">
              Official Vendor Store
            </p>
          </div>
        </div>
      </div>

      {/* Category Tabs: All, Building Materials, Household Tools */}
      <div className="flex items-center gap-6 border-b border-skin-base/20 px-4 mt-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`pb-2.5 text-sm sm:text-base font-bold transition-all relative whitespace-nowrap ${
            activeTab === 'all'
              ? 'text-skin-base font-black'
              : 'text-skin-muted hover:text-skin-base'
          }`}
        >
          All
          {activeTab === 'all' && (
            <span className="absolute bottom-0 left-0 w-full h-[4px] bg-brand-yellow rounded-full" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('building-materials')}
          className={`pb-2.5 text-sm sm:text-base font-bold transition-all relative whitespace-nowrap ${
            activeTab === 'building-materials'
              ? 'text-skin-base font-black'
              : 'text-skin-muted hover:text-skin-base'
          }`}
        >
          Building Materials
          {activeTab === 'building-materials' && (
            <span className="absolute bottom-0 left-0 w-full h-[4px] bg-brand-yellow rounded-full" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('household-tools')}
          className={`pb-2.5 text-sm sm:text-base font-bold transition-all relative whitespace-nowrap ${
            activeTab === 'household-tools'
              ? 'text-skin-base font-black'
              : 'text-skin-muted hover:text-skin-base'
          }`}
        >
          Household Tools
          {activeTab === 'household-tools' && (
            <span className="absolute bottom-0 left-0 w-full h-[4px] bg-brand-yellow rounded-full" />
          )}
        </button>
      </div>

      {/* Dynamic Section Heading */}
      <div className="px-4 py-3 max-w-6xl mx-auto">
        {activeTab === 'all' && (
          <div className="animate-in fade-in duration-200">
            <h3 className="font-bold text-lg text-skin-base mb-1">
              All Store Items
            </h3>
            <p className="text-xs text-skin-muted">
              Browse every item available in {store.name} across all categories.
            </p>
          </div>
        )}

        {activeTab === 'building-materials' && (
          <div className="animate-in fade-in duration-200">
            <h3 className="font-bold text-lg text-skin-base mb-1">
              Building Materials Catalog
            </h3>
            <p className="text-xs text-skin-muted">
              Explore cement, iron rods, roofing sheets, and heavy-duty
              construction supplies here.
            </p>
          </div>
        )}

        {activeTab === 'household-tools' && (
          <div className="animate-in fade-in duration-200">
            <h3 className="font-bold text-lg text-skin-base mb-1">
              Household Tools Catalog
            </h3>
            <p className="text-xs text-skin-muted">
              Explore hammers, drills, screwdrivers, and everyday home
              maintenance tools here.
            </p>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 mt-4">
        {/* Success Banner for Last Order PIN */}
        {lastOrderPin && (
          <div className="bg-emerald-500/10 border border-emerald-500 text-emerald-700 dark:text-emerald-300 p-6 rounded-2xl mb-8 text-center">
            <CheckCircle className="w-12 h-12 mx-auto mb-2 text-emerald-500" />
            <h3 className="text-lg font-bold">Order Placed Successfully!</h3>
            <p className="text-sm mb-3">
              Show this 6-digit Verification PIN to collect your items:
            </p>
            <div className="text-3xl font-mono font-black tracking-widest bg-skin-card py-3 px-6 rounded-xl inline-block border border-emerald-500/30">
              {lastOrderPin}
            </div>
            <button
              type="button"
              onClick={() => setLastOrderPin(null)}
              className="block mx-auto mt-4 text-xs underline text-skin-muted hover:text-skin-base"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Item Grid */}
        <h2 className="text-xl font-bold mb-4">
          Available Items ({filteredItems.length})
        </h2>

        {filteredItems.length === 0 ? (
          <p className="text-skin-muted text-center py-12">
            No items found matching your selection or search.
          </p>
        ) : (
          <div className={`grid ${gridColumnClass} gap-4 sm:gap-6`}>
            {filteredItems.map((item, idx) => {
              const pricing = calculateDiscount(item.price);
              return (
                <div
                  key={item.id || item._id || `item-${idx}`}
                  className="bg-skin-card border border-skin-base rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                >
                  {/* Clean Image Container (Top-right category badge removed) */}
                  <div className="h-44 sm:h-48 w-full bg-skin-base overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-105 transition duration-300"
                    />
                  </div>

                  <div className="p-4 flex flex-col flex-grow">
                    <h3 className="font-bold text-sm sm:text-base mb-2 line-clamp-1">
                      {item.name}
                    </h3>

                    <div className="mt-auto pt-2 flex flex-wrap items-baseline gap-2 mb-4">
                      <span className="text-lg sm:text-xl font-black text-brand-yellow">
                        ₦{pricing.finalPrice.toLocaleString()}
                      </span>
                      <span className="text-xs sm:text-sm line-through text-skin-muted">
                        ₦{pricing.originalPrice.toLocaleString()}
                      </span>
                      <span className="text-[11px] bg-brand-yellow/20 text-brand-yellow px-1.5 py-0.5 rounded font-bold">
                        -₦{pricing.discountAmount} app discount
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      className="w-full bg-brand-yellow hover:bg-[#e5be28] active:bg-[#d4ae1a] text-black font-bold py-2.5 rounded-xl transition-colors text-xs sm:text-sm"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        currentCustomer={currentCustomer}
        onRequireAuth={() => {
          setIsCartOpen(false);
          setShowCustomerAuthModal(true);
        }}
        onCheckout={handleCheckout}
      />

      {/* Customer Auth Modal */}
      <CustomerAuthModal
        isOpen={showCustomerAuthModal}
        onClose={() => setShowCustomerAuthModal(false)}
        onSuccess={(userData) => {
          setCurrentCustomer(userData);
          setShowCustomerAuthModal(false);
          setIsCartOpen(true);
          setAlertConfig({
            isOpen: true,
            title: 'Welcome!',
            message: `Signed in as ${userData.name || userData.email}. You can complete your checkout.`,
            type: 'success',
          });
        }}
      />

      <BottomAlert
        isOpen={alertConfig.isOpen}
        onClose={() => setAlertConfig((prev) => ({ ...prev, isOpen: false }))}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />
    </div>
  );
}
// testing