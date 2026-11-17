'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CurrencyCode, formatMoney } from '@/lib/data';

interface PreferencesContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (amountUsd: number) => string;
  wishlistSlugs: string[];
  toggleWishlist: (tourSlug: string) => void;
  isWishlisted: (tourSlug: string) => boolean;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>('USD');
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>([
    'ceylon-highlands-sigiriya-nine-arch-expedition',
  ]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  useEffect(() => {
    try {
      const savedCurr = localStorage.getItem('tj_currency') as CurrencyCode | null;
      if (savedCurr) setCurrencyState(savedCurr);
      const savedWish = localStorage.getItem('tj_wishlist');
      if (savedWish) setWishlistSlugs(JSON.parse(savedWish));
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setCurrency = (c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem('tj_currency', c);
    } catch {
      // Ignore
    }
  };

  const toggleWishlist = (tourSlug: string) => {
    setWishlistSlugs((prev) => {
      const next = prev.includes(tourSlug)
        ? prev.filter((s) => s !== tourSlug)
        : [...prev, tourSlug];
      try {
        localStorage.setItem('tj_wishlist', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const isWishlisted = (tourSlug: string) => wishlistSlugs.includes(tourSlug);
  const formatPrice = (amountUsd: number) => formatMoney(amountUsd, currency);

  return (
    <PreferencesContext.Provider
      value={{
        currency,
        setCurrency,
        formatPrice,
        wishlistSlugs,
        toggleWishlist,
        isWishlisted,
        isWishlistOpen,
        setIsWishlistOpen,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
