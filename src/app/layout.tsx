import type { Metadata } from 'next';
import './globals.css';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { buildOrganizationSchema } from '@/lib/seo-schema';

export const metadata: Metadata = {
  metadataBase: new URL('https://traveljob.com'),
  title: {
    default: 'TravelJob — Curated Tours, Destination Guides & Bucket-List Expeditions',
    template: '%s | TravelJob',
  },
  description:
    'Your next adventure starts here. TravelJob is your all-in-one hub for curated tours, inspiring travel blogs, and in-depth destination guides. Book with 25% deposit and 0% hidden OTA fees.',
  icons: {
    icon: '/brand/favicon.svg',
  },
  openGraph: {
    title: 'TravelJob — Your Next Adventure Starts Here',
    description:
      'All-in-one hub for curated small-group tours, inspiring travel blogs, and in-depth destination guides.',
    type: 'website',
    siteName: 'TravelJob',
    images: ['/images/hero-highland-train.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgSchema = buildOrganizationSchema();

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </head>
      <body>
        <PreferencesProvider>
          <Header />
          <main style={{ flex: 1 }}>{children}</main>
          <Footer />
        </PreferencesProvider>
      </body>
    </html>
  );
}
