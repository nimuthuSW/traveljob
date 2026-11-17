import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { TOURS } from '@/lib/data';
import { buildTourSchema } from '@/lib/seo-schema';
import { TourDetailClient } from '@/components/TourDetailClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tour = TOURS.find((t) => t.slug === slug);
  if (!tour) {
    return { title: 'Tour Not Found' };
  }
  return {
    title: `${tour.title} (${tour.durationLabel})`,
    description: `${tour.subtitle} From $${tour.basePriceUsd} USD with ${tour.freeCancellationHours}h free cancellation and ${tour.depositPercentage}% deposit option.`,
    openGraph: {
      title: tour.title,
      description: tour.subtitle,
      images: [tour.heroImage],
    },
  };
}

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tour = TOURS.find((t) => t.slug === slug);

  if (!tour) {
    notFound();
  }

  const jsonLd = buildTourSchema(tour);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TourDetailClient tour={tour} />
    </>
  );
}
