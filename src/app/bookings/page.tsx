'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookingRecord } from '@/lib/booking-store';
import { usePreferences } from '@/context/PreferencesContext';

export default function BookingsPortalPage() {
  const router = useRouter();
  const { formatPrice } = usePreferences();

  const [lookupRef, setLookupRef] = useState('TJ-2026-84920');
  const [lookupError, setLookupError] = useState('');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookings() {
      try {
        const res = await fetch('/api/bookings/confirm');
        if (res.ok) {
          const data = await res.json();
          if (data.bookings) setBookings(data.bookings);
        }
      } catch {
        // Ignore
      } finally {
        setLoading(false);
      }
    }
    fetchBookings();
  }, []);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const cleanRef = lookupRef.trim().toUpperCase();
    if (!cleanRef) {
      setLookupError('Please enter your booking reference code (e.g., TJ-2026-84920).');
      return;
    }
    if (!/^TJ-\d{4}-\d{4,6}$/.test(cleanRef)) {
      setLookupError('Invalid format. Booking references must match TJ-YYYY-XXXXX (e.g., TJ-2026-84920).');
      return;
    }
    if (!loading && bookings.length > 0 && !bookings.some((b) => b.bookingReference.toUpperCase() === cleanRef)) {
      setLookupError(
        `No reservation found matching "${cleanRef}". Try active reference TJ-2026-84920 or TJ-2026-91044.`
      );
      return;
    }
    router.push(`/bookings/${encodeURIComponent(cleanRef)}`);
  };

  return (
    <div className="section">
      <div className="container">
        <div style={{ maxWidth: '720px', marginBottom: '2.5rem' }}>
          <span className="eyebrow">Traveler Self-Service &amp; E-Vouchers</span>
          <h1 className="section-title">Manage Your Bookings &amp; QR Vouchers</h1>
          <p className="section-subtitle">
            Retrieve your official QR boarding voucher, download `.ics` calendar itineraries, check
            scheduled balance dates, or request instant free cancellation within policy windows.
          </p>
        </div>

        {/* LOOKUP BOX */}
        <form
          onSubmit={handleLookupSubmit}
          noValidate
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.6rem',
            marginBottom: '2.5rem',
            display: 'flex',
            gap: '1rem',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            boxShadow: 'var(--shadow-xs)',
          }}
        >
          <div style={{ flex: 1, minWidth: '240px' }}>
            <label htmlFor="booking-ref-input" className="form-label">
              Enter Booking Reference Code
            </label>
            <input
              id="booking-ref-input"
              type="text"
              className={`form-input ${lookupError ? 'input-error' : ''}`}
              placeholder="e.g., TJ-2026-84920"
              value={lookupRef}
              onChange={(e) => {
                setLookupRef(e.target.value);
                if (lookupError) setLookupError('');
              }}
              style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}
            />
            {lookupError && <div className="form-error-msg">{lookupError}</div>}
          </div>
          <button
            type="submit"
            id="lookup-voucher-btn"
            className="btn btn-primary"
            style={{ marginTop: '1.55rem' }}
          >
            Open QR E-Voucher →
          </button>
        </form>

        {/* RECENT CONFIRMED BOOKINGS */}
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.1rem' }}>
            Active &amp; Recent Reservations ({bookings.length})
          </h2>

          {loading ? (
            <p>Loading reservations...</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {bookings.map((b) => (
                <div
                  key={b.bookingReference}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.35rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1.5rem',
                    flexWrap: 'wrap',
                    boxShadow: 'var(--shadow-xs)',
                  }}
                >
                  <div style={{ display: 'flex', gap: '1.1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <img
                      src={b.tourHeroImage}
                      alt={b.tourTitle}
                      style={{
                        width: '104px',
                        height: '84px',
                        objectFit: 'cover',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    />
                    <div>
                      <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', marginBottom: '0.3rem' }}>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            background: 'var(--color-ocean-soft)',
                            color: 'var(--color-ocean)',
                            padding: '0.15rem 0.55rem',
                            borderRadius: '4px',
                          }}
                        >
                          {b.bookingReference}
                        </span>
                        <span
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            padding: '0.15rem 0.55rem',
                            borderRadius: '99px',
                            background:
                              b.status === 'CANCELLED_REFUNDED'
                                ? 'var(--color-coral-soft)'
                                : 'var(--color-pine-soft)',
                            color:
                              b.status === 'CANCELLED_REFUNDED'
                                ? 'var(--color-coral-hover)'
                                : 'var(--color-pine)',
                          }}
                        >
                          {b.status.replace('_', ' ')}
                        </span>
                      </div>

                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.2rem' }}>
                        <Link href={`/bookings/${b.bookingReference}`}>{b.tourTitle}</Link>
                      </h3>

                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        📅 {b.startDate} → {b.endDate} • 👤 {b.leadTraveler.fullName} ({b.adults}{' '}
                        Adults{b.children > 0 ? `, ${b.children} Child` : ''}) • Via{' '}
                        {b.paymentGateway}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Paid to Date
                    </div>
                    <div className="price-num" style={{ fontSize: '1.25rem', color: 'var(--color-ocean)' }}>
                      {formatPrice(b.amountPaidUsd)}
                    </div>
                    {b.balanceDueUsd > 0 && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        Balance: {formatPrice(b.balanceDueUsd)}
                      </div>
                    )}
                    <div style={{ marginTop: '0.5rem' }}>
                      <Link
                        href={`/bookings/${b.bookingReference}`}
                        className="btn btn-ocean btn-sm"
                      >
                        View QR Voucher →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
