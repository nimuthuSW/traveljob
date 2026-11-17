import { NextRequest, NextResponse } from 'next/server';
import {
  confirmBookingFromHold,
  getBookingByReference,
  listAllBookings,
  cancelBookingByReference,
  PaymentGatewayType,
  PaymentPlanType,
} from '@/lib/booking-store';
import { CurrencyCode } from '@/lib/data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      holdId,
      tourSlug,
      departureId,
      adults = 2,
      children = 0,
      selectedAddonIds = [],
      paymentPlan = 'FULL',
      paymentGateway = 'STRIPE',
      currency = 'USD',
      promoCode,
      leadTraveler,
    } = body;

    if (!tourSlug || !departureId || !leadTraveler?.fullName || !leadTraveler?.email) {
      return NextResponse.json(
        { error: 'Please complete all required traveler details.' },
        { status: 400 }
      );
    }

    const booking = confirmBookingFromHold({
      holdId,
      tourSlug,
      departureId,
      adults: Number(adults),
      children: Number(children),
      selectedAddonIds: Array.isArray(selectedAddonIds) ? selectedAddonIds : [],
      paymentPlan: (paymentPlan as PaymentPlanType) || 'FULL',
      paymentGateway: (paymentGateway as PaymentGatewayType) || 'STRIPE',
      currency: (currency as CurrencyCode) || 'USD',
      promoCode,
      leadTraveler: {
        fullName: leadTraveler.fullName,
        email: leadTraveler.email,
        phone: leadTraveler.phone || '',
        country: leadTraveler.country || 'United States',
        pickupLocation: leadTraveler.pickupLocation || 'Central Meeting Point',
        dietaryOrMedicalNotes: leadTraveler.dietaryOrMedicalNotes || 'None',
      },
    });

    return NextResponse.json({ booking });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Payment confirmation failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get('ref');
  if (ref) {
    const booking = getBookingByReference(ref);
    if (!booking) {
      return NextResponse.json({ error: 'Booking reference not found' }, { status: 404 });
    }
    return NextResponse.json({ booking });
  }
  const bookings = listAllBookings();
  return NextResponse.json({ bookings });
}

export async function DELETE(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get('ref');
  if (!ref) {
    return NextResponse.json({ error: 'Booking reference required' }, { status: 400 });
  }
  const updated = cancelBookingByReference(ref);
  if (!updated) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
  }
  return NextResponse.json({ booking: updated });
}
