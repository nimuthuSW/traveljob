'use client';

import React, { useState } from 'react';
import { usePreferences } from '@/context/PreferencesContext';

interface ServiceBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceCategory: 'Hotel' | 'Vehicle' | 'Space' | 'Event';
  itemTitle: string;
  itemLocation: string;
  unitPriceUsd: number;
  unitLabel: string;
}

export function ServiceBookingModal({
  isOpen,
  onClose,
  serviceCategory,
  itemTitle,
  itemLocation,
  unitPriceUsd,
  unitLabel,
}: ServiceBookingModalProps) {
  const { formatPrice, currentUser } = usePreferences();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [startDate, setStartDate] = useState('2026-12-15');
  const [quantity, setQuantity] = useState(2);
  const [notes, setNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  if (!isOpen) return null;

  const totalUsd = unitPriceUsd * quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address for your invoice and confirmation.';
    }
    if (!phone.trim() || phone.trim().replace(/\D/g, '').length < 7) {
      errs.phone = 'Please enter a valid phone or WhatsApp contact number.';
    }
    if (!startDate) {
      errs.startDate = 'Please select a preferred date.';
    }
    if (!quantity || quantity < 1 || quantity > 50) {
      errs.quantity = 'Please enter a valid quantity between 1 and 50.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    const randomNum = Math.floor(10000 + Math.random() * 89999);
    setConfirmedRef(`TJ-${serviceCategory.slice(0, 3).toUpperCase()}-${randomNum}`);
  };

  return (
    <div
      className="drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Reserve ${itemTitle}`}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-xl)',
          maxWidth: '540px',
          width: '100%',
          padding: '1.75rem',
          boxShadow: 'var(--shadow-lg)',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--border-subtle)',
            marginBottom: '1.25rem',
          }}
        >
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.25rem' }}>
              {serviceCategory} Reservation &amp; Quotation
            </span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, lineHeight: 1.3 }}>{itemTitle}</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              {itemLocation} • <strong>{formatPrice(unitPriceUsd)}</strong> {unitLabel}
            </p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        {confirmedRef ? (
          <div
            style={{
              padding: '1.35rem',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--color-pine-soft)',
              border: '1px solid rgba(42,157,143,0.35)',
            }}
          >
            <div style={{ fontWeight: 800, color: 'var(--color-pine)', fontSize: '1.05rem', marginBottom: '0.4rem' }}>
              ✓ {serviceCategory} Reservation Request Confirmed
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '0.85rem', lineHeight: 1.55 }}>
              Reference <strong className="price-num">{confirmedRef}</strong> has been created for{' '}
              <strong>{fullName}</strong> ({email}). Our reservation desk has prepared your invoice for{' '}
              <strong>{formatPrice(totalUsd)}</strong>.
            </p>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-ocean btn-sm"
                onClick={() => {
                  setConfirmedRef(null);
                  onClose();
                }}
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {Object.keys(fieldErrors).length > 0 && (
              <div className="validation-banner validation-banner-error" role="alert">
                <span className="validation-banner-icon">!</span>
                <div>Please fix the highlighted fields below to complete your reservation request.</div>
              </div>
            )}

            <div>
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className={`form-input ${fieldErrors.fullName ? 'input-invalid' : ''}`}
                placeholder="e.g., Clara Lindqvist"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
                }}
              />
              {fieldErrors.fullName && <div className="field-error-msg">{fieldErrors.fullName}</div>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  className={`form-input ${fieldErrors.email ? 'input-invalid' : ''}`}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                  }}
                />
                {fieldErrors.email && <div className="field-error-msg">{fieldErrors.email}</div>}
              </div>

              <div>
                <label className="form-label">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  className={`form-input ${fieldErrors.phone ? 'input-invalid' : ''}`}
                  placeholder="+94 71 775 4310"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                  }}
                />
                {fieldErrors.phone && <div className="field-error-msg">{fieldErrors.phone}</div>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label className="form-label">Preferred Date *</label>
                <input
                  type="date"
                  className={`form-input ${fieldErrors.startDate ? 'input-invalid' : ''}`}
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (fieldErrors.startDate) setFieldErrors((p) => ({ ...p, startDate: '' }));
                  }}
                />
                {fieldErrors.startDate && <div className="field-error-msg">{fieldErrors.startDate}</div>}
              </div>

              <div>
                <label className="form-label">
                  {serviceCategory === 'Hotel'
                    ? 'Number of Nights'
                    : serviceCategory === 'Vehicle'
                    ? 'Rental Days'
                    : 'Number of Guests'}{' '}
                  *
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  className={`form-input ${fieldErrors.quantity ? 'input-invalid' : ''}`}
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(Number(e.target.value));
                    if (fieldErrors.quantity) setFieldErrors((p) => ({ ...p, quantity: '' }));
                  }}
                />
                {fieldErrors.quantity && <div className="field-error-msg">{fieldErrors.quantity}</div>}
              </div>
            </div>

            <div>
              <label className="form-label">Special Requests / Pickup Notes</label>
              <textarea
                rows={2}
                className="form-textarea"
                placeholder="Flight arrival time, dietary notes, or custom itinerary requests..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div
              style={{
                padding: '0.85rem 1rem',
                background: 'var(--bg-warm-stone)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>Estimated Total ({quantity}x)</span>
              <span className="price-num" style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-ocean)' }}>
                {formatPrice(totalUsd)}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm &amp; Get Invoice →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
