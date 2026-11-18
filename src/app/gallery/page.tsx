'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { GalleryItem } from '@/lib/CatalogListingsData';
import { usePreferences } from '@/context/PreferencesContext';

const GALLERY_CATEGORIES = ['ALL', 'Sri Lanka', 'Beach & Islands', 'Mountains', 'Culture & Heritage', 'Cities'];

export default function GalleryListingPage() {
  const { catalogGallery: GALLERY_CATALOG } = usePreferences();
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [keyword, setKeyword] = useState('');
  const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('GRID');
  const [page, setPage] = useState(1);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const filteredGallery = useMemo(() => {
    return GALLERY_CATALOG.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        const match =
          item.title.toLowerCase().includes(q) ||
          item.country.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [GALLERY_CATALOG, selectedCategory, keyword]);

  return (
    <div>
      {/* TravelJob PAGE BANNER */}
      <section className="aura-page-banner">
        <div className="container">
          <nav className="aura-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <strong style={{ color: '#ffffff' }}>Gallery</strong>
          </nav>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: 800, marginBottom: '0.35rem' }}>
            Gallery
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem', maxWidth: '680px' }}>
            Experience the breathtaking beauty of our destinations—a visual collection of nature, heritage, and
            unforgettable traveler moments.
          </p>
        </div>
      </section>

      <div className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          {/* FILTER & VIEW BAR */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.75rem',
              padding: '1rem 1.25rem',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-strong)',
              borderRadius: 'var(--radius-xl)',
            }}
          >
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              {GALLERY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setPage(1);
                  }}
                  style={{
                    padding: '0.45rem 0.9rem',
                    borderRadius: '999px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: '1px solid',
                    borderColor: selectedCategory === cat ? 'var(--color-ocean)' : 'var(--border-strong)',
                    background: selectedCategory === cat ? 'var(--color-ocean)' : 'var(--bg-canvas)',
                    color: selectedCategory === cat ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {cat === 'ALL' ? 'All Locations' : cat}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search location..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                style={{ width: '210px', fontSize: '0.84rem', padding: '0.5rem 0.75rem' }}
              />
              <div className="aura-view-toggle-group" style={{ width: '150px' }}>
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
            </div>
          </div>

          {viewMode === 'GRID' ? (
            <div className="tours-grid">
              {filteredGallery.map((item) => (
                <article
                  key={item.id}
                  className="tour-card"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setLightboxItem(item)}
                >
                  <div className="tour-card-media" style={{ height: '240px' }}>
                    <img src={item.image} alt={item.title} className="tour-card-img" />
                    <div className="tour-card-badges">
                      <span className="badge badge-ocean">{item.country}</span>
                      <span className="badge badge-dark">{item.category}</span>
                    </div>
                  </div>
                  <div className="tour-card-body">
                    <div className="tour-card-meta">
                      <span>{item.date}</span>
                      <span style={{ fontWeight: 700, color: 'var(--color-ocean)' }}>View Fullscreen ⤢</span>
                    </div>
                    <h3 className="tour-card-title">{item.title}</h3>
                    <p className="tour-card-subtitle" style={{ marginBottom: 0 }}>
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {filteredGallery.map((item) => (
                <article
                  key={item.id}
                  className="aura-list-card"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setLightboxItem(item)}
                >
                  <div style={{ position: 'relative', minHeight: '200px' }}>
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ padding: '1.35rem 1.5rem', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.45rem' }}>
                      <span className="spec-chip" style={{ background: 'var(--color-ocean)', color: '#fff' }}>
                        {item.country}
                      </span>
                      <span className="spec-chip">{item.date}</span>
                      <span className="spec-chip">{item.category}</span>
                    </div>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.35rem' }}>{item.title}</h2>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                      {item.description}
                    </p>
                    <div style={{ marginTop: 'auto', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-ocean)' }}>
                      Click to open high-resolution photo →
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* TravelJob Pagination */}
          <div className="aura-pagination" aria-label="Pagination">
            {[1, 2, 3].map((p) => (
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

      {/* LIGHTBOX MODAL */}
      {lightboxItem && (
        <div
          className="drawer-backdrop"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden',
              maxWidth: '780px',
              width: '100%',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <div style={{ position: 'relative', height: '420px', background: '#061621' }}>
              <img
                src={lightboxItem.image}
                alt={lightboxItem.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setLightboxItem(null)}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'rgba(6,22,33,0.85)',
                  color: '#fff',
                  borderColor: 'rgba(255,255,255,0.3)',
                }}
              >
                Close ✕
              </button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-ocean)', fontWeight: 700, marginBottom: '0.25rem' }}>
                {lightboxItem.country} • {lightboxItem.date} • Photographed by {lightboxItem.photographer}
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.45rem' }}>{lightboxItem.title}</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {lightboxItem.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
