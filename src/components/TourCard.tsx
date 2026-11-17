'use client';

import React from 'react';
import Link from 'next/link';
import { Tour } from '@/lib/data';
import { usePreferences } from '@/context/PreferencesContext';

export function TourCard({ tour }: { tour: Tour }) {
  const { formatPrice, isWishlisted, toggleWishlist } = usePreferences();
  const saved = isWishlisted(tour.slug);

  const nextDeparture = tour.departures[0];
  const remainingSeats = nextDeparture
    ? nextDeparture.totalCapacity - nextDeparture.bookedSeats - nextDeparture.heldSeats
    : 4;

  return (
    <article className="tour-card" id={`tour-card-${tour.slug}`}>
      <div className="tour-card-media">
        <Link href={`/tours/${tour.slug}`} aria-label={tour.title}>
          <img src={tour.heroImage} alt={tour.title} className="tour-card-img" loading="lazy" />
        </Link>

        <div className="tour-card-top-badges">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'flex-start' }}>
            {tour.featuredBadge && <span className="badge-tag">{tour.featuredBadge}</span>}
            {tour.depositPercentage < 100 && (
              <span className="badge-deposit">Reserve with {tour.depositPercentage}% Deposit</span>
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
            {tour.country} • {tour.region}
          </span>
          <span className="tour-rating-pill">
            <span className="star-gold">★</span> {tour.ratingAvg.toFixed(2)}{' '}
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
              ({tour.reviewCount})
            </span>
          </span>
        </div>

        <h3 className="tour-card-title">
          <Link href={`/tours/${tour.slug}`}>{tour.title}</Link>
        </h3>

        <p className="tour-card-subtitle">{tour.subtitle}</p>

        <div className="tour-specs-row">
          <span className="spec-chip">⏱ {tour.durationLabel}</span>
          <span className="spec-chip">⛰ {tour.difficulty}</span>
          <span className="spec-chip">👥 Max {tour.maxGroupSize} guests</span>
          {remainingSeats <= 4 && (
            <span
              className="spec-chip"
              style={{
                background: 'var(--color-coral-soft)',
                color: 'var(--color-coral-hover)',
              }}
            >
              🔥 {remainingSeats} spots left on {nextDeparture.startDate}
            </span>
          )}
        </div>

        <div className="tour-card-footer">
          <div>
            <span className="price-block-label">From per adult</span>
            <span className="price-block-value">{formatPrice(tour.basePriceUsd)}</span>
            <span className="price-block-sub">
              ✓ {tour.freeCancellationHours}h free cancellation
            </span>
          </div>

          <Link
            href={`/tours/${tour.slug}`}
            id={`explore-tour-${tour.slug}`}
            className="btn btn-ocean btn-sm"
          >
            Explore Tour →
          </Link>
        </div>
      </div>
    </article>
  );
}
