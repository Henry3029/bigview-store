'use client';

import React from 'react';
import Spinner from '@/components/Spinner';

export default function LoadingSkeleton() {
  return (
    <div className="min-h-screen w-full bg-skin-base text-skin-base relative">
      {/* Header Skeleton */}
      <header className="fixed top-0 right-0 left-0 z-30 h-16 bg-skin-base border-b border-skin-base/20 px-4 flex items-center justify-between">
        <div className="h-5 w-32 rounded-md bg-skin-card animate-pulse" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-skin-card animate-pulse" />
          <div className="h-8 w-20 rounded-full bg-skin-card animate-pulse" />
        </div>
      </header>

      {/* Centered Spinner */}
      <main className="min-h-screen flex items-center justify-center pt-16 px-4">
        <Spinner className="w-7 h-7 text-brand-yellow" label="Loading..." />
      </main>
    </div>
  );
}
