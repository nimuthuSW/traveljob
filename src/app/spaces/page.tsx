'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { SpaceListing } from '@/lib/CatalogListingsData';
import { usePreferences } from '@/context/PreferencesContext';
import { ServiceBookingModal } from '@/components/ServiceBookingModal';

const SPACE_TYPES: Array<'Natural' | 'Cultural' | 'Food' | 'Region' | 'Adventure'> = [
  'Natural',
  'Cultural',
  'Food',
  'Region',
  'Adventure',
];

const COUNTRIES = ['Sri Lanka', 'Maldives', 'Thailand', 'India', 'Bali', 'Japan'];

export default function SpacesListingPage() {
  const { formatPrice, catalogSpaces: SPACES_CATALOG } = usePreferences();

  const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('GRID');
  const [keyword, setKeyword] = useState('');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedSpaceTypes, setSelectedSpaceTypes] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [activeSpace, setActiveSpace] = useState<SpaceListing | null>(null);

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setPage(1);
    setList((prev) => (prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]));
  };

  const filteredSpaces = useMemo(() => {
    return SPACES_CATALOG.filter((sp) => {
      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        const match =
          sp.title.toLowerCase().includes(q) ||
          sp.country.toLowerCase().includes(q) ||
          sp.location.toLowerCase().includes(q) ||
          sp.experienceLabel.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (selectedCountries.length > 0 && !selectedCountries.includes(sp.country)) return false;
      if (selectedSpaceTypes.length > 0 && !selectedSpaceTypes.includes(sp.spaceType)) return false;
      return true;
    });
  }, [SPACES_CATALOG, keyword, selectedCountries, selectedSpaceTypes]);

  const resetFilters = () => {
    setKeyword('');
    setSelectedCountries([]);
    setSelectedSpaceTypes([]);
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
            <strong style={{ color: '#ffffff' }}>Spaces</strong>
          </nav>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: 800, marginBottom: '0.35rem' }}>
            Spaces &amp; Unique Local Experiences
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem', maxWidth: '680px' }}>
            Discover the hidden gems and unique local experiences of each destination—from natural sanctuaries and tea
            tasting pavilions to cultural courtyards.
          </p>
        </div>
      </section>

      <div className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <div className="aura-listing-layout">
            {/* LEFT SIDEBAR: FILTERS & VIEWS */}
            <aside className="aura-filter-sidebar" aria-label="Spaces Filters and Views">
              <div className="aura-filter-header">
                <span className="aura-filter-title">Filters &amp; Views</span>
                <button type="button" className="aura-reset-btn" onClick={resetFilters}>
                  Reset All
                </button>
              </div>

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
                  placeholder="Search space or experience..."
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(1);
                  }}
                  style={{ marginTop: '0.35rem', fontSize: '0.84rem', padding: '0.55rem 0.75rem' }}
                />
              </div>

              {/* Country */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Country</span>
                <div className="aura-checkbox-list">
                  {COUNTRIES.map((c) => (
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

              {/* Space Type */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Space Type</span>
                <div className="aura-checkbox-list">
                  {SPACE_TYPES.map((st) => (
                    <label key={st} className="aura-checkbox-item">
                      <span>{st}</span>
                      <input
                        type="checkbox"
                        checked={selectedSpaceTypes.includes(st)}
                        onChange={() => toggleItem(selectedSpaceTypes, setSelectedSpaceTypes, st)}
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
                  Showing <strong>{filteredSpaces.length}</strong> of <strong>{SPACES_CATALOG.length}</strong> curated
                  spaces
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  Natural • Cultural • Food • Region • Adventure
                </span>
              </div>

              {filteredSpaces.length === 0 ? (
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
                    No spaces match your selected filters
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.2rem', fontSize: '0.9rem' }}>
                    Click Reset All to browse all Natural, Cultural, Food, Region, and Adventure spaces.
                  </p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
                    Reset All Filters
                  </button>
                </div>
              ) : viewMode === 'GRID' ? (
                <div className="tours-grid">
                  {filteredSpaces.map((sp) => (
                    <article key={sp.id} className="tour-card">
                      <div className="tour-card-media">
                        <img src={sp.image} alt={sp.title} className="tour-card-img" />
                        <div className="tour-card-badges">
                          <span className="badge badge-ocean">{sp.country}</span>
                          <span className="badge badge-dark">{sp.spaceType}</span>
                        </div>
                      </div>
                      <div className="tour-card-body">
                        <div className="tour-card-meta">
                          <span>{sp.location}</span>
                          <span className="rating-pill">{sp.durationHours}</span>
                        </div>
                        <h3 className="tour-card-title">{sp.title}</h3>
                        <p className="tour-card-subtitle">{sp.description}</p>
                        <div className="tour-card-specs">
                          <span className="spec-chip" style={{ background: 'rgba(42,157,143,0.14)', color: 'var(--color-pine)' }}>
                            {sp.experienceLabel}
                          </span>
                          <span className="spec-chip">{sp.capacityLabel}</span>
                        </div>
                        <div className="tour-card-footer">
                          <div>
                            <span className="price-block-label">Session Rate</span>
                            <span className="price-block-value">{formatPrice(sp.pricePerSessionUsd)}</span>
                            <span className="price-block-sub">/ {sp.durationHours}</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setActiveSpace(sp)}
                          >
                            Reserve Space →
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {filteredSpaces.map((sp) => (
                    <article key={sp.id} className="aura-list-card">
                      <div style={{ position: 'relative', minHeight: '210px' }}>
                        <img
                          src={sp.image}
                          alt={sp.title}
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
                          {sp.country}
                        </span>
                      </div>
                      <div style={{ padding: '1.35rem 1.5rem', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                          <span className="spec-chip" style={{ background: 'var(--color-ocean)', color: '#fff' }}>
                            {sp.experienceLabel}
                          </span>
                          <span className="spec-chip">{sp.location}</span>
                          <span className="spec-chip">{sp.capacityLabel}</span>
                        </div>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.35rem' }}>{sp.title}</h2>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '0.9rem' }}>
                          {sp.description}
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
                            <span className="price-num" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                              {formatPrice(sp.pricePerSessionUsd)}
                            </span>{' '}
                            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                              / {sp.durationHours}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setActiveSpace(sp)}
                          >
                            Reserve Space →
                          </button>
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

      {activeSpace && (
        <ServiceBookingModal
          isOpen={Boolean(activeSpace)}
          onClose={() => setActiveSpace(null)}
          serviceCategory="Space"
          itemTitle={activeSpace.title}
          itemLocation={`${activeSpace.location}, ${activeSpace.country} (${activeSpace.experienceLabel})`}
          unitPriceUsd={activeSpace.pricePerSessionUsd}
          unitLabel={`/ ${activeSpace.durationHours}`}
        />
      )}
    </div>
  );
}
