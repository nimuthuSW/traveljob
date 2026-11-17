import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/tours', '/destinations', '/blog', '/api/feeds/google-things-to-do'],
        disallow: ['/checkout', '/api/bookings/'],
      },
    ],
    sitemap: 'https://traveljob.com/sitemap.xml',
  };
}
