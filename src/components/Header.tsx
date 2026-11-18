'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CURRENCIES, CurrencyCode } from '@/lib/data';
import { usePreferences } from '@/context/PreferencesContext';

export function Header() {
  const pathname = usePathname();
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
          <span>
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

          <nav aria-label="Primary Navigation">
            <ul className="nav-links" style={{ gap: '0.1rem', flexWrap: 'nowrap' }}>
              <li>
                <Link
                  href="/"
                  id="nav-link-home"
                  className={`nav-link ${pathname === '/' ? 'active' : ''}`}
                  style={{ padding: '0.4rem 0.5rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/tours"
                  id="nav-link-tours"
                  className={`nav-link ${pathname.startsWith('/tours') ? 'active' : ''}`}
                  style={{ padding: '0.4rem 0.5rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                >
                  Tours
                </Link>
              </li>
              <li>
                <Link
                  href="/hotels"
                  id="nav-link-hotels"
                  className={`nav-link ${pathname.startsWith('/hotels') ? 'active' : ''}`}
                  style={{ padding: '0.4rem 0.5rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                >
                  Hotels
                </Link>
              </li>
              <li>
                <Link
                  href="/vehicles"
                  id="nav-link-vehicles"
                  className={`nav-link ${pathname.startsWith('/vehicles') ? 'active' : ''}`}
                  style={{ padding: '0.4rem 0.5rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                >
                  Vehicles
                </Link>
              </li>
              <li>
                <Link
                  href="/spaces"
                  id="nav-link-spaces"
                  className={`nav-link ${pathname.startsWith('/spaces') ? 'active' : ''}`}
                  style={{ padding: '0.4rem 0.5rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                >
                  Spaces
                </Link>
              </li>
              <li>
                <Link
                  href="/events"
                  id="nav-link-events"
                  className={`nav-link ${pathname.startsWith('/events') ? 'active' : ''}`}
                  style={{ padding: '0.4rem 0.5rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                >
                  Events
                </Link>
              </li>
              <li>
                <Link
                  href="/destinations"
                  id="nav-link-destinations"
                  className={`nav-link ${pathname.startsWith('/destinations') ? 'active' : ''}`}
                  style={{ padding: '0.4rem 0.5rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                >
                  Destinations
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery"
                  id="nav-link-gallery"
                  className={`nav-link ${pathname.startsWith('/gallery') ? 'active' : ''}`}
                  style={{ padding: '0.4rem 0.5rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                >
                  Gallery
                </Link>
              </li>
              <li>
                <Link
                  href="/blogs"
                  id="nav-link-blogs"
                  className={`nav-link ${pathname.startsWith('/blog') ? 'active' : ''}`}
                  style={{ padding: '0.4rem 0.5rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                >
                  Blogs
                </Link>
              </li>
              <li>
                <Link
                  href="/bookings"
                  id="nav-link-bookings"
                  className={`nav-link ${pathname.startsWith('/bookings') ? 'active' : ''}`}
                  style={{ padding: '0.4rem 0.5rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                >
                  Bookings
                </Link>
              </li>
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
              <span>Saved</span>
              <span className="wishlist-count">{wishlistSlugs.length}</span>
            </button>

            <Link
              href="/auth"
              id="header-auth-btn"
              className="wishlist-trigger"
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
          </div>
        </div>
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
