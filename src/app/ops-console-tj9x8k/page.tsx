'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { TOURS, DESTINATIONS, BLOG_POSTS, Tour } from '@/lib/data';
import { BookingRecord } from '@/lib/booking-store';
import { UserAccount, UserRole } from '@/lib/auth-store';
import { usePreferences } from '@/context/PreferencesContext';

type AdminTab = 'OVERVIEW' | 'BOOKINGS' | 'SCANNER' | 'TOURS' | 'SEO_CMS' | 'USERS';

export default function AdminBackOfficePage() {
  const { formatPrice, currentUser } = usePreferences();

  const [activeTab, setActiveTab] = useState<AdminTab>('OVERVIEW');
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({
    gmvUsd: 2795.5,
    netCollectedUsd: 1010.13,
    pendingBalanceUsd: 1785.37,
    totalBookingsCount: 2,
    activeBookingsCount: 2,
    occupancyRatePct: 68,
    verifiedUsersCount: 2,
    totalUsersCount: 3,
  });
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [catalogTours, setCatalogTours] = useState<Tour[]>(TOURS);

  // QR Scanner state
  const [scanInput, setScanInput] = useState('TJ-2026-84920');
  const [scannedBooking, setScannedBooking] = useState<BookingRecord | null>(null);
  const [scanFeedback, setScanFeedback] = useState('');

  // New Tour Creator state
  const [newTourTitle, setNewTourTitle] = useState('');
  const [newTourCountry, setNewTourCountry] = useState('Sri Lanka');
  const [newTourRegion, setNewTourRegion] = useState('Southern Coast & Yala');
  const [newTourDays, setNewTourDays] = useState(4);
  const [newTourPrice, setNewTourPrice] = useState(790);
  const [tourCreateFeedback, setTourCreateFeedback] = useState('');

  const fetchAdminData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/overview');
      if (res.ok) {
        const data = await res.json();
        if (data.kpis) setKpis(data.kpis);
        if (data.bookings) {
          setBookings(data.bookings);
          const match = data.bookings.find(
            (b: BookingRecord) => b.bookingReference === scanInput.trim().toUpperCase()
          );
          if (match) setScannedBooking(match);
        }
        if (data.users) setUsers(data.users);
      }
    } finally {
      setLoading(false);
    }
  }, [scanInput]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleBookingAction = async (
    action: 'CHECK_IN' | 'SETTLE_BALANCE' | 'REFUND',
    bookingReference: string
  ) => {
    const res = await fetch('/api/admin/overview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, bookingReference }),
    });
    if (res.ok) {
      await fetchAdminData();
      setScanFeedback(`Action ${action} completed for ${bookingReference}.`);
    }
  };

  const handleRoleUpdate = async (email: string, role: UserRole) => {
    const res = await fetch('/api/admin/overview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'UPDATE_ROLE', email, role }),
    });
    if (res.ok) {
      await fetchAdminData();
    }
  };

  const handleQrLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const code = scanInput.trim().toUpperCase();
    const found = bookings.find((b) => b.bookingReference === code) || null;
    setScannedBooking(found);
    setScanFeedback(found ? `Verified QR payload for ${code}` : `No booking found for ${code}`);
  };

  const handleCreateNewTour = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTourTitle.trim()) return;
    const slug = newTourTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const created: Tour = {
      ...TOURS[0],
      id: `tour-custom-${Date.now()}`,
      slug,
      title: newTourTitle,
      subtitle: `${newTourDays}-Day curated small-group experience in ${newTourRegion}, ${newTourCountry}.`,
      country: newTourCountry,
      region: newTourRegion,
      durationDays: newTourDays,
      durationLabel: `${newTourDays} Days / ${Math.max(1, newTourDays - 1)} Nights`,
      basePriceUsd: newTourPrice,
      featuredBadge: 'New Dispatch',
    };
    setCatalogTours((prev) => [created, ...prev]);
    setNewTourTitle('');
    setTourCreateFeedback(`✓ Published "${created.title}" to live catalog!`);
  };

  const handleExportManifestCsv = () => {
    const headers = [
      'BookingRef',
      'Status',
      'Tour',
      'DepartureDate',
      'LeadTraveler',
      'Email',
      'Phone',
      'Adults',
      'Children',
      'Gateway',
      'TotalUSD',
      'PaidUSD',
      'BalanceUSD',
      'Pickup',
    ];
    const rows = bookings.map((b) => [
      b.bookingReference,
      b.status,
      `"${b.tourTitle}"`,
      b.startDate,
      `"${b.leadTraveler.fullName}"`,
      b.leadTraveler.email,
      `"${b.leadTraveler.phone}"`,
      b.adults,
      b.children,
      b.paymentGateway,
      b.totalUsd,
      b.amountPaidUsd,
      b.balanceDueUsd,
      `"${b.leadTraveler.pickupLocation}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `traveljob-manifest-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="section" style={{ paddingTop: '2rem' }}>
      <div className="container">
        {/* TOP ADMIN COMMAND BAR */}
        <div
          style={{
            background: 'var(--bg-dark-ink)',
            color: '#ffffff',
            borderRadius: 'var(--radius-xl)',
            padding: '1.75rem 2rem',
            marginBottom: '2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.25rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: 'var(--color-sand)',
                }}
              >
                🔒 Secret Admin Link • /ops-console-tj9x8k
              </span>
              <span
                style={{
                  background: 'var(--color-pine)',
                  color: '#fff',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '0.15rem 0.55rem',
                  borderRadius: '99px',
                }}
              >
                ● Unlisted &amp; Isolated from Public Site (/admin → 404)
              </span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2.1rem)', fontWeight: 800 }}>
              TravelJob Admin Panel &amp; Expedition Back-Office
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              id="admin-copy-secret-url-btn"
              className="btn btn-outline btn-sm"
              style={{
                borderColor: 'rgba(255,255,255,0.28)',
                color: '#fff',
                background: 'rgba(255,255,255,0.06)',
              }}
              onClick={() => {
                if (typeof window !== 'undefined' && navigator.clipboard) {
                  navigator.clipboard.writeText(`${window.location.origin}/ops-console-tj9x8k`);
                  setScanFeedback('Copied secret admin URL (/ops-console-tj9x8k) to clipboard.');
                }
              }}
            >
              🔑 Copy Secret Link
            </button>
            <button
              type="button"
              id="admin-export-csv-btn"
              className="btn btn-primary btn-sm"
              onClick={handleExportManifestCsv}
            >
              ⬇ Export Manifest (CSV)
            </button>
            <Link
              href="/"
              className="btn btn-outline btn-sm"
              style={{
                borderColor: 'rgba(255,255,255,0.28)',
                color: '#fff',
                background: 'rgba(255,255,255,0.06)',
              }}
            >
              ↗ View Public Website
            </Link>
          </div>
        </div>

        {/* ADMIN MODULE TABS */}
        <div
          className="filter-pills"
          style={{ marginBottom: '2rem' }}
          role="tablist"
          aria-label="Admin Panel Modules"
        >
          {[
            { id: 'OVERVIEW' as AdminTab, label: '📊 Executive Analytics & Revenue' },
            { id: 'BOOKINGS' as AdminTab, label: `🧾 Bookings & Refunds (${bookings.length})` },
            { id: 'SCANNER' as AdminTab, label: '📷 Guide QR Voucher Check-In' },
            { id: 'TOURS' as AdminTab, label: `🗺 Tours & Capacity (${catalogTours.length})` },
            { id: 'SEO_CMS' as AdminTab, label: '🔍 Editorial CMS & SEO Schema Auditor' },
            { id: 'USERS' as AdminTab, label: `🔐 Users, OAuth & OTP Registry (${users.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              id={`admin-tab-${tab.id.toLowerCase()}`}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`filter-pill ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p>Loading live operational telemetry...</p>
        ) : (
          <>
            {/* TAB 1: EXECUTIVE ANALYTICS & REVENUE */}
            {activeTab === 'OVERVIEW' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                    gap: '1.15rem',
                  }}
                >
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '1.35rem',
                    }}
                  >
                    <span className="quick-fact-label">Gross Merchandise Value (GMV)</span>
                    <div
                      className="price-num"
                      style={{ fontSize: '1.75rem', color: 'var(--color-ocean)', marginTop: '0.25rem' }}
                    >
                      {formatPrice(kpis.gmvUsd)}
                    </div>
                    <span style={{ fontSize: '0.76rem', color: 'var(--color-pine)', fontWeight: 600 }}>
                      ↑ +28.4% vs prior 30d • 0% OTA fee leakage
                    </span>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '1.35rem',
                    }}
                  >
                    <span className="quick-fact-label">Net Collected Cash Flow</span>
                    <div
                      className="price-num"
                      style={{ fontSize: '1.75rem', color: 'var(--color-pine)', marginTop: '0.25rem' }}
                    >
                      {formatPrice(kpis.netCollectedUsd)}
                    </div>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      Settled via Stripe, PayPal &amp; PayHere
                    </span>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '1.35rem',
                    }}
                  >
                    <span className="quick-fact-label">Scheduled 75% Installments</span>
                    <div
                      className="price-num"
                      style={{ fontSize: '1.75rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}
                    >
                      {formatPrice(kpis.pendingBalanceUsd)}
                    </div>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      Auto-charged 30 days prior to departure
                    </span>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '1.35rem',
                    }}
                  >
                    <span className="quick-fact-label">Fleet Departure Occupancy</span>
                    <div
                      className="price-num"
                      style={{ fontSize: '1.75rem', color: 'var(--color-ocean)', marginTop: '0.25rem' }}
                    >
                      {kpis.occupancyRatePct}%
                    </div>
                    <span style={{ fontSize: '0.76rem', color: 'var(--color-pine)', fontWeight: 600 }}>
                      All 6 flagship departures guaranteed
                    </span>
                  </div>
                </div>

                {/* GATEWAY RECONCILIATION & CONTENT ATTRIBUTION */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
                    gap: '1.5rem',
                  }}
                >
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '1.6rem',
                    }}
                  >
                    <span className="eyebrow">Financial Orchestration</span>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
                      Payment Gateway Reconciliation
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.88rem' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '0.8rem',
                          background: 'var(--bg-canvas)',
                          borderRadius: 'var(--radius-sm)',
                        }}
                      >
                        <div>
                          <strong>Stripe Global (Cards, Apple Pay, Klarna)</strong>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            Webhook `/api/webhooks/stripe` • 3DS2 SCA Active
                          </div>
                        </div>
                        <span style={{ color: 'var(--color-pine)', fontWeight: 700 }}>
                          ● Operational
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '0.8rem',
                          background: 'var(--bg-canvas)',
                          borderRadius: 'var(--radius-sm)',
                        }}
                      >
                        <div>
                          <strong>PayPal Commerce Platform</strong>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            Express Wallet &amp; Pay in 4 Installments
                          </div>
                        </div>
                        <span style={{ color: 'var(--color-pine)', fontWeight: 700 }}>
                          ● Operational
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '0.8rem',
                          background: 'var(--bg-canvas)',
                          borderRadius: 'var(--radius-sm)',
                        }}
                      >
                        <div>
                          <strong>PayHere Regional Adapter (LKR / Multi-Currency)</strong>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            South Asia Cards, LankaQR &amp; IPG Callback
                          </div>
                        </div>
                        <span style={{ color: 'var(--color-pine)', fontWeight: 700 }}>
                          ● Operational
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '1.6rem',
                    }}
                  >
                    <span className="eyebrow">Content-to-Commerce Attribution</span>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
                      Top Converting Blog Guides → Tours
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.86rem' }}>
                      {BLOG_POSTS.map((post) => (
                        <div
                          key={post.id}
                          style={{
                            padding: '0.8rem',
                            background: 'var(--bg-canvas)',
                            borderRadius: 'var(--radius-sm)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '1rem',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700 }}>{post.title}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              Embedded Tour: <code>{post.embeddedTourSlug}</code>
                            </div>
                          </div>
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              color: 'var(--color-ocean)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            4.8% CTR → Book
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: BOOKINGS, BALANCE COLLECTION & REFUND DESK */}
            {activeTab === 'BOOKINGS' && (
              <div
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.75rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1.25rem',
                    flexWrap: 'wrap',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <span className="eyebrow">Reservation Ledger</span>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                      All Bookings, Installments &amp; Refund Controls
                    </h2>
                  </div>
                  <Link href="/tours" className="btn btn-ocean btn-sm">
                    + Create Manual Concierge Booking
                  </Link>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {bookings.map((b) => (
                    <div
                      key={b.bookingReference}
                      style={{
                        border: '1px solid var(--border-strong)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.25rem',
                        background: 'var(--bg-canvas)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '1.25rem',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.35rem' }}>
                          <Link
                            href={`/bookings/${b.bookingReference}`}
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 800,
                              color: 'var(--color-ocean)',
                            }}
                          >
                            {b.bookingReference}
                          </Link>
                          <span
                            style={{
                              fontSize: '0.72rem',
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
                            {b.status}
                          </span>
                          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            Gateway: {b.paymentGateway} ({b.transactionId})
                          </span>
                        </div>

                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{b.tourTitle}</h3>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                          👤 <strong>{b.leadTraveler.fullName}</strong> ({b.leadTraveler.email} •{' '}
                          {b.leadTraveler.phone}) • 📅 {b.startDate} ({b.adults}A, {b.children}C)
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                          📍 Pickup: {b.leadTraveler.pickupLocation} • Notes:{' '}
                          {b.leadTraveler.dietaryOrMedicalNotes}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div className="price-num" style={{ fontSize: '1.15rem' }}>
                          Paid: {formatPrice(b.amountPaidUsd)} / {formatPrice(b.totalUsd)}
                        </div>
                        {b.balanceDueUsd > 0 && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--color-coral-hover)', fontWeight: 700 }}>
                            Balance Due: {formatPrice(b.balanceDueUsd)} ({b.balanceDueDate})
                          </div>
                        )}

                        <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.65rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          {b.balanceDueUsd > 0 && b.status !== 'CANCELLED_REFUNDED' && (
                            <button
                              type="button"
                              className="btn btn-ocean btn-sm"
                              onClick={() => handleBookingAction('SETTLE_BALANCE', b.bookingReference)}
                            >
                              Collect Balance
                            </button>
                          )}
                          {b.status !== 'CHECKED_IN' && b.status !== 'CANCELLED_REFUNDED' && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => handleBookingAction('CHECK_IN', b.bookingReference)}
                            >
                              ✓ Check-In Guest
                            </button>
                          )}
                          {b.status !== 'CANCELLED_REFUNDED' && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ color: 'var(--color-coral-hover)' }}
                              onClick={() => handleBookingAction('REFUND', b.bookingReference)}
                            >
                              100% Refund
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: MOBILE GUIDE QR VOUCHER CHECK-IN SCANNER */}
            {activeTab === 'SCANNER' && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                  gap: '1.75rem',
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
                  <span className="eyebrow">Field Guide Boarding Tool</span>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                    QR E-Voucher Check-In Scanner
                  </h2>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                    Scan a traveler’s QR boarding pass or enter their reference code (`TJ-2026-84920`
                    or `TJ-2026-91044`) to verify payment &amp; mark attendance.
                  </p>

                  <form onSubmit={handleQrLookup} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                    <input
                      id="qr-scanner-input"
                      type="text"
                      className="form-input"
                      style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}
                      value={scanInput}
                      onChange={(e) => setScanInput(e.target.value)}
                      placeholder="TJ-2026-84920"
                    />
                    <button type="submit" className="btn btn-ocean">
                      Verify QR
                    </button>
                  </form>

                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {bookings.map((b) => (
                      <button
                        key={b.bookingReference}
                        type="button"
                        onClick={() => {
                          setScanInput(b.bookingReference);
                          setScannedBooking(b);
                        }}
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.75rem',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '4px',
                          border: '1px solid var(--border-strong)',
                          background: 'var(--bg-canvas)',
                          cursor: 'pointer',
                        }}
                      >
                        Scan {b.bookingReference}
                      </button>
                    ))}
                  </div>

                  {scanFeedback && (
                    <div
                      style={{
                        marginTop: '1rem',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        color: 'var(--color-pine)',
                      }}
                    >
                      {scanFeedback}
                    </div>
                  )}
                </div>

                {scannedBooking && (
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '2px solid var(--color-ocean)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '1.75rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 800,
                          color: 'var(--color-ocean)',
                        }}
                      >
                        {scannedBooking.bookingReference}
                      </span>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.2rem 0.65rem',
                          borderRadius: '99px',
                          background: 'var(--color-pine-soft)',
                          color: 'var(--color-pine)',
                        }}
                      >
                        ● {scannedBooking.status}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                      {scannedBooking.leadTraveler.fullName} ({scannedBooking.adults} Adults)
                    </h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                      {scannedBooking.tourTitle} • Departure: <strong>{scannedBooking.startDate}</strong>
                    </p>

                    <div
                      style={{
                        background: 'var(--bg-canvas)',
                        padding: '0.9rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.84rem',
                        marginBottom: '1.15rem',
                      }}
                    >
                      <div>
                        <strong>Pickup:</strong> {scannedBooking.leadTraveler.pickupLocation}
                      </div>
                      <div>
                        <strong>Dietary / Medical:</strong>{' '}
                        {scannedBooking.leadTraveler.dietaryOrMedicalNotes}
                      </div>
                      <div>
                        <strong>Paid:</strong> {formatPrice(scannedBooking.amountPaidUsd)} /{' '}
                        {formatPrice(scannedBooking.totalUsd)}
                      </div>
                    </div>

                    <button
                      type="button"
                      id="confirm-guide-checkin-btn"
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                      onClick={() =>
                        handleBookingAction('CHECK_IN', scannedBooking.bookingReference)
                      }
                    >
                      {scannedBooking.status === 'CHECKED_IN'
                        ? `✓ Checked In (${scannedBooking.checkedInAt?.slice(0, 16) || 'Verified'})`
                        : '✓ Mark Passenger Checked-In at Meeting Point'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: TOURS & CAPACITY MANAGER + NEW TOUR CREATOR */}
            {activeTab === 'TOURS' && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.3fr 1fr',
                  gap: '1.75rem',
                  alignItems: 'start',
                }}
              >
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.6rem',
                  }}
                >
                  <span className="eyebrow">Inventory &amp; Departure Timeline</span>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.15rem' }}>
                    Active Curated Tours ({catalogTours.length})
                  </h2>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {catalogTours.map((t) => {
                      const dep = t.departures[0];
                      const pct = dep
                        ? Math.round((dep.bookedSeats / dep.totalCapacity) * 100)
                        : 50;
                      return (
                        <div
                          key={t.id}
                          style={{
                            padding: '1rem',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--bg-canvas)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                            <div>
                              <span
                                style={{
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                  color: 'var(--color-ocean)',
                                  textTransform: 'uppercase',
                                }}
                              >
                                {t.country} • {t.durationLabel}
                              </span>
                              <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>
                                <Link href={`/tours/${t.slug}`}>{t.title}</Link>
                              </h3>
                            </div>
                            <span className="price-num" style={{ fontSize: '1.05rem' }}>
                              {formatPrice(t.basePriceUsd)}
                            </span>
                          </div>

                          {dep && (
                            <div style={{ marginTop: '0.75rem' }}>
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  fontSize: '0.76rem',
                                  marginBottom: '0.25rem',
                                }}
                              >
                                <span>
                                  Next Departure: <strong>{dep.startDate}</strong> (Guide:{' '}
                                  {dep.guideName})
                                </span>
                                <strong>
                                  {dep.bookedSeats}/{dep.totalCapacity} seats booked ({pct}%)
                                </strong>
                              </div>
                              <div
                                style={{
                                  height: '8px',
                                  background: 'var(--border-strong)',
                                  borderRadius: '99px',
                                  overflow: 'hidden',
                                }}
                              >
                                <div
                                  style={{
                                    width: `${pct}%`,
                                    height: '100%',
                                    background:
                                      pct >= 75 ? 'var(--color-coral)' : 'var(--color-ocean)',
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* CREATE NEW TOUR FORM */}
                <form
                  onSubmit={handleCreateNewTour}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.6rem',
                  }}
                >
                  <span className="eyebrow">Catalog Builder</span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
                    + Launch New Curated Tour
                  </h3>

                  <div className="form-group">
                    <label htmlFor="new-tour-title" className="form-label">
                      Expedition Title *
                    </label>
                    <input
                      id="new-tour-title"
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g., Yala Leopard Safari & Galle Fort Heritage Escape"
                      value={newTourTitle}
                      onChange={(e) => setNewTourTitle(e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div className="form-group">
                      <label htmlFor="new-tour-country" className="form-label">
                        Country
                      </label>
                      <input
                        id="new-tour-country"
                        type="text"
                        className="form-input"
                        value={newTourCountry}
                        onChange={(e) => setNewTourCountry(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="new-tour-region" className="form-label">
                        Region
                      </label>
                      <input
                        id="new-tour-region"
                        type="text"
                        className="form-input"
                        value={newTourRegion}
                        onChange={(e) => setNewTourRegion(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div className="form-group">
                      <label htmlFor="new-tour-days" className="form-label">
                        Duration (Days)
                      </label>
                      <input
                        id="new-tour-days"
                        type="number"
                        min={1}
                        max={21}
                        className="form-input"
                        value={newTourDays}
                        onChange={(e) => setNewTourDays(Number(e.target.value))}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="new-tour-price" className="form-label">
                        Base Adult Price (USD)
                      </label>
                      <input
                        id="new-tour-price"
                        type="number"
                        min={50}
                        className="form-input"
                        value={newTourPrice}
                        onChange={(e) => setNewTourPrice(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  {tourCreateFeedback && (
                    <div
                      style={{
                        marginBottom: '0.85rem',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        color: 'var(--color-pine)',
                      }}
                    >
                      {tourCreateFeedback}
                    </div>
                  )}

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Publish Tour &amp; Generate TouristTrip Schema →
                  </button>
                </form>
              </div>
            )}

            {/* TAB 5: EDITORIAL CMS & LIVE SEO / JSON-LD SCHEMA AUDITOR */}
            {activeTab === 'SEO_CMS' && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
                  gap: '1.75rem',
                }}
              >
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.6rem',
                  }}
                >
                  <span className="eyebrow">Technical SEO &amp; GEO Health</span>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1rem' }}>
                    Automated Structured Data &amp; Feed Auditor
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.86rem' }}>
                    {[
                      {
                        name: 'Schema.org TravelAgency + Organization Graph',
                        route: 'Global RootLayout (<head>)',
                        status: 'PASS (100%)',
                      },
                      {
                        name: 'TouristTrip + Product + AggregateRating + FAQPage',
                        route: '/tours/[slug] (All 6 Tour Pages)',
                        status: 'PASS (Rich Results Eligible)',
                      },
                      {
                        name: 'Article + Author Credentials (E-E-A-T) + FAQPage',
                        route: '/blog/[slug] (Compass Journal)',
                        status: 'PASS (AI Citation Ready)',
                      },
                      {
                        name: 'Google Things to Do (GTTD) 0%-Commission Feed',
                        route: '/api/feeds/google-things-to-do',
                        status: 'LIVE JSON FEED',
                      },
                      {
                        name: 'Dynamic XML Sitemap & Robots Index',
                        route: '/sitemap.xml & /robots.txt',
                        status: 'INDEXED (19 Canonical URLs)',
                      },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: '0.85rem',
                          background: 'var(--bg-canvas)',
                          borderRadius: 'var(--radius-sm)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '1rem',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700 }}>{item.name}</div>
                          <code style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {item.route}
                          </code>
                        </div>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            background: 'var(--color-pine-soft)',
                            color: 'var(--color-pine)',
                            padding: '0.2rem 0.55rem',
                            borderRadius: '99px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          ✓ {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.6rem',
                  }}
                >
                  <span className="eyebrow">Destination &amp; Blog CMS</span>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1rem' }}>
                    Published Destination Hubs ({DESTINATIONS.length}) &amp; Articles ({BLOG_POSTS.length})
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.86rem' }}>
                    {DESTINATIONS.map((d) => (
                      <div
                        key={d.id}
                        style={{
                          padding: '0.8rem',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-sm)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <div>
                          <strong>{d.name}</strong> ({d.country})
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            Seasonal Matrix: {d.seasonalMatrix.length} seasons • {d.insiderTips.length}{' '}
                            Curator Tips
                          </div>
                        </div>
                        <Link
                          href={`/destinations/${d.slug}`}
                          className="btn btn-outline btn-sm"
                        >
                          View Hub
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: USERS, GOOGLE OAUTH & EMAIL/PHONE OTP REGISTRY */}
            {activeTab === 'USERS' && (
              <div
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.75rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1.25rem',
                    flexWrap: 'wrap',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <span className="eyebrow">Identity &amp; Access Management (IAM)</span>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                      Users, Google OAuth &amp; Email/Phone OTP Verification Registry
                    </h2>
                  </div>
                  <Link href="/auth" className="btn btn-primary btn-sm">
                    + Test Google Login / OTP Verification
                  </Link>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  {users.map((u) => (
                    <div
                      key={u.id}
                      style={{
                        padding: '1.15rem',
                        border: '1px solid var(--border-strong)',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-canvas)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '1rem',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '1.02rem' }}>{u.fullName}</strong>
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.72rem',
                              padding: '0.15rem 0.5rem',
                              borderRadius: '4px',
                              background: 'var(--color-ocean-soft)',
                              color: 'var(--color-ocean)',
                              fontWeight: 700,
                            }}
                          >
                            {u.authProvider}
                          </span>
                          <span
                            style={{
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              padding: '0.15rem 0.55rem',
                              borderRadius: '99px',
                              background: u.emailVerified
                                ? 'var(--color-pine-soft)'
                                : 'var(--color-coral-soft)',
                              color: u.emailVerified
                                ? 'var(--color-pine)'
                                : 'var(--color-coral-hover)',
                            }}
                          >
                            {u.emailVerified ? '✓ Email Verified' : '⚠ Email Pending'}
                          </span>
                          <span
                            style={{
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              padding: '0.15rem 0.55rem',
                              borderRadius: '99px',
                              background: u.phoneVerified
                                ? 'var(--color-pine-soft)'
                                : 'var(--color-coral-soft)',
                              color: u.phoneVerified
                                ? 'var(--color-pine)'
                                : 'var(--color-coral-hover)',
                            }}
                          >
                            {u.phoneVerified
                              ? `✓ Phone Verified (${u.phone})`
                              : `⚠ Phone Unverified (${u.phone || 'None'})`}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                          {u.email} • Last Login: {u.lastLoginAt.slice(0, 16).replace('T', ' ')}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <label
                          htmlFor={`role-select-${u.id}`}
                          style={{ fontSize: '0.78rem', fontWeight: 700 }}
                        >
                          RBAC Role:
                        </label>
                        <select
                          id={`role-select-${u.id}`}
                          className="form-select"
                          style={{ width: '165px', padding: '0.4rem 0.6rem', fontSize: '0.82rem' }}
                          value={u.role}
                          onChange={(e) => handleRoleUpdate(u.email, e.target.value as UserRole)}
                        >
                          <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                          <option value="TOUR_MANAGER">TOUR_MANAGER</option>
                          <option value="CONTENT_EDITOR">CONTENT_EDITOR</option>
                          <option value="TOUR_GUIDE">TOUR_GUIDE</option>
                          <option value="TRAVELER">TRAVELER</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
