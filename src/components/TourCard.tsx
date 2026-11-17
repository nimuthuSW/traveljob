'use client';

import React from 'react';
import Link from 'next/link';
import { Tour } from '@/lib/data';
import { usePreferences } from '@/context/PreferencesContext';

export function TourCard({ tour }: { tour: Tour }) {
  const { formatPrice, isWishlisted, toggleWishlist } = usePreferences();
  const saved = isWishlisted(tour.slug);

  const packageType = tour.packageStyle || (tour.tourType === 'MULTI_DAY' ? 'Tailor Made' : 'Day Tour');
  const cities =
    tour.citiesVisited && tour.citiesVisited.length > 0
      ? tour.citiesVisited
      : Array.from(new Set(tour.itinerary.map((d) => d.cityName || d.location.split('→')[0].trim())));
  const themes =
    tour.tourThemes && tour.tourThemes.length > 0
      ? tour.tourThemes
      : [tour.category.split('&')[0].trim(), 'Culture', 'Nature'];

  const countrySlug = tour.country.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const primaryHref =
    tour.slug === 'tour-package-14'
      ? `/tours/${countrySlug}/${tour.slug}`
      : `/tours/${tour.slug}`;

  return (
    <article className="tour-card" id={`tour-card-${tour.slug}`}>
      <div className="tour-card-media">
        <Link href={primaryHref} aria-label={tour.title}>
          <img src={tour.heroImage} alt={tour.title} className="tour-card-img" loading="lazy" />
        </Link>

        <div className="tour-card-top-badges">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-start' }}>
            <span className="badge-tag">{packageType}</span>
            {tour.depositPercentage < 100 && (
              <span className="badge-deposit">{tour.depositPercentage}% Deposit Option</span>
            )}
          </div>

          <button
            type="button"
            id={`wishlist-toggle-${tour.slug}`}
            className={`wishlist-btn ${saved ? 'saved' : ''}`}
            onClick={() => toggleWishlist(tour.slug)}
            aria-label={saved ? 'Remove from saved wishlist' : 'Save tour to wishlist'}
            title={saved ? 'Saved in shortlist' : 'Save to shortlist'}
          >
            {saved ? '♥' : '♡'}
          </button>
        </div>
      </div>

      <div className="tour-card-body">
        <div className="tour-card-meta">
          <span className="tour-meta-location">
            {tour.country} • {tour.durationLabel}
          </span>
          <span className="tour-rating-pill">
            <span className="star-gold">★</span> {tour.ratingAvg.toFixed(2)}{' '}
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
              ({tour.reviewCount})
            </span>
          </span>
        </div>

        <h3 className="tour-card-title">
          <Link href={primaryHref}>{tour.title}</Link>
        </h3>

        <p className="tour-card-subtitle">{tour.subtitle}</p>

        {/* CITIES VISITED ROW (OLANKA STYLE) */}
        <div
          style={{
            fontSize: '0.78rem',
            color: 'var(--text-secondary)',
            background: 'var(--bg-canvas)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.45rem 0.65rem',
            marginBottom: '0.75rem',
          }}
        >
          <strong style={{ color: 'var(--color-ocean)' }}>{cities.length} Cities:</strong>{' '}
          {cities.slice(0, 4).join(', ')}
          {cities.length > 4 ? ` +${cities.length - 4} more` : ''}
        </div>

        {/* TOUR THEME CHIPS */}
        <div className="tour-specs-row">
          {themes.slice(0, 4).map((theme) => (
            <span key={theme} className="spec-chip">
              {theme}
            </span>
          ))}
          {tour.suitableFor && (
            <span
              className="spec-chip"
              style={{
                background: 'var(--color-ocean-soft)',
                color: 'var(--color-ocean)',
              }}
            >
              {tour.suitableFor}
            </span>
          )}
        </div>

        <div className="tour-card-footer">
          <div>
            <span className="price-block-label">Starting From</span>
            <span className="price-block-value">{formatPrice(tour.basePriceUsd)}</span>
            <span className="price-block-sub">Per Person • {packageType}</span>
          </div>

          <Link
            href={primaryHref}
            id={`explore-tour-${tour.slug}`}
            className="btn btn-ocean btn-sm"
          >
            View Package →
          </Link>
        </div>
      </div>
    </article>
  );
}
