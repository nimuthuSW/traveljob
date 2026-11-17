import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DESTINATIONS, TOURS, BLOG_POSTS } from '@/lib/data';
import { buildDestinationSchema } from '@/lib/seo-schema';
import { TourCard } from '@/components/TourCard';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dest = DESTINATIONS.find((d) => d.slug === slug);
  if (!dest) return { title: 'Destination Not Found' };
  return {
    title: `${dest.name} Travel Guide — Best Season, Visa & Curated Tours`,
    description: dest.summary,
    openGraph: {
      title: `${dest.name} Destination Guide | TravelJob`,
      description: dest.tagline,
      images: [dest.heroImage],
    },
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dest = DESTINATIONS.find((d) => d.slug === slug);

  if (!dest) {
    notFound();
  }

  const relatedTours = TOURS.filter((t) => t.destinationSlug === dest.slug);
  const relatedBlogs = BLOG_POSTS.filter((b) => b.destinationSlug === dest.slug);
  const jsonLd = buildDestinationSchema(dest);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="section" style={{ paddingTop: '2rem' }}>
        <div className="container">
          {/* HERO BANNER */}
          <div
            style={{
              position: 'relative',
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden',
              minHeight: '400px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              padding: 'clamp(1.75rem, 4vw, 3rem)',
              color: '#ffffff',
              marginBottom: '2rem',
            }}
          >
            <img
              src={dest.heroImage}
              alt={dest.name}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            <div className="hero-overlay" />
            <div style={{ position: 'relative', zIndex: 2, maxWidth: '760px' }}>
              <span className="dest-country-pill">
                Destination Hub • {dest.country} ({dest.continent})
              </span>
              <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', fontWeight: 800, marginBottom: '0.5rem' }}>
                {dest.name}
              </h1>
              <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.9)' }}>
                {dest.tagline}
              </p>
            </div>
          </div>

          {/* LOGISTICS CHEAT SHEET */}
          <div className="quick-facts-grid">
            <div className="quick-fact-box">
              <span className="quick-fact-label">Best Time to Visit</span>
              <span className="quick-fact-value">{dest.bestTimeToVisit}</span>
            </div>
            <div className="quick-fact-box">
              <span className="quick-fact-label">Currency &amp; Payments</span>
              <span className="quick-fact-value">{dest.currencyInfo}</span>
            </div>
            <div className="quick-fact-box">
              <span className="quick-fact-label">Entry &amp; Visa</span>
              <span className="quick-fact-value">{dest.visaSummary}</span>
            </div>
            <div className="quick-fact-box">
              <span className="quick-fact-label">Avg Daily Budget</span>
              <span className="quick-fact-value price-num">{dest.avgDailyBudgetUsd}</span>
            </div>
          </div>

          {/* OVERVIEW & INSIDER TIPS */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '2rem',
              marginBottom: '3rem',
            }}
          >
            <div
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.75rem',
              }}
            >
              <span className="eyebrow">Curator’s Regional Overview</span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.85rem' }}>
                Why Visit {dest.name}
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                {dest.summary}
              </p>

              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.75rem' }}>
                Key Sub-Regions to Explore
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {dest.mustSeeRegions.map((reg, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '0.85rem',
                      background: 'var(--bg-canvas)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>
                      {reg.name}{' '}
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: '0.76rem',
                          color: 'var(--color-ocean)',
                        }}
                      >
                        • {reg.vibe}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      {reg.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* INSIDER TIPS */}
              <div
                style={{
                  background: 'var(--bg-Warm-stone)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.75rem',
                }}
              >
                <span className="eyebrow">Field-Tested Advice</span>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.85rem' }}>
                  3 Local Curator Secrets
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {dest.insiderTips.map((tip, idx) => (
                    <li
                      key={idx}
                      style={{
                        display: 'flex',
                        gap: '0.75rem',
                        fontSize: '0.92rem',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                          color: 'var(--color-coral)',
                        }}
                      >
                        0{idx + 1}
                      </span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* SEASONAL MATRIX */}
              <div
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.75rem',
                }}
              >
                <span className="eyebrow">When to Go</span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.9rem' }}>
                  Seasonal Weather &amp; Crowd Matrix
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {dest.seasonalMatrix.map((s, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                        <strong>
                          {s.season} ({s.months})
                        </strong>
                        <span
                          className="spec-chip"
                          style={{
                            background:
                              s.crowdLevel === 'Low'
                                ? 'var(--color-pine-soft)'
                                : 'var(--color-sand-soft)',
                          }}
                        >
                          Crowds: {s.crowdLevel}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        🌡 {s.weather} — {s.recommendation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* CURATED TOURS IN THIS DESTINATION */}
          <section style={{ marginBottom: '2.5rem' }}>
            <div className="section-header">
              <div>
                <span className="eyebrow">Bookable Departures</span>
                <h2 className="section-title">Curated Tours in {dest.name}</h2>
              </div>
              <Link href="/tours" className="btn btn-outline btn-sm">
                All Tours →
              </Link>
            </div>

            <div className="tours-grid">
              {relatedTours.map((tour) => (
                <TourCard key={tour.id} tour={tour} />
              ))}
            </div>
          </section>

          {/* RELATED EDITORIAL GUIDES */}
          {relatedBlogs.length > 0 && (
            <section>
              <span className="eyebrow">Further Reading</span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '1rem' }}>
                Related {dest.country} Travel Blueprints
              </h2>
              <div className="blog-grid">
                {relatedBlogs.map((post) => (
                  <article key={post.id} className="blog-card">
                    <div className="blog-card-body">
                      <span className="blog-category-tag">{post.category}</span>
                      <h3 className="blog-card-title">
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h3>
                      <p className="blog-card-excerpt">{post.subtitle}</p>
                      <Link
                        href={`/blog/${post.slug}`}
                        style={{ fontWeight: 700, color: 'var(--color-ocean)', fontSize: '0.88rem' }}
                      >
                        Read Full Article →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
