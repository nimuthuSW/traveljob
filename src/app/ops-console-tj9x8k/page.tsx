'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { TOURS, DESTINATIONS, BLOG_POSTS, Tour } from '@/lib/data';
import { BookingRecord } from '@/lib/booking-store';
import { UserAccount, UserRole } from '@/lib/auth-store';
import { usePreferences } from '@/context/PreferencesContext';

type AdminTab = 'OVERVIEW' | 'BOOKINGS' | 'SCANNER' | 'TOURS' | 'SEO_CMS' | 'USERS';

const TAB_TITLES: Record<AdminTab, string> = {
  OVERVIEW: 'Overview',
  BOOKINGS: 'Bookings & Refunds',
  SCANNER: 'Check-In Scanner',
  TOURS: 'Tours & Inventory',
  SEO_CMS: 'SEO & Feeds',
  USERS: 'Users & Roles',
};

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

  // Global status / validation banner
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Check-in scanner state & validation
  const [scanInput, setScanInput] = useState('TJ-2026-84920');
  const [scanInputError, setScanInputError] = useState('');
  const [scannedBooking, setScannedBooking] = useState<BookingRecord | null>(null);

  // New tour form state & field validation
  const [newTourTitle, setNewTourTitle] = useState('');
  const [newTourCountry, setNewTourCountry] = useState('Sri Lanka');
  const [newTourRegion, setNewTourRegion] = useState('Sigiriya, Kandy, Nuwara Eliya, Bentota');
  const [newTourPackageStyle, setNewTourPackageStyle] = useState<
    'Tailor Made' | 'Small Group' | 'Private Chauffeur'
  >('Tailor Made');
  const [newTourSuitableFor, setNewTourSuitableFor] = useState('Family, Couple & Friends');
  const [newTourDays, setNewTourDays] = useState(10);
  const [newTourPrice, setNewTourPrice] = useState(1500);
  const [tourErrors, setTourErrors] = useState<Record<string, string>>({});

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
    setNotice(null);
    const target = bookings.find((b) => b.bookingReference === bookingReference);
    if (!target) {
      setNotice({ type: 'err', text: `Validation error: Booking ${bookingReference} not found.` });
      return;
    }

    if (action === 'CHECK_IN') {
      if (target.status === 'CANCELLED_REFUNDED') {
        setNotice({
          type: 'err',
          text: `Validation error: Cannot check in ${bookingReference} because it has been refunded.`,
        });
        return;
      }
      if (target.status === 'CHECKED_IN') {
        setNotice({
          type: 'err',
          text: `Validation error: Booking ${bookingReference} is already checked in.`,
        });
        return;
      }
    }

    if (action === 'SETTLE_BALANCE') {
      if (target.status === 'CANCELLED_REFUNDED') {
        setNotice({
          type: 'err',
          text: `Validation error: Cannot collect balance on a refunded booking (${bookingReference}).`,
        });
        return;
      }
      if (target.balanceDueUsd <= 0) {
        setNotice({
          type: 'err',
          text: `Validation error: Booking ${bookingReference} has no pending balance due.`,
        });
        return;
      }
    }

    if (action === 'REFUND' && target.status === 'CANCELLED_REFUNDED') {
      setNotice({
        type: 'err',
        text: `Validation error: Booking ${bookingReference} has already been refunded.`,
      });
      return;
    }

    const res = await fetch('/api/admin/overview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, bookingReference }),
    });
    if (res.ok) {
      await fetchAdminData();
      const labels = {
        CHECK_IN: `Checked in passenger for booking ${bookingReference}.`,
        SETTLE_BALANCE: `Collected remaining balance for booking ${bookingReference}.`,
        REFUND: `Processed full refund for ${bookingReference} and released seats.`,
      };
      setNotice({ type: 'ok', text: labels[action] });
    } else {
      setNotice({ type: 'err', text: `Failed to execute ${action} for ${bookingReference}.` });
    }
  };

  const handleRoleUpdate = async (email: string, role: UserRole) => {
    setNotice(null);
    const targetUser = users.find((u) => u.email === email);
    const superAdminCount = users.filter((u) => u.role === 'SUPER_ADMIN').length;

    if (targetUser?.role === 'SUPER_ADMIN' && role !== 'SUPER_ADMIN' && superAdminCount <= 1) {
      setNotice({
        type: 'err',
        text: 'Validation error: At least one SUPER_ADMIN account must remain active.',
      });
      return;
    }

    const res = await fetch('/api/admin/overview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'UPDATE_ROLE', email, role }),
    });
    if (res.ok) {
      await fetchAdminData();
      setNotice({ type: 'ok', text: `Updated role for ${email} to ${role}.` });
    } else {
      setNotice({ type: 'err', text: `Could not update role for ${email}.` });
    }
  };

  const handleQrLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setScanInputError('');
    setNotice(null);

    const code = scanInput.trim().toUpperCase();
    if (!code) {
      setScanInputError('Please enter a booking reference code.');
      return;
    }
    if (!/^TJ-\d{4}-\d{4,6}$/.test(code)) {
      setScanInputError('Invalid format. Use TJ-YYYY-XXXXX (for example: TJ-2026-84920).');
      return;
    }

    const found = bookings.find((b) => b.bookingReference === code) || null;
    setScannedBooking(found);
    if (!found) {
      setScanInputError(`No booking found matching reference "${code}".`);
    } else {
      setNotice({ type: 'ok', text: `Verified booking reference ${code}.` });
    }
  };

  const handleCreateNewTour = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errors: Record<string, string> = {};

    const cleanTitle = newTourTitle.trim();
    const cleanCountry = newTourCountry.trim();
    const cleanRegion = newTourRegion.trim();
    const cleanSuitable = newTourSuitableFor.trim();

    if (!cleanTitle) {
      errors.title = 'Tour title is required.';
    } else if (cleanTitle.length < 6) {
      errors.title = 'Tour title must be at least 6 characters.';
    }

    const slug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (slug && catalogTours.some((t) => t.slug === slug)) {
      errors.title = 'A tour with this title already exists in the catalog.';
    }

    if (!cleanCountry || cleanCountry.length < 2) {
      errors.country = 'Please enter a valid country name.';
    }

    if (!cleanRegion || cleanRegion.length < 3) {
      errors.region = 'Please enter at least one city or region (minimum 3 characters).';
    }

    if (!cleanSuitable || cleanSuitable.length < 3) {
      errors.suitableFor = 'Please specify who this tour is suitable for (e.g., Family, Couple & Friends).';
    }

    if (!Number.isFinite(newTourDays) || newTourDays < 1 || newTourDays > 30) {
      errors.days = 'Duration must be between 1 and 30 days.';
    }

    if (!Number.isFinite(newTourPrice) || newTourPrice < 25 || newTourPrice > 25000) {
      errors.price = 'Price must be between $25 and $25,000 USD.';
    }

    if (Object.keys(errors).length > 0) {
      setTourErrors(errors);
      setNotice({ type: 'err', text: 'Please fix the highlighted validation errors before publishing.' });
      return;
    }

    const parsedCities = cleanRegion
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    setTourErrors({});
    const nights = Math.max(0, newTourDays - 1);
    const created: Tour = {
      ...TOURS[0],
      id: `tour-custom-${Date.now()}`,
      slug,
      title: cleanTitle,
      subtitle: `${newTourDays} Days ${nights > 0 ? `${nights} Nights` : ''} ${newTourPackageStyle} package across ${parsedCities.join(', ')}.`,
      country: cleanCountry,
      region: parsedCities.join(' • '),
      packageStyle: newTourPackageStyle,
      suitableFor: cleanSuitable,
      citiesVisited: parsedCities.length > 0 ? parsedCities : [cleanRegion],
      durationDays: newTourDays,
      durationLabel: nights > 0 ? `${newTourDays} Days ${nights} Nights` : `${newTourDays} Day`,
      basePriceUsd: newTourPrice,
      featuredBadge: `Verified • ${newTourPackageStyle}`,
    };
    setCatalogTours((prev) => [created, ...prev]);
    setNewTourTitle('');
    setNotice({
      type: 'ok',
      text: `Published new ${newTourPackageStyle} package "${created.title}" (${created.citiesVisited?.length || 1} cities) to catalog.`,
    });
  };

  const handleExportManifestCsv = () => {
    if (bookings.length === 0) {
      setNotice({ type: 'err', text: 'Validation error: No bookings available to export.' });
      return;
    }
    const headers = [
      'Reference',
      'Status',
      'Tour',
      'Date',
      'Guest',
      'Email',
      'Phone',
      'Adults',
      'Children',
      'Gateway',
      'TotalUSD',
      'PaidUSD',
      'BalanceUSD',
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
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `traveljob-bookings.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ type: 'ok', text: `Exported ${bookings.length} bookings to traveljob-bookings.csv.` });
  };

  const cellStyle: React.CSSProperties = {
    padding: '0.75rem 1rem',
    borderBottom: '1px solid var(--border-subtle)',
    fontSize: '0.84rem',
    textAlign: 'left',
  };

  const thStyle: React.CSSProperties = {
    ...cellStyle,
    fontSize: '0.74rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-muted)',
    background: 'var(--bg-canvas)',
  };

  return (
    <div className="admin-desktop-shell">
      {/* LEFT SIDEBAR */}
      <aside className="admin-sidebar" aria-label="Admin Navigation">
        <div className="admin-sidebar-brand">
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#fff' }}>
              TravelJob <span style={{ color: 'var(--color-sand)', fontWeight: 600 }}>Admin</span>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                color: 'rgba(248,250,252,0.5)',
                marginTop: '0.15rem',
              }}
            >
              /ops-console-tj9x8k
            </div>
          </div>
        </div>

        <nav className="admin-sidebar-nav" role="tablist" aria-label="Admin Sections">
          {(
            [
              { id: 'OVERVIEW', label: 'Overview', count: null },
              { id: 'BOOKINGS', label: 'Bookings', count: bookings.length },
              { id: 'SCANNER', label: 'Check-In Scanner', count: null },
              { id: 'TOURS', label: 'Tours & Inventory', count: catalogTours.length },
              { id: 'SEO_CMS', label: 'SEO & Feeds', count: null },
              { id: 'USERS', label: 'Users & Roles', count: users.length },
            ] as { id: AdminTab; label: string; count: number | null }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              id={`admin-tab-${item.id.toLowerCase()}`}
              role="tab"
              aria-selected={activeTab === item.id}
              className={`admin-sidebar-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setNotice(null);
              }}
            >
              <span>{item.label}</span>
              {item.count !== null && <span className="admin-sidebar-badge">{item.count}</span>}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div
            style={{
              padding: '0.6rem 0.7rem',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.76rem',
            }}
          >
            <div style={{ fontWeight: 700, color: '#fff' }}>
              {currentUser?.fullName || 'Nimuthu Jayasinghe'}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'rgba(248,250,252,0.6)' }}>
              {currentUser?.role || 'SUPER_ADMIN'}
            </div>
          </div>

          <button
            type="button"
            id="admin-copy-secret-url-btn"
            className="btn btn-outline btn-sm"
            style={{
              width: '100%',
              borderColor: 'rgba(255,255,255,0.18)',
              color: '#fff',
              background: 'transparent',
              fontSize: '0.76rem',
            }}
            onClick={() => {
              if (typeof window !== 'undefined' && navigator.clipboard) {
                navigator.clipboard.writeText(`${window.location.origin}/ops-console-tj9x8k`);
                setNotice({ type: 'ok', text: 'Copied secret admin URL to clipboard.' });
              }
            }}
          >
            Copy Secret URL
          </button>

          <Link
            href="/"
            className="btn btn-outline btn-sm"
            style={{
              width: '100%',
              borderColor: 'rgba(255,255,255,0.18)',
              color: 'rgba(248,250,252,0.8)',
              background: 'transparent',
              fontSize: '0.76rem',
              textAlign: 'center',
            }}
          >
            Public Website
          </Link>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="admin-main-workspace">
        <header className="admin-desktop-topbar">
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{TAB_TITLES[activeTab]}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                fetchAdminData();
                setNotice({ type: 'ok', text: 'Refreshed live admin data.' });
              }}
            >
              Refresh
            </button>
            <button
              type="button"
              id="admin-export-csv-btn"
              className="btn btn-ocean btn-sm"
              onClick={handleExportManifestCsv}
            >
              Export CSV
            </button>
          </div>
        </header>

        <div className="admin-desktop-canvas">
          {notice && (
            <div
              role="alert"
              className={`validation-banner ${
                notice.type === 'ok' ? 'validation-banner-success' : 'validation-banner-error'
              }`}
            >
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 700,
                  color: 'inherit',
                }}
              >
                Dismiss
              </button>
            </div>
          )}

          {loading ? (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Loading data...</p>
          ) : (
            <>
              {/* 1. OVERVIEW */}
              {activeTab === 'OVERVIEW' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '1rem',
                    }}
                  >
                    <div
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.25rem',
                      }}
                    >
                      <span className="quick-fact-label">Gross Booking Value</span>
                      <div className="price-num" style={{ fontSize: '1.6rem', marginTop: '0.3rem' }}>
                        {formatPrice(kpis.gmvUsd)}
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.25rem',
                      }}
                    >
                      <span className="quick-fact-label">Net Collected</span>
                      <div
                        className="price-num"
                        style={{ fontSize: '1.6rem', color: 'var(--color-pine)', marginTop: '0.3rem' }}
                      >
                        {formatPrice(kpis.netCollectedUsd)}
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.25rem',
                      }}
                    >
                      <span className="quick-fact-label">Pending Balances</span>
                      <div className="price-num" style={{ fontSize: '1.6rem', marginTop: '0.3rem' }}>
                        {formatPrice(kpis.pendingBalanceUsd)}
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.25rem',
                      }}
                    >
                      <span className="quick-fact-label">Seat Occupancy</span>
                      <div className="price-num" style={{ fontSize: '1.6rem', marginTop: '0.3rem' }}>
                        {kpis.occupancyRatePct}%
                      </div>
                    </div>
                  </div>

                  {/* RECENT BOOKINGS TABLE */}
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        padding: '1rem 1.25rem',
                        borderBottom: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <h2 style={{ fontSize: '0.98rem', fontWeight: 700 }}>Recent Bookings</h2>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setActiveTab('BOOKINGS')}
                      >
                        View All
                      </button>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr>
                            <th style={thStyle}>Reference</th>
                            <th style={thStyle}>Guest</th>
                            <th style={thStyle}>Tour</th>
                            <th style={thStyle}>Date</th>
                            <th style={thStyle}>Paid / Total</th>
                            <th style={thStyle}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bookings.map((b) => (
                            <tr key={b.bookingReference}>
                              <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                                {b.bookingReference}
                              </td>
                              <td style={cellStyle}>{b.leadTraveler.fullName}</td>
                              <td style={cellStyle}>{b.tourTitle}</td>
                              <td style={cellStyle}>{b.startDate}</td>
                              <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)' }}>
                                {formatPrice(b.amountPaidUsd)} / {formatPrice(b.totalUsd)}
                              </td>
                              <td style={cellStyle}>
                                <span
                                  style={{
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    padding: '0.2rem 0.55rem',
                                    borderRadius: '4px',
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
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. BOOKINGS & REFUNDS */}
              {activeTab === 'BOOKINGS' && (
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Reference</th>
                          <th style={thStyle}>Guest &amp; Contact</th>
                          <th style={thStyle}>Tour &amp; Departure</th>
                          <th style={thStyle}>Gateway</th>
                          <th style={thStyle}>Paid / Total</th>
                          <th style={thStyle}>Status</th>
                          <th style={thStyle}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b) => (
                          <tr key={b.bookingReference}>
                            <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                              <Link
                                href={`/bookings/${b.bookingReference}`}
                                style={{ color: 'var(--color-ocean)' }}
                              >
                                {b.bookingReference}
                              </Link>
                            </td>
                            <td style={cellStyle}>
                              <div style={{ fontWeight: 600 }}>{b.leadTraveler.fullName}</div>
                              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                                {b.leadTraveler.email} • {b.leadTraveler.phone}
                              </div>
                            </td>
                            <td style={cellStyle}>
                              <div style={{ fontWeight: 600 }}>{b.tourTitle}</div>
                              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                                {b.startDate} • {b.adults} Adults
                              </div>
                            </td>
                            <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                              {b.paymentGateway}
                            </td>
                            <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)' }}>
                              <div>{formatPrice(b.amountPaidUsd)}</div>
                              {b.balanceDueUsd > 0 && (
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                  Due: {formatPrice(b.balanceDueUsd)}
                                </div>
                              )}
                            </td>
                            <td style={cellStyle}>
                              <span
                                style={{
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                  padding: '0.2rem 0.55rem',
                                  borderRadius: '4px',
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
                            </td>
                            <td style={cellStyle}>
                              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                {b.balanceDueUsd > 0 && b.status !== 'CANCELLED_REFUNDED' && (
                                  <button
                                    type="button"
                                    className="btn btn-ocean btn-sm"
                                    style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                                    onClick={() =>
                                      handleBookingAction('SETTLE_BALANCE', b.bookingReference)
                                    }
                                  >
                                    Collect Balance
                                  </button>
                                )}
                                {b.status !== 'CHECKED_IN' && b.status !== 'CANCELLED_REFUNDED' && (
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                                    onClick={() => handleBookingAction('CHECK_IN', b.bookingReference)}
                                  >
                                    Check In
                                  </button>
                                )}
                                {b.status !== 'CANCELLED_REFUNDED' && (
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    style={{
                                      padding: '0.3rem 0.6rem',
                                      fontSize: '0.75rem',
                                      color: 'var(--color-coral-hover)',
                                    }}
                                    onClick={() => handleBookingAction('REFUND', b.bookingReference)}
                                  >
                                    Refund
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 3. CHECK-IN SCANNER */}
              {activeTab === 'SCANNER' && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                    gap: '1.5rem',
                  }}
                >
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.5rem',
                    }}
                  >
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                      Verify E-Voucher Reference
                    </h2>
                    <form onSubmit={handleQrLookup} noValidate style={{ marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                          type="text"
                          className={`form-input ${scanInputError ? 'input-error' : ''}`}
                          value={scanInput}
                          onChange={(e) => {
                            setScanInput(e.target.value);
                            if (scanInputError) setScanInputError('');
                          }}
                          placeholder="e.g. TJ-2026-84920"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        />
                        <button type="submit" className="btn btn-ocean btn-sm">
                          Lookup
                        </button>
                      </div>
                      {scanInputError && <div className="form-error-msg">{scanInputError}</div>}
                    </form>

                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {bookings.map((b) => (
                        <button
                          key={b.bookingReference}
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem' }}
                          onClick={() => {
                            setScanInput(b.bookingReference);
                            setScanInputError('');
                            setScannedBooking(b);
                          }}
                        >
                          {b.bookingReference}
                        </button>
                      ))}
                    </div>
                  </div>

                  {scannedBooking && (
                    <div
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '1rem',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.78rem',
                            color: 'var(--color-ocean)',
                            fontWeight: 700,
                          }}
                        >
                          {scannedBooking.bookingReference} • {scannedBooking.status}
                        </div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '0.25rem' }}>
                          {scannedBooking.leadTraveler.fullName} ({scannedBooking.adults} Adults)
                        </h3>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                          {scannedBooking.tourTitle} • Departure: {scannedBooking.startDate}
                        </p>
                        <p style={{ fontSize: '0.82rem', marginTop: '0.5rem' }}>
                          Pickup: <strong>{scannedBooking.leadTraveler.pickupLocation}</strong>
                        </p>
                      </div>

                      {scannedBooking.status !== 'CHECKED_IN' &&
                      scannedBooking.status !== 'CANCELLED_REFUNDED' ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            handleBookingAction('CHECK_IN', scannedBooking.bookingReference)
                          }
                        >
                          Confirm Boarding Check-In
                        </button>
                      ) : (
                        <div
                          style={{
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            color: 'var(--color-pine)',
                          }}
                        >
                          Status: {scannedBooking.status}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 4. TOURS & INVENTORY */}
              {activeTab === 'TOURS' && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 360px',
                    gap: '1.5rem',
                    alignItems: 'start',
                  }}
                >
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Tour Package</th>
                          <th style={thStyle}>Type &amp; Cities</th>
                          <th style={thStyle}>Duration</th>
                          <th style={thStyle}>Starting Price</th>
                          <th style={thStyle}>Capacity</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogTours.map((t) => {
                          const dep = t.departures[0];
                          const pct = dep
                            ? Math.round((dep.bookedSeats / dep.totalCapacity) * 100)
                            : 0;
                          const citiesCount =
                            t.citiesVisited?.length || t.itinerary.length;
                          const countrySlug = t.country
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-');
                          const href =
                            t.slug === 'tour-package-14'
                              ? `/tours/${countrySlug}/${t.slug}`
                              : `/tours/${t.slug}`;
                          return (
                            <tr key={t.id}>
                              <td style={{ ...cellStyle, fontWeight: 600 }}>
                                <Link href={href} style={{ color: 'var(--color-ocean)' }}>
                                  {t.title}
                                </Link>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 400 }}>
                                  {t.country} • Suitable for: {t.suitableFor || 'Family, Couple & Friends'}
                                </div>
                              </td>
                              <td style={cellStyle}>
                                <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>
                                  {t.packageStyle || 'Tailor Made'}
                                </div>
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                  {citiesCount} Cities
                                </div>
                              </td>
                              <td style={cellStyle}>{t.durationLabel}</td>
                              <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                                {formatPrice(t.basePriceUsd)}
                              </td>
                              <td style={cellStyle}>
                                {dep ? (
                                  <div style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}>
                                    {dep.bookedSeats}/{dep.totalCapacity} ({pct}%)
                                  </div>
                                ) : (
                                  'N/A'
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '1rem' }}>
                      Add New Tour Package
                    </h2>
                    <form onSubmit={handleCreateNewTour} noValidate>
                      <div className="form-group">
                        <label className="form-label">Package Title *</label>
                        <input
                          type="text"
                          className={`form-input ${tourErrors.title ? 'input-error' : ''}`}
                          value={newTourTitle}
                          onChange={(e) => {
                            setNewTourTitle(e.target.value);
                            if (tourErrors.title) setTourErrors((p) => ({ ...p, title: '' }));
                          }}
                          placeholder="e.g. Sri Lanka 8 Days - Rhythms of Ceylon"
                        />
                        {tourErrors.title && <div className="form-error-msg">{tourErrors.title}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Country *</label>
                          <input
                            type="text"
                            className={`form-input ${tourErrors.country ? 'input-error' : ''}`}
                            value={newTourCountry}
                            onChange={(e) => {
                              setNewTourCountry(e.target.value);
                              if (tourErrors.country) setTourErrors((p) => ({ ...p, country: '' }));
                            }}
                          />
                          {tourErrors.country && (
                            <div className="form-error-msg">{tourErrors.country}</div>
                          )}
                        </div>

                        <div className="form-group">
                          <label className="form-label">Type of Tour</label>
                          <select
                            className="form-select"
                            value={newTourPackageStyle}
                            onChange={(e) =>
                              setNewTourPackageStyle(
                                e.target.value as
                                  | 'Tailor Made'
                                  | 'Small Group'
                                  | 'Private Chauffeur'
                              )
                            }
                          >
                            <option value="Tailor Made">Tailor Made</option>
                            <option value="Small Group">Small Group</option>
                            <option value="Private Chauffeur">Private Chauffeur</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Suitable For *</label>
                        <input
                          type="text"
                          className={`form-input ${tourErrors.suitableFor ? 'input-error' : ''}`}
                          value={newTourSuitableFor}
                          onChange={(e) => {
                            setNewTourSuitableFor(e.target.value);
                            if (tourErrors.suitableFor)
                              setTourErrors((p) => ({ ...p, suitableFor: '' }));
                          }}
                          placeholder="Family, Couple & Friends"
                        />
                        {tourErrors.suitableFor && (
                          <div className="form-error-msg">{tourErrors.suitableFor}</div>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Cities Visited (Comma-Separated) *</label>
                        <input
                          type="text"
                          className={`form-input ${tourErrors.region ? 'input-error' : ''}`}
                          value={newTourRegion}
                          onChange={(e) => {
                            setNewTourRegion(e.target.value);
                            if (tourErrors.region) setTourErrors((p) => ({ ...p, region: '' }));
                          }}
                          placeholder="Negombo, Sigiriya, Kandy, Nuwara Eliya, Bentota"
                        />
                        {tourErrors.region && (
                          <div className="form-error-msg">{tourErrors.region}</div>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Days (1–30) *</label>
                          <input
                            type="number"
                            className={`form-input ${tourErrors.days ? 'input-error' : ''}`}
                            value={newTourDays}
                            onChange={(e) => {
                              setNewTourDays(Number(e.target.value));
                              if (tourErrors.days) setTourErrors((p) => ({ ...p, days: '' }));
                            }}
                          />
                          {tourErrors.days && <div className="form-error-msg">{tourErrors.days}</div>}
                        </div>
                        <div className="form-group">
                          <label className="form-label">Starting At (USD) *</label>
                          <input
                            type="number"
                            className={`form-input ${tourErrors.price ? 'input-error' : ''}`}
                            value={newTourPrice}
                            onChange={(e) => {
                              setNewTourPrice(Number(e.target.value));
                              if (tourErrors.price) setTourErrors((p) => ({ ...p, price: '' }));
                            }}
                          />
                          {tourErrors.price && (
                            <div className="form-error-msg">{tourErrors.price}</div>
                          )}
                        </div>
                      </div>
                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        Publish Tour Package
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 5. SEO & FEEDS */}
              {activeTab === 'SEO_CMS' && (
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                  }}
                >
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>Resource / Feed</th>
                        <th style={thStyle}>Coverage</th>
                        <th style={thStyle}>Status</th>
                        <th style={thStyle}>Endpoint</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>Tour JSON-LD (Product + TouristTrip)</td>
                        <td style={cellStyle}>{TOURS.length} Tours</td>
                        <td style={{ ...cellStyle, color: 'var(--color-pine)', fontWeight: 700 }}>Active</td>
                        <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                          /tours/[slug]
                        </td>
                      </tr>
                      <tr>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>Destination Guides</td>
                        <td style={cellStyle}>{DESTINATIONS.length} Hubs</td>
                        <td style={{ ...cellStyle, color: 'var(--color-pine)', fontWeight: 700 }}>Active</td>
                        <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                          /destinations/[slug]
                        </td>
                      </tr>
                      <tr>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>Editorial Blog Posts</td>
                        <td style={cellStyle}>{BLOG_POSTS.length} Articles</td>
                        <td style={{ ...cellStyle, color: 'var(--color-pine)', fontWeight: 700 }}>Active</td>
                        <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                          /blog/[slug]
                        </td>
                      </tr>
                      <tr>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>Google Things to Do Feed</td>
                        <td style={cellStyle}>All Products</td>
                        <td style={{ ...cellStyle, color: 'var(--color-pine)', fontWeight: 700 }}>Active</td>
                        <td style={cellStyle}>
                          <a
                            href="/api/feeds/google-things-to-do"
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--color-ocean)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}
                          >
                            /api/feeds/google-things-to-do
                          </a>
                        </td>
                      </tr>
                      <tr>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>XML Sitemap</td>
                        <td style={cellStyle}>All Public Routes</td>
                        <td style={{ ...cellStyle, color: 'var(--color-pine)', fontWeight: 700 }}>Active</td>
                        <td style={cellStyle}>
                          <a
                            href="/sitemap.xml"
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--color-ocean)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}
                          >
                            /sitemap.xml
                          </a>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* 6. USERS & ROLES */}
              {activeTab === 'USERS' && (
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                  }}
                >
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>Name</th>
                        <th style={thStyle}>Email</th>
                        <th style={thStyle}>Phone</th>
                        <th style={thStyle}>Auth Provider</th>
                        <th style={thStyle}>Verification</th>
                        <th style={thStyle}>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td style={{ ...cellStyle, fontWeight: 600 }}>{u.fullName}</td>
                          <td style={cellStyle}>{u.email}</td>
                          <td style={cellStyle}>{u.phone || '—'}</td>
                          <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                            {u.authProvider}
                          </td>
                          <td style={cellStyle}>
                            <span
                              style={{
                                fontSize: '0.74rem',
                                fontWeight: 600,
                                color:
                                  u.emailVerified && u.phoneVerified
                                    ? 'var(--color-pine)'
                                    : 'var(--text-secondary)',
                              }}
                            >
                              Email: {u.emailVerified ? 'Verified' : 'Pending'} • Phone:{' '}
                              {u.phoneVerified ? 'Verified' : 'Pending'}
                            </span>
                          </td>
                          <td style={cellStyle}>
                            <select
                              aria-label={`Role for ${u.fullName}`}
                              className="form-select"
                              style={{ width: '175px', padding: '0.35rem 2.2rem 0.35rem 0.65rem', fontSize: '0.8rem' }}
                              value={u.role}
                              onChange={(e) => handleRoleUpdate(u.email, e.target.value as UserRole)}
                            >
                              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                              <option value="TOUR_MANAGER">TOUR_MANAGER</option>
                              <option value="CONTENT_EDITOR">CONTENT_EDITOR</option>
                              <option value="TOUR_GUIDE">TOUR_GUIDE</option>
                              <option value="TRAVELER">TRAVELER</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
