'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { TourCard } from '@/components/TourCard';
import { usePreferences } from '@/context/PreferencesContext';

type CatalogSectionTab = 'TOURS' | 'HOTELS' | 'VEHICLES' | 'SPACES' | 'EVENTS';

export default function HomePage() {
  const router = useRouter();
  const {
    formatPrice,
    catalogTours: TOURS,
    catalogHotels: HOTELS_CATALOG,
    catalogVehicles: VEHICLES_CATALOG,
    catalogSpaces: SPACES_CATALOG,
    catalogEvents: EVENTS_CATALOG,
    catalogDestinations: AURA_DESTINATIONS_CATALOG,
    catalogGallery: GALLERY_CATALOG,
    catalogBlogs: BLOG_POSTS,
  } = usePreferences();

  // Search Dock state
  const [searchCategory, setSearchCategory] = useState<string>('/tours');
  const [searchDestination, setSearchDestination] = useState('ALL');
  const [searchKeyword, setSearchKeyword] = useState('');

  // Multi-Service Catalog Preview Tab
  const [activeServiceTab, setActiveServiceTab] = useState<CatalogSectionTab>('TOURS');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchDestination !== 'ALL') params.set('country', searchDestination);
    if (searchKeyword.trim()) params.set('q', searchKeyword.trim());
    const qs = params.toString();
    router.push(qs ? `${searchCategory}?${qs}` : searchCategory);
  };

  return (
    <div>
      {/* HERO SHOWCASE */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-frame">
            <img
              src="/images/hero-highland-train.jpg"
              alt="Blue mountain train crossing Nine Arch Bridge in Ella, Sri Lanka"
              className="hero-bg-image"
            />
            <div className="hero-overlay" />

            <div className="hero-content">
              <div className="hero-location-tag">
                <span>📍 Discover the Beauty of Sri Lanka &amp; Beyond</span>
              </div>

              <h1 className="hero-title">
                Explore Breathtaking Destinations &amp; Unforgettable Experiences.
              </h1>

              <p className="hero-lead">
                Your all-in-one travel platform for curated Tours, Hotels, Vehicles (Land, Water &amp; Air), Spaces,
                Events, Destinations, Gallery, and Blogs.
              </p>

              {/* TravelJob CATEGORY PILLS */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.45rem',
                  marginTop: '1.25rem',
                }}
              >
                {[
                  { label: 'Tours', href: '/tours' },
                  { label: 'Hotels', href: '/hotels' },
                  { label: 'Vehicles', href: '/vehicles' },
                  { label: 'Spaces', href: '/spaces' },
                  { label: 'Events', href: '/events' },
                  { label: 'Destinations', href: '/destinations' },
                  { label: 'Gallery', href: '/gallery' },
                  { label: 'Blogs', href: '/blogs' },
                ].map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => setSearchCategory(item.href)}
                    style={{
                      padding: '0.45rem 0.95rem',
                      borderRadius: '999px',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: '1px solid',
                      borderColor:
                        searchCategory === item.href ? 'var(--color-coral)' : 'rgba(255,255,255,0.28)',
                      background:
                        searchCategory === item.href ? 'var(--color-coral)' : 'rgba(6, 22, 33, 0.65)',
                      color: '#ffffff',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <form
              className="search-dock"
              id="hero-trip-finder-form"
              onSubmit={handleSearchSubmit}
              aria-label="Search across Tours, Hotels, Vehicles, Spaces, Events, and Destinations"
            >
              <div className="search-field">
                <label htmlFor="hero-select-category" className="search-label">
                  Service Category
                </label>
                <select
                  id="hero-select-category"
                  className="search-select"
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                >
                  <option value="/tours">Tours &amp; Holiday Packages</option>
                  <option value="/hotels">Hotels &amp; Luxury Resorts</option>
                  <option value="/vehicles">Vehicles (Car, Van, Boat, Helicopter)</option>
                  <option value="/spaces">Spaces &amp; Local Experiences</option>
                  <option value="/events">Events &amp; Cultural Festivals</option>
                  <option value="/destinations">Destinations &amp; Regional Hubs</option>
                  <option value="/gallery">Destination Photo Gallery</option>
                  <option value="/blogs">Blogs &amp; Travel Blueprints</option>
                </select>
              </div>

              <div className="search-field">
                <label htmlFor="hero-select-destination" className="search-label">
                  Destination Country
                </label>
                <select
                  id="hero-select-destination"
                  className="search-select"
                  value={searchDestination}
                  onChange={(e) => setSearchDestination(e.target.value)}
                >
                  <option value="ALL">All Destinations (Sri Lanka &amp; Global)</option>
                  <option value="Sri Lanka">Sri Lanka — Sigiriya, Kandy, Ella &amp; Bentota</option>
                  <option value="Maldives">Maldives — Malé &amp; Coral Atolls</option>
                  <option value="Japan">Japan — Kyoto &amp; Imperial Kansai</option>
                  <option value="Italy">Italy — Amalfi Coast &amp; Capri</option>
                  <option value="Argentina">Patagonia — Fitz Roy &amp; Glaciers</option>
                  <option value="Iceland">Iceland — Aurora &amp; Ice Caves</option>
                </select>
              </div>

              <div className="search-field">
                <label htmlFor="hero-search-keyword" className="search-label">
                  Keyword or Experience
                </label>
                <input
                  id="hero-search-keyword"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Dream Route, Van, Kandy, Resort..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  style={{ border: 'none', padding: '0.25rem 0', background: 'transparent', fontWeight: 600 }}
                />
              </div>

              <button type="submit" id="hero-search-submit-btn" className="btn btn-primary btn-lg">
                Search Listing →
              </button>
            </form>
          </div>

          {/* TravelJob 4 QUICK ACTION CARDS */}
          <div className="trust-strip">
            <Link href="/tours/sri-lanka/tour-package-14" className="trust-item">
              <div className="trust-badge-icon">💬</div>
              <div>
                <div className="trust-item-title">Live Chat &amp; Expert Desk</div>
                <p className="trust-item-desc">
                  Instant help from our dedicated destination specialists.
                </p>
              </div>
            </Link>

            <Link href="/tours/sri-lanka/tour-package-14" className="trust-item">
              <div className="trust-badge-icon">✉</div>
              <div>
                <div className="trust-item-title">Customer Inquiry</div>
                <p className="trust-item-desc">
                  Submit a detailed tailor-made question or custom route request.
                </p>
              </div>
            </Link>

            <a href="#site-footer" className="trust-item">
              <div className="trust-badge-icon">☎</div>
              <div>
                <div className="trust-item-title">Contact Us Directly</div>
                <p className="trust-item-desc">
                  Reach our 24/7 concierge desk via email or phone anytime.
                </p>
              </div>
            </a>

            <Link href="/bookings" className="trust-item">
              <div className="trust-badge-icon">✓</div>
              <div>
                <div className="trust-item-title">Manage Booking</div>
                <p className="trust-item-desc">
                  View, download QR e-vouchers, modify, or cancel your reservations.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* MULTI-CATEGORY LISTING SHOWCASE (TOURS, HOTELS, VEHICLES, SPACES, EVENTS) */}
      <section className="section" id="featured-tours-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">All-In-One Travel Marketplace</span>
              <h2 className="section-title">Browse Tours, Hotels, Vehicles, Spaces &amp; Events</h2>
              <p className="section-subtitle">
                Switch categories below or open any dedicated catalog page with full sidebar filters, Grid/List views,
                and instant online booking.
              </p>
            </div>

            <div className="filter-pills" role="tablist" aria-label="Switch marketplace category">
              {[
                { id: 'TOURS', label: `Tours (${TOURS.length})` },
                { id: 'HOTELS', label: `Hotels (${HOTELS_CATALOG.length})` },
                { id: 'VEHICLES', label: `Vehicles (${VEHICLES_CATALOG.length})` },
                { id: 'SPACES', label: `Spaces (${SPACES_CATALOG.length})` },
                { id: 'EVENTS', label: `Events (${EVENTS_CATALOG.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeServiceTab === tab.id}
                  className={`filter-pill ${activeServiceTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveServiceTab(tab.id as CatalogSectionTab)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {activeServiceTab === 'TOURS' && (
            <>
              <div className="tours-grid">
                {TOURS.slice(0, 6).map((tour) => (
                  <TourCard key={tour.id} tour={tour} />
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <Link href="/tours" className="btn btn-ocean">
                  Open Full Tours Listing with Filters &amp; Views →
                </Link>
              </div>
            </>
          )}

          {activeServiceTab === 'HOTELS' && (
            <>
              <div className="tours-grid">
                {HOTELS_CATALOG.slice(0, 6).map((hotel) => (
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
                        <span className="rating-pill">★ {hotel.ratingAvg}</span>
                      </div>
                      <h3 className="tour-card-title">
                        <Link href="/hotels">{hotel.name}</Link>
                      </h3>
                      <p className="tour-card-subtitle">{hotel.description}</p>
                      <div className="tour-card-specs">
                        <span className="spec-chip">{hotel.category}</span>
                        <span className="spec-chip">{hotel.mealPlan}</span>
                      </div>
                      <div className="tour-card-footer">
                        <div>
                          <span className="price-block-label">Per Night</span>
                          <span className="price-block-value">{formatPrice(hotel.pricePerNightUsd)}</span>
                        </div>
                        <Link href="/hotels" className="btn btn-primary btn-sm">
                          View in Hotels →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <Link href="/hotels" className="btn btn-ocean">
                  Open Full Hotels Listing ({HOTELS_CATALOG.length}) →
                </Link>
              </div>
            </>
          )}

          {activeServiceTab === 'VEHICLES' && (
            <>
              <div className="tours-grid">
                {VEHICLES_CATALOG.slice(0, 6).map((v) => (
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
                      <h3 className="tour-card-title">
                        <Link href="/vehicles">{v.title}</Link>
                      </h3>
                      <p className="tour-card-subtitle">{v.description}</p>
                      <div className="tour-card-specs">
                        <span className="spec-chip">{v.experienceCategory}</span>
                        <span className="spec-chip">{v.vehicleType}</span>
                      </div>
                      <div className="tour-card-footer">
                        <div>
                          <span className="price-block-label">Daily Rate</span>
                          <span className="price-block-value">{formatPrice(v.pricePerDayUsd)}</span>
                        </div>
                        <Link href="/vehicles" className="btn btn-primary btn-sm">
                          View in Vehicles →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <Link href="/vehicles" className="btn btn-ocean">
                  Open Full Vehicles Listing (Land, Water &amp; Air) →
                </Link>
              </div>
            </>
          )}

          {activeServiceTab === 'SPACES' && (
            <>
              <div className="tours-grid">
                {SPACES_CATALOG.map((sp) => (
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
                      <h3 className="tour-card-title">
                        <Link href="/spaces">{sp.title}</Link>
                      </h3>
                      <p className="tour-card-subtitle">{sp.description}</p>
                      <div className="tour-card-specs">
                        <span className="spec-chip">{sp.experienceLabel}</span>
                        <span className="spec-chip">{sp.capacityLabel}</span>
                      </div>
                      <div className="tour-card-footer">
                        <div>
                          <span className="price-block-label">Session Rate</span>
                          <span className="price-block-value">{formatPrice(sp.pricePerSessionUsd)}</span>
                        </div>
                        <Link href="/spaces" className="btn btn-primary btn-sm">
                          View in Spaces →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <Link href="/spaces" className="btn btn-ocean">
                  Open Full Spaces Listing →
                </Link>
              </div>
            </>
          )}

          {activeServiceTab === 'EVENTS' && (
            <>
              <div className="tours-grid">
                {EVENTS_CATALOG.slice(0, 6).map((evt) => (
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
                      <h3 className="tour-card-title">
                        <Link href="/events">{evt.title}</Link>
                      </h3>
                      <p className="tour-card-subtitle">{evt.description}</p>
                      <div className="tour-card-specs">
                        <span className="spec-chip">{evt.eventType}</span>
                        <span className="spec-chip">{evt.dateLabel}</span>
                      </div>
                      <div className="tour-card-footer">
                        <div>
                          <span className="price-block-label">Ticket Pass</span>
                          <span className="price-block-value">{formatPrice(evt.priceUsd)}</span>
                        </div>
                        <Link href="/events" className="btn btn-primary btn-sm">
                          View in Events →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <Link href="/events" className="btn btn-ocean">
                  Open Full Events Listing →
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* SIMPLE 4-STEP BOOKING PROCESS (TravelJob STYLE) */}
      <section className="section section-warm">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 2.25rem' }}>
            <span className="eyebrow">Simple Booking Process</span>
            <h2 className="section-title">Plan Your Dream Vacation in 4 Easy Steps</h2>
            <p className="section-subtitle">
              Whether booking a 10-day Sri Lanka tour, a luxury hotel, or a private vehicle charter, our workflow keeps
              everything transparent.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {[
              {
                step: 'Step 01',
                title: 'Get a Quote',
                desc: 'Select your package online or contact our destination experts by email or phone for a custom price.',
              },
              {
                step: 'Step 02',
                title: 'Get the Invoice',
                desc: 'Receive an itemized itinerary and official pro-forma invoice prepared by our reservation team.',
              },
              {
                step: 'Step 03',
                title: 'Make Advance Payment',
                desc: 'Lock in your reservation with a 25% deposit or full payment via secure online checkout.',
              },
              {
                step: 'Step 04',
                title: 'Experience Your Reservation',
                desc: 'We confirm your hotels, dates, and private chauffeur transport with a verified QR e-voucher.',
              },
            ].map((item) => (
              <div
                key={item.step}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-xl)',
                  padding: '1.5rem',
                  boxShadow: 'var(--shadow-xs)',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    padding: '0.25rem 0.65rem',
                    borderRadius: '999px',
                    background: 'rgba(11, 79, 108, 0.1)',
                    color: 'var(--color-ocean)',
                    fontSize: '0.74rem',
                    fontWeight: 800,
                    marginBottom: '0.75rem',
                  }}
                >
                  {item.step}
                </span>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.45rem' }}>{item.title}</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR DESTINATIONS (TravelJob STYLE) */}
      <section className="section" id="destinations-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Popular Destinations</span>
              <h2 className="section-title">Find Your Next Unforgettable Adventure</h2>
              <p className="section-subtitle">
                Explore Ella Hill Country Escape, Nuwara Eliya Post Office, Gregory Park, Malé Maldives, Kyoto, and the
                Amalfi Coast.
              </p>
            </div>
            <Link href="/destinations" className="btn btn-outline">
              Explore All Destinations →
            </Link>
          </div>

          <div className="tours-grid">
            {AURA_DESTINATIONS_CATALOG.slice(0, 6).map((dest) => (
              <article key={dest.id} className="tour-card">
                <div className="tour-card-media">
                  <img src={dest.image} alt={dest.name} className="tour-card-img" loading="lazy" />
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
                    <Link href={`/destinations/${dest.linkedGuideSlug || 'sri-lanka-highlands'}`}>{dest.name}</Link>
                  </h3>
                  <p className="tour-card-subtitle">{dest.description}</p>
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
        </div>
      </section>

      {/* GALLERY PREVIEW STRIP */}
      <section className="section section-warm" id="gallery-preview-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Visual Stories</span>
              <h2 className="section-title">Destination Photo Gallery</h2>
              <p className="section-subtitle">
                Moments captured across Sri Lanka, the Maldives, Kyoto, the Alps, and the Mediterranean.
              </p>
            </div>
            <Link href="/gallery" className="btn btn-outline">
              Open Full Gallery →
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1.15rem',
            }}
          >
            {GALLERY_CATALOG.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href="/gallery"
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  display: 'block',
                  boxShadow: 'var(--shadow-xs)',
                }}
              >
                <div style={{ height: '185px', overflow: 'hidden' }}>
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ padding: '1rem' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-ocean)', fontWeight: 700 }}>
                    {item.country} • {item.date}
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.96rem', margin: '0.2rem 0 0.35rem' }}>{item.title}</div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: 0 }}>{item.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BLOGS & FIELD BLUEPRINTS */}
      <section className="section" id="compass-journal-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Travel Blogs &amp; Stories</span>
              <h2 className="section-title">Latest Blogs &amp; Field Blueprints</h2>
              <p className="section-subtitle">
                Written first-hand by our on-the-ground historians, mountaineers, and culinary hosts—with live bookable
                tours embedded inside every guide.
              </p>
            </div>
            <Link href="/blogs" className="btn btn-outline">
              View All Blogs →
            </Link>
          </div>

          <div className="blog-grid">
            {BLOG_POSTS.map((post) => (
              <article key={post.id} className="blog-card" id={`blog-card-${post.slug}`}>
                <Link href={`/blog/${post.slug}`} className="blog-card-media">
                  <img src={post.heroImage} alt={post.title} className="blog-card-img" loading="lazy" />
                </Link>
                <div className="blog-card-body">
                  <span className="blog-category-tag">
                    {post.category} • {post.readingTimeMinutes} min read
                  </span>
                  <h3 className="blog-card-title">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p className="blog-card-excerpt">{post.subtitle}</p>

                  <div className="blog-author-row">
                    <span>
                      By <strong>{post.author.name}</strong>
                    </span>
                    <Link href={`/blog/${post.slug}`} style={{ fontWeight: 700, color: 'var(--color-ocean)' }}>
                      Read Blueprint →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
