'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CurrencyCode,
  formatMoney,
  TOURS,
  BLOG_POSTS,
  Tour,
  BlogPost,
} from '@/lib/data';
import {
  HOTELS_CATALOG,
  VEHICLES_CATALOG,
  SPACES_CATALOG,
  EVENTS_CATALOG,
  AURA_DESTINATIONS_CATALOG,
  GALLERY_CATALOG,
  HotelListing,
  VehicleListing,
  SpaceListing,
  EventListing,
  AuraDestinationCard,
  GalleryItem,
} from '@/lib/CatalogListingsData';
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

  // Live Editable Catalog State (synced between Admin Panel & Public Website)
  catalogTours: Tour[];
  setCatalogTours: React.Dispatch<React.SetStateAction<Tour[]>>;
  catalogHotels: HotelListing[];
  setCatalogHotels: React.Dispatch<React.SetStateAction<HotelListing[]>>;
  catalogVehicles: VehicleListing[];
  setCatalogVehicles: React.Dispatch<React.SetStateAction<VehicleListing[]>>;
  catalogSpaces: SpaceListing[];
  setCatalogSpaces: React.Dispatch<React.SetStateAction<SpaceListing[]>>;
  catalogEvents: EventListing[];
  setCatalogEvents: React.Dispatch<React.SetStateAction<EventListing[]>>;
  catalogDestinations: AuraDestinationCard[];
  setCatalogDestinations: React.Dispatch<React.SetStateAction<AuraDestinationCard[]>>;
  catalogGallery: GalleryItem[];
  setCatalogGallery: React.Dispatch<React.SetStateAction<GalleryItem[]>>;
  catalogBlogs: BlogPost[];
  setCatalogBlogs: React.Dispatch<React.SetStateAction<BlogPost[]>>;
  resetCatalogToDefaults: () => Promise<void>;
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

const CATALOG_STORAGE_KEY = 'tj_catalog_v2';

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>('USD');
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>([
    'ceylon-highlands-sigiriya-nine-arch-expedition',
  ]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [currentUser, setCurrentUserState] = useState<UserAccount | null>(DEFAULT_DEMO_USER);

  // Live catalog states initialized with defaults
  const [catalogTours, setCatalogToursState] = useState<Tour[]>(TOURS);
  const [catalogHotels, setCatalogHotelsState] = useState<HotelListing[]>(HOTELS_CATALOG);
  const [catalogVehicles, setCatalogVehiclesState] = useState<VehicleListing[]>(VEHICLES_CATALOG);
  const [catalogSpaces, setCatalogSpacesState] = useState<SpaceListing[]>(SPACES_CATALOG);
  const [catalogEvents, setCatalogEventsState] = useState<EventListing[]>(EVENTS_CATALOG);
  const [catalogDestinations, setCatalogDestinationsState] = useState<AuraDestinationCard[]>(
    AURA_DESTINATIONS_CATALOG
  );
  const [catalogGallery, setCatalogGalleryState] = useState<GalleryItem[]>(GALLERY_CATALOG);
  const [catalogBlogs, setCatalogBlogsState] = useState<BlogPost[]>(BLOG_POSTS);

  const persistCatalogPatch = useCallback(
    (patch: Record<string, unknown>) => {
      try {
        const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
        const existing = raw ? JSON.parse(raw) : {};
        localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify({ ...existing, ...patch }));
      } catch {
        // Ignore storage quota errors
      }
      fetch('/api/admin/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      }).catch(() => {
        // Ignore offline errors
      });
    },
    []
  );

  useEffect(() => {
    try {
      const savedCurr = localStorage.getItem('tj_currency') as CurrencyCode | null;
      if (savedCurr) setCurrencyState(savedCurr);
      const savedWish = localStorage.getItem('tj_wishlist');
      if (savedWish) setWishlistSlugs(JSON.parse(savedWish));
      const savedUser = localStorage.getItem('tj_user');
      if (savedUser) setCurrentUserState(JSON.parse(savedUser));

      const savedCatalog = localStorage.getItem(CATALOG_STORAGE_KEY);
      if (savedCatalog) {
        const parsed = JSON.parse(savedCatalog);
        if (Array.isArray(parsed.tours)) setCatalogToursState(parsed.tours);
        if (Array.isArray(parsed.hotels)) setCatalogHotelsState(parsed.hotels);
        if (Array.isArray(parsed.vehicles)) setCatalogVehiclesState(parsed.vehicles);
        if (Array.isArray(parsed.spaces)) setCatalogSpacesState(parsed.spaces);
        if (Array.isArray(parsed.events)) setCatalogEventsState(parsed.events);
        if (Array.isArray(parsed.destinations)) setCatalogDestinationsState(parsed.destinations);
        if (Array.isArray(parsed.gallery)) setCatalogGalleryState(parsed.gallery);
        if (Array.isArray(parsed.blogs)) setCatalogBlogsState(parsed.blogs);
      }
    } catch {
      // Ignore storage access errors
    }

    // Also hydrate from server catalog store
    fetch('/api/admin/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (Array.isArray(data.tours)) setCatalogToursState(data.tours);
        if (Array.isArray(data.hotels)) setCatalogHotelsState(data.hotels);
        if (Array.isArray(data.vehicles)) setCatalogVehiclesState(data.vehicles);
        if (Array.isArray(data.spaces)) setCatalogSpacesState(data.spaces);
        if (Array.isArray(data.events)) setCatalogEventsState(data.events);
        if (Array.isArray(data.destinations)) setCatalogDestinationsState(data.destinations);
        if (Array.isArray(data.gallery)) setCatalogGalleryState(data.gallery);
        if (Array.isArray(data.blogs)) setCatalogBlogsState(data.blogs);
      })
      .catch(() => {
        // Ignore
      });
  }, []);

  const setCatalogTours: React.Dispatch<React.SetStateAction<Tour[]>> = useCallback(
    (updater) => {
      setCatalogToursState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        persistCatalogPatch({ tours: next });
        return next;
      });
    },
    [persistCatalogPatch]
  );

  const setCatalogHotels: React.Dispatch<React.SetStateAction<HotelListing[]>> = useCallback(
    (updater) => {
      setCatalogHotelsState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        persistCatalogPatch({ hotels: next });
        return next;
      });
    },
    [persistCatalogPatch]
  );

  const setCatalogVehicles: React.Dispatch<React.SetStateAction<VehicleListing[]>> = useCallback(
    (updater) => {
      setCatalogVehiclesState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        persistCatalogPatch({ vehicles: next });
        return next;
      });
    },
    [persistCatalogPatch]
  );

  const setCatalogSpaces: React.Dispatch<React.SetStateAction<SpaceListing[]>> = useCallback(
    (updater) => {
      setCatalogSpacesState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        persistCatalogPatch({ spaces: next });
        return next;
      });
    },
    [persistCatalogPatch]
  );

  const setCatalogEvents: React.Dispatch<React.SetStateAction<EventListing[]>> = useCallback(
    (updater) => {
      setCatalogEventsState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        persistCatalogPatch({ events: next });
        return next;
      });
    },
    [persistCatalogPatch]
  );

  const setCatalogDestinations: React.Dispatch<
    React.SetStateAction<AuraDestinationCard[]>
  > = useCallback(
    (updater) => {
      setCatalogDestinationsState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        persistCatalogPatch({ destinations: next });
        return next;
      });
    },
    [persistCatalogPatch]
  );

  const setCatalogGallery: React.Dispatch<React.SetStateAction<GalleryItem[]>> = useCallback(
    (updater) => {
      setCatalogGalleryState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        persistCatalogPatch({ gallery: next });
        return next;
      });
    },
    [persistCatalogPatch]
  );

  const setCatalogBlogs: React.Dispatch<React.SetStateAction<BlogPost[]>> = useCallback(
    (updater) => {
      setCatalogBlogsState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        persistCatalogPatch({ blogs: next });
        return next;
      });
    },
    [persistCatalogPatch]
  );

  const resetCatalogToDefaults = useCallback(async () => {
    setCatalogToursState(TOURS);
    setCatalogHotelsState(HOTELS_CATALOG);
    setCatalogVehiclesState(VEHICLES_CATALOG);
    setCatalogSpacesState(SPACES_CATALOG);
    setCatalogEventsState(EVENTS_CATALOG);
    setCatalogDestinationsState(AURA_DESTINATIONS_CATALOG);
    setCatalogGalleryState(GALLERY_CATALOG);
    setCatalogBlogsState(BLOG_POSTS);
    try {
      localStorage.removeItem(CATALOG_STORAGE_KEY);
    } catch {
      // Ignore
    }
    await fetch('/api/admin/catalog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reset: true }),
    }).catch(() => {
      // Ignore
    });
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
        catalogTours,
        setCatalogTours,
        catalogHotels,
        setCatalogHotels,
        catalogVehicles,
        setCatalogVehicles,
        catalogSpaces,
        setCatalogSpaces,
        catalogEvents,
        setCatalogEvents,
        catalogDestinations,
        setCatalogDestinations,
        catalogGallery,
        setCatalogGallery,
        catalogBlogs,
        setCatalogBlogs,
        resetCatalogToDefaults,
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
