import { Tour, Destination, BlogPost } from './data';

const SITE_URL = 'https://traveljob.com';

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': `${SITE_URL}/#organization`,
    name: 'TravelJob',
    slogan: 'Your Next Adventure Starts Here',
    description:
      'TravelJob is your all-in-one hub for curated tours, inspiring travel blogs, and in-depth destination guides.',
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo.svg`,
    telephone: '+1-800-555-0199',
    priceRange: '$$-$$$',
    knowsLanguage: ['en', 'fr', 'es', 'ja', 'si'],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.96',
      reviewCount: '935',
      bestRating: '5',
      worstRating: '1',
    },
  };
}

export function buildTourSchema(tour: Tour) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['TouristTrip', 'Product'],
        '@id': `${SITE_URL}/tours/${tour.slug}#trip`,
        name: tour.title,
        description: tour.subtitle,
        image: tour.galleryImages.map((img) => `${SITE_URL}${img}`),
        touristType: [tour.category, `${tour.difficulty} Adventure`],
        itinerary: {
          '@type': 'ItemList',
          numberOfItems: tour.itinerary.length,
          itemListElement: tour.itinerary.map((day) => ({
            '@type': 'ListItem',
            position: day.day,
            item: {
              '@type': 'TouristAttraction',
              name: `Day ${day.day}: ${day.title}`,
              description: day.summary,
              geo: {
                '@type': 'GeoCoordinates',
                latitude: day.coordinates.lat,
                longitude: day.coordinates.lng,
              },
            },
          })),
        },
        provider: {
          '@type': 'TravelAgency',
          name: 'TravelJob',
          url: SITE_URL,
        },
        offers: {
          '@type': 'Offer',
          url: `${SITE_URL}/tours/${tour.slug}`,
          priceCurrency: 'USD',
          price: tour.basePriceUsd.toFixed(2),
          priceValidUntil: '2027-12-31',
          availability: 'https://schema.org/InStock',
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: tour.ratingAvg.toString(),
          reviewCount: tour.reviewCount.toString(),
          bestRating: '5',
          worstRating: '1',
        },
        review: tour.reviews.map((rev) => ({
          '@type': 'Review',
          author: {
            '@type': 'Person',
            name: rev.authorName,
          },
          datePublished: rev.date,
          name: rev.title,
          reviewBody: rev.comment,
          reviewRating: {
            '@type': 'Rating',
            ratingValue: rev.rating.toString(),
            bestRating: '5',
          },
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: tour.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Curated Tours', item: `${SITE_URL}/tours` },
          {
            '@type': 'ListItem',
            position: 3,
            name: tour.destinationName,
            item: `${SITE_URL}/destinations/${tour.destinationSlug}`,
          },
          { '@type': 'ListItem', position: 4, name: tour.title, item: `${SITE_URL}/tours/${tour.slug}` },
        ],
      },
    ],
  };
}

export function buildDestinationSchema(dest: Destination) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: dest.name,
    description: dest.summary,
    url: `${SITE_URL}/destinations/${dest.slug}`,
    image: `${SITE_URL}${dest.heroImage}`,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: dest.coordinates.lat,
      longitude: dest.coordinates.lng,
    },
  };
}

export function buildBlogPostSchema(post: BlogPost) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: post.title,
        description: post.subtitle,
        image: `${SITE_URL}${post.heroImage}`,
        datePublished: post.publishedAt,
        dateModified: post.lastVerifiedAt,
        author: {
          '@type': 'Person',
          name: post.author.name,
          jobTitle: post.author.role,
        },
        publisher: {
          '@type': 'TravelAgency',
          name: 'TravelJob',
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/brand/logo.svg`,
          },
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: post.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
    ],
  };
}
