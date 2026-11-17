'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { TOURS } from '@/lib/data';
import { HoldRecord, PaymentGatewayType, PaymentPlanType } from '@/lib/booking-store';
import { usePreferences } from '@/context/PreferencesContext';

function CheckoutFlowContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { currency, formatPrice } = usePreferences();

  const holdIdParam = searchParams.get('holdId');

  const [hold, setHold] = useState<HoldRecord | null>(null);
  const [loadingHold, setLoadingHold] = useState(true);
  const [secondsRemaining, setSecondsRemaining] = useState(900); // 15:00

  // Traveler Form State
  const [fullName, setFullName] = useState('Elena Vance');
  const [email, setEmail] = useState('elena.vance@example.com');
  const [phone, setPhone] = useState('+1 (415) 782-9011');
  const [country, setCountry] = useState('United States');
  const [pickupLocation, setPickupLocation] = useState('Central Boutique Hotel Pickup');
  const [dietaryNotes, setDietaryNotes] = useState('');

  // Promo Code State
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | undefined>(undefined);
  const [promoFeedback, setPromoFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );

  // Payment Gateway State
  const [paymentGateway, setPaymentGateway] = useState<PaymentGatewayType>('STRIPE');
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlanType>('DEPOSIT');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvc, setCardCvc] = useState('842');
  const [isProcessing, setIsProcessing] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Pricing state
  const [pricing, setPricing] = useState({
    subtotalUsd: 2580,
    addonsTotalUsd: 0,
    discountUsd: 0,
    totalUsd: 2580,
    dueTodayUsd: 645,
    balanceLaterUsd: 1935,
  });

  // Load hold from API or fallback to flagship tour
  useEffect(() => {
    async function loadHold() {
      if (holdIdParam) {
        try {
          const res = await fetch(`/api/bookings/hold?holdId=${encodeURIComponent(holdIdParam)}`);
          if (res.ok) {
            const data = await res.json();
            if (data.hold) {
              const h: HoldRecord = data.hold;
              setHold(h);
              setPaymentPlan(h.paymentPlan);
              setAppliedPromo(h.promoCode);
              setPricing({
                subtotalUsd: h.subtotalUsd,
                addonsTotalUsd: h.addonsTotalUsd,
                discountUsd: h.discountUsd,
                totalUsd: h.totalUsd,
                dueTodayUsd: h.dueTodayUsd,
                balanceLaterUsd: h.balanceLaterUsd,
              });
              const sec = Math.max(60, Math.floor((h.expiresAt - Date.now()) / 1000));
              setSecondsRemaining(sec);
              setLoadingHold(false);
              return;
            }
          }
        } catch {
          // Fallback below
        }
      }

      // Fallback default hold for flagship tour if accessed directly
      const defaultTour = TOURS[0];
      const dep = defaultTour.departures[0];
      const fallbackHold: HoldRecord = {
        holdId: 'hold-direct-preview',
        tourSlug: defaultTour.slug,
        tourTitle: defaultTour.title,
        tourHeroImage: defaultTour.heroImage,
        durationLabel: defaultTour.durationLabel,
        departureId: dep.id,
        startDate: dep.startDate,
        endDate: dep.endDate,
        guideName: dep.guideName,
        adults: 2,
        children: 0,
        selectedAddonIds: [],
        paymentPlan: 'DEPOSIT',
        currency: 'USD',
        subtotalUsd: defaultTour.basePriceUsd * 2,
        addonsTotalUsd: 0,
        discountUsd: 0,
        totalUsd: defaultTour.basePriceUsd * 2,
        dueTodayUsd: Number(((defaultTour.basePriceUsd * 2 * 25) / 100).toFixed(2)),
        balanceLaterUsd: Number(((defaultTour.basePriceUsd * 2 * 75) / 100).toFixed(2)),
        balanceDueDate: '2026-11-25',
        expiresAt: Date.now() + 900 * 1000,
        createdAt: new Date().toISOString(),
      };
      setHold(fallbackHold);
      setPricing({
        subtotalUsd: fallbackHold.subtotalUsd,
        addonsTotalUsd: 0,
        discountUsd: 0,
        totalUsd: fallbackHold.totalUsd,
        dueTodayUsd: fallbackHold.dueTodayUsd,
        balanceLaterUsd: fallbackHold.balanceLaterUsd,
      });
      setLoadingHold(false);
    }
    loadHold();
  }, [holdIdParam]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleApplyPromo = async (codeOverride?: string) => {
    if (!hold) return;
    const codeToTry = (codeOverride ?? promoInput).trim();
    if (!codeToTry) {
      setPromoFeedback({
        type: 'err',
        msg: 'Validation error: Please enter a promo code before clicking Apply.',
      });
      return;
    }
    setPromoFeedback(null);

    try {
      const res = await fetch('/api/bookings/promo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: codeToTry,
          tourSlug: hold.tourSlug,
          departureId: hold.departureId,
          adults: hold.adults,
          children: hold.children,
          selectedAddonIds: hold.selectedAddonIds,
          paymentPlan,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setPromoFeedback({ type: 'err', msg: data.error || 'Promo code not recognized.' });
        return;
      }
      setAppliedPromo(data.promo.code);
      setPromoInput(data.promo.code);
      setPricing(data.pricing);
      setPromoFeedback({
        type: 'ok',
        msg: `Applied ${data.promo.code}: ${data.promo.description}.`,
      });
    } catch {
      setPromoFeedback({ type: 'err', msg: 'Could not verify promo code.' });
    }
  };

  const handlePlanSwitch = (newPlan: PaymentPlanType) => {
    setPaymentPlan(newPlan);
    const dueToday =
      newPlan === 'DEPOSIT' ? Number((pricing.totalUsd * 0.25).toFixed(2)) : pricing.totalUsd;
    const balanceLater = Number((pricing.totalUsd - dueToday).toFixed(2));
    setPricing((prev) => ({
      ...prev,
      dueTodayUsd: dueToday,
      balanceLaterUsd: balanceLater,
    }));
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hold) return;
    setSubmitError('');

    const errors: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 3) {
      errors.fullName = 'Please enter the lead traveler full name (at least 3 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address for your e-voucher.';
    }
    const phoneDigitsCount = phone.replace(/\D/g, '').length;
    if (phoneDigitsCount < 7) {
      errors.phone = 'Please enter a valid mobile or WhatsApp number (at least 7 digits).';
    }
    if (!country.trim() || country.trim().length < 2) {
      errors.country = 'Please enter your passport country / nationality.';
    }
    if (!pickupLocation.trim() || pickupLocation.trim().length < 3) {
      errors.pickupLocation = 'Please enter your hotel pickup location or meeting point.';
    }

    if (paymentGateway === 'STRIPE') {
      const cardDigits = cardNumber.replace(/[^\d•]/g, '').length;
      if (cardDigits < 12) {
        errors.cardNumber = 'Please enter a valid card number.';
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        errors.cardExpiry = 'Expiration date must be in MM/YY format.';
      }
      if (!/^\d{3,4}$/.test(cardCvc.trim())) {
        errors.cardCvc = 'Security code must be 3 or 4 digits.';
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('Please fix the highlighted validation errors before completing payment.');
      return;
    }

    setFieldErrors({});
    setIsProcessing(true);

    try {
      const res = await fetch('/api/bookings/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          holdId: hold.holdId,
          tourSlug: hold.tourSlug,
          departureId: hold.departureId,
          adults: hold.adults,
          children: hold.children,
          selectedAddonIds: hold.selectedAddonIds,
          paymentPlan,
          paymentGateway,
          currency,
          promoCode: appliedPromo,
          leadTraveler: {
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            country: country.trim(),
            pickupLocation: pickupLocation.trim(),
            dietaryOrMedicalNotes: dietaryNotes.trim() || 'None',
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.booking) {
        setSubmitError(data.error || 'Payment confirmation failed.');
        setIsProcessing(false);
        return;
      }
      router.push(`/bookings/${encodeURIComponent(data.booking.bookingReference)}`);
    } catch {
      setSubmitError('Network error while confirming booking.');
      setIsProcessing(false);
    }
  };

  if (loadingHold || !hold) {
    return (
      <div className="container section">
        <p>Preparing your encrypted seat hold...</p>
      </div>
    );
  }

  return (
    <div className="section" style={{ paddingTop: '2rem' }}>
      <div className="container">
        {/* SEAT LOCK BANNER */}
        <div
          style={{
            background: 'var(--color-ocean)',
            color: '#ffffff',
            borderRadius: 'var(--radius-md)',
            padding: '0.9rem 1.35rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span
              style={{
                background: 'rgba(255,255,255,0.16)',
                padding: '0.25rem 0.65rem',
                borderRadius: '6px',
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                color: 'var(--color-sand)',
              }}
            >
              ⏱ {formatCountdown(secondsRemaining)}
            </span>
            <span style={{ fontSize: '0.92rem' }}>
              <strong>Guaranteed Seat Lock Active:</strong> We are holding{' '}
              <strong>
                {hold.adults} Adult{hold.adults > 1 ? 's' : ''}
                {hold.children > 0 ? ` + ${hold.children} Child` : ''}
              </strong>{' '}
              on the <strong>{hold.startDate}</strong> departure (Hold ID:{' '}
              <code style={{ fontFamily: 'var(--font-mono)' }}>{hold.holdId}</code>).
            </span>
          </div>
          <Link
            href={`/tours/${hold.tourSlug}`}
            style={{ fontSize: '0.82rem', color: 'var(--color-sand)', fontWeight: 700 }}
          >
            ← Modify Dates or Guests
          </Link>
        </div>

        <form onSubmit={handleConfirmBooking} noValidate className="detail-layout">
          {/* LEFT COLUMN: TRAVELER DETAILS & MULTI-GATEWAY PAYMENT */}
          <div>
            {/* STEP 1: LEAD TRAVELER & PICKUP MANIFEST */}
            <section
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.75rem',
                marginBottom: '1.75rem',
              }}
            >
              <span className="eyebrow">Step 1 of 2 • Passenger Manifest</span>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '1.25rem' }}>
                Lead Traveler &amp; Logistics Details
              </h1>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '1rem',
                }}
              >
                <div className="form-group">
                  <label htmlFor="checkout-fullname" className="form-label">
                    Lead Traveler Full Name (As on Passport) *
                  </label>
                  <input
                    id="checkout-fullname"
                    type="text"
                    required
                    className={`form-input ${fieldErrors.fullName ? 'input-error' : ''}`}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
                    }}
                  />
                  {fieldErrors.fullName && (
                    <div className="form-error-msg">{fieldErrors.fullName}</div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="checkout-email" className="form-label">
                    Email for E-Voucher &amp; QR Ticket *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    className={`form-input ${fieldErrors.email ? 'input-error' : ''}`}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                    }}
                  />
                  {fieldErrors.email && (
                    <div className="form-error-msg">{fieldErrors.email}</div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="checkout-phone" className="form-label">
                    Mobile / WhatsApp Number (For Guide Alerts) *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    className={`form-input ${fieldErrors.phone ? 'input-error' : ''}`}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                    }}
                  />
                  {fieldErrors.phone && (
                    <div className="form-error-msg">{fieldErrors.phone}</div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="checkout-country" className="form-label">
                    Passport Country / Nationality *
                  </label>
                  <input
                    id="checkout-country"
                    type="text"
                    className={`form-input ${fieldErrors.country ? 'input-error' : ''}`}
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      if (fieldErrors.country) setFieldErrors((p) => ({ ...p, country: '' }));
                    }}
                  />
                  {fieldErrors.country && (
                    <div className="form-error-msg">{fieldErrors.country}</div>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="checkout-pickup" className="form-label">
                  Hotel Pickup Location or Arrival Flight Details *
                </label>
                <input
                  id="checkout-pickup"
                  type="text"
                  className={`form-input ${fieldErrors.pickupLocation ? 'input-error' : ''}`}
                  value={pickupLocation}
                  onChange={(e) => {
                    setPickupLocation(e.target.value);
                    if (fieldErrors.pickupLocation)
                      setFieldErrors((p) => ({ ...p, pickupLocation: '' }));
                  }}
                  placeholder="Enter your hotel name or 'Meet at starting point'"
                />
                {fieldErrors.pickupLocation && (
                  <div className="form-error-msg">{fieldErrors.pickupLocation}</div>
                )}
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="checkout-dietary" className="form-label">
                  Dietary Preferences, Allergies, or Special Celebration Notes
                </label>
                <textarea
                  id="checkout-dietary"
                  rows={2}
                  className="form-textarea"
                  value={dietaryNotes}
                  onChange={(e) => setDietaryNotes(e.target.value)}
                  placeholder="e.g., Vegetarian, gluten-free, honeymoon window seat request..."
                />
              </div>
            </section>

            {/* STEP 2: MULTI-GATEWAY PAYMENT ENGINE */}
            <section
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.75rem',
              }}
            >
              <span className="eyebrow">Step 2 of 2 • Encrypted Payment Gateway</span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                Select Payment Method &amp; Schedule
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                Protected by 256-bit TLS &amp; 3D Secure 2 (SCA) verification. Zero checkout processing fees.
              </p>

              {/* DEPOSIT VS FULL TOGGLE */}
              <div className="plan-selector" style={{ marginBottom: '1.35rem' }}>
                <button
                  type="button"
                  className={`plan-option ${paymentPlan === 'DEPOSIT' ? 'selected' : ''}`}
                  onClick={() => handlePlanSwitch('DEPOSIT')}
                >
                  <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--color-ocean)' }}>
                    Pay 25% Deposit Now
                  </div>
                  <div className="price-num" style={{ fontSize: '1.15rem', marginTop: '0.2rem' }}>
                    {formatPrice(Number((pricing.totalUsd * 0.25).toFixed(2)))}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                    Remaining 75% due on {hold.balanceDueDate}
                  </div>
                </button>

                <button
                  type="button"
                  className={`plan-option ${paymentPlan === 'FULL' ? 'selected' : ''}`}
                  onClick={() => handlePlanSwitch('FULL')}
                >
                  <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>Pay 100% Full Balance</div>
                  <div className="price-num" style={{ fontSize: '1.15rem', marginTop: '0.2rem' }}>
                    {formatPrice(pricing.totalUsd)}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                    Nothing more to pay before departure
                  </div>
                </button>
              </div>

              {/* GATEWAY TABS: STRIPE, PAYPAL, PAYHERE */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '0.65rem',
                  marginBottom: '1.35rem',
                }}
              >
                {[
                  {
                    id: 'STRIPE' as PaymentGatewayType,
                    title: 'Stripe Global',
                    sub: 'Card • Apple Pay • Klarna',
                  },
                  {
                    id: 'PAYPAL' as PaymentGatewayType,
                    title: 'PayPal Express',
                    sub: 'PayPal Wallet • Pay in 4',
                  },
                  {
                    id: 'PAYHERE' as PaymentGatewayType,
                    title: 'PayHere Regional',
                    sub: 'LKR / Multi-Currency • QR',
                  },
                ].map((gw) => (
                  <button
                    key={gw.id}
                    type="button"
                    id={`gateway-tab-${gw.id.toLowerCase()}`}
                    onClick={() => setPaymentGateway(gw.id)}
                    className={`plan-option ${paymentGateway === gw.id ? 'selected' : ''}`}
                  >
                    <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>{gw.title}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                      {gw.sub}
                    </div>
                  </button>
                ))}
              </div>

              {paymentGateway === 'STRIPE' && (
                <div
                  style={{
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '1rem',
                    }}
                  >
                    <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                      Stripe PaymentElement (3DS2 Ready)
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--color-pine)' }}>
                      VISA • MASTERCARD • AMEX • APPLE PAY
                    </span>
                  </div>

                  <div className="form-group">
                    <label htmlFor="stripe-card-number" className="form-label">
                      Card Number *
                    </label>
                    <input
                      id="stripe-card-number"
                      type="text"
                      className={`form-input ${fieldErrors.cardNumber ? 'input-error' : ''}`}
                      value={cardNumber}
                      onChange={(e) => {
                        setCardNumber(e.target.value);
                        if (fieldErrors.cardNumber) setFieldErrors((p) => ({ ...p, cardNumber: '' }));
                      }}
                    />
                    {fieldErrors.cardNumber && (
                      <div className="form-error-msg">{fieldErrors.cardNumber}</div>
                    )}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label htmlFor="stripe-card-expiry" className="form-label">
                        Expiration Date *
                      </label>
                      <input
                        id="stripe-card-expiry"
                        type="text"
                        className={`form-input ${fieldErrors.cardExpiry ? 'input-error' : ''}`}
                        value={cardExpiry}
                        onChange={(e) => {
                          setCardExpiry(e.target.value);
                          if (fieldErrors.cardExpiry) setFieldErrors((p) => ({ ...p, cardExpiry: '' }));
                        }}
                      />
                      {fieldErrors.cardExpiry && (
                        <div className="form-error-msg">{fieldErrors.cardExpiry}</div>
                      )}
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label htmlFor="stripe-card-cvc" className="form-label">
                        CVC / Security Code *
                      </label>
                      <input
                        id="stripe-card-cvc"
                        type="text"
                        className={`form-input ${fieldErrors.cardCvc ? 'input-error' : ''}`}
                        value={cardCvc}
                        onChange={(e) => {
                          setCardCvc(e.target.value);
                          if (fieldErrors.cardCvc) setFieldErrors((p) => ({ ...p, cardCvc: '' }));
                        }}
                      />
                      {fieldErrors.cardCvc && (
                        <div className="form-error-msg">{fieldErrors.cardCvc}</div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {paymentGateway === 'PAYPAL' && (
                <div
                  style={{
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.4rem',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '1.05rem', marginBottom: '0.4rem' }}>
                    PayPal Commerce Platform Connected
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    Clicking &ldquo;Authorize &amp; Issue E-Voucher&rdquo; below will complete instant PayPal
                    Express settlement with Buyer Protection for{' '}
                    <strong>{formatPrice(pricing.dueTodayUsd)}</strong>.
                  </p>
                </div>
              )}

              {paymentGateway === 'PAYHERE' && (
                <div
                  style={{
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.4rem',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '1.02rem', marginBottom: '0.35rem' }}>
                    PayHere Central Bank Approved Gateway (LKR &amp; USD)
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    Supports Visa, Mastercard, Amex, LankaQR, Helapay, and regional South Asian internet
                    banking with instant confirmation webhook.
                  </p>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="validation-banner validation-banner-error"
                  style={{ marginTop: '1rem', marginBottom: 0 }}
                >
                  <span>{submitError}</span>
                  <button
                    type="button"
                    onClick={() => setSubmitError('')}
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

              <button
                type="submit"
                id="confirm-payment-submit-btn"
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: '1.35rem' }}
                disabled={isProcessing}
              >
                {isProcessing
                  ? 'Verifying Payment & Generating QR E-Voucher...'
                  : `Authorize ${formatPrice(pricing.dueTodayUsd)} via ${paymentGateway} & Issue E-Voucher →`}
              </button>
            </section>
          </div>

          {/* RIGHT COLUMN: ORDER SUMMARY & PROMO CODE */}
          <aside className="booking-sidebar-sticky">
            <span className="eyebrow">Expedition Summary</span>
            <div style={{ display: 'flex', gap: '0.9rem', marginBottom: '1.1rem' }}>
              <img
                src={hold.tourHeroImage}
                alt={hold.tourTitle}
                style={{
                  width: '84px',
                  height: '84px',
                  borderRadius: 'var(--radius-sm)',
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
              />
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, lineHeight: 1.25 }}>
                  {hold.tourTitle}
                </h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                  ⏱ {hold.durationLabel} • Guide: {hold.guideName}
                </div>
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.85rem',
                fontSize: '0.84rem',
                marginBottom: '1.1rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Departure Date:</span>
                <strong>{hold.startDate}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Completion Date:</span>
                <strong>{hold.endDate}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Reserved Guests:</span>
                <strong>
                  {hold.adults} Adult{hold.adults > 1 ? 's' : ''}
                  {hold.children > 0 ? `, ${hold.children} Child` : ''}
                </strong>
              </div>
            </div>

            {/* PROMO CODE BOX */}
            <div style={{ marginBottom: '1.15rem' }}>
              <label htmlFor="promo-code-input" className="form-label">
                Promo or Founder Code
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  id="promo-code-input"
                  type="text"
                  className="form-input"
                  placeholder="Try WANDERLUST10"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                />
                <button
                  type="button"
                  id="apply-promo-btn"
                  className="btn btn-ocean btn-sm"
                  onClick={() => handleApplyPromo()}
                >
                  Apply
                </button>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.45rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => handleApplyPromo('WANDERLUST10')}
                  style={{
                    fontSize: '0.72rem',
                    fontFamily: 'var(--font-mono)',
                    background: 'var(--color-ocean-soft)',
                    color: 'var(--color-ocean)',
                    border: 'none',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  + Apply WANDERLUST10 (10% Off)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPromo('EARLYBIRD50')}
                  style={{
                    fontSize: '0.72rem',
                    fontFamily: 'var(--font-mono)',
                    background: 'var(--color-sand-soft)',
                    color: 'var(--text-primary)',
                    border: 'none',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  + Apply EARLYBIRD50 ($50 Off)
                </button>
              </div>
              {promoFeedback && (
                <div
                  style={{
                    marginTop: '0.45rem',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color:
                      promoFeedback.type === 'ok'
                        ? 'var(--color-pine)'
                        : 'var(--color-coral-hover)',
                  }}
                >
                  {promoFeedback.msg}
                </div>
              )}
            </div>

            {/* ITEMIZED BREAKDOWN */}
            <div
              style={{
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '1rem',
                fontSize: '0.88rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Base Expedition Fare</span>
                <span className="price-num">{formatPrice(pricing.subtotalUsd)}</span>
              </div>
              {pricing.addonsTotalUsd > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Selected Experience Upgrades</span>
                  <span className="price-num">{formatPrice(pricing.addonsTotalUsd)}</span>
                </div>
              )}
              {pricing.discountUsd > 0 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: 'var(--color-pine)',
                    fontWeight: 700,
                  }}
                >
                  <span>Promo Discount ({appliedPromo})</span>
                  <span className="price-num">−{formatPrice(pricing.discountUsd)}</span>
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '0.5rem',
                  borderTop: '1px dashed var(--border-subtle)',
                  fontWeight: 700,
                }}
              >
                <span>Total Expedition Package</span>
                <span className="price-num">{formatPrice(pricing.totalUsd)}</span>
              </div>

              <div
                style={{
                  background: 'var(--color-ocean-soft)',
                  padding: '0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  marginTop: '0.4rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontWeight: 800,
                    fontSize: '1.05rem',
                    color: 'var(--color-ocean)',
                  }}
                >
                  <span>Amount Due Now</span>
                  <span className="price-num">{formatPrice(pricing.dueTodayUsd)}</span>
                </div>
                {pricing.balanceLaterUsd > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      marginTop: '0.25rem',
                    }}
                  >
                    <span>Remaining Balance ({hold.balanceDueDate})</span>
                    <span className="price-num">{formatPrice(pricing.balanceLaterUsd)}</span>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="container section">Loading encrypted checkout...</div>}>
      <CheckoutFlowContent />
    </Suspense>
  );
}
