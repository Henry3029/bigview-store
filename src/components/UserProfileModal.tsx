'use client';

import React from 'react';
import {
  ShoppingBag,
  Wallet,
  Star,
  Clock,
  MapPin,
  Headphones,
  Settings,
  ArrowRight,
  LogOut,
} from 'lucide-react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserProfileModal({
  isOpen,
  onClose,
}: UserProfileModalProps) {
  const {
    isCustomer,
    isOwner,
    customerAccount,
    ownerAccount,
    setIsCustomer,
    setIsOwner,
  } = useStore();

  if (!isOpen) return null;

  const activeAccount = isCustomer
    ? customerAccount
    : isOwner
    ? ownerAccount
    : null;

  const displayName = activeAccount
    ? isOwner
      ? activeAccount.name || activeAccount.storeName || activeAccount.email
      : activeAccount.name || activeAccount.email
    : '';

  const userInitial = displayName
    ? displayName.trim().charAt(0).toUpperCase()
    : 'U';

  const handleLogout = () => {
    setIsCustomer(false);
    setIsOwner(false);
    try {
      window.localStorage.removeItem('bigview_customer_session');
    } catch (err) {
      console.error('Failed to clear customer session:', err);
    }
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-transparent"
      />

      {/* Outer positioning */}
      <div className="fixed top-[48px] inset-x-0 z-50 flex justify-end px-3 sm:px-4 pointer-events-none animate-in fade-in zoom-in-95 duration-150">
        {/* Click-stop wrapper */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[310px] mr-1 pointer-events-auto shadow-2xl"
        >
          {/* Caret Pointer */}
          <div className="absolute -top-2 right-[30px] w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[8px] border-b-skin-card z-10" />

          {/* MAIN MODAL BOX */}
          <div className="bg-skin-card border border-skin-base/40 shadow-2xl rounded-xl p-4 flex flex-col gap-3.5 text-skin-base max-h-[80vh] overflow-y-auto">
            {/* Auth Header / Sign In Link */}
            {activeAccount ? (
              <div className="bg-skin-base border border-skin-base/40 rounded-xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#48BB78] text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">
                  {userInitial}
                </div>
                <div className="min-w-0 text-left">
                  <p className="text-[10px] uppercase font-extrabold tracking-wider text-skin-muted">
                    {isOwner ? 'Store Owner' : 'Customer Account'}
                  </p>
                  <p className="text-xs font-bold truncate text-skin-base">
                    {displayName}
                  </p>
                  {activeAccount.email && displayName !== activeAccount.email && (
                    <p className="text-[11px] truncate text-skin-muted">
                      {activeAccount.email}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <Link
                href="/login/customer"
                onClick={onClose}
                className="w-full bg-brand-yellow hover:bg-[#e5be28] active:bg-[#d4ae1a] focus-visible:bg-[#e5be28] text-black font-extrabold py-2.5 rounded-full hover:opacity-95 transition shadow-sm text-sm flex items-center justify-center gap-2 text-center"
              >
                <span>SIGN IN / REGISTER</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            {/* Orders & Credit Balance */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex flex-col items-center text-center cursor-pointer group"
              >
                <div className="p-2.5 rounded-full bg-skin-base text-brand-yellow shadow-xs mb-1.5 group-hover:scale-105 transition">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <span className="font-bold text-xs text-skin-base">
                  Your Orders
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex flex-col items-center text-center cursor-pointer group"
              >
                <div className="p-2.5 rounded-full bg-skin-base text-brand-yellow shadow-xs mb-1.5 group-hover:scale-105 transition">
                  <Wallet className="w-5 h-5" />
                </div>
                <span className="font-bold text-xs text-skin-base">
                  Credit Balance
                </span>
              </button>
            </div>

            {/* Bottom Vertical List */}
            <div className="flex flex-col gap-0.5 pt-1 border-t border-skin-base/30">
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-3 p-2 rounded-lg text-xs font-semibold text-skin-base border-b border-skin-base/20 hover:bg-skin-base/50 transition text-left"
              >
                <Star className="w-3.5 h-3.5 text-brand-yellow shrink-0" />
                <span>Your Reviews</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-3 p-2 rounded-lg text-xs font-semibold text-skin-base border-b border-skin-base/20 hover:bg-skin-base/50 transition text-left"
              >
                <Clock className="w-3.5 h-3.5 text-skin-muted shrink-0" />
                <span>Browsing History</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-3 p-2 rounded-lg text-xs font-semibold text-skin-base border-b border-skin-base/20 hover:bg-skin-base/50 transition text-left"
              >
                <MapPin className="w-3.5 h-3.5 text-skin-muted shrink-0" />
                <span>Delivery / Pickup Address</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-3 p-2 rounded-lg text-xs font-semibold text-skin-base border-b border-skin-base/20 hover:bg-skin-base/50 transition text-left"
              >
                <Headphones className="w-3.5 h-3.5 text-skin-muted shrink-0" />
                <span>Customer Support</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-3 p-2 rounded-lg text-xs font-semibold text-skin-base hover:bg-skin-base/50 transition text-left"
              >
                <Settings className="w-3.5 h-3.5 text-skin-muted shrink-0" />
                <span>Settings</span>
              </button>

              {activeAccount && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-3 p-2 mt-1 rounded-lg text-xs font-bold text-red-500 border-t border-skin-base/30 hover:bg-red-500/10 transition text-left"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
