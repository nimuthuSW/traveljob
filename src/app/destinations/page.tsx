import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { DESTINATIONS } from '@/lib/data';

export const metadata: Metadata = {
  title: 'In-Depth Destination Guides & Seasonal Planning Matrices',
  description:
    'Explore TravelJob destination intelligence: best months to visit, visa logistics, daily budgets, and insider regional tips across Sri Lanka, Japan, Italy, and Patagonia.',
};

export default function DestinationsIndexPage() {
  return (
    <div className="section">
      <div className="container">
        <div style={{ maxWidth: '760px', marginBottom: '2.5rem' }}>
          <span className="eyebrow">Destination Intelligence Hubs</span>
          <h1 className="section-title">In-Depth Regional Guides &amp; Seasonal Planners</h1>
          <p className="section-subtitle">
            Every destination hub is maintained by our local expedition curators—complete with
            month-by-month weather and crowd matrices, visa logistics, and direct links to our
            small-group departures.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {DESTINATIONS.map((dest) => (
            <article
              key={dest.id}
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-xl)',
                overflow: 'hidden',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ minHeight: '300px', position: 'relative' }}>
                <img
                  src={dest.heroImage}
                  alt={dest.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
                <span className="eyebrow">
                  {dest.country} • {dest.continent}
                </span>
                <h2 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                  <Link href={`/destinations/${dest.slug}`}>{dest.name}</Link>
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem', fontSize: '0.95rem' }}>
                  {dest.summary}
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.75rem',
                    padding: '1rem',
                    background: 'var(--bg-Warm-stone)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.82rem',
                    marginBottom: '1.35rem',
                  }}
                >
                  <div>
                    <span className="quick-fact-label">Best Window</span>
                    <div style={{ fontWeight: 700, marginTop: '0.15rem' }}>
                      {dest.bestTimeToVisit}
                    </div>
                  </div>
                  <div>
                    <span className="quick-fact-label">Typical Daily Budget</span>
                    <div className="price-num" style={{ marginTop: '0.15rem' }}>
                      {dest.avgDailyBudgetUsd}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <Link href={`/destinations/${dest.slug}`} className="btn btn-ocean btn-sm">
                    Open Full Regional Guide →
                  </Link>
                  <Link
                    href={`/tours?country=${encodeURIComponent(dest.country.split(' ')[0])}`}
                    className="btn btn-outline btn-sm"
                  >
                    View {dest.country} Tours
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
