'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { TOURS, DESTINATIONS, BLOG_POSTS } from '@/lib/data';
import { TourCard } from '@/components/TourCard';
import { usePreferences } from '@/context/PreferencesContext';

export default function HomePage() {
  const router = useRouter();
  const { formatPrice } = usePreferences();

  // Search Dock state
  const [searchDestination, setSearchDestination] = useState('ALL');
  const [searchType, setSearchType] = useState('ALL');
  const [searchDifficulty, setSearchDifficulty] = useState('ALL');

  // Featured Tour Filter state
  const [activeTab, setActiveTab] = useState<string>('ALL');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchDestination !== 'ALL') params.set('country', searchDestination);
    if (searchType !== 'ALL') params.set('type', searchType);
    if (searchDifficulty !== 'ALL') params.set('difficulty', searchDifficulty);
    router.push(`/tours?${params.toString()}`);
  };

  const filteredTours = TOURS.filter((tour) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'MULTI_DAY') return tour.tourType === 'MULTI_DAY';
    if (activeTab === 'WEEKEND')
      return tour.tourType === 'WEEKEND_ESCAPE' || tour.tourType === 'DAY_TOUR';
    if (activeTab === 'CULTURAL') return tour.category === 'Cultural & Culinary';
    if (activeTab === 'MOUNTAIN')
      return tour.category === 'Mountain & Trekking' || tour.category === 'Wildlife & Nature';
    return true;
  });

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
                <span>📍 Featured Dispatch: Nine Arch Viaduct &amp; Pekoe Trail, Sri Lanka</span>
              </div>

              <h1 className="hero-title">
                Turn Wanderlust Into a Well-Planned Reality.
              </h1>

              <p className="hero-lead">
                Your all-in-one hub for historian-led small-group tours, field-tested travel blogs,
                and in-depth destination guides. From weekend escapes to bucket-list expeditions.
              </p>
            </div>

            <form
              className="search-dock"
              id="hero-trip-finder-form"
              onSubmit={handleSearchSubmit}
              aria-label="Search curated tours and destination guides"
            >
              <div className="search-field">
                <label htmlFor="hero-select-destination" className="search-label">
                  Where to Next?
                </label>
                <select
                  id="hero-select-destination"
                  className="search-select"
                  value={searchDestination}
                  onChange={(e) => setSearchDestination(e.target.value)}
                >
                  <option value="ALL">All Iconic Destinations (6 Countries)</option>
                  <option value="Sri Lanka">Sri Lanka — Tea Highlands &amp; Sigiriya</option>
                  <option value="Japan">Japan — Kyoto &amp; Imperial Kansai</option>
                  <option value="Italy">Italy — Amalfi Coast &amp; Capri</option>
                  <option value="Argentina">Patagonia — Fitz Roy &amp; Glaciers</option>
                  <option value="Morocco">Morocco — High Atlas &amp; Sahara</option>
                  <option value="Iceland">Iceland — Aurora &amp; Ice Caves</option>
                </select>
              </div>

              <div className="search-field">
                <label htmlFor="hero-select-style" className="search-label">
                  Trip Duration &amp; Style
                </label>
                <select
                  id="hero-select-style"
                  className="search-select"
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value)}
                >
                  <option value="ALL">Any Duration (Day Trips to 7-Day Expeditions)</option>
                  <option value="MULTI_DAY">Bucket-List Multi-Day Expeditions (5–7 Days)</option>
                  <option value="WEEKEND_ESCAPE">Long Weekend Escapes (3–4 Days)</option>
                  <option value="DAY_TOUR">Curated Full-Day Walks (1 Day)</option>
                </select>
              </div>

              <div className="search-field">
                <label htmlFor="hero-select-pace" className="search-label">
                  Activity Pace
                </label>
                <select
                  id="hero-select-pace"
                  className="search-select"
                  value={searchDifficulty}
                  onChange={(e) => setSearchDifficulty(e.target.value)}
                >
                  <option value="ALL">All Paces (Easy to Challenging)</option>
                  <option value="Easy">Easy — Cultural, Culinary &amp; Scenic</option>
                  <option value="Moderate">Moderate — Ridge Walks &amp; Coastal Trails</option>
                  <option value="Challenging">Challenging — Alpine &amp; Glacier Treks</option>
                </select>
              </div>

              <button
                type="submit"
                id="hero-search-submit-btn"
                className="btn btn-primary btn-lg"
              >
                Explore Trips →
              </button>
            </form>
          </div>

          {/* 4-PILLAR DIRECT BOOKING TRUST STRIP */}
          <div className="trust-strip">
            <div className="trust-item">
              <div className="trust-badge-icon">25%</div>
              <div>
                <div className="trust-item-title">Reserve with 25% Deposit</div>
                <p className="trust-item-desc">
                  Lock in multi-day expeditions today; balance auto-scheduled 30 days prior.
                </p>
              </div>
            </div>

            <div className="trust-item">
              <div className="trust-badge-icon">✓</div>
              <div>
                <div className="trust-item-title">0% Hidden OTA Markup</div>
                <p className="trust-item-desc">
                  Direct operator pricing with instant QR e-vouchers &amp; 15-min seat hold protection.
                </p>
              </div>
            </div>

            <div className="trust-item">
              <div className="trust-badge-icon">👥</div>
              <div>
                <div className="trust-item-title">Intimate Groups (Max 8–12)</div>
                <p className="trust-item-desc">
                  Led by licensed historians, UIAGM alpinists, and certified local naturalists.
                </p>
              </div>
            </div>

            <div className="trust-item">
              <div className="trust-badge-icon">↺</div>
              <div>
                <div className="trust-item-title">Flexible Free Cancellation</div>
                <p className="trust-item-desc">
                  100% refund up to 24h–72h before departure or instant date rescheduling.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CURATED TOURS & EXPEDITIONS */}
      <section className="section" id="featured-tours-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Handpicked Experiences</span>
              <h2 className="section-title">Curated Tours &amp; Bucket-List Expeditions</h2>
              <p className="section-subtitle">
                Every itinerary is field-tested by our regional specialists—combining private early
                access, boutique eco-lodges, and guaranteed departures.
              </p>
            </div>

            <div className="filter-pills" role="tablist" aria-label="Filter tours by category">
              {[
                { id: 'ALL', label: 'All Experiences (6)' },
                { id: 'MULTI_DAY', label: 'Multi-Day Expeditions' },
                { id: 'WEEKEND', label: 'Weekend & Day Escapes' },
                { id: 'CULTURAL', label: 'Cultural & Culinary' },
                { id: 'MOUNTAIN', label: 'Glaciers & Aurora' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  id={`home-filter-${tab.id.toLowerCase()}`}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`filter-pill ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="tours-grid">
            {filteredTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        </div>
      </section>

      {/* DESTINATION HUBS */}
      <section className="section section-warm" id="destinations-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Destination Intelligence</span>
              <h2 className="section-title">In-Depth Regional Guides</h2>
              <p className="section-subtitle">
                When to visit, weather &amp; crowd matrices, visa logistics, and regional secrets—all
                linked directly to our local departures.
              </p>
            </div>
            <Link href="/destinations" className="btn btn-outline">
              View All Destination Guides →
            </Link>
          </div>

          <div className="destinations-grid">
            {DESTINATIONS.map((dest) => (
              <Link
                key={dest.id}
                href={`/destinations/${dest.slug}`}
                className="dest-card"
                id={`dest-card-${dest.slug}`}
              >
                <img
                  src={dest.heroImage}
                  alt={dest.name}
                  className="dest-card-img"
                  loading="lazy"
                />
                <div className="dest-card-overlay" />
                <div className="dest-card-content">
                  <span className="dest-country-pill">
                    {dest.country} • {dest.continent}
                  </span>
                  <h3 className="dest-card-title">{dest.name}</h3>
                  <p className="dest-card-tagline">{dest.tagline}</p>
                  <span
                    style={{
                      display: 'inline-block',
                      marginTop: '0.75rem',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: 'var(--color-sand)',
                    }}
                  >
                    Read Regional Guide &amp; Seasonal Matrix →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CONTENT-TO-COMMERCE SPOTLIGHT BANNER */}
      <section className="section section-ocean">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '2.5rem',
              alignItems: 'center',
            }}
          >
            <div>
              <span className="eyebrow" style={{ color: 'var(--color-sand)' }}>
                Flagship 2026/2027 Dispatch
              </span>
              <h2
                style={{
                  fontSize: 'clamp(1.85rem, 3.2vw, 2.65rem)',
                  fontWeight: 800,
                  marginBottom: '1rem',
                }}
              >
                Ceylon Highlands, Sigiriya Sky Fortress &amp; Nine Arch Rail Odyssey
              </h2>
              <p
                style={{
                  color: 'rgba(248, 250, 252, 0.84)',
                  fontSize: '1.02rem',
                  marginBottom: '1.5rem',
                }}
              >
                Experience Sri Lanka’s most iconic 7-day circuit with reserved 1st-Class observation
                train seats into Ella, dawn entry to Sigiriya before tour buses arrive, and a
                guided trek on Stage 15 of The Pekoe Trail.
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '1rem',
                  padding: '1.1rem',
                  background: 'rgba(255,255,255,0.06)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1.75rem',
                }}
              >
                <div>
                  <span style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.65)' }}>
                    Full Package From
                  </span>
                  <div className="price-num" style={{ fontSize: '1.35rem', color: '#fff' }}>
                    {formatPrice(1290)}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.65)' }}>
                    25% Deposit Today
                  </span>
                  <div
                    className="price-num"
                    style={{ fontSize: '1.35rem', color: 'var(--color-sand)' }}
                  >
                    {formatPrice(322.5)}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.65)' }}>
                    Traveler Rating
                  </span>
                  <div className="price-num" style={{ fontSize: '1.35rem', color: '#fff' }}>
                    ★ 4.96 (184)
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <Link
                  href="/tours/ceylon-highlands-sigiriya-nine-arch-expedition"
                  className="btn btn-primary btn-lg"
                >
                  View 7-Day Itinerary &amp; Dates
                </Link>
                <Link
                  href="/blog/kandy-to-ella-train-complete-insider-guide"
                  className="btn btn-outline btn-lg"
                  style={{
                    background: 'transparent',
                    color: '#fff',
                    borderColor: 'rgba(255,255,255,0.3)',
                  }}
                >
                  Read Kandy–Ella Train Guide
                </Link>
              </div>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.5rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                    color: 'var(--color-sand)',
                    textTransform: 'uppercase',
                  }}
                >
                  7-Day Route Elevation &amp; Stop Preview
                </span>
                <span
                  style={{
                    fontSize: '0.75rem',
                    background: 'var(--color-pine)',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '99px',
                  }}
                >
                  Guaranteed Departures
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {TOURS[0].itinerary.slice(0, 5).map((day) => (
                  <div
                    key={day.day}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.7rem 0.9rem',
                      background: 'rgba(255,255,255,0.05)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: 'var(--color-coral)',
                        }}
                      >
                        D{day.day}
                      </span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{day.title}</div>
                        <div style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.65)' }}>
                          {day.location}
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.75rem',
                        color: 'var(--color-sand)',
                      }}
                    >
                      {day.elevationMeters}m
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THE COMPASS JOURNAL (BLOGS & GUIDES) */}
      <section className="section" id="compass-journal-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">The Compass Journal</span>
              <h2 className="section-title">Inspiring Travel Blogs &amp; Field Blueprints</h2>
              <p className="section-subtitle">
                Written first-hand by our on-the-ground historians, mountaineers, and culinary
                hosts—with live bookable tours embedded inside every guide.
              </p>
            </div>
            <Link href="/blog" className="btn btn-outline">
              Read All Articles →
            </Link>
          </div>

          <div className="blog-grid">
            {BLOG_POSTS.map((post) => (
              <article key={post.id} className="blog-card" id={`blog-card-${post.slug}`}>
                <Link href={`/blog/${post.slug}`} className="blog-card-media">
                  <img
                    src={post.heroImage}
                    alt={post.title}
                    className="blog-card-img"
                    loading="lazy"
                  />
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
                    <Link
                      href={`/blog/${post.slug}`}
                      style={{ fontWeight: 700, color: 'var(--color-ocean)' }}
                    >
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
