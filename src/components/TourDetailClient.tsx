'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Tour } from '@/lib/data';
import { usePreferences } from '@/context/PreferencesContext';

export function TourDetailClient({
  tour: fallbackTour,
  requestedSlug,
}: {
  tour: Tour;
  requestedSlug?: string;
}) {
  const router = useRouter();
  const { currency, formatPrice, isWishlisted, toggleWishlist, catalogTours } = usePreferences();

  const targetSlug = requestedSlug || fallbackTour.slug;
  const tour =
    catalogTours.find((t) => t.slug === targetSlug) ||
    catalogTours.find((t) => t.id === fallbackTour.id) ||
    fallbackTour;

  const saved = isWishlisted(tour.slug);

  // Gallery slider state
  const allPhotos =
    tour.galleryImages && tour.galleryImages.length > 0
      ? tour.galleryImages
      : [tour.heroImage];
  const [photoIdx, setPhotoIdx] = useState(0);
  const activePhoto = allPhotos[photoIdx] || tour.heroImage;

  // Cities expand toggle in Tour Summary
  const [showAllCities, setShowAllCities] = useState(false);

  // Inclusions / Exclusions / Conditions tab state
  const [policyTab, setPolicyTab] = useState<'INCLUSIONS' | 'EXCLUSIONS' | 'CONDITIONS'>(
    'INCLUSIONS'
  );

  // Sidebar mode: 'QUOTE' (Package Tailor-Made Quote) vs 'BOOK' (Instant Online Booking)
  const [sidebarMode, setSidebarMode] = useState<'BOOK' | 'QUOTE'>('QUOTE');

  // Quote form state & validation
  const [quoteName, setQuoteName] = useState('');
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteTravelDate, setQuoteTravelDate] = useState(
    tour.departures[0]?.startDate || '2026-12-15'
  );
  const [quotePax, setQuotePax] = useState(2);
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteFieldErrors, setQuoteFieldErrors] = useState<Record<string, string>>({});
  const [quoteSuccessMsg, setQuoteSuccessMsg] = useState('');

  // Instant booking state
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [shortlistFeedback, setShortlistFeedback] = useState('');

  // Derived Tailor-made package attributes with fallbacks for all tours
  const packageStyle =
    tour.packageStyle || (tour.tourType === 'MULTI_DAY' ? 'Tailor Made' : 'Private Day Tour');
  const suitableFor = tour.suitableFor || 'Family, Couple & Friends';
  const summaryDescription = tour.summaryDescription || tour.subtitle;
  const keyInclusions =
    tour.keyInclusionsSummary && tour.keyInclusionsSummary.length > 0
      ? tour.keyInclusionsSummary
      : [
          'Accommodation',
          'Airport Pick-up',
          'Airport Drop-off',
          'Breakfast & Dinner',
          'Private Luxury Car',
          'Private Driver/Guide',
        ];
  const tourThemes =
    tour.tourThemes && tour.tourThemes.length > 0
      ? tour.tourThemes
      : ['Culture', 'History', 'Nature', 'Scenic Views', 'Culinary'];
  const citiesVisited =
    tour.citiesVisited && tour.citiesVisited.length > 0
      ? tour.citiesVisited
      : Array.from(
          new Set(
            tour.itinerary.map(
              (d) => d.cityName || d.location.split('→')[0].replace(/•/g, '').trim()
            )
          )
        );
  const packageConditions =
    tour.conditions && tour.conditions.length > 0
      ? tour.conditions
      : [
          `Free cancellation up to ${tour.freeCancellationHours} hours prior to departure.`,
          `Reserve online with a ${tour.depositPercentage}% deposit or request a custom tailor-made quote.`,
          'Hotel categories (4★, 4.5★, or 5★) and daily pacing can be customized on request.',
          'Dedicated English-speaking chauffeur-guide and air-conditioned private vehicle included.',
        ];

  const selectedDeparture =
    tour.departures.find((d) => d.id === selectedDepartureId) || tour.departures[0];

  const availableSeats = selectedDeparture
    ? Math.max(
        0,
        selectedDeparture.totalCapacity -
          selectedDeparture.bookedSeats -
          selectedDeparture.heldSeats
      )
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

  const handlePrevPhoto = () => {
    setPhotoIdx((prev) => (prev - 1 + allPhotos.length) % allPhotos.length);
  };

  const handleNextPhoto = () => {
    setPhotoIdx((prev) => (prev + 1) % allPhotos.length);
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuoteSuccessMsg('');
    const errs: Record<string, string> = {};

    if (!quoteName.trim() || quoteName.trim().length < 2) {
      errs.name = 'Please enter your full name (minimum 2 characters).';
    }
    if (!quoteEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quoteEmail.trim())) {
      errs.email = 'Please enter a valid email address to receive your custom quote.';
    }
    const phoneDigits = quotePhone.replace(/\D/g, '');
    if (!quotePhone.trim() || phoneDigits.length < 7) {
      errs.phone = 'Please enter a valid WhatsApp / mobile number (at least 7 digits).';
    }
    if (!quoteTravelDate) {
      errs.date = 'Please select a preferred arrival date.';
    }
    if (quotePax < 1 || quotePax > 30) {
      errs.pax = 'Traveler count must be between 1 and 30 guests.';
    }

    if (Object.keys(errs).length > 0) {
      setQuoteFieldErrors(errs);
      return;
    }

    setQuoteFieldErrors({});
    setQuoteSuccessMsg(
      `Quote Request Confirmed: ${tour.guide.name} has received your tailor-made inquiry for "${tour.title}" (${quotePax} travelers, arriving ${quoteTravelDate}). A personalized itinerary & quote will be sent to ${quoteEmail.trim()} within 3 hours.`
    );
  };

  const handleProceedToCheckout = async () => {
    setErrorMsg('');

    if (!selectedDeparture) {
      setErrorMsg('Validation Error: Please select a valid departure date.');
      return;
    }
    if (adults < 1 || Number.isNaN(adults)) {
      setErrorMsg(
        'Validation Error: At least 1 adult traveler (age 12+) is required per reservation.'
      );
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

  const relatedTours = catalogTours.filter((t) => t.slug !== tour.slug).slice(0, 4);

  return (
    <div className="section" style={{ paddingTop: '1.75rem' }}>
      <div className="container">
        {/* BREADCRUMBS (Tailor-made: Home / Tours Sri Lanka / Title) */}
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
          <Link href="/tours">Tours {tour.country}</Link>
          <span>/</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{tour.title}</span>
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

        {/* PACKAGE HEADER */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1.5rem',
            flexWrap: 'wrap',
            marginBottom: '1.35rem',
          }}
        >
          <div style={{ maxWidth: '820px' }}>
            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                alignItems: 'center',
                flexWrap: 'wrap',
                marginBottom: '0.45rem',
              }}
            >
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  background: 'var(--color-ocean)',
                  color: '#fff',
                  padding: '0.2rem 0.65rem',
                  borderRadius: '99px',
                }}
              >
                {packageStyle}
              </span>
              <span
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  background: 'var(--color-pine-soft)',
                  color: 'var(--color-pine)',
                  padding: '0.2rem 0.65rem',
                  borderRadius: '99px',
                }}
              >
                Verified Package • {tour.durationLabel}
              </span>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                }}
              >
                ★ {tour.ratingAvg.toFixed(2)} ({tour.reviewCount} verified reviews)
              </span>
            </div>

            <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', fontWeight: 800 }}>
              {tour.title}
            </h1>
            <p
              style={{
                fontSize: '1rem',
                color: 'var(--text-secondary)',
                marginTop: '0.35rem',
              }}
            >
              {tour.subtitle}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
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
            <a
              href="#booking-widget"
              onClick={() => setSidebarMode('QUOTE')}
              className="btn btn-ocean btn-sm"
            >
              Get a Quote
            </a>
            <a
              href="#booking-widget"
              onClick={() => setSidebarMode('BOOK')}
              className="btn btn-primary btn-sm"
            >
              Book Online →
            </a>
          </div>
        </div>

        {/* MAIN 2-COLUMN PACKAGE LAYOUT: IMAGE + SUMMARY ON LEFT, GET A QUOTE BOX AT TOP RIGHT */}
        <div className="detail-layout">
          {/* LEFT COLUMN: HERO PHOTO CAROUSEL, TOUR SUMMARY, DAY-BY-DAY CITY BREAKDOWN, INCLUSIONS */}
          <div style={{ minWidth: 0 }}>
            {/* HERO PHOTO CAROUSEL WITH PREVIOUS / NEXT & THUMBNAILS */}
            <div style={{ marginBottom: '1.6rem' }}>
              <div
                style={{
                  height: '350px',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  position: 'relative',
                  background: 'var(--bg-dark-ink)',
                }}
              >
                <img
                  src={activePhoto}
                  alt={`${tour.title} slide ${photoIdx + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />

                {/* Previous / Next Controls */}
                {allPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevPhoto}
                      style={{
                        position: 'absolute',
                        left: '0.85rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'rgba(6, 22, 33, 0.78)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.25)',
                        borderRadius: '99px',
                        padding: '0.42rem 0.85rem',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      ← Previous
                    </button>
                    <button
                      type="button"
                      onClick={handleNextPhoto}
                      style={{
                        position: 'absolute',
                        right: '0.85rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'rgba(6, 22, 33, 0.78)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.25)',
                        borderRadius: '99px',
                        padding: '0.42rem 0.85rem',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Next →
                    </button>
                  </>
                )}

                <div
                  style={{
                    position: 'absolute',
                    bottom: '0.75rem',
                    left: '0.9rem',
                    right: '0.9rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    pointerEvents: 'none',
                  }}
                >
                  <span
                    style={{
                      background: 'rgba(6, 22, 33, 0.82)',
                      color: '#fff',
                      padding: '0.28rem 0.65rem',
                      borderRadius: '6px',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {tour.country} • {citiesVisited.join(' → ')}
                  </span>
                  <span
                    style={{
                      background: 'rgba(6, 22, 33, 0.82)',
                      color: '#fff',
                      padding: '0.22rem 0.6rem',
                      borderRadius: '99px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      flexShrink: 0,
                    }}
                  >
                    {photoIdx + 1} / {allPhotos.length}
                  </span>
                </div>
              </div>

              {allPhotos.length > 1 && (
                <div
                  style={{
                    display: 'flex',
                    gap: '0.55rem',
                    marginTop: '0.55rem',
                    overflowX: 'auto',
                  }}
                >
                  {allPhotos.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPhotoIdx(idx)}
                      style={{
                        width: '104px',
                        height: '62px',
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                        border:
                          photoIdx === idx
                            ? '2.5px solid var(--color-ocean)'
                            : '1px solid var(--border-subtle)',
                        padding: 0,
                        cursor: 'pointer',
                        flexShrink: 0,
                        background: 'none',
                      }}
                    >
                      <img
                        src={imgUrl}
                        alt={`${tour.title} thumbnail ${idx + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 1. Tailor-made TOUR SUMMARY BLOCK */}
            <section
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.75rem',
                marginBottom: '2rem',
                boxShadow: 'var(--shadow-xs)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '0.85rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Tour Summary</h2>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      background: 'var(--color-pine-soft)',
                      color: 'var(--color-pine)',
                      padding: '0.18rem 0.55rem',
                      borderRadius: '4px',
                    }}
                  >
                    Verified
                  </span>
                </div>
                <div
                  style={{
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    color: 'var(--color-ocean)',
                    background: 'var(--color-ocean-soft)',
                    padding: '0.3rem 0.75rem',
                    borderRadius: '99px',
                  }}
                >
                  Suitable for : {suitableFor}
                </div>
              </div>

              <p
                style={{
                  fontSize: '0.95rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.65,
                  marginBottom: '1.35rem',
                }}
              >
                {summaryDescription}
              </p>

              {/* KEY INCLUSIONS PILLS + TOUR THEME PILLS + NUMBER OF CITIES */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '1.25rem',
                  paddingTop: '1.1rem',
                  borderTop: '1px solid var(--border-subtle)',
                  marginBottom: '1.25rem',
                }}
              >
                {/* Key Inclusions */}
                <div>
                  <div
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--text-muted)',
                      marginBottom: '0.55rem',
                    }}
                  >
                    Inclusion
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {keyInclusions.map((inc) => (
                      <span
                        key={inc}
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          background: 'var(--bg-canvas)',
                          border: '1px solid var(--border-subtle)',
                          padding: '0.3rem 0.65rem',
                          borderRadius: '6px',
                          color: 'var(--text-primary)',
                        }}
                      >
                        ✓ {inc}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tour Theme */}
                <div>
                  <div
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--text-muted)',
                      marginBottom: '0.55rem',
                    }}
                  >
                    Tour Theme
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {tourThemes.map((theme) => (
                      <span
                        key={theme}
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          background: 'var(--color-ocean-soft)',
                          color: 'var(--color-ocean)',
                          padding: '0.3rem 0.65rem',
                          borderRadius: '6px',
                        }}
                      >
                        {theme}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Number of Cities */}
                <div>
                  <div
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--text-muted)',
                      marginBottom: '0.55rem',
                    }}
                  >
                    Number of Cities ({citiesVisited.length})
                  </div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {(showAllCities ? citiesVisited : citiesVisited.slice(0, 3)).join(', ')}
                    {citiesVisited.length > 3 && (
                      <button
                        type="button"
                        onClick={() => setShowAllCities(!showAllCities)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--color-ocean)',
                          fontWeight: 800,
                          fontSize: '0.78rem',
                          cursor: 'pointer',
                          marginLeft: '0.4rem',
                        }}
                      >
                        {showAllCities ? 'Show Less' : 'View More >>'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* PACKAGE QUICK SPECS BAR (Destination | Type of tour | Duration | Starting at) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '0.85rem',
                  background: 'var(--bg-Warm-stone)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem 1.15rem',
                  alignItems: 'center',
                }}
              >
                <div>
                  <span className="quick-fact-label">Destination</span>
                  <div className="quick-fact-value">{tour.country}</div>
                </div>
                <div>
                  <span className="quick-fact-label">Type of tour</span>
                  <div className="quick-fact-value">{packageStyle}</div>
                </div>
                <div>
                  <span className="quick-fact-label">Duration</span>
                  <div className="quick-fact-value">{tour.durationLabel}</div>
                </div>
                <div>
                  <span className="quick-fact-label">Starting at</span>
                  <div
                    className="price-num"
                    style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-ocean)' }}
                  >
                    {formatPrice(tour.basePriceUsd)}{' '}
                    <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Per Person
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <a
                    href="#inclusions-section"
                    onClick={() => setPolicyTab('INCLUSIONS')}
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      color: 'var(--color-ocean)',
                      textDecoration: 'underline',
                    }}
                  >
                    Show Inclusions →
                  </a>
                </div>
              </div>
            </section>

            {/* 2. Tailor-made DAY-BY-DAY CITY & ACTIVITY CARDS */}
            <section style={{ marginBottom: '2.25rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1.15rem',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <span className="eyebrow">Day-by-Day Tour Package Itinerary</span>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                    Daily Schedule, Highlights &amp; Hotel Stays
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
                  {openDays.length === tour.itinerary.length ? 'Collapse All Days' : 'Expand All Days'}
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {tour.itinerary.map((day, idx) => {
                  const isOpen = openDays.includes(day.day);
                  const dayLabel =
                    day.dayLabel || `Day ${String(day.day).padStart(2, '0')}`;
                  const cityTitle =
                    day.cityName || day.location.split('→').pop()?.trim() || day.title;
                  const dayPhoto =
                    day.dayImage ||
                    allPhotos[idx % allPhotos.length] ||
                    tour.heroImage;
                  const activities =
                    day.activities && day.activities.length > 0
                      ? day.activities
                      : [
                          day.summary,
                          ...day.highlights.map((h) => `Guided experience at ${h}`),
                        ];
                  const mealPlanLabel =
                    day.mealPlan ||
                    (day.meals.length > 0 ? day.meals.join(' & ') : 'Breakfast & Dinner');
                  const hotelLabel =
                    day.accommodation || 'Handpicked 4★ Boutique Hotel';
                  const travelTimeLabel =
                    day.travelTime ||
                    (day.distanceKm
                      ? `${day.location} (${day.distanceKm} km)`
                      : 'Scenic transfer');
                  const transportLabel =
                    day.transportMode || 'Private Car (Air Conditioned)';

                  return (
                    <div
                      key={day.day}
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-lg)',
                        overflow: 'hidden',
                        boxShadow: 'var(--shadow-xs)',
                      }}
                    >
                      {/* DAY HEADER BAR */}
                      <button
                        type="button"
                        onClick={() => toggleDay(day.day)}
                        aria-expanded={isOpen}
                        style={{
                          width: '100%',
                          padding: '1.1rem 1.35rem',
                          background: isOpen ? 'var(--bg-Warm-stone)' : 'var(--bg-surface)',
                          border: 'none',
                          borderBottom: isOpen ? '1px solid var(--border-subtle)' : 'none',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              background: 'var(--color-ocean)',
                              color: '#fff',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.78rem',
                              fontWeight: 800,
                              padding: '0.3rem 0.7rem',
                              borderRadius: '6px',
                            }}
                          >
                            {dayLabel}
                          </span>
                          <div>
                            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                              {cityTitle}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                              {day.title}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span
                            style={{
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              color: 'var(--color-ocean)',
                              background: 'var(--color-ocean-soft)',
                              padding: '0.2rem 0.6rem',
                              borderRadius: '99px',
                            }}
                          >
                            {hotelLabel}
                          </span>
                          <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--color-ocean)' }}>
                            {isOpen ? '−' : '+'}
                          </span>
                        </div>
                      </button>

                      {/* DAY EXPANDED BODY (PACKAGE LAYOUT) */}
                      {isOpen && (
                        <div style={{ padding: '1.35rem' }}>
                          {/* City Intro + Scenic Day Image */}
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                              gap: '1.25rem',
                              alignItems: 'center',
                              marginBottom: '1.25rem',
                            }}
                          >
                            <div>
                              <p
                                style={{
                                  fontSize: '0.92rem',
                                  color: 'var(--text-secondary)',
                                  lineHeight: 1.65,
                                  marginBottom: '0.9rem',
                                }}
                              >
                                {day.summary}
                              </p>

                              {/* Day XX Activities List */}
                              <div
                                style={{
                                  fontSize: '0.8rem',
                                  fontWeight: 800,
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.05em',
                                  color: 'var(--color-ocean)',
                                  marginBottom: '0.5rem',
                                }}
                              >
                                {dayLabel} Activities
                              </div>
                              <ul
                                style={{
                                  listStyle: 'none',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '0.45rem',
                                  fontSize: '0.88rem',
                                }}
                              >
                                {activities.map((act, i) => (
                                  <li
                                    key={i}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'flex-start',
                                      gap: '0.55rem',
                                    }}
                                  >
                                    <span
                                      style={{
                                        color: 'var(--color-pine)',
                                        fontWeight: 800,
                                        marginTop: '0.05rem',
                                      }}
                                    >
                                      ✓
                                    </span>
                                    <span>{act}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div
                              style={{
                                height: '220px',
                                borderRadius: 'var(--radius-md)',
                                overflow: 'hidden',
                                border: '1px solid var(--border-subtle)',
                              }}
                            >
                              <img
                                src={dayPhoto}
                                alt={`${cityTitle} - ${dayLabel}`}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                loading="lazy"
                              />
                            </div>
                          </div>

                          {/* {City} Highlights Grid */}
                          <div style={{ marginBottom: '1.25rem' }}>
                            <div
                              style={{
                                fontSize: '0.8rem',
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em',
                                color: 'var(--text-muted)',
                                marginBottom: '0.55rem',
                              }}
                            >
                              {cityTitle} Highlights
                            </div>
                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
                                gap: '0.55rem',
                              }}
                            >
                              {day.highlights.map((hl, i) => (
                                <div
                                  key={i}
                                  style={{
                                    background: 'var(--bg-canvas)',
                                    border: '1px solid var(--border-subtle)',
                                    borderRadius: 'var(--radius-sm)',
                                    padding: '0.55rem 0.75rem',
                                    fontSize: '0.82rem',
                                    fontWeight: 700,
                                    color: 'var(--text-primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.45rem',
                                  }}
                                >
                                  <span style={{ color: 'var(--color-coral)' }}>★</span>
                                  <span>{hl}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* 4-COLUMN LOGISTICS STRIP: Accommodation | Meal Plan | Travel Time | Transport Mode */}
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                              gap: '0.75rem',
                              background: 'var(--bg-Warm-stone)',
                              border: '1px solid var(--border-subtle)',
                              borderRadius: 'var(--radius-md)',
                              padding: '0.85rem 1rem',
                              fontSize: '0.82rem',
                            }}
                          >
                            <div>
                              <span className="quick-fact-label">Accommodation</span>
                              <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>
                                {hotelLabel}
                              </div>
                            </div>
                            <div>
                              <span className="quick-fact-label">Meal Plan</span>
                              <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>
                                {mealPlanLabel}
                              </div>
                            </div>
                            <div>
                              <span className="quick-fact-label">Travel Time</span>
                              <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>
                                {travelTimeLabel}
                              </div>
                            </div>
                            <div>
                              <span className="quick-fact-label">Transport Mode</span>
                              <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>
                                {transportLabel}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3. YOUR TOUR MAP (VISUAL ROUTE CIRCUIT) */}
            <section
              style={{
                background: 'var(--bg-dark-ink)',
                color: '#ffffff',
                borderRadius: 'var(--radius-lg)',
                padding: '1.65rem',
                marginBottom: '2.25rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1.15rem',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <div>
                  <span
                    className="eyebrow"
                    style={{ color: 'var(--color-sand)', marginBottom: '0.2rem' }}
                  >
                    Your Tour Map &amp; Route Sequence
                  </span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                    {tour.startingPoint} → {tour.endingPoint}
                  </h3>
                </div>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                    color: 'var(--color-sand)',
                  }}
                >
                  {citiesVisited.length} Destinations Connected
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
                  gap: '0.65rem',
                }}
              >
                {tour.itinerary.map((d, idx) => (
                  <div
                    key={d.day}
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.14)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.7rem 0.8rem',
                    }}
                  >
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.7rem',
                        color: 'var(--color-sand)',
                        fontWeight: 700,
                      }}
                    >
                      STOP {String(idx + 1).padStart(2, '0')} • {d.dayLabel || `Day ${d.day}`}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', marginTop: '0.15rem' }}>
                      {d.cityName || d.title.split('—')[0].trim()}
                    </div>
                    <div
                      style={{
                        fontSize: '0.72rem',
                        color: 'rgba(255,255,255,0.7)',
                        marginTop: '0.2rem',
                      }}
                    >
                      {d.travelTime || `${d.elevationMeters}m ASL`}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. TABBED INCLUSIONS / EXCLUSIONS / CONDITIONS (Tailor-made) */}
            <section
              id="inclusions-section"
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.65rem',
                marginBottom: '2.25rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  borderBottom: '1px solid var(--border-subtle)',
                  paddingBottom: '0.85rem',
                  marginBottom: '1.25rem',
                  flexWrap: 'wrap',
                }}
              >
                {(
                  [
                    { id: 'INCLUSIONS', label: 'Inclusions' },
                    { id: 'EXCLUSIONS', label: 'Exclusions' },
                    { id: 'CONDITIONS', label: 'Conditions' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPolicyTab(t.id)}
                    style={{
                      padding: '0.5rem 1.1rem',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 800,
                      fontSize: '0.86rem',
                      cursor: 'pointer',
                      border:
                        policyTab === t.id
                          ? '1px solid var(--color-ocean)'
                          : '1px solid var(--border-subtle)',
                      background:
                        policyTab === t.id ? 'var(--color-ocean)' : 'var(--bg-canvas)',
                      color: policyTab === t.id ? '#ffffff' : 'var(--text-primary)',
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {policyTab === 'INCLUSIONS' && (
                <ul
                  style={{
                    listStyle: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                    fontSize: '0.92rem',
                  }}
                >
                  {tour.inclusions.map((inc, idx) => (
                    <li key={idx} style={{ display: 'flex', gap: '0.6rem' }}>
                      <span style={{ color: 'var(--color-pine)', fontWeight: 800 }}>✓</span>
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              )}

              {policyTab === 'EXCLUSIONS' && (
                <ul
                  style={{
                    listStyle: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                    fontSize: '0.92rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {tour.exclusions.map((exc, idx) => (
                    <li key={idx} style={{ display: 'flex', gap: '0.6rem' }}>
                      <span style={{ color: 'var(--color-coral-hover)', fontWeight: 800 }}>✕</span>
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              )}

              {policyTab === 'CONDITIONS' && (
                <ul
                  style={{
                    listStyle: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                    fontSize: '0.92rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {packageConditions.map((cond, idx) => (
                    <li key={idx} style={{ display: 'flex', gap: '0.6rem' }}>
                      <span style={{ color: 'var(--color-ocean)', fontWeight: 800 }}>•</span>
                      <span>{cond}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* 5. PEOPLE SAY / VERIFIED CLIENT REVIEWS */}
            <section style={{ marginBottom: '2.25rem' }}>
              <span className="eyebrow">People Say • Verified Success Stories</span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                Client Reviews &amp; Vacation Stories ({tour.reviewCount})
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.1rem' }}>
                Check out what our clients loved about their vacations, collected from verified bookings.
              </p>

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
                        Verified Booking {rev.verifiedBookingRef}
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

            {/* 6. LOOKING FOR A PERSONALIZED TRIP BANNER (Tailor-made) */}
            <section
              style={{
                background: 'linear-gradient(135deg, var(--color-ocean) 0%, #06293a 100%)',
                color: '#ffffff',
                borderRadius: 'var(--radius-lg)',
                padding: '1.75rem',
                marginBottom: '2.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1.25rem',
              }}
            >
              <div style={{ maxWidth: '580px' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.74rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: 'var(--color-sand)',
                  }}
                >
                  Looking for a Personalized Trip or Tour?
                </span>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: '0.25rem' }}>
                  Get Your Own Personalised Tour or Trip Within 3 Hours of Contact
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.85)', marginTop: '0.35rem' }}>
                  We specialize in tailor-made travel, connecting you with local destination experts to customize hotels, private vehicles, and daily activities.
                </p>
              </div>
              <a
                href="#booking-widget"
                onClick={() => setSidebarMode('QUOTE')}
                className="btn btn-primary"
              >
                Inquire Now →
              </a>
            </section>

            {/* 7. FAQ SECTION */}
            <section>
              <span className="eyebrow">Frequently Asked Questions</span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '1rem' }}>
                Everything You Need to Know Before Booking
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

          {/* RIGHT COLUMN: Tailor-made DEDICATED DESTINATION EXPERT + QUOTE & BOOKING WIDGET */}
          <aside id="booking-widget" className="booking-sidebar-sticky">
            {/* TOP PACKAGE SUMMARY STRIP */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                paddingBottom: '0.9rem',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: '1rem',
              }}
            >
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                  Starting at
                </span>
                <span className="price-num" style={{ fontSize: '1.7rem', color: 'var(--text-primary)' }}>
                  {formatPrice(adultUnitUsd)}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}> Per Person</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: 'var(--color-ocean)',
                    background: 'var(--color-ocean-soft)',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '99px',
                    display: 'inline-block',
                  }}
                >
                  {packageStyle} • {tour.durationLabel}
                </span>
              </div>
            </div>

            {/* DEDICATED DESTINATION EXPERT CARD (Tailor-made) */}
            <div
              style={{
                background: 'var(--bg-Warm-stone)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '0.95rem',
                marginBottom: '1.1rem',
                display: 'flex',
                gap: '0.8rem',
                alignItems: 'flex-start',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  background: 'var(--color-ocean)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '1.05rem',
                  flexShrink: 0,
                }}
              >
                {tour.guide.name.charAt(0)}
              </div>
              <div style={{ fontSize: '0.8rem' }}>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.88rem' }}>
                  Hello! I&rsquo;m {tour.guide.name.split(' ')[0]}
                </div>
                <p style={{ color: 'var(--text-secondary)', marginTop: '0.15rem', lineHeight: 1.45 }}>
                  Your dedicated Destination Expert. We are online 24/7 — reserve online below or click{' '}
                  <strong>Get a Quote</strong> to customize your dream getaway!
                </p>
                <div
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: 'var(--color-pine)',
                    marginTop: '0.3rem',
                  }}
                >
                  *Our reply time is almost instant
                </div>
              </div>
            </div>

            {/* MODE SWITCHER: GET A QUOTE vs BOOK ONLINE */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.45rem',
                marginBottom: '1.1rem',
              }}
            >
              <button
                type="button"
                onClick={() => setSidebarMode('QUOTE')}
                style={{
                  padding: '0.55rem 0.65rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  border:
                    sidebarMode === 'QUOTE'
                      ? '1.5px solid var(--color-ocean)'
                      : '1px solid var(--border-subtle)',
                  background:
                    sidebarMode === 'QUOTE' ? 'var(--color-ocean)' : 'var(--bg-canvas)',
                  color: sidebarMode === 'QUOTE' ? '#fff' : 'var(--text-primary)',
                }}
              >
                Get a Quote
              </button>
              <button
                type="button"
                onClick={() => setSidebarMode('BOOK')}
                style={{
                  padding: '0.55rem 0.65rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  border:
                    sidebarMode === 'BOOK'
                      ? '1.5px solid var(--color-ocean)'
                      : '1px solid var(--border-subtle)',
                  background:
                    sidebarMode === 'BOOK' ? 'var(--color-ocean)' : 'var(--bg-canvas)',
                  color: sidebarMode === 'BOOK' ? '#fff' : 'var(--text-primary)',
                }}
              >
                Book Online
              </button>
            </div>

            {sidebarMode === 'QUOTE' ? (
              /* Tailor-made TAILOR-MADE QUOTE FORM WITH VALIDATION */
              <form onSubmit={handleQuoteSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="quote-name" className="form-label">
                    Full Name *
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    className={`form-input ${quoteFieldErrors.name ? 'input-error' : ''}`}
                    placeholder="Your Full Name"
                    value={quoteName}
                    onChange={(e) => {
                      setQuoteName(e.target.value);
                      if (quoteFieldErrors.name)
                        setQuoteFieldErrors((p) => ({ ...p, name: '' }));
                    }}
                  />
                  {quoteFieldErrors.name && (
                    <div className="form-error-msg">{quoteFieldErrors.name}</div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="quote-email" className="form-label">
                    Email Address *
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    className={`form-input ${quoteFieldErrors.email ? 'input-error' : ''}`}
                    placeholder="you@example.com"
                    value={quoteEmail}
                    onChange={(e) => {
                      setQuoteEmail(e.target.value);
                      if (quoteFieldErrors.email)
                        setQuoteFieldErrors((p) => ({ ...p, email: '' }));
                    }}
                  />
                  {quoteFieldErrors.email && (
                    <div className="form-error-msg">{quoteFieldErrors.email}</div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="quote-phone" className="form-label">
                    WhatsApp / Mobile Number *
                  </label>
                  <input
                    id="quote-phone"
                    type="tel"
                    className={`form-input ${quoteFieldErrors.phone ? 'input-error' : ''}`}
                    placeholder="+61 483 909 556"
                    value={quotePhone}
                    onChange={(e) => {
                      setQuotePhone(e.target.value);
                      if (quoteFieldErrors.phone)
                        setQuoteFieldErrors((p) => ({ ...p, phone: '' }));
                    }}
                  />
                  {quoteFieldErrors.phone && (
                    <div className="form-error-msg">{quoteFieldErrors.phone}</div>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                  <div className="form-group">
                    <label htmlFor="quote-date" className="form-label">
                      Arrival Date *
                    </label>
                    <input
                      id="quote-date"
                      type="date"
                      className={`form-input ${quoteFieldErrors.date ? 'input-error' : ''}`}
                      value={quoteTravelDate}
                      onChange={(e) => setQuoteTravelDate(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="quote-pax" className="form-label">
                      Travelers *
                    </label>
                    <input
                      id="quote-pax"
                      type="number"
                      min={1}
                      max={30}
                      className={`form-input ${quoteFieldErrors.pax ? 'input-error' : ''}`}
                      value={quotePax}
                      onChange={(e) => setQuotePax(Math.max(1, Number(e.target.value)))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="quote-notes" className="form-label">
                    Custom Hotel Tier or Route Preferences
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={2}
                    className="form-textarea"
                    placeholder="e.g., 5-star hotel upgrade, extra night in Bentota, child seat..."
                    value={quoteNotes}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                  />
                </div>

                {quoteSuccessMsg && (
                  <div
                    role="status"
                    className="validation-banner validation-banner-success"
                    style={{ fontSize: '0.78rem', padding: '0.65rem 0.85rem' }}
                  >
                    <span>{quoteSuccessMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  id="submit-tailor-quote-btn"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%' }}
                >
                  Request Custom Quote (Within 3h) →
                </button>
              </form>
            ) : (
              /* INSTANT ONLINE BOOKING FLOW */
              <>
                {/* 1. SELECT DEPARTURE DATE */}
                <div className="form-group">
                  <label htmlFor="booking-departure-select" className="form-label">
                    1. Choose Departure Date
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
                </div>

                {/* 2. GUEST COUNTERS */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.75rem',
                    marginBottom: '1rem',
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
                    <span className="form-label">2. Optional Package Upgrades</span>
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
                              padding: '0.55rem 0.7rem',
                              border: checked
                                ? '1.5px solid var(--color-ocean)'
                                : '1px solid var(--border-subtle)',
                              borderRadius: 'var(--radius-sm)',
                              background: checked ? 'var(--color-ocean-soft)' : 'var(--bg-canvas)',
                              cursor: 'pointer',
                              fontSize: '0.8rem',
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
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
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
                        <div
                          style={{
                            fontWeight: 800,
                            fontSize: '0.84rem',
                            color: 'var(--color-ocean)',
                          }}
                        >
                          {tour.depositPercentage}% Deposit Today
                        </div>
                        <div className="price-num" style={{ fontSize: '1.02rem', marginTop: '0.15rem' }}>
                          {formatPrice(
                            Number(((totalUsd * tour.depositPercentage) / 100).toFixed(2))
                          )}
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
                        <div style={{ fontWeight: 800, fontSize: '0.84rem' }}>Pay in Full</div>
                        <div className="price-num" style={{ fontSize: '1.02rem', marginTop: '0.15rem' }}>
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
                    padding: '0.9rem',
                    marginBottom: '1rem',
                    fontSize: '0.84rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '0.35rem',
                    }}
                  >
                    <span>
                      {adults} Adult{adults > 1 ? 's' : ''}
                      {children > 0 ? ` + ${children} Child` : ''}
                    </span>
                    <span className="price-num">{formatPrice(baseSubtotalUsd)}</span>
                  </div>
                  {addonsTotalUsd > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '0.35rem',
                      }}
                    >
                      <span>Package Upgrades ({selectedAddons.length})</span>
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
                      fontSize: '0.95rem',
                    }}
                  >
                    <span>Due Today to Lock Package</span>
                    <span className="price-num" style={{ color: 'var(--color-ocean)' }}>
                      {formatPrice(dueTodayUsd)}
                    </span>
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="validation-banner validation-banner-error"
                    style={{
                      marginBottom: '0.85rem',
                      padding: '0.65rem 0.85rem',
                      fontSize: '0.8rem',
                    }}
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
                    ? 'Locking Package (15-Min Hold)...'
                    : 'Lock Package & Proceed to Checkout →'}
                </button>
              </>
            )}
          </aside>
        </div>

        {/* RELATED TOURS SECTION (Tailor-made: Country | Tailor Made | Duration - Title | Starting From) */}
        <section style={{ marginTop: '3.5rem', paddingTop: '2.25rem', borderTop: '1px solid var(--border-subtle)' }}>
          <span className="eyebrow">Explore Similar Packages</span>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.25rem' }}>
            Related Tours
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1.15rem',
            }}
          >
            {relatedTours.map((rt) => (
              <Link
                key={rt.slug}
                href={`/tours/${rt.slug}`}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  textDecoration: 'none',
                  boxShadow: 'var(--shadow-xs)',
                }}
              >
                <div>
                  <div style={{ height: '148px', overflow: 'hidden', position: 'relative' }}>
                    <img
                      src={rt.heroImage}
                      alt={rt.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      loading="lazy"
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: '0.6rem',
                        left: '0.6rem',
                        background: 'rgba(6, 22, 33, 0.85)',
                        color: '#fff',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '0.2rem 0.55rem',
                        borderRadius: '99px',
                      }}
                    >
                      {rt.packageStyle || 'Tailor Made'}
                    </span>
                  </div>
                  <div style={{ padding: '0.95rem' }}>
                    <div
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        color: 'var(--color-ocean)',
                        marginBottom: '0.25rem',
                      }}
                    >
                      {rt.country} • {rt.durationLabel}
                    </div>
                    <h3 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {rt.title}
                    </h3>
                  </div>
                </div>
                <div
                  style={{
                    padding: '0.75rem 0.95rem',
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                  }}
                >
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    Starting From
                  </span>
                  <span
                    className="price-num"
                    style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--color-ocean)' }}
                  >
                    {formatPrice(rt.basePriceUsd)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
