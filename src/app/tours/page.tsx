'use client';

import React, { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { TOURS } from '@/lib/data';
import { TourCard } from '@/components/TourCard';
import { usePreferences } from '@/context/PreferencesContext';

const DURATION_BUCKETS = [
  { id: '1-3', label: '1-3 Days', min: 1, max: 3 },
  { id: '4-6', label: '4-6 Days', min: 4, max: 6 },
  { id: '7-9', label: '7-9 Days', min: 7, max: 9 },
  { id: '10-12', label: '10-12 Days', min: 10, max: 12 },
  { id: '13+', label: '13+ Days', min: 13, max: 99 },
];

const TOUR_TYPES = ['Tailor Made', 'Small Group', 'Private Chauffeur', 'Group', 'Solo'];
const TOUR_CATEGORIES = ['Beach', 'Mountain', 'Culture', 'Wildlife', 'History', 'City Tours', 'Nature', 'Luxury'];

function ToursCatalogContent() {
  const searchParams = useSearchParams();
  const { formatPrice } = usePreferences();

  const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('GRID');
  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [selectedCountries, setSelectedCountries] = useState<string[]>(
    searchParams.get('country') && searchParams.get('country') !== 'ALL'
      ? [searchParams.get('country') as string]
      : []
  );
  const [selectedDurations, setSelectedDurations] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [maxPriceUsd, setMaxPriceUsd] = useState<number>(2000);
  const [sortBy, setSortBy] = useState<string>('POPULARITY');
  const [page, setPage] = useState<number>(1);

  const countries = useMemo(() => Array.from(new Set(TOURS.map((t) => t.country))), []);

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setPage(1);
    setList((prev) => (prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]));
  };

  const filteredTours = useMemo(() => {
    const list = TOURS.filter((tour) => {
      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        const match =
          tour.title.toLowerCase().includes(q) ||
          tour.subtitle.toLowerCase().includes(q) ||
          tour.country.toLowerCase().includes(q) ||
          tour.region.toLowerCase().includes(q) ||
          (tour.citiesVisited || []).some((c) => c.toLowerCase().includes(q));
        if (!match) return false;
      }

      if (selectedCountries.length > 0 && !selectedCountries.includes(tour.country)) {
        return false;
      }

      if (selectedDurations.length > 0) {
        const matchesDuration = selectedDurations.some((bucketId) => {
          const b = DURATION_BUCKETS.find((d) => d.id === bucketId);
          if (!b) return false;
          return tour.durationDays >= b.min && tour.durationDays <= b.max;
        });
        if (!matchesDuration) return false;
      }

      if (selectedTypes.length > 0) {
        const style = tour.packageStyle || 'Small Group';
        const matchesType = selectedTypes.some(
          (t) =>
            style.toLowerCase().includes(t.toLowerCase()) ||
            (t === 'Group' && tour.maxGroupSize > 2) ||
            (t === 'Solo' && tour.minGroupSize === 1)
        );
        if (!matchesType) return false;
      }

      if (selectedCategories.length > 0) {
        const themes = [...(tour.tourThemes || []), tour.category];
        const matchesCat = selectedCategories.some((cat) =>
          themes.some((th) => th.toLowerCase().includes(cat.toLowerCase()))
        );
        if (!matchesCat) return false;
      }

      if (tour.basePriceUsd > maxPriceUsd) return false;
      return true;
    });

    if (sortBy === 'PRICE_ASC') {
      list.sort((a, b) => a.basePriceUsd - b.basePriceUsd);
    } else if (sortBy === 'PRICE_DESC') {
      list.sort((a, b) => b.basePriceUsd - a.basePriceUsd);
    } else if (sortBy === 'DURATION') {
      list.sort((a, b) => b.durationDays - a.durationDays);
    } else {
      list.sort((a, b) => b.reviewCount - a.reviewCount);
    }
    return list;
  }, [keyword, selectedCountries, selectedDurations, selectedTypes, selectedCategories, maxPriceUsd, sortBy]);

  const resetFilters = () => {
    setKeyword('');
    setSelectedCountries([]);
    setSelectedDurations([]);
    setSelectedTypes([]);
    setSelectedCategories([]);
    setMaxPriceUsd(2000);
    setSortBy('POPULARITY');
    setPage(1);
  };

  return (
    <div>
      {/* AURA X TOURS PAGE BANNER */}
      <section className="aura-page-banner">
        <div className="container">
          <nav className="aura-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <strong style={{ color: '#ffffff' }}>Tours</strong>
          </nav>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: 800, marginBottom: '0.35rem' }}>
            Tours &amp; Holiday Packages
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem', maxWidth: '680px' }}>
            Explore tailor-made multi-city routes, small-group expeditions, and private chauffeur tours across Sri
            Lanka and iconic global destinations.
          </p>
        </div>
      </section>

      <div className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <div className="aura-listing-layout">
            {/* LEFT SIDEBAR: FILTERS & VIEWS */}
            <aside className="aura-filter-sidebar" aria-label="Tours Filters and Views">
              <div className="aura-filter-header">
                <span className="aura-filter-title">Filters &amp; Views</span>
                <button type="button" className="aura-reset-btn" onClick={resetFilters}>
                  Reset All
                </button>
              </div>

              {/* Search & Views */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Search &amp; Views</span>
                <div className="aura-view-toggle-group">
                  <button
                    type="button"
                    className={`aura-view-btn ${viewMode === 'GRID' ? 'active' : ''}`}
                    onClick={() => setViewMode('GRID')}
                  >
                    ⊞ Grid
                  </button>
                  <button
                    type="button"
                    className={`aura-view-btn ${viewMode === 'LIST' ? 'active' : ''}`}
                    onClick={() => setViewMode('LIST')}
                  >
                    ☰ List
                  </button>
                </div>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search tour, city, theme..."
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(1);
                  }}
                  style={{ marginTop: '0.35rem', fontSize: '0.84rem', padding: '0.55rem 0.75rem' }}
                />
              </div>

              {/* Sort By */}
              <div className="aura-filter-section">
                <label htmlFor="tour-sort-select" className="aura-filter-label">
                  Sort By
                </label>
                <select
                  id="tour-sort-select"
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ fontSize: '0.84rem', padding: '0.55rem 2.2rem 0.55rem 0.75rem' }}
                >
                  <option value="POPULARITY">Popularity</option>
                  <option value="PRICE_ASC">Price: Low to High</option>
                  <option value="PRICE_DESC">Price: High to Low</option>
                  <option value="DURATION">Duration: Longest First</option>
                </select>
              </div>

              {/* Price Range */}
              <div className="aura-filter-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="aura-filter-label">Price Range</span>
                  <span className="price-num" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ocean)' }}>
                    {formatPrice(0)} – {formatPrice(maxPriceUsd)}
                  </span>
                </div>
                <input
                  type="range"
                  min={150}
                  max={2000}
                  step={50}
                  value={maxPriceUsd}
                  onChange={(e) => setMaxPriceUsd(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--color-ocean)', cursor: 'pointer' }}
                />
              </div>

              {/* Tour Duration */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Tour Duration</span>
                <div className="aura-checkbox-list">
                  {DURATION_BUCKETS.map((b) => (
                    <label key={b.id} className="aura-checkbox-item">
                      <span>{b.label}</span>
                      <input
                        type="checkbox"
                        checked={selectedDurations.includes(b.id)}
                        onChange={() => toggleItem(selectedDurations, setSelectedDurations, b.id)}
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Country */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Country</span>
                <div className="aura-checkbox-list">
                  {countries.map((c) => (
                    <label key={c} className="aura-checkbox-item">
                      <span>{c}</span>
                      <input
                        type="checkbox"
                        checked={selectedCountries.includes(c)}
                        onChange={() => toggleItem(selectedCountries, setSelectedCountries, c)}
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Tour Type */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Tour Type</span>
                <div className="aura-checkbox-list">
                  {TOUR_TYPES.map((t) => (
                    <label key={t} className="aura-checkbox-item">
                      <span>{t}</span>
                      <input
                        type="checkbox"
                        checked={selectedTypes.includes(t)}
                        onChange={() => toggleItem(selectedTypes, setSelectedTypes, t)}
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Tour Category */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Tour Category</span>
                <div className="aura-checkbox-list">
                  {TOUR_CATEGORIES.map((cat) => (
                    <label key={cat} className="aura-checkbox-item">
                      <span>{cat}</span>
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat)}
                        onChange={() => toggleItem(selectedCategories, setSelectedCategories, cat)}
                      />
                    </label>
                  ))}
                </div>
              </div>
            </aside>

            {/* RIGHT CONTENT AREA */}
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                  padding: '0.85rem 1.15rem',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  fontSize: '0.86rem',
                }}
              >
                <span>
                  Showing <strong>{filteredTours.length}</strong> of <strong>{TOURS.length}</strong> curated tour
                  packages
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  View Mode: <strong>{viewMode}</strong> • Instant Online Booking &amp; Tailor-Made Quotes
                </span>
              </div>

              {filteredTours.length === 0 ? (
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-xl)',
                    padding: '3.5rem 1.5rem',
                    textAlign: 'center',
                  }}
                >
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                    No tours match your selected filters
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.2rem', fontSize: '0.9rem' }}>
                    Click Reset All to clear active duration, category, or country filters.
                  </p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
                    Reset All Filters
                  </button>
                </div>
              ) : viewMode === 'GRID' ? (
                <div className="tours-grid">
                  {filteredTours.map((tour) => (
                    <TourCard key={tour.id} tour={tour} />
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {filteredTours.map((tour) => (
                    <article key={tour.id} className="aura-list-card">
                      <div style={{ position: 'relative', minHeight: '220px' }}>
                        <img
                          src={tour.heroImage}
                          alt={tour.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <span
                          style={{
                            position: 'absolute',
                            top: '0.75rem',
                            left: '0.75rem',
                            background: 'rgba(6, 22, 33, 0.85)',
                            color: '#fff',
                            padding: '0.25rem 0.65rem',
                            borderRadius: '999px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                          }}
                        >
                          {tour.country}
                        </span>
                      </div>
                      <div style={{ padding: '1.35rem 1.5rem', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                          <span className="spec-chip" style={{ background: 'var(--color-ocean)', color: '#fff' }}>
                            {tour.packageStyle || 'Tailor Made'}
                          </span>
                          <span className="spec-chip">{tour.category}</span>
                          <span className="spec-chip">{tour.durationLabel}</span>
                          {tour.citiesVisited && (
                            <span className="spec-chip">{tour.citiesVisited.length} Cities</span>
                          )}
                        </div>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                          <Link href={`/tours/${tour.slug}`}>{tour.title}</Link>
                        </h2>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '0.9rem' }}>
                          {tour.subtitle}
                        </p>
                        <div
                          style={{
                            marginTop: 'auto',
                            paddingTop: '0.85rem',
                            borderTop: '1px solid var(--border-subtle)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '0.75rem',
                          }}
                        >
                          <div>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>
                              Starting From
                            </span>
                            <span className="price-num" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                              {formatPrice(tour.basePriceUsd)}
                            </span>{' '}
                            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>/ Per Person</span>
                          </div>
                          <Link href={`/tours/${tour.slug}`} className="btn btn-primary btn-sm">
                            Explore Package →
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* Aura X Tours Pagination */}
              <div className="aura-pagination" aria-label="Pagination">
                {[1, 2, 3].map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`aura-page-btn ${page === p ? 'active' : ''}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ToursCatalogPage() {
  return (
    <Suspense fallback={<div className="container section">Loading tours...</div>}>
      <ToursCatalogContent />
    </Suspense>
  );
}
