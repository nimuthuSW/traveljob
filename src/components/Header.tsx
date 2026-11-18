'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CURRENCIES, CurrencyCode } from '@/lib/data';
import { usePreferences } from '@/context/PreferencesContext';

const NAV_ITEMS = [
  { href: '/', label: 'Home', id: 'nav-link-home', match: (p: string) => p === '/' },
  { href: '/tours', label: 'Tours', id: 'nav-link-tours', match: (p: string) => p.startsWith('/tours') },
  { href: '/hotels', label: 'Hotels', id: 'nav-link-hotels', match: (p: string) => p.startsWith('/hotels') },
  { href: '/vehicles', label: 'Vehicles', id: 'nav-link-vehicles', match: (p: string) => p.startsWith('/vehicles') },
  { href: '/spaces', label: 'Spaces', id: 'nav-link-spaces', match: (p: string) => p.startsWith('/spaces') },
  { href: '/events', label: 'Events', id: 'nav-link-events', match: (p: string) => p.startsWith('/events') },
  {
    href: '/destinations',
    label: 'Destinations',
    id: 'nav-link-destinations',
    match: (p: string) => p.startsWith('/destinations'),
  },
  { href: '/gallery', label: 'Gallery', id: 'nav-link-gallery', match: (p: string) => p.startsWith('/gallery') },
  { href: '/blogs', label: 'Blogs', id: 'nav-link-blogs', match: (p: string) => p.startsWith('/blog') },
  { href: '/bookings', label: 'Bookings', id: 'nav-link-bookings', match: (p: string) => p.startsWith('/bookings') },
];

export function Header() {
  const pathname = usePathname() || '/';
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const {
    currency,
    setCurrency,
    formatPrice,
    wishlistSlugs,
    toggleWishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    currentUser,
    catalogTours: TOURS,
  } = usePreferences();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const wishlistedTours = TOURS.filter((t) => wishlistSlugs.includes(t.slug));
  const fullyVerified = Boolean(currentUser?.emailVerified && currentUser?.phoneVerified);

  // Do not render public customer header on the secret admin console route
  if (pathname?.startsWith('/ops-console-tj9x8k')) {
    return null;
  }

  return (
    <>
      <header className="site-header" id="site-header">
        <div className="topbar-announcement">
          <span>
            Direct-Booking Advantage: Reserve any multi-day expedition with a{' '}
            <strong>25% Deposit</strong> &amp; 72-hour free cancellation.
          </span>
          <span className="topbar-promo-pill">
            Use Founder Code <span className="topbar-code">WANDERLUST10</span> for 10% off
          </span>
        </div>

        <div className="container nav-inner">
          <Link href="/" className="brand-logo-link" id="nav-brand-logo">
            <img
              src="/brand/logo.svg"
              alt="TravelJob — Your Next Adventure Starts Here"
              className="brand-logo-img"
            />
          </Link>

          <nav aria-label="Primary Navigation" className="desktop-nav">
            <ul className="nav-links" style={{ gap: '0.1rem', flexWrap: 'nowrap' }}>
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    id={item.id}
                    className={`nav-link ${item.match(pathname) ? 'active' : ''}`}
                    style={{ padding: '0.4rem 0.5rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-actions">
            <label htmlFor="currency-selector" style={{ position: 'absolute', left: '-9999px' }}>
              Select Currency
            </label>
            <select
              id="currency-selector"
              className="currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              aria-label="Currency selector"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              id="wishlist-drawer-trigger"
              className="wishlist-trigger"
              onClick={() => setIsWishlistOpen(true)}
              aria-label="Open saved tours wishlist"
            >
              <span aria-hidden="true" style={{ color: 'var(--color-coral)' }}>
                ♥
              </span>
              <span className="hide-on-xs">Saved</span>
              <span className="wishlist-count">{wishlistSlugs.length}</span>
            </button>

            <Link
              href="/auth"
              id="header-auth-btn"
              className="wishlist-trigger hide-on-mobile-nav"
              style={{
                borderColor: fullyVerified ? 'var(--color-pine)' : 'var(--color-ocean)',
                background: fullyVerified ? 'var(--color-pine-soft)' : 'var(--bg-surface)',
              }}
            >
              {currentUser ? (
                <>
                  <span
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      background: 'var(--color-ocean)',
                      color: '#fff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                    }}
                  >
                    {currentUser.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span>{currentUser.fullName.split(' ')[0]}</span>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: fullyVerified ? 'var(--color-pine)' : 'var(--color-coral)',
                    }}
                  >
                    {fullyVerified ? '✓ Verified' : '• Verify OTP'}
                  </span>
                </>
              ) : (
                <>
                  <span>G</span>
                  <span>Sign In / Verify</span>
                </>
              )}
            </Link>

            <button
              type="button"
              id="mobile-menu-toggle-btn"
              className="mobile-menu-btn"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>
                {isMobileMenuOpen ? '✕' : '☰'}
              </span>
              <span className="hide-on-xs" style={{ fontSize: '0.78rem', fontWeight: 800 }}>
                {isMobileMenuOpen ? 'Close' : 'Menu'}
              </span>
            </button>
          </div>
        </div>

        {/* MOBILE & TABLET NAVIGATION DRAWER */}
        {isMobileMenuOpen && (
          <div className="mobile-nav-drawer" role="region" aria-label="Mobile Navigation Menu">
            <div className="container">
              <div className="mobile-nav-grid">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`mobile-nav-item ${item.match(pathname) ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <span>{item.label}</span>
                    <span style={{ fontSize: '0.8rem', opacity: 0.65 }}>→</span>
                  </Link>
                ))}
              </div>

              <div className="mobile-nav-footer">
                <Link
                  href="/auth"
                  className="btn btn-ocean btn-sm"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {currentUser
                    ? `${currentUser.fullName.split(' ')[0]} (${fullyVerified ? '✓ Verified' : 'Verify OTP'})`
                    : 'G • Sign In / Verify Account'}
                </Link>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsWishlistOpen(true);
                  }}
                >
                  ♥ Saved ({wishlistSlugs.length})
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {isWishlistOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setIsWishlistOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Saved Adventures Wishlist"
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '1rem',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: '1.25rem',
              }}
            >
              <div>
                <span className="eyebrow" style={{ marginBottom: '0.2rem' }}>
                  Trip Shortlist
                </span>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                  Saved Adventures ({wishlistedTours.length})
                </h2>
              </div>
              <button
                type="button"
                id="close-wishlist-drawer"
                className="btn btn-outline btn-sm"
                onClick={() => setIsWishlistOpen(false)}
              >
                Close ✕
              </button>
            </div>

            {wishlistedTours.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-secondary)' }}>
                <p style={{ marginBottom: '1rem' }}>
                  You haven’t saved any tours yet. Click the heart icon on any tour to compare dates and itineraries.
                </p>
                <Link
                  href="/tours"
                  className="btn btn-ocean btn-sm"
                  onClick={() => setIsWishlistOpen(false)}
                >
                  Browse Curated Tours
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {wishlistedTours.map((tour) => (
                  <div
                    key={tour.id}
                    style={{
                      display: 'flex',
                      gap: '0.9rem',
                      padding: '0.85rem',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-canvas)',
                    }}
                  >
                    <img
                      src={tour.heroImage}
                      alt={tour.title}
                      style={{
                        width: '88px',
                        height: '88px',
                        objectFit: 'cover',
                        borderRadius: 'var(--radius-sm)',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: 'var(--color-ocean)',
                          textTransform: 'uppercase',
                        }}
                      >
                        {tour.country} • {tour.durationLabel}
                      </span>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0.2rem 0 0.45rem' }}>
                        <Link
                          href={`/tours/${tour.slug}`}
                          onClick={() => setIsWishlistOpen(false)}
                        >
                          {tour.title}
                        </Link>
                      </h3>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span className="price-num" style={{ fontSize: '0.95rem' }}>
                          {formatPrice(tour.basePriceUsd)}
                        </span>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <Link
                            href={`/tours/${tour.slug}`}
                            className="btn btn-primary btn-sm"
                            style={{ padding: '0.3rem 0.65rem', fontSize: '0.76rem' }}
                            onClick={() => setIsWishlistOpen(false)}
                          >
                            View Dates
                          </Link>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.3rem 0.55rem', fontSize: '0.76rem' }}
                            onClick={() => toggleWishlist(tour.slug)}
                            title="Remove from Saved"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
