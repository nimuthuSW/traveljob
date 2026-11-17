'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CurrencyCode, formatMoney } from '@/lib/data';
import type { UserAccount } from '@/lib/auth-store';

interface PreferencesContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (amountUsd: number) => string;
  wishlistSlugs: string[];
  toggleWishlist: (tourSlug: string) => void;
  isWishlisted: (tourSlug: string) => boolean;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  currentUser: UserAccount | null;
  setCurrentUser: (user: UserAccount | null) => void;
  logout: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined);

const DEFAULT_DEMO_USER: UserAccount = {
  id: 'usr-admin-01',
  fullName: 'Nimuthu Jayasinghe',
  email: 'nimuthu@traveljob.com',
  phone: '+94 77 482 9104',
  role: 'SUPER_ADMIN',
  authProvider: 'GOOGLE',
  googleSub: 'google-oauth2|109482910482910',
  emailVerified: true,
  emailVerifiedAt: '2026-10-01T08:00:00Z',
  phoneVerified: true,
  phoneVerifiedAt: '2026-10-01T08:05:00Z',
  createdAt: '2026-10-01T08:00:00Z',
  lastLoginAt: '2026-11-16T22:00:00Z',
};

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>('USD');
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>([
    'ceylon-highlands-sigiriya-nine-arch-expedition',
  ]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [currentUser, setCurrentUserState] = useState<UserAccount | null>(DEFAULT_DEMO_USER);

  useEffect(() => {
    try {
      const savedCurr = localStorage.getItem('tj_currency') as CurrencyCode | null;
      if (savedCurr) setCurrencyState(savedCurr);
      const savedWish = localStorage.getItem('tj_wishlist');
      if (savedWish) setWishlistSlugs(JSON.parse(savedWish));
      const savedUser = localStorage.getItem('tj_user');
      if (savedUser) setCurrentUserState(JSON.parse(savedUser));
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

  const setCurrentUser = (user: UserAccount | null) => {
    setCurrentUserState(user);
    try {
      if (user) {
        localStorage.setItem('tj_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('tj_user');
      }
    } catch {
      // Ignore
    }
  };

  const logout = () => setCurrentUser(null);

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
        currentUser,
        setCurrentUser,
        logout,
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
