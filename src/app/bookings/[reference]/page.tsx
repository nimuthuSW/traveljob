'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { BookingRecord } from '@/lib/booking-store';
import { usePreferences } from '@/context/PreferencesContext';

export default function BookingVoucherPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = use(params);
  const { formatPrice } = usePreferences();

  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [actionNotice, setActionNotice] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    async function loadBooking() {
      try {
        const res = await fetch(
          `/api/bookings/confirm?ref=${encodeURIComponent(reference)}`
        );
        if (res.ok) {
          const data = await res.json();
          setBooking(data.booking || null);
        }
      } catch {
        // Ignore
      } finally {
        setLoading(false);
      }
    }
    loadBooking();
  }, [reference]);

  const handleDownloadIcs = () => {
    if (!booking) return;
    const startCompact = booking.startDate.replace(/-/g, '');
    const endCompact = booking.endDate.replace(/-/g, '');
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TravelJob Expeditions//NONSGML v1.0//EN',
      'BEGIN:VEVENT',
      `UID:${booking.bookingReference}@traveljob.com`,
      `DTSTART;VALUE=DATE:${startCompact}`,
      `DTEND;VALUE=DATE:${endCompact}`,
      `SUMMARY:TravelJob Expedition: ${booking.tourTitle}`,
      `DESCRIPTION:Booking Ref: ${booking.bookingReference} | Lead Guide: ${booking.guideName} | Pickup: ${booking.leadTraveler.pickupLocation}`,
      `LOCATION:${booking.startingPoint}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${booking.bookingReference}-itinerary.ics`;
    a.click();
    URL.revokeObjectURL(url);
    setActionNotice({
      type: 'ok',
      text: `Calendar file (${booking.bookingReference}-itinerary.ics) downloaded for ${booking.startDate}.`,
    });
  };

  const handleCancelBooking = async () => {
    if (!booking) return;
    if (booking.status === 'CANCELLED_REFUNDED') {
      setActionNotice({
        type: 'err',
        text: `Booking ${booking.bookingReference} has already been cancelled and refunded.`,
      });
      return;
    }
    setCancelling(true);
    setActionNotice(null);
    try {
      const res = await fetch(
        `/api/bookings/confirm?ref=${encodeURIComponent(booking.bookingReference)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (res.ok && data.booking) {
        setBooking(data.booking);
        setActionNotice({
          type: 'ok',
          text: `Cancellation confirmed: 100% refund of ${formatPrice(data.booking.amountPaidUsd)} has been initiated to your ${data.booking.paymentGateway} payment method.`,
        });
      } else {
        setActionNotice({
          type: 'err',
          text: data.error || 'Could not process cancellation request.',
        });
      }
    } catch {
      setActionNotice({
        type: 'err',
        text: 'Network error while processing refund cancellation.',
      });
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <p>Retrieving official TravelJob E-Voucher...</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="container section" style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>
          Booking Reference &ldquo;{reference}&rdquo; Not Found
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          Please verify your reference code or check the sample confirmed booking{' '}
          <code>TJ-2026-84920</code>.
        </p>
        <Link href="/bookings" className="btn btn-primary">
          Back to Bookings Lookup
        </Link>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: '940px' }}>
        {actionNotice && (
          <div
            role="status"
            className={`validation-banner ${
              actionNotice.type === 'ok' ? 'validation-banner-success' : 'validation-banner-error'
            }`}
          >
            <span>{actionNotice.text}</span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              style={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '0.8rem',
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <Link href="/bookings" style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-ocean)' }}>
            ← All My Bookings
          </Link>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              id="download-ics-btn"
              className="btn btn-outline btn-sm"
              onClick={handleDownloadIcs}
            >
              📅 Add to Calendar (.ICS)
            </button>
            <button
              type="button"
              id="print-voucher-btn"
              className="btn btn-ocean btn-sm"
              onClick={() => window.print()}
            >
              🖨 Print / Save PDF E-Voucher
            </button>
          </div>
        </div>

        {/* OFFICIAL VOUCHER CARD */}
        <div
          style={{
            background: 'var(--bg-surface)',
            border: '2px solid var(--color-ocean)',
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {/* VOUCHER TOP HEADER */}
          <div
            style={{
              background: 'var(--color-ocean)',
              color: '#ffffff',
              padding: '1.6rem 2rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: 'var(--color-sand)',
                }}
              >
                Official Boarding &amp; Expedition E-Voucher
              </span>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.2rem' }}>
                Booking Reference: {booking.bookingReference}
              </h1>
            </div>

            <span
              style={{
                background:
                  booking.status === 'CANCELLED_REFUNDED'
                    ? 'var(--color-coral)'
                    : 'var(--color-pine)',
                color: '#ffffff',
                padding: '0.4rem 0.95rem',
                borderRadius: '99px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                fontWeight: 700,
              }}
            >
              ● {booking.status.replace('_', ' ')}
            </span>
          </div>

          {/* VOUCHER BODY */}
          <div
            style={{
              padding: '2rem',
              display: 'grid',
              gridTemplateColumns: '1fr 220px',
              gap: '2rem',
              alignItems: 'start',
            }}
          >
            <div>
              <span className="eyebrow">Confirmed Experience</span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                <Link href={`/tours/${booking.tourSlug}`}>{booking.tourTitle}</Link>
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.35rem' }}>
                ⏱ {booking.durationLabel} • Lead Specialist: <strong>{booking.guideName}</strong> •
                Meeting Point: <strong>{booking.startingPoint}</strong>
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '1rem',
                  background: 'var(--bg-canvas)',
                  padding: '1.15rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  marginBottom: '1.5rem',
                }}
              >
                <div>
                  <span className="quick-fact-label">Check-In Date</span>
                  <div className="quick-fact-value">{booking.startDate}</div>
                </div>
                <div>
                  <span className="quick-fact-label">Completion Date</span>
                  <div className="quick-fact-value">{booking.endDate}</div>
                </div>
                <div>
                  <span className="quick-fact-label">Passengers</span>
                  <div className="quick-fact-value">
                    {booking.adults} Adults{booking.children > 0 ? `, ${booking.children} Child` : ''}
                  </div>
                </div>
                <div>
                  <span className="quick-fact-label">Lead Traveler</span>
                  <div className="quick-fact-value">{booking.leadTraveler.fullName}</div>
                </div>
                <div>
                  <span className="quick-fact-label">Pickup Instructions</span>
                  <div className="quick-fact-value">{booking.leadTraveler.pickupLocation}</div>
                </div>
                <div>
                  <span className="quick-fact-label">Dietary / Notes</span>
                  <div className="quick-fact-value">
                    {booking.leadTraveler.dietaryOrMedicalNotes}
                  </div>
                </div>
              </div>

              {/* FINANCIAL & PAYMENT RECEIPT */}
              <div
                style={{
                  background: 'var(--bg-Warm-stone)',
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.88rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '0.45rem',
                  }}
                >
                  <span>
                    Payment Gateway &amp; Receipt ID ({booking.paymentGateway}):
                  </span>
                  <code style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    {booking.transactionId}
                  </code>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '0.45rem',
                  }}
                >
                  <span>Total Package Value:</span>
                  <span className="price-num">{formatPrice(booking.totalUsd)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontWeight: 800,
                    color: 'var(--color-pine)',
                  }}
                >
                  <span>
                    {booking.status === 'CANCELLED_REFUNDED'
                      ? '100% Refunded to Original Payment Method:'
                      : 'Amount Paid & Verified:'}
                  </span>
                  <span className="price-num">{formatPrice(booking.amountPaidUsd)}</span>
                </div>
                {booking.balanceDueUsd > 0 && booking.status !== 'CANCELLED_REFUNDED' && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginTop: '0.35rem',
                      color: 'var(--color-ocean)',
                      fontWeight: 700,
                    }}
                  >
                    <span>Remaining Balance (Due {booking.balanceDueDate}):</span>
                    <span className="price-num">{formatPrice(booking.balanceDueUsd)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* QR CODE CHECK-IN COLUMN */}
            <div
              style={{
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-strong)',
                borderRadius: 'var(--radius-md)',
                padding: '1.15rem',
                textAlign: 'center',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: 'var(--color-ocean)',
                  display: 'block',
                  marginBottom: '0.6rem',
                }}
              >
                Guide Check-In QR
              </span>

              {/* Stylized Deterministic SVG QR Code */}
              <svg
                viewBox="0 0 120 120"
                style={{
                  width: '150px',
                  height: '150px',
                  margin: '0 auto 0.65rem',
                  background: '#fff',
                  padding: '8px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-subtle)',
                }}
                aria-label={`QR Code for ${booking.bookingReference}`}
              >
                <rect x="8" y="8" width="30" height="30" fill="#0B4F6C" />
                <rect x="13" y="13" width="20" height="20" fill="#FFFFFF" />
                <rect x="18" y="18" width="10" height="10" fill="#FF6B4A" />

                <rect x="82" y="8" width="30" height="30" fill="#0B4F6C" />
                <rect x="87" y="13" width="20" height="20" fill="#FFFFFF" />
                <rect x="92" y="18" width="10" height="10" fill="#0B4F6C" />

                <rect x="8" y="82" width="30" height="30" fill="#0B4F6C" />
                <rect x="13" y="87" width="20" height="20" fill="#FFFFFF" />
                <rect x="18" y="92" width="10" height="10" fill="#0B4F6C" />

                {/* Data matrix modules */}
                <rect x="46" y="12" width="8" height="8" fill="#0B4F6C" />
                <rect x="60" y="12" width="8" height="16" fill="#0B4F6C" />
                <rect x="46" y="28" width="10" height="8" fill="#0B4F6C" />
                <rect x="14" y="46" width="16" height="8" fill="#0B4F6C" />
                <rect x="38" y="46" width="24" height="8" fill="#0B4F6C" />
                <rect x="70" y="46" width="12" height="12" fill="#FF6B4A" />
                <rect x="90" y="46" width="18" height="8" fill="#0B4F6C" />
                <rect x="46" y="62" width="16" height="16" fill="#0B4F6C" />
                <rect x="70" y="68" width="24" height="8" fill="#0B4F6C" />
                <rect x="46" y="86" width="12" height="22" fill="#0B4F6C" />
                <rect x="66" y="86" width="16" height="10" fill="#0B4F6C" />
                <rect x="88" y="84" width="20" height="24" fill="#0B4F6C" />
                <rect x="94" y="90" width="8" height="12" fill="#FFFFFF" />
              </svg>

              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                }}
              >
                {booking.bookingReference}
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Present on mobile at meeting point
              </p>
            </div>
          </div>

          {/* CANCELLATION & REFUND POLICY FOOTER */}
          <div
            style={{
              background: 'var(--bg-canvas)',
              borderTop: '1px solid var(--border-subtle)',
              padding: '1.15rem 2rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              fontSize: '0.84rem',
            }}
          >
            <span>
              <strong>Free Cancellation Guarantee:</strong> Eligible for 100% full refund up to
              24–72 hours prior to departure.
            </span>

            {booking.status !== 'CANCELLED_REFUNDED' && (
              <button
                type="button"
                id="cancel-booking-refund-btn"
                className="btn btn-outline btn-sm"
                disabled={cancelling}
                onClick={handleCancelBooking}
              >
                {cancelling ? 'Processing Refund...' : 'Cancel & Claim 100% Instant Refund'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
