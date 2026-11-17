'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { TOURS } from '@/lib/data';
import { TourCard } from '@/components/TourCard';
import { usePreferences } from '@/context/PreferencesContext';

function ToursCatalogContent() {
  const searchParams = useSearchParams();
  const { formatPrice } = usePreferences();

  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [country, setCountry] = useState(searchParams.get('country') || 'ALL');
  const [tourType, setTourType] = useState(searchParams.get('type') || 'ALL');
  const [difficulty, setDifficulty] = useState(searchParams.get('difficulty') || 'ALL');
  const [maxPriceUsd, setMaxPriceUsd] = useState<number>(2000);
  const [sortBy, setSortBy] = useState<string>('FEATURED');

  const countries = useMemo(
    () => ['ALL', ...Array.from(new Set(TOURS.map((t) => t.country)))],
    []
  );

  const filteredTours = useMemo(() => {
    const list = TOURS.filter((tour) => {
      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        const match =
          tour.title.toLowerCase().includes(q) ||
          tour.subtitle.toLowerCase().includes(q) ||
          tour.country.toLowerCase().includes(q) ||
          tour.region.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (country !== 'ALL' && tour.country !== country) return false;
      if (tourType !== 'ALL' && tour.tourType !== tourType) return false;
      if (difficulty !== 'ALL' && tour.difficulty !== difficulty) return false;
      if (tour.basePriceUsd > maxPriceUsd) return false;
      return true;
    });

    if (sortBy === 'PRICE_ASC') {
      list.sort((a, b) => a.basePriceUsd - b.basePriceUsd);
    } else if (sortBy === 'PRICE_DESC') {
      list.sort((a, b) => b.basePriceUsd - a.basePriceUsd);
    } else if (sortBy === 'RATING') {
      list.sort((a, b) => b.ratingAvg - a.ratingAvg);
    } else if (sortBy === 'DURATION') {
      list.sort((a, b) => b.durationDays - a.durationDays);
    }
    return list;
  }, [keyword, country, tourType, difficulty, maxPriceUsd, sortBy]);

  const resetFilters = () => {
    setKeyword('');
    setCountry('ALL');
    setTourType('ALL');
    setDifficulty('ALL');
    setMaxPriceUsd(2000);
    setSortBy('FEATURED');
  };

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom: '2rem' }}>
          <span className="eyebrow">Curated Experiences Catalog</span>
          <h1 className="section-title">Explore All Small-Group Tours &amp; Expeditions</h1>
          <p className="section-subtitle">
            Filter by country, pace, duration, or budget. Every departure includes guaranteed seat
            locks, licensed local specialists, and transparent pricing.
          </p>
        </div>

        {/* FACETED FILTER PANEL */}
        <div
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem',
            marginBottom: '2.25rem',
            boxShadow: 'var(--shadow-xs)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
              alignItems: 'end',
            }}
          >
            <div>
              <label htmlFor="filter-keyword" className="form-label">
                Search Keyword or Region
              </label>
              <input
                id="filter-keyword"
                type="text"
                className="form-input"
                placeholder="e.g., Sigiriya, Kyoto, Glacier..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="filter-country" className="form-label">
                Destination Country
              </label>
              <select
                id="filter-country"
                className="form-select"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c === 'ALL' ? 'All Countries (6)' : c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-type" className="form-label">
                Trip Style &amp; Length
              </label>
              <select
                id="filter-type"
                className="form-select"
                value={tourType}
                onChange={(e) => setTourType(e.target.value)}
              >
                <option value="ALL">All Trip Styles</option>
                <option value="MULTI_DAY">Multi-Day Expeditions (5–7 Days)</option>
                <option value="WEEKEND_ESCAPE">Weekend Escapes (3–4 Days)</option>
                <option value="DAY_TOUR">Full-Day Cultural Walks (1 Day)</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-difficulty" className="form-label">
                Physical Pace
              </label>
              <select
                id="filter-difficulty"
                className="form-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="ALL">Any Pace</option>
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Challenging">Challenging</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-max-price" className="form-label">
                Max Price: <span className="price-num">{formatPrice(maxPriceUsd)}</span>
              </label>
              <input
                id="filter-max-price"
                type="range"
                min={150}
                max={2000}
                step={50}
                value={maxPriceUsd}
                onChange={(e) => setMaxPriceUsd(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-ocean)', cursor: 'pointer' }}
              />
            </div>

            <div>
              <label htmlFor="filter-sort" className="form-label">
                Sort By
              </label>
              <select
                id="filter-sort"
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="FEATURED">Curator’s Featured</option>
                <option value="PRICE_ASC">Price: Low to High</option>
                <option value="PRICE_DESC">Price: High to Low</option>
                <option value="RATING">Highest Traveler Rating</option>
                <option value="DURATION">Duration: Longest First</option>
              </select>
            </div>
          </div>

          <div
            style={{
              marginTop: '1rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              fontSize: '0.88rem',
            }}
          >
            <span>
              Showing <strong>{filteredTours.length}</strong> of <strong>{TOURS.length}</strong>{' '}
              verified experiences
            </span>
            <button
              type="button"
              id="reset-tour-filters-btn"
              className="btn btn-outline btn-sm"
              onClick={resetFilters}
            >
              Reset All Filters
            </button>
          </div>
        </div>

        {filteredTours.length === 0 ? (
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: '3.5rem 1.5rem',
              textAlign: 'center',
            }}
          >
            <h2 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>
              No tours match those exact filters
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Try raising your max price slider or clearing the destination filter.
            </p>
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              Show All 6 Curated Tours
            </button>
          </div>
        ) : (
          <div className="tours-grid">
            {filteredTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ToursCatalogPage() {
  return (
    <Suspense fallback={<div className="container section">Loading curated tours...</div>}>
      <ToursCatalogContent />
    </Suspense>
  );
}
