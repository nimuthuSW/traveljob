'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { usePreferences } from '@/context/PreferencesContext';

export default function BlogIndexPage() {
  const { catalogBlogs: BLOG_POSTS } = usePreferences();
  const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('GRID');
  const [keyword, setKeyword] = useState('');
  const [sortBy, setSortBy] = useState('NEWEST');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const categoriesWithCounts = useMemo(() => {
    const map = new Map<string, number>();
    BLOG_POSTS.forEach((p) => {
      map.set(p.category, (map.get(p.category) || 0) + 1);
    });
    return Array.from(map.entries());
  }, [BLOG_POSTS]);

  const toggleCategory = (cat: string) => {
    setPage(1);
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const filteredPosts = useMemo(() => {
    const list = BLOG_POSTS.filter((post) => {
      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        const match =
          post.title.toLowerCase().includes(q) ||
          post.subtitle.toLowerCase().includes(q) ||
          post.category.toLowerCase().includes(q) ||
          post.author.name.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (selectedCategories.length > 0 && !selectedCategories.includes(post.category)) {
        return false;
      }
      return true;
    });

    if (sortBy === 'READING_TIME') {
      list.sort((a, b) => b.readingTimeMinutes - a.readingTimeMinutes);
    } else {
      list.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    }
    return list;
  }, [BLOG_POSTS, keyword, sortBy, selectedCategories]);

  const resetFilters = () => {
    setKeyword('');
    setSortBy('NEWEST');
    setSelectedCategories([]);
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
            <strong style={{ color: '#ffffff' }}>Blogs</strong>
          </nav>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: 800, marginBottom: '0.35rem' }}>
            Blogs &amp; Travel Stories
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem', maxWidth: '680px' }}>
            Field-tested travel blogs, packing checklists, luxury retreat notes, and crowd-free itinerary blueprints
            written by our destination specialists.
          </p>
        </div>
      </section>

      <div className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <div className="aura-listing-layout">
            {/* LEFT SIDEBAR: FILTERS & CATEGORIES (TravelJob /blogs style) */}
            <aside className="aura-filter-sidebar" aria-label="Blogs Filters and Categories">
              <div className="aura-filter-header">
                <span className="aura-filter-title">Filters &amp; Categories</span>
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
                  placeholder="Search articles..."
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(1);
                  }}
                  style={{ marginTop: '0.35rem', fontSize: '0.84rem', padding: '0.55rem 0.75rem' }}
                />
              </div>

              <div className="aura-filter-section">
                <label htmlFor="blog-sort-select" className="aura-filter-label">
                  Sort By
                </label>
                <select
                  id="blog-sort-select"
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ fontSize: '0.84rem', padding: '0.55rem 2.2rem 0.55rem 0.75rem' }}
                >
                  <option value="NEWEST">Newest First</option>
                  <option value="READING_TIME">Reading Time</option>
                </select>
              </div>

              <div className="aura-filter-section">
                <span className="aura-filter-label">Categories</span>
                <div className="aura-checkbox-list">
                  {categoriesWithCounts.map(([cat, count]) => (
                    <label key={cat} className="aura-checkbox-item">
                      <span>
                        {cat} <strong style={{ color: 'var(--color-ocean)' }}>({count})</strong>
                      </span>
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat)}
                        onChange={() => toggleCategory(cat)}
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
                  Showing <strong>{filteredPosts.length}</strong> of <strong>{BLOG_POSTS.length}</strong> published
                  travel blogs
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  Verified Editorial Dispatches
                </span>
              </div>

              {filteredPosts.length === 0 ? (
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
                    No blog articles match your filters
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.2rem', fontSize: '0.9rem' }}>
                    Click Reset All to browse all articles.
                  </p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
                    Reset All Filters
                  </button>
                </div>
              ) : viewMode === 'GRID' ? (
                <div className="blog-grid">
                  {filteredPosts.map((post) => (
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
                            <strong>{post.author.name}</strong> • {post.publishedAt}
                          </span>
                          <Link
                            href={`/blog/${post.slug}`}
                            style={{ fontWeight: 700, color: 'var(--color-ocean)' }}
                          >
                            Read More →
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {filteredPosts.map((post) => (
                    <article key={post.id} className="aura-list-card">
                      <Link href={`/blog/${post.slug}`} style={{ position: 'relative', minHeight: '210px', display: 'block' }}>
                        <img
                          src={post.heroImage}
                          alt={post.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </Link>
                      <div style={{ padding: '1.35rem 1.5rem', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                          <span className="spec-chip" style={{ background: 'var(--color-ocean)', color: '#fff' }}>
                            {post.category}
                          </span>
                          <span className="spec-chip">{post.readingTimeMinutes} min read</span>
                          <span className="spec-chip">{post.publishedAt}</span>
                        </div>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                        </h2>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '0.9rem' }}>
                          {post.subtitle}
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
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            By <strong>{post.author.name}</strong> ({post.author.role})
                          </span>
                          <Link href={`/blog/${post.slug}`} className="btn btn-primary btn-sm">
                            Read Article →
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="aura-pagination" aria-label="Pagination">
                {[1, 2].map((p) => (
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
