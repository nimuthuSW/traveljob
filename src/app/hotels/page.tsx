'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { HotelListing } from '@/lib/CatalogListingsData';
import { usePreferences } from '@/context/PreferencesContext';
import { ServiceBookingModal } from '@/components/ServiceBookingModal';

const STAR_RATINGS = ['5 Star', '4.5 Star', '4 Star', 'Boutique Villa'];
const HOTEL_CATEGORIES = ['Beach Resort', 'Mountain Tea Bungalow', 'Jungle Eco-Lodge', 'City Luxury', 'Overwater Villa'];
const MEAL_PLANS = ['Half Board', 'Full Board', 'All Inclusive', 'Bed & Breakfast'];

export default function HotelsListingPage() {
  const { formatPrice, catalogHotels: HOTELS_CATALOG } = usePreferences();

  const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('GRID');
  const [keyword, setKeyword] = useState('');
  const [maxPriceUsd, setMaxPriceUsd] = useState<number>(800);
  const [selectedStars, setSelectedStars] = useState<string[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedMeals, setSelectedMeals] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('POPULARITY');
  const [page, setPage] = useState(1);
  const [activeHotel, setActiveHotel] = useState<HotelListing | null>(null);

  const countries = useMemo(() => Array.from(new Set(HOTELS_CATALOG.map((h) => h.country))), [HOTELS_CATALOG]);

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setPage(1);
    setList((prev) => (prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]));
  };

  const filteredHotels = useMemo(() => {
    const list = HOTELS_CATALOG.filter((hotel) => {
      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        const match =
          hotel.name.toLowerCase().includes(q) ||
          hotel.city.toLowerCase().includes(q) ||
          hotel.country.toLowerCase().includes(q) ||
          hotel.description.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (hotel.pricePerNightUsd > maxPriceUsd) return false;
      if (selectedStars.length > 0 && !selectedStars.includes(hotel.starRating)) return false;
      if (selectedCountries.length > 0 && !selectedCountries.includes(hotel.country)) return false;
      if (selectedCategories.length > 0 && !selectedCategories.includes(hotel.category)) return false;
      if (selectedMeals.length > 0 && !selectedMeals.includes(hotel.mealPlan)) return false;
      return true;
    });

    if (sortBy === 'PRICE_ASC') {
      list.sort((a, b) => a.pricePerNightUsd - b.pricePerNightUsd);
    } else if (sortBy === 'PRICE_DESC') {
      list.sort((a, b) => b.pricePerNightUsd - a.pricePerNightUsd);
    } else {
      list.sort((a, b) => b.ratingAvg - a.ratingAvg);
    }
    return list;
  }, [HOTELS_CATALOG, keyword, maxPriceUsd, selectedStars, selectedCountries, selectedCategories, selectedMeals, sortBy]);

  const resetFilters = () => {
    setKeyword('');
    setMaxPriceUsd(500);
    setSelectedStars([]);
    setSelectedCountries([]);
    setSelectedCategories([]);
    setSelectedMeals([]);
    setSortBy('POPULARITY');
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
            <strong style={{ color: '#ffffff' }}>Hotels</strong>
          </nav>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: 800, marginBottom: '0.35rem' }}>
            Hotels &amp; Luxury Resorts
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem', maxWidth: '680px' }}>
            Handpicked 4★ and 5★ resorts, highland tea bungalows, safari lodges, and overwater villas with exclusive
            half-board and all-inclusive rates.
          </p>
        </div>
      </section>

      <div className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <div className="aura-listing-layout">
            {/* LEFT SIDEBAR: FILTERS & VIEWS */}
            <aside className="aura-filter-sidebar" aria-label="Hotel Filters and Views">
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
                  placeholder="Search hotel or city..."
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(1);
                  }}
                  style={{ marginTop: '0.35rem', fontSize: '0.84rem', padding: '0.55rem 0.75rem' }}
                />
              </div>

              <div className="aura-filter-section">
                <label htmlFor="hotel-sort-select" className="aura-filter-label">
                  Sort By
                </label>
                <select
                  id="hotel-sort-select"
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ fontSize: '0.84rem', padding: '0.55rem 2.2rem 0.55rem 0.75rem' }}
                >
                  <option value="POPULARITY">Highest Rated</option>
                  <option value="PRICE_ASC">Price: Low to High</option>
                  <option value="PRICE_DESC">Price: High to Low</option>
                </select>
              </div>

              <div className="aura-filter-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="aura-filter-label">Price Per Night</span>
                  <span className="price-num" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ocean)' }}>
                    {formatPrice(0)} – {formatPrice(maxPriceUsd)}
                  </span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={500}
                  step={15}
                  value={maxPriceUsd}
                  onChange={(e) => setMaxPriceUsd(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--color-ocean)', cursor: 'pointer' }}
                />
              </div>

              <div className="aura-filter-section">
                <span className="aura-filter-label">Star Rating</span>
                <div className="aura-checkbox-list">
                  {STAR_RATINGS.map((st) => (
                    <label key={st} className="aura-checkbox-item">
                      <span>{st}</span>
                      <input
                        type="checkbox"
                        checked={selectedStars.includes(st)}
                        onChange={() => toggleItem(selectedStars, setSelectedStars, st)}
                      />
                    </label>
                  ))}
                </div>
              </div>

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

              <div className="aura-filter-section">
                <span className="aura-filter-label">Property Category</span>
                <div className="aura-checkbox-list">
                  {HOTEL_CATEGORIES.map((cat) => (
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

              <div className="aura-filter-section">
                <span className="aura-filter-label">Meal Plan</span>
                <div className="aura-checkbox-list">
                  {MEAL_PLANS.map((mp) => (
                    <label key={mp} className="aura-checkbox-item">
                      <span>{mp}</span>
                      <input
                        type="checkbox"
                        checked={selectedMeals.includes(mp)}
                        onChange={() => toggleItem(selectedMeals, setSelectedMeals, mp)}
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
                  Showing <strong>{filteredHotels.length}</strong> of <strong>{HOTELS_CATALOG.length}</strong> partner
                  hotels &amp; resorts
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  Guaranteed Partner Rates • Instant Quotation &amp; Room Lock
                </span>
              </div>

              {filteredHotels.length === 0 ? (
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
                    No hotels match your selected filters
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.2rem', fontSize: '0.9rem' }}>
                    Try adjusting the nightly price slider or clearing star rating filters.
                  </p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
                    Reset All Filters
                  </button>
                </div>
              ) : viewMode === 'GRID' ? (
                <div className="tours-grid">
                  {filteredHotels.map((hotel) => (
                    <article key={hotel.id} className="tour-card">
                      <div className="tour-card-media">
                        <img src={hotel.image} alt={hotel.name} className="tour-card-img" />
                        <div className="tour-card-badges">
                          <span className="badge badge-ocean">{hotel.country}</span>
                          <span className="badge badge-dark">{hotel.starRating}</span>
                        </div>
                      </div>
                      <div className="tour-card-body">
                        <div className="tour-card-meta">
                          <span>
                            {hotel.city}, {hotel.country}
                          </span>
                          <span className="rating-pill">
                            ★ {hotel.ratingAvg} ({hotel.reviewCount})
                          </span>
                        </div>
                        <h3 className="tour-card-title">{hotel.name}</h3>
                        <p className="tour-card-subtitle">{hotel.description}</p>
                        <div className="tour-card-specs">
                          <span className="spec-chip" style={{ background: 'rgba(11,79,108,0.1)', color: 'var(--color-ocean)' }}>
                            {hotel.category}
                          </span>
                          <span className="spec-chip">{hotel.mealPlan}</span>
                          <span className="spec-chip">{hotel.roomType}</span>
                        </div>
                        <div className="tour-card-footer">
                          <div>
                            <span className="price-block-label">Rate Per Night</span>
                            <span className="price-block-value">{formatPrice(hotel.pricePerNightUsd)}</span>
                            <span className="price-block-sub">{hotel.mealPlan} Included</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setActiveHotel(hotel)}
                          >
                            Reserve Room →
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {filteredHotels.map((hotel) => (
                    <article key={hotel.id} className="aura-list-card">
                      <div style={{ position: 'relative', minHeight: '220px' }}>
                        <img
                          src={hotel.image}
                          alt={hotel.name}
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
                          {hotel.starRating}
                        </span>
                      </div>
                      <div style={{ padding: '1.35rem 1.5rem', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                          <span className="spec-chip" style={{ background: 'var(--color-ocean)', color: '#fff' }}>
                            {hotel.city}, {hotel.country}
                          </span>
                          <span className="spec-chip">{hotel.category}</span>
                          <span className="spec-chip">{hotel.mealPlan}</span>
                        </div>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.35rem' }}>{hotel.name}</h2>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '0.9rem' }}>
                          {hotel.description}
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
                              {formatPrice(hotel.pricePerNightUsd)}
                            </span>{' '}
                            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>/ per night</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setActiveHotel(hotel)}
                          >
                            Reserve Room →
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="aura-pagination" aria-label="Pagination">
                {[1, 2, 3, 4].map((p) => (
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

      {activeHotel && (
        <ServiceBookingModal
          isOpen={Boolean(activeHotel)}
          onClose={() => setActiveHotel(null)}
          serviceCategory="Hotel"
          itemTitle={activeHotel.name}
          itemLocation={`${activeHotel.city}, ${activeHotel.country} (${activeHotel.mealPlan})`}
          unitPriceUsd={activeHotel.pricePerNightUsd}
          unitLabel="/ night"
        />
      )}
    </div>
  );
}
