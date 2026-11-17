'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Tour } from '@/lib/data';
import { usePreferences } from '@/context/PreferencesContext';

export function TourDetailClient({ tour }: { tour: Tour }) {
  const router = useRouter();
  const { currency, formatPrice, isWishlisted, toggleWishlist } = usePreferences();
  const saved = isWishlisted(tour.slug);

  const [selectedDepartureId, setSelectedDepartureId] = useState(
    tour.departures[0]?.id || ''
  );
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [paymentPlan, setPaymentPlan] = useState<'FULL' | 'DEPOSIT'>(
    tour.depositPercentage < 100 ? 'DEPOSIT' : 'FULL'
  );
  const [openDays, setOpenDays] = useState<number[]>(
    tour.itinerary.map((d) => d.day)
  );
  const [activePhoto, setActivePhoto] = useState(tour.heroImage);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [shortlistFeedback, setShortlistFeedback] = useState('');

  const selectedDeparture =
    tour.departures.find((d) => d.id === selectedDepartureId) || tour.departures[0];

  const availableSeats = selectedDeparture
    ? Math.max(0, selectedDeparture.totalCapacity - selectedDeparture.bookedSeats - selectedDeparture.heldSeats)
    : 0;

  const adultUnitUsd = selectedDeparture?.priceUsdOverride ?? tour.basePriceUsd;
  const childUnitUsd = tour.childPriceUsd;
  const totalPax = Math.max(1, adults + children);

  const baseSubtotalUsd = adults * adultUnitUsd + children * childUnitUsd;
  const addonsTotalUsd = selectedAddons.reduce((acc, addonId) => {
    const addon = tour.addons.find((a) => a.id === addonId);
    if (!addon) return acc;
    return acc + (addon.perPerson ? addon.priceUsd * totalPax : addon.priceUsd);
  }, 0);

  const totalUsd = baseSubtotalUsd + addonsTotalUsd;
  const dueTodayUsd =
    tour.depositPercentage < 100 && paymentPlan === 'DEPOSIT'
      ? Number(((totalUsd * tour.depositPercentage) / 100).toFixed(2))
      : totalUsd;
  const balanceLaterUsd = Number((totalUsd - dueTodayUsd).toFixed(2));

  const toggleDay = (dayNum: number) => {
    setOpenDays((prev) =>
      prev.includes(dayNum) ? prev.filter((d) => d !== dayNum) : [...prev, dayNum]
    );
  };

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const handleToggleWishlist = () => {
    const willBeSaved = !saved;
    toggleWishlist(tour.slug);
    setShortlistFeedback(
      willBeSaved
        ? `Added "${tour.title}" to your saved shortlist.`
        : `Removed "${tour.title}" from your saved shortlist.`
    );
  };

  const handleProceedToCheckout = async () => {
    setErrorMsg('');

    if (!selectedDeparture) {
      setErrorMsg('Validation Error: Please select a valid departure date.');
      return;
    }
    if (adults < 1 || Number.isNaN(adults)) {
      setErrorMsg('Validation Error: At least 1 adult traveler (age 12+) is required per reservation.');
      return;
    }
    if (children < 0 || Number.isNaN(children)) {
      setErrorMsg('Validation Error: Children count cannot be negative.');
      return;
    }
    if (adults + children > availableSeats) {
      setErrorMsg(
        `Capacity Error: You selected ${adults + children} travelers, but only ${availableSeats} seats remain on the ${selectedDeparture.startDate} departure.`
      );
      return;
    }
    if (adults + children > tour.maxGroupSize) {
      setErrorMsg(
        `Group Size Error: Maximum group size for this expedition is ${tour.maxGroupSize} travelers.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/bookings/hold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tourSlug: tour.slug,
          departureId: selectedDeparture.id,
          adults,
          children,
          selectedAddonIds: selectedAddons,
          paymentPlan,
          currency,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.hold) {
        setErrorMsg(data.error || 'Could not reserve seats. Please try again.');
        setIsSubmitting(false);
        return;
      }
      router.push(`/checkout?holdId=${encodeURIComponent(data.hold.holdId)}`);
    } catch {
      setErrorMsg('Network error while locking seats. Please try again.');
      setIsSubmitting(false);
    }
  };

  // Max elevation for SVG chart
  const maxElev = Math.max(...tour.itinerary.map((d) => d.elevationMeters), 500);

  return (
    <div className="section" style={{ paddingTop: '2rem' }}>
      <div className="container">
        {/* BREADCRUMBS */}
        <nav
          aria-label="Breadcrumb"
          style={{
            fontSize: '0.84rem',
            color: 'var(--text-muted)',
            marginBottom: '1rem',
            display: 'flex',
            gap: '0.5rem',
            flexWrap: 'wrap',
          }}
        >
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/tours">Curated Tours</Link>
          <span>/</span>
          <Link href={`/destinations/${tour.destinationSlug}`}>{tour.country}</Link>
          <span>/</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{tour.title}</span>
        </nav>

        {shortlistFeedback && (
          <div role="status" className="validation-banner validation-banner-success">
            <span>{shortlistFeedback}</span>
            <button
              type="button"
              onClick={() => setShortlistFeedback('')}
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

        {/* TOUR HEADER */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1.5rem',
            flexWrap: 'wrap',
            marginBottom: '1.5rem',
          }}
        >
          <div style={{ maxWidth: '840px' }}>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                {tour.country} • {tour.region}
              </span>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  background: 'var(--color-pine-soft)',
                  color: 'var(--color-pine)',
                  padding: '0.18rem 0.6rem',
                  borderRadius: '99px',
                }}
              >
                ★ {tour.ratingAvg.toFixed(2)} ({tour.reviewCount} verified reviews)
              </span>
            </div>

            <h1 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.65rem)', fontWeight: 800 }}>
              {tour.title}
            </h1>
            <p
              style={{
                fontSize: '1.06rem',
                color: 'var(--text-secondary)',
                marginTop: '0.45rem',
              }}
            >
              {tour.subtitle}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem' }}>
            <button
              type="button"
              id="tour-detail-wishlist-btn"
              className="btn btn-outline btn-sm"
              onClick={handleToggleWishlist}
            >
              <span style={{ color: saved ? 'var(--color-coral)' : 'inherit' }}>
                {saved ? '♥ Saved in Shortlist' : '♡ Save to Shortlist'}
              </span>
            </button>
            <a href="#booking-widget" className="btn btn-primary btn-sm">
              Check Dates &amp; Availability
            </a>
          </div>
        </div>

        {/* HERO PHOTO SHOWCASE */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: tour.galleryImages.length > 1 ? '1fr 260px' : '1fr',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <div
            style={{
              height: '440px',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              position: 'relative',
              background: 'var(--bg-dark-ink)',
            }}
          >
            <img
              src={activePhoto}
              alt={tour.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          {tour.galleryImages.length > 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {tour.galleryImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhoto(imgUrl)}
                  style={{
                    height: '136px',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    border:
                      activePhoto === imgUrl
                        ? '3px solid var(--color-coral)'
                        : '2px solid transparent',
                    cursor: 'pointer',
                    padding: 0,
                    background: 'none',
                  }}
                >
                  <img
                    src={imgUrl}
                    alt={`${tour.title} view ${idx + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* MAIN 2-COLUMN LAYOUT */}
        <div className="detail-layout">
          {/* LEFT COLUMN: FACTS, ROUTE MAP, ITINERARY, INCLUSIONS, REVIEWS */}
          <div>
            {/* TL;DR QUICK FACTS BOX (Optimized for Travelers & AI Search) */}
            <div className="quick-facts-grid" aria-label="Tour Quick Facts">
              <div className="quick-fact-box">
                <span className="quick-fact-label">Duration</span>
                <span className="quick-fact-value">⏱ {tour.durationLabel}</span>
              </div>
              <div className="quick-fact-box">
                <span className="quick-fact-label">Group Size</span>
                <span className="quick-fact-value">
                  👥 {tour.minGroupSize}–{tour.maxGroupSize} Travelers
                </span>
              </div>
              <div className="quick-fact-box">
                <span className="quick-fact-label">Physical Pace</span>
                <span className="quick-fact-value">⛰ {tour.difficulty}</span>
              </div>
              <div className="quick-fact-box">
                <span className="quick-fact-label">Best Season</span>
                <span className="quick-fact-value">☀ {tour.bestSeason}</span>
              </div>
              <div className="quick-fact-box">
                <span className="quick-fact-label">Start / End</span>
                <span className="quick-fact-value">📍 {tour.startingPoint}</span>
              </div>
              <div className="quick-fact-box">
                <span className="quick-fact-label">Cancellation</span>
                <span className="quick-fact-value" style={{ color: 'var(--color-pine)' }}>
                  ✓ Free up to {tour.freeCancellationHours}h prior
                </span>
              </div>
            </div>

            {/* SIGNATURE HIGHLIGHTS */}
            <section
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.75rem',
                marginBottom: '2rem',
              }}
            >
              <span className="eyebrow">Why This Expedition Stands Apart</span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '1rem' }}>
                Signature Expedition Highlights
              </h2>
              <ul
                style={{
                  listStyle: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}
              >
                {tour.highlights.map((hl, i) => (
                  <li
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                      fontSize: '0.96rem',
                    }}
                  >
                    <span
                      style={{
                        color: 'var(--color-pine)',
                        fontWeight: 800,
                        marginTop: '0.1rem',
                      }}
                    >
                      ✓
                    </span>
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* TOPOGRAPHIC ELEVATION & ROUTE VISUALIZER */}
            {tour.itinerary.length > 1 && (
              <section
                style={{
                  background: 'var(--bg-dark-ink)',
                  color: '#ffffff',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.6rem',
                  marginBottom: '2rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1.25rem',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                  }}
                >
                  <div>
                    <span className="eyebrow" style={{ color: 'var(--color-sand)', marginBottom: '0.2rem' }}>
                      Topographic Route &amp; Elevation Profile
                    </span>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                      {tour.startingPoint} → {tour.endingPoint}
                    </h3>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--color-sand)' }}>
                    Peak Elevation: {maxElev}m ASL
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${tour.itinerary.length}, 1fr)`,
                    gap: '0.6rem',
                    alignItems: 'end',
                    minHeight: '130px',
                    paddingTop: '1rem',
                  }}
                >
                  {tour.itinerary.map((day) => {
                    const barHeight = Math.max(24, Math.round((day.elevationMeters / maxElev) * 95));
                    return (
                      <div
                        key={day.day}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.4rem',
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.72rem',
                            color: 'var(--color-sand)',
                          }}
                        >
                          {day.elevationMeters}m
                        </span>
                        <div
                          style={{
                            width: '100%',
                            maxWidth: '48px',
                            height: `${barHeight}px`,
                            background:
                              'linear-gradient(180deg, var(--color-coral) 0%, var(--color-ocean) 100%)',
                            borderRadius: '6px 6px 2px 2px',
                          }}
                        />
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                          }}
                        >
                          Day {day.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* DAY-BY-DAY EXPANDABLE ITINERARY */}
            <section style={{ marginBottom: '2.25rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                }}
              >
                <div>
                  <span className="eyebrow">Day-by-Day Blueprint</span>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                    Complete Expedition Itinerary
                  </h2>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    setOpenDays(
                      openDays.length === tour.itinerary.length
                        ? []
                        : tour.itinerary.map((d) => d.day)
                    )
                  }
                >
                  {openDays.length === tour.itinerary.length ? 'Collapse All' : 'Expand All Days'}
                </button>
              </div>

              <div className="itinerary-timeline">
                {tour.itinerary.map((day) => {
                  const isOpen = openDays.includes(day.day);
                  return (
                    <div key={day.day} className="itinerary-day-card">
                      <button
                        type="button"
                        className="itinerary-day-header"
                        onClick={() => toggleDay(day.day)}
                        aria-expanded={isOpen}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                          <span className="day-pill">DAY {day.day}</span>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                              {day.title}
                            </div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                              📍 {day.location} • ⛰ {day.elevationMeters}m
                              {day.distanceKm ? ` • 🥾 ${day.distanceKm} km` : ''}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontWeight: 800, color: 'var(--color-ocean)' }}>
                          {isOpen ? '−' : '+'}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="itinerary-day-body">
                          <p style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>{day.summary}</p>

                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: '0.6rem',
                              marginBottom: '0.75rem',
                            }}
                          >
                            {day.highlights.map((h, i) => (
                              <span
                                key={i}
                                className="spec-chip"
                                style={{
                                  background: 'var(--color-ocean-soft)',
                                  color: 'var(--color-ocean)',
                                }}
                              >
                                ★ {h}
                              </span>
                            ))}
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              gap: '1.5rem',
                              flexWrap: 'wrap',
                              fontSize: '0.82rem',
                              color: 'var(--text-primary)',
                              paddingTop: '0.75rem',
                              borderTop: '1px dashed var(--border-subtle)',
                            }}
                          >
                            <span>
                              🍽 <strong>Meals:</strong>{' '}
                              {day.meals.length > 0 ? day.meals.join(', ') : 'Flexible local dining'}
                            </span>
                            {day.accommodation && (
                              <span>
                                🏨 <strong>Stay:</strong> {day.accommodation}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* INCLUSIONS & EXCLUSIONS */}
            <section
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.25rem',
                marginBottom: '2.25rem',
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
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.9rem', color: 'var(--color-pine)' }}>
                  ✓ What’s Included in Your Fare
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
                  {tour.inclusions.map((inc, idx) => (
                    <li key={idx} style={{ display: 'flex', gap: '0.6rem' }}>
                      <span style={{ color: 'var(--color-pine)', fontWeight: 700 }}>✓</span>
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.5rem',
                }}
              >
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.9rem', color: 'var(--text-secondary)' }}>
                  ✕ What’s Not Included
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {tour.exclusions.map((exc, idx) => (
                    <li key={idx} style={{ display: 'flex', gap: '0.6rem' }}>
                      <span>•</span>
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* LEAD GUIDE CARD */}
            <section
              style={{
                background: 'var(--bg-Warm-stone)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.6rem',
                marginBottom: '2.25rem',
              }}
            >
              <span className="eyebrow">Meet Your Expedition Leader</span>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                {tour.guide.name} — {tour.guide.role}
              </h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: '0.85rem' }}>
                {tour.guide.bio}
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', fontSize: '0.8rem', fontWeight: 600 }}>
                <span className="spec-chip" style={{ background: '#fff' }}>
                  🎓 {tour.guide.yearsExperience} Years Field Experience
                </span>
                <span className="spec-chip" style={{ background: '#fff' }}>
                  🗣 Languages: {tour.guide.languages.join(', ')}
                </span>
              </div>
            </section>

            {/* VERIFIED REVIEWS & FAQ */}
            <section style={{ marginBottom: '2.25rem' }}>
              <span className="eyebrow">Verified Guest Feedback</span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '1rem' }}>
                Traveler Reviews ({tour.reviewCount})
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {tour.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.5rem',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                      }}
                    >
                      <div>
                        <span className="star-gold" style={{ marginRight: '0.5rem' }}>
                          {'★'.repeat(rev.rating)}
                        </span>
                        <strong>{rev.title}</strong>
                      </div>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.74rem',
                          color: 'var(--color-pine)',
                          background: 'var(--color-pine-soft)',
                          padding: '0.15rem 0.55rem',
                          borderRadius: '4px',
                        }}
                      >
                        ✓ Verified Booking {rev.verifiedBookingRef}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: '0.65rem' }}>
                      “{rev.comment}”
                    </p>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <strong>{rev.authorName}</strong> ({rev.authorCountry}) • {rev.travelerType} •{' '}
                      {rev.date}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* FAQ SECTION */}
            <section>
              <span className="eyebrow">Logistics &amp; Policies</span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '1rem' }}>
                Frequently Asked Questions
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {tour.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.25rem',
                    }}
                  >
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                      {faq.question}
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: STICKY LIVE BOOKING ENGINE WIDGET */}
          <aside className="booking-sidebar-sticky" id="booking-widget" aria-label="Live Tour Booking Calculator">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                paddingBottom: '1rem',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: '1.15rem',
              }}
            >
              <div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>
                  Starting from
                </span>
                <span className="price-num" style={{ fontSize: '1.75rem', color: 'var(--text-primary)' }}>
                  {formatPrice(adultUnitUsd)}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}> / adult</span>
              </div>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--color-pine)',
                  background: 'var(--color-pine-soft)',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '99px',
                }}
              >
                ● Instant Confirmation
              </span>
            </div>

            {/* 1. SELECT DEPARTURE DATE */}
            <div className="form-group">
              <label htmlFor="booking-departure-select" className="form-label">
                1. Choose Guaranteed Departure Date
              </label>
              <select
                id="booking-departure-select"
                className="form-select"
                value={selectedDepartureId}
                onChange={(e) => setSelectedDepartureId(e.target.value)}
              >
                {tour.departures.map((dep) => {
                  const left = dep.totalCapacity - dep.bookedSeats - dep.heldSeats;
                  return (
                    <option key={dep.id} value={dep.id}>
                      {dep.startDate} → {dep.endDate} ({left} spots left)
                    </option>
                  );
                })}
              </select>
              {selectedDeparture && (
                <span style={{ fontSize: '0.76rem', color: 'var(--color-ocean)', fontWeight: 600 }}>
                  Lead Guide: {selectedDeparture.guideName} • Guaranteed Departure
                </span>
              )}
            </div>

            {/* 2. GUEST COUNTERS */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.75rem',
                marginBottom: '1.1rem',
              }}
            >
              <div>
                <label htmlFor="booking-adults-input" className="form-label">
                  Adults (12+)
                </label>
                <input
                  id="booking-adults-input"
                  type="number"
                  min={1}
                  max={tour.maxGroupSize}
                  className="form-input"
                  value={adults}
                  onChange={(e) => setAdults(Math.max(1, Number(e.target.value)))}
                />
              </div>

              <div>
                <label htmlFor="booking-children-input" className="form-label">
                  Children ({formatPrice(childUnitUsd)})
                </label>
                <input
                  id="booking-children-input"
                  type="number"
                  min={0}
                  max={6}
                  className="form-input"
                  value={children}
                  onChange={(e) => setChildren(Math.max(0, Number(e.target.value)))}
                />
              </div>
            </div>

            {/* 3. OPTIONAL CURATED ADD-ONS */}
            {tour.addons.length > 0 && (
              <div className="form-group">
                <span className="form-label">2. Optional Experience Upgrades</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {tour.addons.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.6rem',
                          padding: '0.6rem 0.75rem',
                          border: checked
                            ? '1.5px solid var(--color-ocean)'
                            : '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-sm)',
                          background: checked ? 'var(--color-ocean-soft)' : 'var(--bg-canvas)',
                          cursor: 'pointer',
                          fontSize: '0.82rem',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.id)}
                          style={{ marginTop: '0.2rem' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                            {addon.name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            +{formatPrice(addon.priceUsd)}{' '}
                            {addon.perPerson ? '/ guest' : 'flat rate'}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. PAYMENT PLAN SELECTOR (DEPOSIT VS FULL) */}
            {tour.depositPercentage < 100 && (
              <div className="form-group">
                <span className="form-label">3. Choose Payment Schedule</span>
                <div className="plan-selector">
                  <button
                    type="button"
                    id="plan-deposit-btn"
                    className={`plan-option ${paymentPlan === 'DEPOSIT' ? 'selected' : ''}`}
                    onClick={() => setPaymentPlan('DEPOSIT')}
                  >
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--color-ocean)' }}>
                      {tour.depositPercentage}% Deposit Today
                    </div>
                    <div className="price-num" style={{ fontSize: '1.05rem', marginTop: '0.15rem' }}>
                      {formatPrice(Number(((totalUsd * tour.depositPercentage) / 100).toFixed(2)))}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                      Balance 30 days prior
                    </div>
                  </button>

                  <button
                    type="button"
                    id="plan-full-btn"
                    className={`plan-option ${paymentPlan === 'FULL' ? 'selected' : ''}`}
                    onClick={() => setPaymentPlan('FULL')}
                  >
                    <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>Pay in Full</div>
                    <div className="price-num" style={{ fontSize: '1.05rem', marginTop: '0.15rem' }}>
                      {formatPrice(totalUsd)}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                      100% settled today
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* PRICE SUMMARY BOX */}
            <div
              style={{
                background: 'var(--bg-Warm-stone)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.95rem',
                marginBottom: '1.1rem',
                fontSize: '0.85rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                <span>
                  {adults} Adult{adults > 1 ? 's' : ''}
                  {children > 0 ? ` + ${children} Child` : ''}
                </span>
                <span className="price-num">{formatPrice(baseSubtotalUsd)}</span>
              </div>
              {addonsTotalUsd > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <span>Experience Add-ons ({selectedAddons.length})</span>
                  <span className="price-num">{formatPrice(addonsTotalUsd)}</span>
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '0.5rem',
                  borderTop: '1px solid var(--border-strong)',
                  fontWeight: 800,
                  fontSize: '0.96rem',
                }}
              >
                <span>Due Today to Lock Seats</span>
                <span className="price-num" style={{ color: 'var(--color-ocean)' }}>
                  {formatPrice(dueTodayUsd)}
                </span>
              </div>
              {balanceLaterUsd > 0 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '0.25rem',
                    fontSize: '0.78rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>Balance auto-scheduled later</span>
                  <span className="price-num">{formatPrice(balanceLaterUsd)}</span>
                </div>
              )}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="validation-banner validation-banner-error"
                style={{ marginBottom: '0.85rem', padding: '0.65rem 0.85rem', fontSize: '0.8rem' }}
              >
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              id="lock-seats-checkout-btn"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={isSubmitting}
              onClick={handleProceedToCheckout}
            >
              {isSubmitting
                ? 'Locking Seats (15-Min Hold)...'
                : 'Lock Seats & Proceed to Checkout →'}
            </button>

            <div
              style={{
                marginTop: '0.85rem',
                fontSize: '0.76rem',
                color: 'var(--text-muted)',
                textAlign: 'center',
              }}
            >
              🔒 15-minute guaranteed seat lock • Stripe, PayPal &amp; PayHere accepted • Promo
              codes applied on next step
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
