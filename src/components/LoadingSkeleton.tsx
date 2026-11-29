'use client';

import React from 'react';
import { Menu, User } from 'lucide-react';
import Spinner from '@/components/Spinner';

export default function LoadingSkeleton() {
  return (
    <div className="min-h-screen w-full bg-skin-base text-skin-base relative">
      {/* Header Skeleton */}
      <header className="fixed top-0 right-0 left-0 z-30 h-16 bg-skin-base border-b border-skin-base/20 px-4 flex items-center justify-between">
        {/* Far-left hamburger icon + Bigview label */}
        <div className="flex items-center gap-3 min-w-0">
          <Menu className="w-5 h-5 text-skin-base shrink-0" />
          <h2 className="text-base sm:text-lg font-black tracking-tight text-[#D4AF37] truncate">
            Bigview Store
          </h2>
        </div>

        {/* Far-right profile icon */}
        <div className="flex items-center shrink-0">
          <User className="w-5 h-5 text-skin-base" />
        </div>
      </header>

      {/* Centered Spinner with themed surface & right-side Loading... text */}
      <main className="min-h-screen flex items-center justify-center pt-16 px-4">
        <div className="inline-flex items-center gap-2 bg-skin-base text-skin-base px-3.5 py-2 rounded-lg shadow-sm">
          <Spinner className="w-12 h-12 text-brand-yellow" label="Loading..." />
          <span className="text-xs font-semibold">Loading...</span>
        </div>
      </main>
    </div>
  );
}
