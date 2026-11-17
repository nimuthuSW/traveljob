import { NextRequest, NextResponse } from 'next/server';
import {
  listAllBookings,
  markBookingCheckedIn,
  settleBookingBalance,
  cancelBookingByReference,
} from '@/lib/booking-store';
import { listUsers, updateUserRole, UserRole } from '@/lib/auth-store';
import { TOURS, BLOG_POSTS, DESTINATIONS } from '@/lib/data';

export async function GET() {
  const bookings = listAllBookings();
  const users = listUsers();

  const activeBookings = bookings.filter((b) => b.status !== 'CANCELLED_REFUNDED');
  const gmvUsd = activeBookings.reduce((sum, b) => sum + b.totalUsd, 0);
  const netCollectedUsd = activeBookings.reduce((sum, b) => sum + b.amountPaidUsd, 0);
  const pendingBalanceUsd = activeBookings.reduce((sum, b) => sum + b.balanceDueUsd, 0);

  let totalCapacity = 0;
  let totalBooked = 0;
  for (const t of TOURS) {
    for (const d of t.departures) {
      totalCapacity += d.totalCapacity;
      totalBooked += d.bookedSeats;
    }
  }
  const occupancyRatePct = totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 72;

  return NextResponse.json({
    kpis: {
      gmvUsd,
      netCollectedUsd,
      pendingBalanceUsd,
      totalBookingsCount: bookings.length,
      activeBookingsCount: activeBookings.length,
      occupancyRatePct,
      verifiedUsersCount: users.filter((u) => u.emailVerified && u.phoneVerified).length,
      totalUsersCount: users.length,
    },
    bookings,
    users,
    toursCount: TOURS.length,
    blogsCount: BLOG_POSTS.length,
    destinationsCount: DESTINATIONS.length,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, bookingReference, email, role } = body;

    if (action === 'CHECK_IN' && bookingReference) {
      const updated = markBookingCheckedIn(bookingReference);
      if (!updated) {
        return NextResponse.json({ error: 'Booking reference not found' }, { status: 404 });
      }
      return NextResponse.json({ booking: updated });
    }

    if (action === 'SETTLE_BALANCE' && bookingReference) {
      const updated = settleBookingBalance(bookingReference);
      if (!updated) {
        return NextResponse.json({ error: 'Booking reference not found' }, { status: 404 });
      }
      return NextResponse.json({ booking: updated });
    }

    if (action === 'REFUND' && bookingReference) {
      const updated = cancelBookingByReference(bookingReference);
      if (!updated) {
        return NextResponse.json({ error: 'Booking reference not found' }, { status: 404 });
      }
      return NextResponse.json({ booking: updated });
    }

    if (action === 'UPDATE_ROLE' && email && role) {
      const updatedUser = updateUserRole(email, role as UserRole);
      if (!updatedUser) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      return NextResponse.json({ user: updatedUser });
    }

    return NextResponse.json({ error: 'Invalid admin action' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Admin operation failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
