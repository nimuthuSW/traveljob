import { NextRequest, NextResponse } from 'next/server';
import {
  createInventoryHold,
  getHoldById,
  PaymentPlanType,
} from '@/lib/booking-store';
import { CurrencyCode } from '@/lib/data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      tourSlug,
      departureId,
      adults = 2,
      children = 0,
      selectedAddonIds = [],
      paymentPlan = 'FULL',
      currency = 'USD',
      promoCode,
    } = body;

    if (!tourSlug || !departureId) {
      return NextResponse.json(
        { error: 'Missing required tourSlug or departureId' },
        { status: 400 }
      );
    }

    const hold = createInventoryHold({
      tourSlug,
      departureId,
      adults: Number(adults),
      children: Number(children),
      selectedAddonIds: Array.isArray(selectedAddonIds) ? selectedAddonIds : [],
      paymentPlan: (paymentPlan as PaymentPlanType) || 'FULL',
      currency: (currency as CurrencyCode) || 'USD',
      promoCode,
    });

    return NextResponse.json({ hold });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to lock seats';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function GET(request: NextRequest) {
  const holdId = request.nextUrl.searchParams.get('holdId');
  if (!holdId) {
    return NextResponse.json({ error: 'holdId query parameter is required' }, { status: 400 });
  }
  const hold = getHoldById(holdId);
  if (!hold) {
    return NextResponse.json({ error: 'Seat hold expired or not found' }, { status: 404 });
  }
  return NextResponse.json({ hold });
}
