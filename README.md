# TravelJob — Full-Stack Tours, Expeditions & Travel CMS

**Crafted Journeys. Unforgettable Stories.**

TravelJob is a full-stack OTA, Tour Operator, and Editorial Travel Hub built with **Next.js (App Router, TypeScript)** and a custom editorial design system (`Fraunces` + `Plus Jakarta Sans` + `JetBrains Mono`).

- **Master Architecture & Product Plan:** [`docs/ARCHITECTURE_AND_PLAN.md`](./docs/ARCHITECTURE_AND_PLAN.md)
- **Brand Assets & Logos:** [`public/brand/logo.svg`](./public/brand/logo.svg) · [`public/brand/favicon.svg`](./public/brand/favicon.svg) · [`docs/assets/`](./docs/assets/)

---

## Key Modules Implemented

### 1. Customer Storefront & Discovery
- **Homepage (`/`)**: Split editorial hero, destination & date search bar, featured multi-day expeditions, destination guides, and editorial travel stories.
- **Tour Catalog (`/tours`)**: Multi-facet filtering by destination, category, duration, search query, and sorting.
- **Tour Detail & Real-Time Booking Engine (`/tours/[slug]`)**:
  - Interactive day-by-day itinerary accordion, inclusions/exclusions, meeting point & coordinates, and verified traveler reviews.
  - Sticky booking calculator with live departure slot selection, tiered adult/child pricing, private group upgrades, and optional add-ons.
- **Destination Hub (`/destinations` & `/destinations/[slug]`)**: Programmatic SEO destination guides linking directly to curated tours and regional journal dispatches.
- **Travel Editorial Journal (`/blog` & `/blog/[slug]`)**: Long-form travel journalism with embedded Shop-the-Story tour cards.

### 2. Multi-Gateway Checkout, Seat Hold & QR E-Vouchers
- **15-Minute Redis-Style Seat Hold (`/checkout` & `/api/bookings/hold`)**: Atomic inventory lock preventing double-bookings during checkout.
- **Multi-Gateway Payment Orchestration (`/api/bookings/confirm`)**:
  - **Stripe** (Global Cards, Apple Pay, Google Pay)
  - **PayPal** (Global Wallet & Pay Later)
  - **PayHere** (South Asia Cards, LKR / Multi-Currency)
  - Supports **Full Payment (100%)** or **30% Deposit + 70% Auto-Balance**.
- **Booking Lookup & Printable QR E-Voucher (`/bookings` & `/bookings/[reference]`)**: Signed QR check-in code (`TJ-QR-...`), itemized receipt, and print stylesheet.

### 3. Google OAuth 2.0 + Email & Phone SMS/WhatsApp OTP Verification (`/auth`)
- **Google OAuth 2.0 Sign-In (`/api/auth/google`)**: One-click Google account authentication with automatic profile hydration and RBAC role assignment.
- **Email 6-Digit OTP Verification (`/api/auth/otp`)**: Dispatches and verifies 6-digit email verification codes with instant sandbox code preview.
- **Phone SMS / WhatsApp 6-Digit OTP Verification (`/api/auth/otp`)**: Dispatches and verifies 6-digit SMS or WhatsApp OTP codes for emergency expedition dispatch alerts and QR voucher protection.

### 4. Secret-Link 6-Module Admin Panel & Operations Back-Office (`/ops-console-tj9x8k`)
> **Security Isolation:** The Admin Panel is completely unlinked from the public customer website (`Header`, `Footer`, and `/auth` contain zero links to it, and visiting `/admin` returns a strict `404 Not Found`). It is only accessible via the secret URL **`/ops-console-tj9x8k`**.
- **Executive Overview (`/api/admin/overview`)**: Real-time Gross Booking Value (GBV), Net Collected Revenue, Pending Deposit Balances, and Gateway Split telemetry.
- **Booking & Manifest Ledger**: Searchable reservation table with one-click **Collect 70% Balance**, **Check In**, and **Refund & Release Seats** actions.
- **QR Voucher Scanner**: Field guide check-in terminal that validates `TJ-QR-...` tokens or booking references (`TJ-2026-88412`, `TJ-2026-91044`) against the live manifest.
- **Tour & Slot Inventory Manager**: Departure capacity utilization bars and dynamic seasonal pricing controls.
- **SEO & Google Things to Do Feed Center**: Live JSON-LD schema health monitor (`Product`, `TouristTrip`, `FAQPage`, `TravelAgency`) and Google Things to Do feed inspector (`/api/feeds/google-things-to-do`).
- **Users, RBAC & Verification Directory**: Manage user roles (`SUPER_ADMIN`, `TOUR_MANAGER`, `CONTENT_EDITOR`, `TOUR_GUIDE`, `TRAVELER`) and inspect Google/Email/Phone verification badges.

---

## Running Locally

```bash
npm install
npm run dev
```

By default, `npm run dev` runs on **`http://localhost:3456`** (configured to avoid conflicts with port `3000`).
