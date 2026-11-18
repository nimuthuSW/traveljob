'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { usePreferences } from '@/context/PreferencesContext';

const DESTINATION_TYPES: Array<'Beach' | 'Mountain' | 'Urban' | 'Nature' | 'Island' | 'Luxury'> = [
  'Beach',
  'Mountain',
  'Urban',
  'Nature',
  'Island',
  'Luxury',
];

export default function DestinationsIndexPage() {
  const {
    formatPrice,
    catalogDestinations: AURA_DESTINATIONS_CATALOG,
    catalogTours: TOURS,
  } = usePreferences();

  const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('GRID');
  const [keyword, setKeyword] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const countries = useMemo(
    () => Array.from(new Set(AURA_DESTINATIONS_CATALOG.map((d) => d.country))),
    [AURA_DESTINATIONS_CATALOG]
  );

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setPage(1);
    setList((prev) => (prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]));
  };

  const filteredDestinations = useMemo(() => {
    return AURA_DESTINATIONS_CATALOG.filter((dest) => {
      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        const match =
          dest.name.toLowerCase().includes(q) ||
          dest.country.toLowerCase().includes(q) ||
          dest.description.toLowerCase().includes(q) ||
          dest.destinationType.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (selectedTypes.length > 0 && !selectedTypes.includes(dest.destinationType)) return false;
      if (selectedCountries.length > 0 && !selectedCountries.includes(dest.country)) return false;
      return true;
    });
  }, [AURA_DESTINATIONS_CATALOG, keyword, selectedTypes, selectedCountries]);

  const resetFilters = () => {
    setKeyword('');
    setSelectedTypes([]);
    setSelectedCountries([]);
    setPage(1);
  };

  return (
    <div>
      {/* TravelJob PAGE BANNER */}
      <section className="aura-page-banner">
        <div className="container">
          <nav className="aura-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <strong style={{ color: '#ffffff' }}>Destinations</strong>
          </nav>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: 800, marginBottom: '0.35rem' }}>
            Popular Destinations &amp; Regional Hubs
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem', maxWidth: '680px' }}>
            Find your next unforgettable adventure across Sri Lanka’s misty highlands, coral atolls, and cultural
            landmarks.
          </p>
        </div>
      </section>

      <div className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <div className="aura-listing-layout">
            {/* LEFT SIDEBAR: FILTERS & VIEWS */}
            <aside className="aura-filter-sidebar" aria-label="Destinations Filters and Views">
              <div className="aura-filter-header">
                <span className="aura-filter-title">Filters &amp; Views</span>
                <button type="button" className="aura-reset-btn" onClick={resetFilters}>
                  Reset All
                </button>
              </div>

              <div className="aura-filter-section">
                <span className="aura-filter-label">Views</span>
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
                  placeholder="Search Ella, Nuwara Eliya, Malé..."
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(1);
                  }}
                  style={{ marginTop: '0.35rem', fontSize: '0.84rem', padding: '0.55rem 0.75rem' }}
                />
              </div>

              {/* Destination Type */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Destination Type</span>
                <div className="aura-checkbox-list">
                  {DESTINATION_TYPES.map((dt) => (
                    <label key={dt} className="aura-checkbox-item">
                      <span>{dt}</span>
                      <input
                        type="checkbox"
                        checked={selectedTypes.includes(dt)}
                        onChange={() => toggleItem(selectedTypes, setSelectedTypes, dt)}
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

              {/* Featured Tour Packages Mini List (TravelJob style) */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Tour Packages</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginTop: '0.25rem' }}>
                  {TOURS.slice(0, 4).map((t) => (
                    <Link
                      key={t.id}
                      href={`/tours/${t.slug}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        padding: '0.45rem',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <img
                        src={t.heroImage}
                        alt={t.title}
                        style={{ width: '44px', height: '44px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {t.title}
                        </div>
                        <div className="price-num" style={{ fontSize: '0.74rem', color: 'var(--color-ocean)', fontWeight: 700 }}>
                          {formatPrice(t.basePriceUsd)}
                        </div>
                      </div>
                    </Link>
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
                  Showing <strong>{filteredDestinations.length}</strong> of{' '}
                  <strong>{AURA_DESTINATIONS_CATALOG.length}</strong> popular destinations
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  Beach • Mountain • Urban • Nature • Island • Luxury
                </span>
              </div>

              {filteredDestinations.length === 0 ? (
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
                    No destinations match your selected filters
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.2rem', fontSize: '0.9rem' }}>
                    Click Reset All to view all destinations.
                  </p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
                    Reset All Filters
                  </button>
                </div>
              ) : viewMode === 'GRID' ? (
                <div className="tours-grid">
                  {filteredDestinations.map((dest) => (
                    <article key={dest.id} className="tour-card">
                      <div className="tour-card-media">
                        <img src={dest.image} alt={dest.name} className="tour-card-img" />
                        <div className="tour-card-badges">
                          <span className="badge badge-ocean">
                            {dest.countryFlag} {dest.country}
                          </span>
                          <span className="badge badge-dark">{dest.destinationType}</span>
                        </div>
                      </div>
                      <div className="tour-card-body">
                        <div className="tour-card-meta">
                          <span>
                            {dest.countryFlag} {dest.country}
                          </span>
                          <span className="rating-pill">★ {dest.rating}</span>
                        </div>
                        <h3 className="tour-card-title">
                          <Link href={`/destinations/${dest.linkedGuideSlug || 'sri-lanka-highlands'}`}>
                            {dest.name}
                          </Link>
                        </h3>
                        <p className="tour-card-subtitle">{dest.description}</p>
                        <div className="tour-card-specs">
                          <span
                            className="spec-chip"
                            style={{ background: 'rgba(11,79,108,0.1)', color: 'var(--color-ocean)' }}
                          >
                            {dest.destinationType}
                          </span>
                          {dest.highlights.slice(0, 2).map((hl) => (
                            <span key={hl} className="spec-chip">
                              {hl}
                            </span>
                          ))}
                        </div>
                        <div className="tour-card-footer">
                          <div>
                            <span className="price-block-label">Packages From</span>
                            <span className="price-block-value">{formatPrice(dest.startingPriceUsd)}</span>
                          </div>
                          <Link
                            href={`/destinations/${dest.linkedGuideSlug || 'sri-lanka-highlands'}`}
                            className="btn btn-primary btn-sm"
                          >
                            See More →
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {filteredDestinations.map((dest) => (
                    <article key={dest.id} className="aura-list-card">
                      <div style={{ position: 'relative', minHeight: '220px' }}>
                        <img
                          src={dest.image}
                          alt={dest.name}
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
                          {dest.countryFlag} {dest.country}
                        </span>
                      </div>
                      <div style={{ padding: '1.35rem 1.5rem', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                          <span className="spec-chip" style={{ background: 'var(--color-ocean)', color: '#fff' }}>
                            {dest.destinationType}
                          </span>
                          {dest.highlights.map((hl) => (
                            <span key={hl} className="spec-chip">
                              {hl}
                            </span>
                          ))}
                        </div>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                          <Link href={`/destinations/${dest.linkedGuideSlug || 'sri-lanka-highlands'}`}>
                            {dest.name}
                          </Link>
                        </h2>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '0.9rem' }}>
                          {dest.description}
                        </p>
                        <div
                          style={{
                            marginTop: 'auto',
                            paddingTop: '0.85rem',
                            borderTop: '1px solid var(--border-subtle)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <span className="price-num" style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                              {formatPrice(dest.startingPriceUsd)}
                            </span>{' '}
                            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>starting package</span>
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <Link
                              href={`/destinations/${dest.linkedGuideSlug || 'sri-lanka-highlands'}`}
                              className="btn btn-ocean btn-sm"
                            >
                              Regional Guide →
                            </Link>
                            <Link href="/tours" className="btn btn-outline btn-sm">
                              View Tours
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="aura-pagination" aria-label="Pagination">
                {[1, 2, 3, 4, 5].map((p) => (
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
