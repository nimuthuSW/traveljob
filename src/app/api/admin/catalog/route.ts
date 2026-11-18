import { NextRequest, NextResponse } from 'next/server';
import { mkdir, readFile, writeFile } from 'fs/promises';
import path from 'path';
import { TOURS, BLOG_POSTS, Tour, BlogPost } from '@/lib/data';
import {
  HOTELS_CATALOG,
  VEHICLES_CATALOG,
  SPACES_CATALOG,
  EVENTS_CATALOG,
  AURA_DESTINATIONS_CATALOG,
  GALLERY_CATALOG,
  HotelListing,
  VehicleListing,
  SpaceListing,
  EventListing,
  AuraDestinationCard,
  GalleryItem,
} from '@/lib/CatalogListingsData';

export interface CatalogStorePayload {
  tours: Tour[];
  hotels: HotelListing[];
  vehicles: VehicleListing[];
  spaces: SpaceListing[];
  events: EventListing[];
  destinations: AuraDestinationCard[];
  gallery: GalleryItem[];
  blogs: BlogPost[];
  updatedAt: string;
}

const STORE_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(STORE_DIR, 'catalog-store.json');

function getDefaultCatalog(): CatalogStorePayload {
  return {
    tours: TOURS,
    hotels: HOTELS_CATALOG,
    vehicles: VEHICLES_CATALOG,
    spaces: SPACES_CATALOG,
    events: EVENTS_CATALOG,
    destinations: AURA_DESTINATIONS_CATALOG,
    gallery: GALLERY_CATALOG,
    blogs: BLOG_POSTS,
    updatedAt: new Date().toISOString(),
  };
}

async function loadCatalogStore(): Promise<CatalogStorePayload> {
  try {
    const raw = await readFile(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<CatalogStorePayload>;
    const defaults = getDefaultCatalog();
    return {
      tours: Array.isArray(parsed.tours) ? parsed.tours : defaults.tours,
      hotels: Array.isArray(parsed.hotels) ? parsed.hotels : defaults.hotels,
      vehicles: Array.isArray(parsed.vehicles) ? parsed.vehicles : defaults.vehicles,
      spaces: Array.isArray(parsed.spaces) ? parsed.spaces : defaults.spaces,
      events: Array.isArray(parsed.events) ? parsed.events : defaults.events,
      destinations: Array.isArray(parsed.destinations)
        ? parsed.destinations
        : defaults.destinations,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : defaults.gallery,
      blogs: Array.isArray(parsed.blogs) ? parsed.blogs : defaults.blogs,
      updatedAt: parsed.updatedAt || defaults.updatedAt,
    };
  } catch {
    return getDefaultCatalog();
  }
}

async function saveCatalogStore(payload: CatalogStorePayload): Promise<void> {
  await mkdir(STORE_DIR, { recursive: true });
  await writeFile(STORE_FILE, JSON.stringify(payload, null, 2), 'utf-8');
}

export async function GET() {
  const catalog = await loadCatalogStore();
  return NextResponse.json(catalog);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body?.reset === true) {
      const defaults = getDefaultCatalog();
      await saveCatalogStore(defaults);
      return NextResponse.json(defaults);
    }

    const current = await loadCatalogStore();
    const updated: CatalogStorePayload = {
      tours: Array.isArray(body.tours) ? body.tours : current.tours,
      hotels: Array.isArray(body.hotels) ? body.hotels : current.hotels,
      vehicles: Array.isArray(body.vehicles) ? body.vehicles : current.vehicles,
      spaces: Array.isArray(body.spaces) ? body.spaces : current.spaces,
      events: Array.isArray(body.events) ? body.events : current.events,
      destinations: Array.isArray(body.destinations)
        ? body.destinations
        : current.destinations,
      gallery: Array.isArray(body.gallery) ? body.gallery : current.gallery,
      blogs: Array.isArray(body.blogs) ? body.blogs : current.blogs,
      updatedAt: new Date().toISOString(),
    };

    await saveCatalogStore(updated);
    return NextResponse.json(updated);
  } catch (err) {
    console.error('Failed to update catalog store:', err);
    return NextResponse.json(
      { error: 'Failed to save catalog changes.' },
      { status: 500 }
    );
  }
}
