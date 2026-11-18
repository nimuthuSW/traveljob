'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { VehicleListing } from '@/lib/CatalogListingsData';
import { usePreferences } from '@/context/PreferencesContext';
import { ServiceBookingModal } from '@/components/ServiceBookingModal';

const LAND_TYPES = ['Car', 'Van', 'Bus'];
const WATER_TYPES = ['Boat'];
const AIR_TYPES = ['Helicopter'];

export default function VehiclesListingPage() {
  const { formatPrice, catalogVehicles: VEHICLES_CATALOG } = usePreferences();

  const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('GRID');
  const [keyword, setKeyword] = useState('');
  const [maxPriceUsd, setMaxPriceUsd] = useState<number>(1500);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [activeVehicle, setActiveVehicle] = useState<VehicleListing | null>(null);

  const countries = useMemo(() => Array.from(new Set(VEHICLES_CATALOG.map((v) => v.country))), [VEHICLES_CATALOG]);

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setPage(1);
    setList((prev) => (prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]));
  };

  const filteredVehicles = useMemo(() => {
    return VEHICLES_CATALOG.filter((v) => {
      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        const match =
          v.title.toLowerCase().includes(q) ||
          v.country.toLowerCase().includes(q) ||
          v.vehicleType.toLowerCase().includes(q) ||
          v.experienceCategory.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (v.pricePerDayUsd > maxPriceUsd) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(v.vehicleType)) return false;
      if (selectedCountries.length > 0 && !selectedCountries.includes(v.country)) return false;
      return true;
    });
  }, [VEHICLES_CATALOG, keyword, maxPriceUsd, selectedTypes, selectedCountries]);

  const resetFilters = () => {
    setKeyword('');
    setMaxPriceUsd(950);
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
            <strong style={{ color: '#ffffff' }}>Vehicles</strong>
          </nav>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: 800, marginBottom: '0.35rem' }}>
            Vehicles &amp; Private Chauffeur Fleet
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem', maxWidth: '680px' }}>
            Explore your destination with our premium Land, Water, and Air transport services—including chauffeur-driven
            luxury cars, vans, catamarans, and scenic helicopters.
          </p>
        </div>
      </section>

      <div className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <div className="aura-listing-layout">
            {/* LEFT SIDEBAR: FILTERS & VIEWS */}
            <aside className="aura-filter-sidebar" aria-label="Vehicle Filters and Views">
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
                  placeholder="Search Car, Van, Boat..."
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(1);
                  }}
                  style={{ marginTop: '0.35rem', fontSize: '0.84rem', padding: '0.55rem 0.75rem' }}
                />
              </div>

              {/* Price Per Day */}
              <div className="aura-filter-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="aura-filter-label">Price Per Day</span>
                  <span className="price-num" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ocean)' }}>
                    {formatPrice(0)} – {formatPrice(maxPriceUsd)}
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={950}
                  step={25}
                  value={maxPriceUsd}
                  onChange={(e) => setMaxPriceUsd(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--color-ocean)', cursor: 'pointer' }}
                />
              </div>

              {/* Vehicle Type grouped by Land, Water, Air Experience */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Vehicle Type</span>

                <div style={{ marginTop: '0.25rem' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-ocean)', marginBottom: '0.25rem' }}>
                    Land Experience
                  </div>
                  <div className="aura-checkbox-list">
                    {LAND_TYPES.map((vt) => (
                      <label key={vt} className="aura-checkbox-item">
                        <span>{vt}</span>
                        <input
                          type="checkbox"
                          checked={selectedTypes.includes(vt)}
                          onChange={() => toggleItem(selectedTypes, setSelectedTypes, vt)}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: '0.6rem' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-pine)', marginBottom: '0.25rem' }}>
                    Water Experience
                  </div>
                  <div className="aura-checkbox-list">
                    {WATER_TYPES.map((vt) => (
                      <label key={vt} className="aura-checkbox-item">
                        <span>{vt}</span>
                        <input
                          type="checkbox"
                          checked={selectedTypes.includes(vt)}
                          onChange={() => toggleItem(selectedTypes, setSelectedTypes, vt)}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: '0.6rem' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-coral)', marginBottom: '0.25rem' }}>
                    Air Experience
                  </div>
                  <div className="aura-checkbox-list">
                    {AIR_TYPES.map((vt) => (
                      <label key={vt} className="aura-checkbox-item">
                        <span>{vt}</span>
                        <input
                          type="checkbox"
                          checked={selectedTypes.includes(vt)}
                          onChange={() => toggleItem(selectedTypes, setSelectedTypes, vt)}
                        />
                      </label>
                    ))}
                  </div>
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
                  Showing <strong>{filteredVehicles.length}</strong> of <strong>{VEHICLES_CATALOG.length}</strong>{' '}
                  vehicles available
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  Land • Water • Air Experiences
                </span>
              </div>

              {filteredVehicles.length === 0 ? (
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
                    No vehicles match your selected filters
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.2rem', fontSize: '0.9rem' }}>
                    Click Reset All to view our full Land, Water, and Air fleet.
                  </p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
                    Reset All Filters
                  </button>
                </div>
              ) : viewMode === 'GRID' ? (
                <div className="tours-grid">
                  {filteredVehicles.map((v) => (
                    <article key={v.id} className="tour-card">
                      <div className="tour-card-media">
                        <img src={v.image} alt={v.title} className="tour-card-img" />
                        <div className="tour-card-badges">
                          <span className="badge badge-ocean">{v.country}</span>
                          <span className="badge badge-dark">{v.vehicleType}</span>
                        </div>
                      </div>
                      <div className="tour-card-body">
                        <div className="tour-card-meta">
                          <span>{v.experienceCategory}</span>
                          <span className="rating-pill">{v.seats} Seats</span>
                        </div>
                        <h3 className="tour-card-title">{v.title}</h3>
                        <p className="tour-card-subtitle">{v.description}</p>
                        <div className="tour-card-specs">
                          <span className="spec-chip" style={{ background: 'rgba(11,79,108,0.1)', color: 'var(--color-ocean)' }}>
                            {v.experienceCategory}
                          </span>
                          <span className="spec-chip">{v.vehicleType}</span>
                          <span className="spec-chip">{v.luggageCapacity}</span>
                        </div>
                        <div className="tour-card-footer">
                          <div>
                            <span className="price-block-label">Daily Charter Rate</span>
                            <span className="price-block-value">{formatPrice(v.pricePerDayUsd)}</span>
                            <span className="price-block-sub">/ per day (Chauffeur Included)</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setActiveVehicle(v)}
                          >
                            Book Vehicle →
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {filteredVehicles.map((v) => (
                    <article key={v.id} className="aura-list-card">
                      <div style={{ position: 'relative', minHeight: '210px' }}>
                        <img
                          src={v.image}
                          alt={v.title}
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
                          {v.country}
                        </span>
                      </div>
                      <div style={{ padding: '1.35rem 1.5rem', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                          <span className="spec-chip" style={{ background: 'var(--color-ocean)', color: '#fff' }}>
                            {v.experienceCategory}
                          </span>
                          <span className="spec-chip">{v.vehicleType}</span>
                          <span className="spec-chip">{v.seats} Passengers</span>
                          <span className="spec-chip">{v.luggageCapacity}</span>
                        </div>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.35rem' }}>{v.title}</h2>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '0.9rem' }}>
                          {v.description}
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
                              {formatPrice(v.pricePerDayUsd)}
                            </span>{' '}
                            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>/ per day</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setActiveVehicle(v)}
                          >
                            Book Vehicle →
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

      {activeVehicle && (
        <ServiceBookingModal
          isOpen={Boolean(activeVehicle)}
          onClose={() => setActiveVehicle(null)}
          serviceCategory="Vehicle"
          itemTitle={activeVehicle.title}
          itemLocation={`${activeVehicle.country} • ${activeVehicle.experienceCategory} (${activeVehicle.vehicleType})`}
          unitPriceUsd={activeVehicle.pricePerDayUsd}
          unitLabel="/ per day"
        />
      )}
    </div>
  );
}
