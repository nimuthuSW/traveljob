'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/ops-console-tj9x8k')) {
    return null;
  }

  return (
    <footer className="site-footer" id="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" style={{ display: 'inline-block', marginBottom: '1rem' }}>
              <img
                src="/brand/logo.svg"
                alt="TravelJob Logo"
                style={{
                  height: '44px',
                  width: 'auto',
                  background: '#ffffff',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '8px',
                }}
              />
            </Link>
            <p
              style={{
                color: 'rgba(248, 250, 252, 0.78)',
                fontSize: '0.92rem',
                maxWidth: '360px',
                marginBottom: '1.25rem',
              }}
            >
              Your next adventure starts here. TravelJob is your all-in-one hub for curated tours,
              inspiring travel blogs, and in-depth destination guides—turning wanderlust into a
              well-planned reality.
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '0.74rem',
                  padding: '0.25rem 0.6rem',
                  borderRadius: '4px',
                  background: 'rgba(255,255,255,0.1)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                Stripe 3DS2 Verified
              </span>
              <span
                style={{
                  fontSize: '0.74rem',
                  padding: '0.25rem 0.6rem',
                  borderRadius: '4px',
                  background: 'rgba(255,255,255,0.1)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                PayPal Express
              </span>
              <span
                style={{
                  fontSize: '0.74rem',
                  padding: '0.25rem 0.6rem',
                  borderRadius: '4px',
                  background: 'rgba(255,255,255,0.1)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                PayHere Multi-Currency
              </span>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">Curated Expeditions</h3>
            <ul className="footer-links">
              <li>
                <Link href="/tours/ceylon-highlands-sigiriya-nine-arch-expedition">
                  Ceylon Highlands &amp; Nine Arch (7D)
                </Link>
              </li>
              <li>
                <Link href="/tours/kyoto-hidden-temples-gion-night-foodie-walk">
                  Kyoto Hidden Zen &amp; Gion Tasting
                </Link>
              </li>
              <li>
                <Link href="/tours/amalfi-coast-path-of-gods-positano-wooden-yacht-escape">
                  Amalfi Cliff Trek &amp; Wooden Yacht
                </Link>
              </li>
              <li>
                <Link href="/tours/patagonia-fitz-roy-perito-moreno-glacier-trek">
                  Patagonia Fitz Roy &amp; Glaciers
                </Link>
              </li>
              <li>
                <Link href="/tours/iceland-northern-lights-crystal-ice-caves-expedition">
                  Iceland Aurora &amp; Crystal Ice Caves
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Destination Hubs</h3>
            <ul className="footer-links">
              <li>
                <Link href="/destinations/sri-lanka-highlands">Sri Lanka Tea Highlands</Link>
              </li>
              <li>
                <Link href="/destinations/kyoto-kansai-japan">Kyoto &amp; Imperial Kansai</Link>
              </li>
              <li>
                <Link href="/destinations/amalfi-coast-italy">Amalfi Coast &amp; Sorrento</Link>
              </li>
              <li>
                <Link href="/destinations/patagonia-glaciers">Southern Patagonia</Link>
              </li>
              <li>
                <Link href="/blog">The Compass Travel Journal</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Traveler Care &amp; SEO Feeds</h3>
            <ul className="footer-links">
              <li>
                <Link href="/bookings">Manage Booking / E-Voucher Lookup</Link>
              </li>
              <li>
                <Link href="/bookings/TJ-2026-84920">Sample Verified E-Voucher (TJ-2026-84920)</Link>
              </li>
              <li>
                <a href="/api/feeds/google-things-to-do" target="_blank" rel="noreferrer">
                  Google Things to Do Product Feed (JSON)
                </a>
              </li>
              <li>
                <a href="/sitemap.xml" target="_blank" rel="noreferrer">
                  Dynamic XML Sitemap
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 TravelJob Expeditions Inc. All rights reserved. Direct
            0%-Markup Booking Engine.
          </span>
          <span>
            24/7 Expedition Desk: <strong>+1 (800) 555-0199</strong> •{' '}
            <strong>concierge@traveljob.com</strong>
          </span>
        </div>
      </div>
    </footer>
  );
}
