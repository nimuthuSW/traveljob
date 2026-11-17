import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { BLOG_POSTS, TOURS } from '@/lib/data';
import { buildBlogPostSchema } from '@/lib/seo-schema';
import { TourCard } from '@/components/TourCard';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return { title: 'Article Not Found' };
  return {
    title: post.title,
    description: post.subtitle,
    openGraph: {
      title: post.title,
      description: post.subtitle,
      images: [post.heroImage],
    },
  };
}

export default async function BlogPostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  const embeddedTour = TOURS.find((t) => t.slug === post.embeddedTourSlug) || TOURS[0];
  const jsonLd = buildBlogPostSchema(post);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="section" style={{ paddingTop: '2rem' }}>
        <div className="container" style={{ maxWidth: '980px' }}>
          {/* BREADCRUMBS */}
          <nav
            aria-label="Breadcrumb"
            style={{
              fontSize: '0.84rem',
              color: 'var(--text-muted)',
              marginBottom: '1rem',
              display: 'flex',
              gap: '0.5rem',
            }}
          >
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/blog">Compass Journal</Link>
            <span>/</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{post.category}</span>
          </nav>

          {/* HEADER */}
          <span className="eyebrow">
            {post.category} • {post.readingTimeMinutes} min read • Fact-Checked{' '}
            {post.lastVerifiedAt}
          </span>
          <h1
            style={{
              fontSize: 'clamp(1.9rem, 3.6vw, 2.85rem)',
              fontWeight: 800,
              marginBottom: '0.75rem',
            }}
          >
            {post.title}
          </h1>
          <p
            style={{
              fontSize: '1.12rem',
              color: 'var(--text-secondary)',
              marginBottom: '1.35rem',
            }}
          >
            {post.subtitle}
          </p>

          {/* AUTHOR E-E-A-T BAR */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              padding: '1rem 1.25rem',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.75rem',
              fontSize: '0.86rem',
            }}
          >
            <div>
              Written by <strong>{post.author.name}</strong> ({post.author.role}) •{' '}
              <span style={{ color: 'var(--color-ocean)', fontWeight: 600 }}>
                {post.author.credentials}
              </span>
            </div>
            <span style={{ color: 'var(--text-muted)' }}>Published {post.publishedAt}</span>
          </div>

          {/* HERO IMAGE */}
          <div
            style={{
              height: '420px',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              marginBottom: '2rem',
            }}
          >
            <img
              src={post.heroImage}
              alt={post.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          {/* TL;DR QUICK FACTS FOR AI CITATIONS & READERS */}
          <div className="quick-facts-grid">
            {post.quickFacts.map((qf, idx) => (
              <div key={idx} className="quick-fact-box">
                <span className="quick-fact-label">{qf.label}</span>
                <span className="quick-fact-value">{qf.value}</span>
              </div>
            ))}
          </div>

          {/* EDITORIAL BODY SECTIONS */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '2.5rem' }}>
            {post.sections.map((sec) => (
              <section
                key={sec.id}
                id={sec.id}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '2rem',
                }}
              >
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem' }}>
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, i) => (
                  <p
                    key={i}
                    style={{
                      fontSize: '1.02rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '1rem',
                      lineHeight: 1.75,
                    }}
                  >
                    {p}
                  </p>
                ))}

                {sec.calloutTip && (
                  <div
                    style={{
                      background: 'var(--color-ocean-soft)',
                      borderLeft: '4px solid var(--color-ocean)',
                      padding: '1rem 1.25rem',
                      borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                      marginTop: '1rem',
                      fontSize: '0.94rem',
                      fontWeight: 600,
                      color: 'var(--color-ocean-dark)',
                    }}
                  >
                    💡 {sec.calloutTip}
                  </div>
                )}

                {sec.checklistItems && (
                  <div
                    style={{
                      marginTop: '1.25rem',
                      background: 'var(--bg-Warm-stone)',
                      padding: '1.25rem',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '0.65rem' }}>
                      Field Checklist:
                    </h3>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {sec.checklistItems.map((item, idx) => (
                        <li key={idx} style={{ display: 'flex', gap: '0.6rem', fontSize: '0.92rem' }}>
                          <span style={{ color: 'var(--color-pine)', fontWeight: 800 }}>✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* CONTENT-TO-COMMERCE EMBEDDED BOOKABLE TOUR */}
          <section
            style={{
              background: 'var(--bg-Warm-stone)',
              border: '1.5px solid var(--border-strong)',
              borderRadius: 'var(--radius-xl)',
              padding: '2rem',
              marginBottom: '2.5rem',
            }}
          >
            <div style={{ marginBottom: '1.25rem' }}>
              <span className="eyebrow">Turn This Guide Into Reality</span>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                Book the Matching Curated Expedition
              </h2>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                Skip the 30-day railway ticket scramble and logistics—join our small-group departure
                led by {post.author.name}.
              </p>
            </div>

            <div style={{ maxWidth: '520px' }}>
              <TourCard tour={embeddedTour} />
            </div>
          </section>

          {/* FAQ SCHEMA SECTION */}
          <section>
            <span className="eyebrow">Reader Questions</span>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '1rem' }}>
              Frequently Asked Questions
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {post.faqs.map((f, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem',
                  }}
                >
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                    {f.question}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{f.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </article>
    </>
  );
}
