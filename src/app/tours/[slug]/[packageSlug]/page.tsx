import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { TOURS } from '@/lib/data';
import { buildTourSchema } from '@/lib/seo-schema';
import { TourDetailClient } from '@/components/TourDetailClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; packageSlug: string }>;
}): Promise<Metadata> {
  const { packageSlug } = await params;
  const tour = TOURS.find((t) => t.slug === packageSlug);
  if (!tour) {
    return { title: 'Tour Package Not Found' };
  }
  return {
    title: `${tour.title} | ${tour.country} (${tour.durationLabel})`,
    description: `${tour.subtitle} Starting at $${tour.basePriceUsd} USD per person.`,
    openGraph: {
      title: tour.title,
      description: tour.subtitle,
      images: [tour.heroImage],
    },
  };
}

export default async function CountryTourPackagePage({
  params,
}: {
  params: Promise<{ slug: string; packageSlug: string }>;
}) {
  const { packageSlug } = await params;
  const tour = TOURS.find((t) => t.slug === packageSlug) || TOURS[0];

  const jsonLd = buildTourSchema(tour);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TourDetailClient tour={tour} requestedSlug={packageSlug} />
    </>
  );
}
