'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { EventListing } from '@/lib/CatalogListingsData';
import { usePreferences } from '@/context/PreferencesContext';
import { ServiceBookingModal } from '@/components/ServiceBookingModal';

const TIME_MODES: Array<'Annual' | 'Monthly' | 'Daily' | 'Other'> = ['Annual', 'Monthly', 'Daily', 'Other'];
const EVENT_TYPES: Array<'Concert' | 'Conference' | 'Workshop' | 'Festival' | 'Sports'> = [
  'Concert',
  'Conference',
  'Workshop',
  'Festival',
  'Sports',
];
const COUNTRIES = ['Sri Lanka', 'Maldives', 'Switzerland', 'Japan', 'Brazil', 'France'];

export default function EventsListingPage() {
  const { formatPrice, catalogEvents: EVENTS_CATALOG } = usePreferences();

  const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('GRID');
  const [keyword, setKeyword] = useState('');
  const [sortBy, setSortBy] = useState('NEWEST');
  const [selectedTimeModes, setSelectedTimeModes] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedEventTypes, setSelectedEventTypes] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [activeEvent, setActiveEvent] = useState<EventListing | null>(null);

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setPage(1);
    setList((prev) => (prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]));
  };

  const filteredEvents = useMemo(() => {
    const list = EVENTS_CATALOG.filter((evt) => {
      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        const match =
          evt.title.toLowerCase().includes(q) ||
          evt.country.toLowerCase().includes(q) ||
          evt.city.toLowerCase().includes(q) ||
          evt.eventType.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (selectedTimeModes.length > 0 && !selectedTimeModes.includes(evt.timeMode)) return false;
      if (selectedCountries.length > 0 && !selectedCountries.includes(evt.country)) return false;
      if (selectedEventTypes.length > 0 && !selectedEventTypes.includes(evt.eventType)) return false;
      if (startDate && evt.endDate < startDate) return false;
      if (endDate && evt.startDate > endDate) return false;
      return true;
    });

    if (sortBy === 'PRICE_ASC') {
      list.sort((a, b) => a.priceUsd - b.priceUsd);
    } else if (sortBy === 'PRICE_DESC') {
      list.sort((a, b) => b.priceUsd - a.priceUsd);
    } else {
      list.sort((a, b) => a.startDate.localeCompare(b.startDate));
    }
    return list;
  }, [EVENTS_CATALOG, keyword, sortBy, selectedTimeModes, startDate, endDate, selectedCountries, selectedEventTypes]);

  const resetFilters = () => {
    setKeyword('');
    setSortBy('NEWEST');
    setSelectedTimeModes([]);
    setStartDate('');
    setEndDate('');
    setSelectedCountries([]);
    setSelectedEventTypes([]);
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
            <strong style={{ color: '#ffffff' }}>Events</strong>
          </nav>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: 800, marginBottom: '0.35rem' }}>
            Events, Cultural Festivals &amp; Workshops
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem', maxWidth: '680px' }}>
            Experience the ultimate getaway with reserved seating at cultural festivals, beach concerts, international
            conferences, and artisan workshops.
          </p>
        </div>
      </section>

      <div className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <div className="aura-listing-layout">
            {/* LEFT SIDEBAR: FILTERS & VIEWS */}
            <aside className="aura-filter-sidebar" aria-label="Event Filters and Views">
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
                  placeholder="Search festival, concert, city..."
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(1);
                  }}
                  style={{ marginTop: '0.35rem', fontSize: '0.84rem', padding: '0.55rem 0.75rem' }}
                />
              </div>

              <div className="aura-filter-section">
                <label htmlFor="event-sort-select" className="aura-filter-label">
                  Sort By
                </label>
                <select
                  id="event-sort-select"
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ fontSize: '0.84rem', padding: '0.55rem 2.2rem 0.55rem 0.75rem' }}
                >
                  <option value="NEWEST">Newest</option>
                  <option value="PRICE_ASC">Price: Low to High</option>
                  <option value="PRICE_DESC">Price: High to Low</option>
                </select>
              </div>

              {/* Time Mode */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Time Mode</span>
                <div className="aura-checkbox-list">
                  {TIME_MODES.map((tm) => (
                    <label key={tm} className="aura-checkbox-item">
                      <span>{tm}</span>
                      <input
                        type="checkbox"
                        checked={selectedTimeModes.includes(tm)}
                        onChange={() => toggleItem(selectedTimeModes, setSelectedTimeModes, tm)}
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Date Range */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Date Range</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div>
                    <label style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', display: 'block' }}>
                      Start Date
                    </label>
                    <input
                      type="date"
                      className="form-input"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      style={{ fontSize: '0.8rem', padding: '0.45rem 0.65rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', display: 'block' }}>
                      End Date
                    </label>
                    <input
                      type="date"
                      className="form-input"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      style={{ fontSize: '0.8rem', padding: '0.45rem 0.65rem' }}
                    />
                  </div>
                </div>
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

              {/* Event Type */}
              <div className="aura-filter-section">
                <span className="aura-filter-label">Event Type</span>
                <div className="aura-checkbox-list">
                  {EVENT_TYPES.map((et) => (
                    <label key={et} className="aura-checkbox-item">
                      <span>{et}</span>
                      <input
                        type="checkbox"
                        checked={selectedEventTypes.includes(et)}
                        onChange={() => toggleItem(selectedEventTypes, setSelectedEventTypes, et)}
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
                  Showing <strong>{filteredEvents.length}</strong> of <strong>{EVENTS_CATALOG.length}</strong> upcoming
                  events
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  Concert • Conference • Workshop • Festival • Sports
                </span>
              </div>

              {filteredEvents.length === 0 ? (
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
                    No events match your selected filters
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.2rem', fontSize: '0.9rem' }}>
                    Click Reset All to clear date range, time mode, or event type filters.
                  </p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
                    Reset All Filters
                  </button>
                </div>
              ) : viewMode === 'GRID' ? (
                <div className="tours-grid">
                  {filteredEvents.map((evt) => (
                    <article key={evt.id} className="tour-card">
                      <div className="tour-card-media">
                        <img src={evt.image} alt={evt.title} className="tour-card-img" />
                        <div className="tour-card-badges">
                          <span className="badge badge-ocean">{evt.country}</span>
                          <span className="badge badge-dark">{evt.dateLabel}</span>
                        </div>
                      </div>
                      <div className="tour-card-body">
                        <div className="tour-card-meta">
                          <span>{evt.venue}</span>
                          <span className="rating-pill">{evt.timeMode}</span>
                        </div>
                        <h3 className="tour-card-title">{evt.title}</h3>
                        <p className="tour-card-subtitle">{evt.description}</p>
                        <div className="tour-card-specs">
                          <span className="spec-chip" style={{ background: 'rgba(11,79,108,0.1)', color: 'var(--color-ocean)' }}>
                            {evt.eventType}
                          </span>
                          <span className="spec-chip">{evt.dateLabel}</span>
                        </div>
                        <div className="tour-card-footer">
                          <div>
                            <span className="price-block-label">Pass / Ticket</span>
                            <span className="price-block-value">{formatPrice(evt.priceUsd)}</span>
                            <span className="price-block-sub">Confirmed Entry Pass</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setActiveEvent(evt)}
                          >
                            Book Pass →
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {filteredEvents.map((evt) => (
                    <article key={evt.id} className="aura-list-card">
                      <div style={{ position: 'relative', minHeight: '210px' }}>
                        <img
                          src={evt.image}
                          alt={evt.title}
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
                          {evt.country}
                        </span>
                      </div>
                      <div style={{ padding: '1.35rem 1.5rem', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                          <span className="spec-chip" style={{ background: 'var(--color-ocean)', color: '#fff' }}>
                            {evt.eventType}
                          </span>
                          <span className="spec-chip">{evt.dateLabel}</span>
                          <span className="spec-chip">{evt.timeMode}</span>
                          <span className="spec-chip">{evt.venue}</span>
                        </div>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.35rem' }}>{evt.title}</h2>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '0.9rem' }}>
                          {evt.description}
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
                              {formatPrice(evt.priceUsd)}
                            </span>{' '}
                            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>/ ticket</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setActiveEvent(evt)}
                          >
                            Book Pass →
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

      {activeEvent && (
        <ServiceBookingModal
          isOpen={Boolean(activeEvent)}
          onClose={() => setActiveEvent(null)}
          serviceCategory="Event"
          itemTitle={activeEvent.title}
          itemLocation={`${activeEvent.venue} (${activeEvent.dateLabel})`}
          unitPriceUsd={activeEvent.priceUsd}
          unitLabel="/ ticket"
        />
      )}
    </div>
  );
}
