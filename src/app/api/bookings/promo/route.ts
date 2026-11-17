import { NextRequest, NextResponse } from 'next/server';
import { PROMO_CODES } from '@/lib/data';
import { calculatePricing, PaymentPlanType } from '@/lib/booking-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      code = '',
      tourSlug,
      departureId,
      adults = 2,
      children = 0,
      selectedAddonIds = [],
      paymentPlan = 'FULL',
    } = body;

    const normalized = String(code).trim().toUpperCase();
    const promo = PROMO_CODES[normalized];

    if (!promo) {
      return NextResponse.json(
        {
          valid: false,
          error: 'Invalid promo code. Try WANDERLUST10 (10% off) or EARLYBIRD50 ($50 off).',
        },
        { status: 404 }
      );
    }

    const pricing = calculatePricing({
      tourSlug,
      departureId,
      adults: Number(adults),
      children: Number(children),
      selectedAddonIds: Array.isArray(selectedAddonIds) ? selectedAddonIds : [],
      paymentPlan: (paymentPlan as PaymentPlanType) || 'FULL',
      promoCode: normalized,
    });

    return NextResponse.json({
      valid: true,
      promo,
      pricing: {
        subtotalUsd: pricing.subtotalUsd,
        addonsTotalUsd: pricing.addonsTotalUsd,
        discountUsd: pricing.discountUsd,
        totalUsd: pricing.totalUsd,
        dueTodayUsd: pricing.dueTodayUsd,
        balanceLaterUsd: pricing.balanceLaterUsd,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Promo calculation failed';
    return NextResponse.json({ valid: false, error: message }, { status: 400 });
  }
}
