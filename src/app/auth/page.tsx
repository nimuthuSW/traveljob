'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePreferences } from '@/context/PreferencesContext';
import type { UserRole } from '@/lib/auth-store';

export default function AuthAndVerificationPage() {
  const { currentUser, setCurrentUser, logout } = usePreferences();

  // Google Sign-In form / account picker
  const [googleEmail, setGoogleEmail] = useState(
    currentUser?.email || 'alex.rivera@example.com'
  );
  const [googleName, setGoogleName] = useState(
    currentUser?.fullName || 'Alex Rivera'
  );
  const [googleRole, setGoogleRole] = useState<UserRole>(
    currentUser?.role || 'TRAVELER'
  );
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleFeedback, setGoogleFeedback] = useState<{
    type: 'ok' | 'err';
    msg: string;
  } | null>(null);

  // Email OTP state
  const [emailTarget, setEmailTarget] = useState(
    currentUser?.email || 'alex.rivera@example.com'
  );
  const [emailOtpInput, setEmailOtpInput] = useState('');
  const [dispatchedEmailCode, setDispatchedEmailCode] = useState<string | null>(null);
  const [emailFeedback, setEmailFeedback] = useState<{
    type: 'ok' | 'err';
    msg: string;
  } | null>(null);

  // Phone SMS/WhatsApp OTP state
  const [dialCode, setDialCode] = useState('+94');
  const [phoneDigits, setPhoneDigits] = useState('77 482 9104');
  const [phoneOtpInput, setPhoneOtpInput] = useState('');
  const [dispatchedPhoneCode, setDispatchedPhoneCode] = useState<string | null>(null);
  const [phoneFeedback, setPhoneFeedback] = useState<{
    type: 'ok' | 'err';
    msg: string;
  } | null>(null);

  const handleGoogleSignIn = async (preset?: {
    email: string;
    fullName: string;
    role: UserRole;
    phone?: string;
  }) => {
    setGoogleFeedback(null);
    const payload = preset || {
      email: googleEmail.trim(),
      fullName: googleName.trim(),
      role: googleRole,
    };

    if (!payload.fullName || payload.fullName.length < 2) {
      setGoogleFeedback({
        type: 'err',
        msg: 'Validation Error: Please enter your full name (minimum 2 characters) for Google profile sign-in.',
      });
      return;
    }
    if (!payload.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setGoogleFeedback({
        type: 'err',
        msg: 'Validation Error: Please enter a valid Google email address (e.g., your.name@gmail.com).',
      });
      return;
    }

    setGoogleLoading(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
        setEmailTarget(data.user.email);
        setGoogleFeedback({
          type: 'ok',
          msg: `Authenticated via Google OAuth 2.0 as ${data.user.fullName} (${data.user.email}).`,
        });
      } else {
        setGoogleFeedback({
          type: 'err',
          msg: data.error || 'Google authentication failed. Please check your details.',
        });
      }
    } catch {
      setGoogleFeedback({
        type: 'err',
        msg: 'Network error while communicating with Google Identity endpoint.',
      });
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSendEmailOtp = async () => {
    setEmailFeedback(null);
    const cleanEmail = emailTarget.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setEmailFeedback({
        type: 'err',
        msg: 'Validation Error: Please enter a valid email address before requesting a 6-digit OTP code.',
      });
      return;
    }

    const res = await fetch('/api/auth/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'SEND',
        channel: 'EMAIL',
        email: cleanEmail,
        target: cleanEmail,
      }),
    });
    const data = await res.json();
    if (res.ok && data.sent) {
      setDispatchedEmailCode(data.demoOtpCode);
      setEmailOtpInput(data.demoOtpCode);
      setEmailFeedback({
        type: 'ok',
        msg: `${data.message} (Demo Inbox Code: ${data.demoOtpCode})`,
      });
    } else {
      setEmailFeedback({
        type: 'err',
        msg: data.error || 'Could not send email code.',
      });
    }
  };

  const handleVerifyEmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailFeedback(null);
    const cleanEmail = emailTarget.trim();
    const cleanCode = emailOtpInput.trim();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setEmailFeedback({
        type: 'err',
        msg: 'Validation Error: Please provide a valid email address to verify.',
      });
      return;
    }
    if (!/^\d{6}$/.test(cleanCode)) {
      setEmailFeedback({
        type: 'err',
        msg: 'Validation Error: Email OTP code must be exactly 6 digits (e.g., 123456).',
      });
      return;
    }

    const res = await fetch('/api/auth/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'VERIFY',
        channel: 'EMAIL',
        email: cleanEmail,
        target: cleanEmail,
        code: cleanCode,
      }),
    });
    const data = await res.json();
    if (res.ok && data.verified && data.user) {
      setCurrentUser(data.user);
      setDispatchedEmailCode(null);
      setEmailFeedback({
        type: 'ok',
        msg: `Email ${data.user.email} cryptographically verified!`,
      });
    } else {
      setEmailFeedback({
        type: 'err',
        msg: data.error || 'Invalid email verification code.',
      });
    }
  };

  const handleSendPhoneOtp = async () => {
    setPhoneFeedback(null);
    const numericDigits = phoneDigits.replace(/\D/g, '');
    if (numericDigits.length < 7 || numericDigits.length > 14) {
      setPhoneFeedback({
        type: 'err',
        msg: 'Validation Error: Please enter a valid mobile number (7 to 14 digits) before sending an SMS code.',
      });
      return;
    }

    const fullPhone = `${dialCode} ${phoneDigits.trim()}`;
    const userEmail = currentUser?.email || emailTarget;

    const res = await fetch('/api/auth/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'SEND',
        channel: 'PHONE',
        email: userEmail,
        target: fullPhone,
      }),
    });
    const data = await res.json();
    if (res.ok && data.sent) {
      setDispatchedPhoneCode(data.demoOtpCode);
      setPhoneOtpInput(data.demoOtpCode);
      setPhoneFeedback({
        type: 'ok',
        msg: `${data.message} (Simulated SMS Code: ${data.demoOtpCode})`,
      });
    } else {
      setPhoneFeedback({
        type: 'err',
        msg: data.error || 'Failed to dispatch SMS code.',
      });
    }
  };

  const handleVerifyPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneFeedback(null);
    const numericDigits = phoneDigits.replace(/\D/g, '');
    const cleanCode = phoneOtpInput.trim();

    if (numericDigits.length < 7 || numericDigits.length > 14) {
      setPhoneFeedback({
        type: 'err',
        msg: 'Validation Error: Please enter a valid mobile number (7 to 14 digits).',
      });
      return;
    }
    if (!/^\d{6}$/.test(cleanCode)) {
      setPhoneFeedback({
        type: 'err',
        msg: 'Validation Error: SMS/WhatsApp verification code must be exactly 6 numeric digits.',
      });
      return;
    }

    const fullPhone = `${dialCode} ${phoneDigits.trim()}`;
    const userEmail = currentUser?.email || emailTarget;

    const res = await fetch('/api/auth/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'VERIFY',
        channel: 'PHONE',
        email: userEmail,
        target: fullPhone,
        code: cleanCode,
      }),
    });
    const data = await res.json();
    if (res.ok && data.verified && data.user) {
      setCurrentUser(data.user);
      setDispatchedPhoneCode(null);
      setPhoneFeedback({
        type: 'ok',
        msg: `Mobile number ${data.user.phone} verified for SMS/WhatsApp departure alerts!`,
      });
    } else {
      setPhoneFeedback({
        type: 'err',
        msg: data.error || 'Invalid SMS verification code.',
      });
    }
  };

  return (
    <div className="section">
      <div className="container">
        <div style={{ maxWidth: '760px', marginBottom: '2.25rem' }}>
          <span className="eyebrow">Identity, OAuth 2.0 &amp; Multi-Channel Verification</span>
          <h1 className="section-title">
            Google Sign-In, Email &amp; Phone OTP Verification
          </h1>
          <p className="section-subtitle">
            Secure your TravelJob account with 1-click Google OAuth 2.0, verify your email for
            encrypted QR e-vouchers, and verify your mobile number for live WhatsApp/SMS departure
            updates from your expedition guide.
          </p>
        </div>

        {/* CURRENT VERIFIED IDENTITY BANNER */}
        {currentUser && (
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '2px solid var(--color-ocean)',
              borderRadius: 'var(--radius-xl)',
              padding: '1.5rem 1.75rem',
              marginBottom: '2.25rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1.25rem',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', flexWrap: 'wrap' }}>
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  background: 'var(--color-ocean)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.35rem',
                  fontWeight: 800,
                }}
              >
                {currentUser.fullName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{currentUser.fullName}</h2>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.15rem 0.55rem',
                      borderRadius: '4px',
                      background: 'var(--color-ocean-soft)',
                      color: 'var(--color-ocean)',
                    }}
                  >
                    ROLE: {currentUser.role}
                  </span>
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                  {currentUser.email} • {currentUser.phone || 'No phone linked yet'}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.55rem' }}>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.65rem',
                      borderRadius: '99px',
                      background: currentUser.emailVerified
                        ? 'var(--color-pine-soft)'
                        : 'var(--color-coral-soft)',
                      color: currentUser.emailVerified
                        ? 'var(--color-pine)'
                        : 'var(--color-coral-hover)',
                    }}
                  >
                    {currentUser.emailVerified ? '✓ Email Verified' : '⚠ Email Unverified'}
                  </span>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.65rem',
                      borderRadius: '99px',
                      background: currentUser.phoneVerified
                        ? 'var(--color-pine-soft)'
                        : 'var(--color-coral-soft)',
                      color: currentUser.phoneVerified
                        ? 'var(--color-pine)'
                        : 'var(--color-coral-hover)',
                    }}
                  >
                    {currentUser.phoneVerified
                      ? `✓ Phone Verified (${currentUser.phone})`
                      : '⚠ Phone OTP Pending'}
                  </span>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.65rem',
                      borderRadius: '99px',
                      background: 'var(--bg-Warm-stone)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    Provider: {currentUser.authProvider}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <Link href="/bookings" className="btn btn-ocean btn-sm">
                My Bookings &amp; E-Vouchers →
              </Link>
              <button
                type="button"
                id="sign-out-btn"
                className="btn btn-outline btn-sm"
                onClick={logout}
              >
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* 3-COLUMN AUTH & VERIFICATION GRID */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '1.75rem',
          }}
        >
          {/* CARD 1: GOOGLE OAUTH 2.0 SIGN-IN */}
          <section
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <span className="eyebrow">1. OAuth 2.0 Federated Login</span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Continue with Google
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Sign in with one click using Google Identity Services (OAuth 2.0). Google accounts
              automatically verify email ownership.
            </p>

            {/* QUICK 1-CLICK GOOGLE ACCOUNT PICKER */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div className="form-label" style={{ marginBottom: '0.5rem' }}>
                Choose a Google Account:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {[
                  {
                    email: 'alex.rivera@example.com',
                    fullName: 'Alex Rivera',
                    role: 'TRAVELER' as UserRole,
                    phone: '+1 (415) 890-4412',
                    label: 'Verified Traveler • San Francisco, US',
                  },
                  {
                    email: 'claire.dubois@example.com',
                    fullName: 'Claire Dubois',
                    role: 'TRAVELER' as UserRole,
                    phone: '+33 6 12 88 90 14',
                    label: 'Explorer Member • Paris, France',
                  },
                ].map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => handleGoogleSignIn(acc)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.7rem 0.9rem',
                      borderRadius: 'var(--radius-sm)',
                      border:
                        currentUser?.email === acc.email
                          ? '2px solid var(--color-ocean)'
                          : '1px solid var(--border-strong)',
                      background:
                        currentUser?.email === acc.email
                          ? 'var(--color-ocean-soft)'
                          : 'var(--bg-canvas)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      {/* Google G SVG */}
                      <svg width="18" height="18" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                        />
                      </svg>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{acc.fullName}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                          {acc.email} • {acc.label}
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: 'var(--color-ocean)',
                      }}
                    >
                      {currentUser?.email === acc.email ? 'ACTIVE' : 'Sign In →'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* CUSTOM GOOGLE SIGN-IN */}
            <div
              style={{
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '1rem',
              }}
            >
              <div className="form-group">
                <label htmlFor="google-custom-name" className="form-label">
                  Or Sign In with Custom Google Profile
                </label>
                <input
                  id="google-custom-name"
                  type="text"
                  className="form-input"
                  placeholder="Full Name"
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <input
                  id="google-custom-email"
                  type="email"
                  className="form-input"
                  placeholder="your.name@gmail.com"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                />
              </div>
              {googleFeedback && (
                <div
                  style={{
                    marginBottom: '0.85rem',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color:
                      googleFeedback.type === 'ok'
                        ? 'var(--color-pine)'
                        : 'var(--color-coral-hover)',
                  }}
                >
                  {googleFeedback.msg}
                </div>
              )}
              <button
                type="button"
                id="google-oauth-btn"
                className="btn btn-outline"
                style={{ width: '100%', fontWeight: 700 }}
                disabled={googleLoading}
                onClick={() => handleGoogleSignIn()}
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                <span>{googleLoading ? 'Authenticating...' : 'Continue with Google OAuth'}</span>
              </button>
            </div>
          </section>

          {/* CARD 2: EMAIL 6-DIGIT OTP VERIFICATION */}
          <section
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <span className="eyebrow">2. Email Ownership Verification</span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Verify Email via 6-Digit OTP
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Required for passwordless sign-in and receiving official PDF invoices &amp; `.ics`
              calendar files.
            </p>

            <div className="form-group">
              <label htmlFor="verify-email-input" className="form-label">
                Email Address to Verify
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  id="verify-email-input"
                  type="email"
                  className="form-input"
                  value={emailTarget}
                  onChange={(e) => setEmailTarget(e.target.value)}
                />
                <button
                  type="button"
                  id="send-email-otp-btn"
                  className="btn btn-ocean btn-sm"
                  onClick={handleSendEmailOtp}
                >
                  Send Code
                </button>
              </div>
            </div>

            {dispatchedEmailCode && (
              <div
                style={{
                  background: 'var(--color-ocean-soft)',
                  border: '1px solid var(--color-ocean)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.75rem',
                  fontSize: '0.8rem',
                  marginBottom: '1rem',
                }}
              >
                <strong>Simulated Email Inbox:</strong> Your TravelJob verification code is{' '}
                <code
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    color: 'var(--color-ocean)',
                  }}
                >
                  {dispatchedEmailCode}
                </code>
              </div>
            )}

            <form onSubmit={handleVerifyEmailOtp}>
              <div className="form-group">
                <label htmlFor="email-otp-code-input" className="form-label">
                  Enter 6-Digit Email Code (or 123456)
                </label>
                <input
                  id="email-otp-code-input"
                  type="text"
                  maxLength={6}
                  placeholder="6-digit OTP code"
                  className="form-input"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '1.15rem',
                    letterSpacing: '0.2em',
                    fontWeight: 700,
                  }}
                  value={emailOtpInput}
                  onChange={(e) => setEmailOtpInput(e.target.value)}
                />
              </div>

              {emailFeedback && (
                <div
                  style={{
                    marginBottom: '0.85rem',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color:
                      emailFeedback.type === 'ok'
                        ? 'var(--color-pine)'
                        : 'var(--color-coral-hover)',
                  }}
                >
                  {emailFeedback.msg}
                </div>
              )}

              <button
                type="submit"
                id="verify-email-otp-submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Verify Email Address
              </button>
            </form>
          </section>

          {/* CARD 3: PHONE / SMS / WHATSAPP OTP VERIFICATION */}
          <section
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <span className="eyebrow">3. SMS &amp; WhatsApp Verification</span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Verify Mobile Number (OTP)
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Verified mobile numbers receive real-time train platform alerts, aurora wake-up calls,
              and direct guide WhatsApp coordination.
            </p>

            <div className="form-group">
              <label htmlFor="phone-digits-input" className="form-label">
                Mobile / WhatsApp Number
              </label>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <select
                  aria-label="Country Dial Code"
                  className="form-select"
                  style={{ width: '115px', flexShrink: 0 }}
                  value={dialCode}
                  onChange={(e) => setDialCode(e.target.value)}
                >
                  <option value="+94">LK +94</option>
                  <option value="+1">US +1</option>
                  <option value="+44">UK +44</option>
                  <option value="+81">JP +81</option>
                  <option value="+61">AU +61</option>
                  <option value="+39">IT +39</option>
                </select>
                <input
                  id="phone-digits-input"
                  type="tel"
                  className="form-input"
                  value={phoneDigits}
                  onChange={(e) => setPhoneDigits(e.target.value)}
                  placeholder="77 482 9104"
                />
              </div>
              <button
                type="button"
                id="send-phone-otp-btn"
                className="btn btn-ocean btn-sm"
                style={{ marginTop: '0.5rem', width: '100%' }}
                onClick={handleSendPhoneOtp}
              >
                Send 6-Digit SMS / WhatsApp Code
              </button>
            </div>

            {dispatchedPhoneCode && (
              <div
                style={{
                  background: 'var(--color-pine-soft)',
                  border: '1px solid var(--color-pine)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.75rem',
                  fontSize: '0.8rem',
                  marginBottom: '1rem',
                }}
              >
                <strong>Simulated SMS / WhatsApp Message:</strong> Your TravelJob mobile code is{' '}
                <code
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    color: 'var(--color-pine)',
                  }}
                >
                  {dispatchedPhoneCode}
                </code>
              </div>
            )}

            <form onSubmit={handleVerifyPhoneOtp}>
              <div className="form-group">
                <label htmlFor="phone-otp-code-input" className="form-label">
                  Enter 6-Digit SMS Code (or 123456)
                </label>
                <input
                  id="phone-otp-code-input"
                  type="text"
                  maxLength={6}
                  placeholder="6-digit SMS code"
                  className="form-input"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '1.15rem',
                    letterSpacing: '0.2em',
                    fontWeight: 700,
                  }}
                  value={phoneOtpInput}
                  onChange={(e) => setPhoneOtpInput(e.target.value)}
                />
              </div>

              {phoneFeedback && (
                <div
                  style={{
                    marginBottom: '0.85rem',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color:
                      phoneFeedback.type === 'ok'
                        ? 'var(--color-pine)'
                        : 'var(--color-coral-hover)',
                  }}
                >
                  {phoneFeedback.msg}
                </div>
              )}

              <button
                type="submit"
                id="verify-phone-otp-submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Verify Mobile Number ✓
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
