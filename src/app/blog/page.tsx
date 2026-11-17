import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BLOG_POSTS } from '@/lib/data';

export const metadata: Metadata = {
  title: 'The Compass Journal — Inspiring Travel Blogs & Field Blueprints',
  description:
    'Field-tested travel blogs, packing checklists, and crowd-free itinerary blueprints written by TravelJob’s local historians and mountaineers.',
};

export default function BlogIndexPage() {
  return (
    <div className="section">
      <div className="container">
        <div style={{ maxWidth: '760px', marginBottom: '2.5rem' }}>
          <span className="eyebrow">The Compass Journal</span>
          <h1 className="section-title">Inspiring Travel Blogs &amp; Field Blueprints</h1>
          <p className="section-subtitle">
            Every article is written first-hand by our regional guides—complete with exact train
            timings, packing checklists, and direct links to the matching curated tour.
          </p>
        </div>

        <div className="blog-grid">
          {BLOG_POSTS.map((post) => (
            <article key={post.id} className="blog-card">
              <Link href={`/blog/${post.slug}`} className="blog-card-media">
                <img src={post.heroImage} alt={post.title} className="blog-card-img" />
              </Link>
              <div className="blog-card-body">
                <span className="blog-category-tag">
                  {post.category} • {post.readingTimeMinutes} min read
                </span>
                <h2 className="blog-card-title">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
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
    </div>
  );
}
