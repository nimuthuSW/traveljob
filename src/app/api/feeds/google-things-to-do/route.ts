import { NextResponse } from 'next/server';
import { TOURS } from '@/lib/data';

export async function GET() {
  const feed = {
    feed_metadata: {
      provider_name: 'TravelJob',
      provider_url: 'https://traveljob.com',
      feed_version: '2.0-GTTD',
      generated_at: new Date().toISOString(),
      commission_model: 'DIRECT_BOOKING_0_PERCENT',
    },
    products: TOURS.map((tour) => ({
      product_id: tour.id,
      title: tour.title,
      description: tour.subtitle,
      url: `https://traveljob.com/tours/${tour.slug}`,
      booking_url: `https://traveljob.com/tours/${tour.slug}#booking-widget`,
      image_urls: tour.galleryImages.map((img) => `https://traveljob.com${img}`),
      location: {
        country: tour.country,
        region: tour.region,
        coordinates: tour.itinerary[0]?.coordinates,
      },
      price: {
        currency: 'USD',
        amount: tour.basePriceUsd,
        deposit_available: tour.depositPercentage < 100,
        deposit_percentage: tour.depositPercentage,
      },
      rating: {
        average: tour.ratingAvg,
        count: tour.reviewCount,
      },
      cancellation_policy: {
        free_cancellation_hours: tour.freeCancellationHours,
      },
      upcoming_departures: tour.departures.map((d) => ({
        departure_id: d.id,
        start_date: d.startDate,
        end_date: d.endDate,
        seats_remaining: d.totalCapacity - d.bookedSeats - d.heldSeats,
        guaranteed: d.isGuaranteed,
      })),
    })),
  };

  return NextResponse.json(feed);
}
