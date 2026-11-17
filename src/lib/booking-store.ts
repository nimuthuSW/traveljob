import fs from 'fs';
import path from 'path';
import { TOURS, PROMO_CODES, CurrencyCode } from './data';

export type PaymentGatewayType = 'STRIPE' | 'PAYPAL' | 'PAYHERE';
export type PaymentPlanType = 'FULL' | 'DEPOSIT';

export interface HoldRecord {
  holdId: string;
  tourSlug: string;
  tourTitle: string;
  tourHeroImage: string;
  durationLabel: string;
  departureId: string;
  startDate: string;
  endDate: string;
  guideName: string;
  adults: number;
  children: number;
  selectedAddonIds: string[];
  paymentPlan: PaymentPlanType;
  currency: CurrencyCode;
  subtotalUsd: number;
  addonsTotalUsd: number;
  promoCode?: string;
  discountUsd: number;
  totalUsd: number;
  dueTodayUsd: number;
  balanceLaterUsd: number;
  balanceDueDate: string;
  expiresAt: number; // epoch ms (15-min TTL)
  createdAt: string;
}

export interface BookingRecord {
  bookingReference: string;
  holdId: string;
  tourSlug: string;
  tourTitle: string;
  tourHeroImage: string;
  durationLabel: string;
  startingPoint: string;
  departureId: string;
  startDate: string;
  endDate: string;
  guideName: string;
  adults: number;
  children: number;
  selectedAddonIds: string[];
  paymentPlan: PaymentPlanType;
  paymentGateway: PaymentGatewayType;
  transactionId: string;
  currency: CurrencyCode;
  subtotalUsd: number;
  addonsTotalUsd: number;
  promoCode?: string;
  discountUsd: number;
  totalUsd: number;
  amountPaidUsd: number;
  balanceDueUsd: number;
  balanceDueDate: string;
  leadTraveler: {
    fullName: string;
    email: string;
    phone: string;
    country: string;
    pickupLocation: string;
    dietaryOrMedicalNotes: string;
  };
  status: 'CONFIRMED' | 'PARTIALLY_PAID' | 'CANCELLED_REFUNDED' | 'CHECKED_IN';
  createdAt: string;
  cancelledAt?: string;
  refundAmountUsd?: number;
  checkedInAt?: string;
}

interface StoreData {
  holds: Record<string, HoldRecord>;
  bookings: Record<string, BookingRecord>;
}

const STORE_FILE = path.join('/tmp', 'traveljob-store.json');

const SEED_BOOKING: BookingRecord = {
  bookingReference: 'TJ-2026-84920',
  holdId: 'hold-seed-01',
  tourSlug: 'ceylon-highlands-sigiriya-nine-arch-expedition',
  tourTitle: 'Ceylon Highlands, Sigiriya Sky Fortress & Nine Arch Rail Odyssey',
  tourHeroImage: '/images/hero-highland-train.jpg',
  durationLabel: '7 Days / 6 Nights',
  startingPoint: 'Colombo / Negombo Boutique Hotel',
  departureId: 'dep-sl-01',
  startDate: '2026-12-05',
  endDate: '2026-12-11',
  guideName: 'Nimuthu Jayasinghe',
  adults: 2,
  children: 0,
  selectedAddonIds: ['addon-sl-transfer'],
  paymentPlan: 'DEPOSIT',
  paymentGateway: 'STRIPE',
  transactionId: 'pi_3Qd8TravelJob99201',
  currency: 'USD',
  subtotalUsd: 2580,
  addonsTotalUsd: 65,
  promoCode: 'WANDERLUST10',
  discountUsd: 264.5,
  totalUsd: 2380.5,
  amountPaidUsd: 595.13,
  balanceDueUsd: 1785.37,
  balanceDueDate: '2026-11-25',
  leadTraveler: {
    fullName: 'Alex Rivera',
    email: 'alex.rivera@example.com',
    phone: '+1 (415) 890-4412',
    country: 'United States',
    pickupLocation: 'Galle Face Hotel, Colombo',
    dietaryOrMedicalNotes: 'No shellfish; window seats preferred on Kandy-Ella train.',
  },
  status: 'PARTIALLY_PAID',
  createdAt: '2026-11-16T18:20:00Z',
};

const SEED_BOOKING_2: BookingRecord = {
  bookingReference: 'TJ-2026-91044',
  holdId: 'hold-seed-02',
  tourSlug: 'kyoto-hidden-temples-gion-night-foodie-walk',
  tourTitle: 'Kyoto Secret Zen Gardens & Gion Lantern Izakaya Expedition',
  tourHeroImage: '/images/tour-kyoto.jpg',
  durationLabel: '8 Hours (Full Day)',
  startingPoint: 'JR Saga-Arashiyama North Exit',
  departureId: 'dep-ky-01',
  startDate: '2026-11-24',
  endDate: '2026-11-24',
  guideName: 'Kenji Takahashi',
  adults: 2,
  children: 0,
  selectedAddonIds: ['addon-ky-photo'],
  paymentPlan: 'FULL',
  paymentGateway: 'PAYPAL',
  transactionId: 'PAYID-PP_9920148',
  currency: 'USD',
  subtotalUsd: 330,
  addonsTotalUsd: 85,
  discountUsd: 0,
  totalUsd: 415,
  amountPaidUsd: 415,
  balanceDueUsd: 0,
  balanceDueDate: '2026-11-24',
  leadTraveler: {
    fullName: 'Clara Lindqvist',
    email: 'clara.lindqvist@example.se',
    phone: '+46 70 891 2210',
    country: 'Sweden',
    pickupLocation: 'JR Saga-Arashiyama North Exit',
    dietaryOrMedicalNotes: 'Pescatarian friendly dashi requested.',
  },
  status: 'CONFIRMED',
  createdAt: '2026-11-16T19:45:00Z',
};

function readStore(): StoreData {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as StoreData;
      if (!parsed.bookings['TJ-2026-84920']) {
        parsed.bookings['TJ-2026-84920'] = SEED_BOOKING;
      }
      if (!parsed.bookings['TJ-2026-91044']) {
        parsed.bookings['TJ-2026-91044'] = SEED_BOOKING_2;
      }
      return parsed;
    }
  } catch {
    // Fallback to initial store
  }
  const initial: StoreData = {
    holds: {},
    bookings: {
      [SEED_BOOKING.bookingReference]: SEED_BOOKING,
      [SEED_BOOKING_2.bookingReference]: SEED_BOOKING_2,
    },
  };
  writeStore(initial);
  return initial;
}

function writeStore(data: StoreData): void {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch {
    // Ignore write errors in restricted environments
  }
}

export function calculatePricing(params: {
  tourSlug: string;
  departureId: string;
  adults: number;
  children: number;
  selectedAddonIds: string[];
  paymentPlan: PaymentPlanType;
  promoCode?: string;
}) {
  const tour = TOURS.find((t) => t.slug === params.tourSlug);
  if (!tour) {
    throw new Error('Tour not found');
  }
  const departure =
    tour.departures.find((d) => d.id === params.departureId) || tour.departures[0];

  const adultUnitUsd = departure?.priceUsdOverride ?? tour.basePriceUsd;
  const childUnitUsd = tour.childPriceUsd;
  const totalPax = Math.max(1, params.adults + params.children);

  const subtotalUsd = params.adults * adultUnitUsd + params.children * childUnitUsd;

  let addonsTotalUsd = 0;
  for (const addonId of params.selectedAddonIds) {
    const addon = tour.addons.find((a) => a.id === addonId);
    if (addon) {
      addonsTotalUsd += addon.perPerson ? addon.priceUsd * totalPax : addon.priceUsd;
    }
  }

  const grossUsd = subtotalUsd + addonsTotalUsd;

  let discountUsd = 0;
  let validPromoCode: string | undefined;
  if (params.promoCode) {
    const normalized = params.promoCode.trim().toUpperCase();
    const promo = PROMO_CODES[normalized];
    if (promo) {
      validPromoCode = promo.code;
      discountUsd =
        promo.discountType === 'PERCENT'
          ? Number(((grossUsd * promo.value) / 100).toFixed(2))
          : Math.min(grossUsd, promo.value);
    }
  }

  const totalUsd = Number(Math.max(0, grossUsd - discountUsd).toFixed(2));
  const allowsDeposit = tour.depositPercentage < 100 && params.paymentPlan === 'DEPOSIT';
  const dueTodayUsd = allowsDeposit
    ? Number(((totalUsd * tour.depositPercentage) / 100).toFixed(2))
    : totalUsd;
  const balanceLaterUsd = Number((totalUsd - dueTodayUsd).toFixed(2));

  // Balance due date is 30 days prior to departure (or 7 days from today if departure is soon)
  const startMs = new Date(departure.startDate).getTime();
  const thirtyDaysBefore = new Date(startMs - 30 * 24 * 60 * 60 * 1000);
  const balanceDueDate =
    thirtyDaysBefore.getTime() > Date.now()
      ? thirtyDaysBefore.toISOString().split('T')[0]
      : departure.startDate;

  return {
    tour,
    departure,
    subtotalUsd,
    addonsTotalUsd,
    discountUsd,
    validPromoCode,
    totalUsd,
    dueTodayUsd,
    balanceLaterUsd,
    balanceDueDate,
  };
}

export function createInventoryHold(params: {
  tourSlug: string;
  departureId: string;
  adults: number;
  children: number;
  selectedAddonIds: string[];
  paymentPlan: PaymentPlanType;
  currency: CurrencyCode;
  promoCode?: string;
}): HoldRecord {
  const store = readStore();
  const calc = calculatePricing(params);
  const holdId = `hold-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const record: HoldRecord = {
    holdId,
    tourSlug: calc.tour.slug,
    tourTitle: calc.tour.title,
    tourHeroImage: calc.tour.heroImage,
    durationLabel: calc.tour.durationLabel,
    departureId: calc.departure.id,
    startDate: calc.departure.startDate,
    endDate: calc.departure.endDate,
    guideName: calc.departure.guideName,
    adults: params.adults,
    children: params.children,
    selectedAddonIds: params.selectedAddonIds,
    paymentPlan: params.paymentPlan,
    currency: params.currency,
    subtotalUsd: calc.subtotalUsd,
    addonsTotalUsd: calc.addonsTotalUsd,
    promoCode: calc.validPromoCode,
    discountUsd: calc.discountUsd,
    totalUsd: calc.totalUsd,
    dueTodayUsd: calc.dueTodayUsd,
    balanceLaterUsd: calc.balanceLaterUsd,
    balanceDueDate: calc.balanceDueDate,
    expiresAt: Date.now() + 15 * 60 * 1000, // 15 minutes
    createdAt: new Date().toISOString(),
  };

  store.holds[holdId] = record;
  writeStore(store);
  return record;
}

export function getHoldById(holdId: string): HoldRecord | null {
  const store = readStore();
  return store.holds[holdId] || null;
}

export function confirmBookingFromHold(params: {
  holdId?: string;
  tourSlug: string;
  departureId: string;
  adults: number;
  children: number;
  selectedAddonIds: string[];
  paymentPlan: PaymentPlanType;
  paymentGateway: PaymentGatewayType;
  currency: CurrencyCode;
  promoCode?: string;
  leadTraveler: BookingRecord['leadTraveler'];
}): BookingRecord {
  const store = readStore();
  const calc = calculatePricing(params);

  const randomDigits = Math.floor(10000 + Math.random() * 89999);
  const bookingReference = `TJ-2026-${randomDigits}`;

  const gatewayPrefix =
    params.paymentGateway === 'STRIPE'
      ? 'pi_3Qd9Stripe'
      : params.paymentGateway === 'PAYPAL'
      ? 'PAYID-PP'
      : 'PH-LKR';

  const transactionId = `${gatewayPrefix}_${Date.now().toString(36).toUpperCase()}`;

  const booking: BookingRecord = {
    bookingReference,
    holdId: params.holdId || `hold-direct-${randomDigits}`,
    tourSlug: calc.tour.slug,
    tourTitle: calc.tour.title,
    tourHeroImage: calc.tour.heroImage,
    durationLabel: calc.tour.durationLabel,
    startingPoint: calc.tour.startingPoint,
    departureId: calc.departure.id,
    startDate: calc.departure.startDate,
    endDate: calc.departure.endDate,
    guideName: calc.departure.guideName,
    adults: params.adults,
    children: params.children,
    selectedAddonIds: params.selectedAddonIds,
    paymentPlan: params.paymentPlan,
    paymentGateway: params.paymentGateway,
    transactionId,
    currency: params.currency,
    subtotalUsd: calc.subtotalUsd,
    addonsTotalUsd: calc.addonsTotalUsd,
    promoCode: calc.validPromoCode,
    discountUsd: calc.discountUsd,
    totalUsd: calc.totalUsd,
    amountPaidUsd: calc.dueTodayUsd,
    balanceDueUsd: calc.balanceLaterUsd,
    balanceDueDate: calc.balanceDueDate,
    leadTraveler: params.leadTraveler,
    status: calc.balanceLaterUsd > 0 ? 'PARTIALLY_PAID' : 'CONFIRMED',
    createdAt: new Date().toISOString(),
  };

  store.bookings[bookingReference] = booking;
  if (params.holdId && store.holds[params.holdId]) {
    delete store.holds[params.holdId];
  }
  writeStore(store);
  return booking;
}

export function getBookingByReference(reference: string): BookingRecord | null {
  const store = readStore();
  const normalized = reference.trim().toUpperCase();
  return store.bookings[normalized] || null;
}

export function listAllBookings(): BookingRecord[] {
  const store = readStore();
  return Object.values(store.bookings).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function cancelBookingByReference(reference: string): BookingRecord | null {
  const store = readStore();
  const normalized = reference.trim().toUpperCase();
  const existing = store.bookings[normalized];
  if (!existing) return null;

  existing.status = 'CANCELLED_REFUNDED';
  existing.cancelledAt = new Date().toISOString();
  existing.refundAmountUsd = existing.amountPaidUsd;
  existing.balanceDueUsd = 0;

  store.bookings[normalized] = existing;
  writeStore(store);
  return existing;
}

export function markBookingCheckedIn(reference: string): BookingRecord | null {
  const store = readStore();
  const normalized = reference.trim().toUpperCase();
  const existing = store.bookings[normalized];
  if (!existing) return null;

  existing.status = 'CHECKED_IN';
  existing.checkedInAt = new Date().toISOString();
  store.bookings[normalized] = existing;
  writeStore(store);
  return existing;
}

export function settleBookingBalance(reference: string): BookingRecord | null {
  const store = readStore();
  const normalized = reference.trim().toUpperCase();
  const existing = store.bookings[normalized];
  if (!existing) return null;

  existing.amountPaidUsd = existing.totalUsd;
  existing.balanceDueUsd = 0;
  if (existing.status === 'PARTIALLY_PAID') {
    existing.status = 'CONFIRMED';
  }
  store.bookings[normalized] = existing;
  writeStore(store);
  return existing;
}
