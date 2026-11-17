'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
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
import { BookingRecord } from '@/lib/booking-store';
import { UserAccount, UserRole } from '@/lib/auth-store';
import { usePreferences } from '@/context/PreferencesContext';

type AdminTab =
  | 'OVERVIEW'
  | 'BOOKINGS'
  | 'SCANNER'
  | 'TOURS'
  | 'HOTELS'
  | 'VEHICLES'
  | 'SPACES'
  | 'EVENTS'
  | 'DESTINATIONS'
  | 'GALLERY'
  | 'BLOGS'
  | 'SEO_CMS'
  | 'USERS';

const TAB_TITLES: Record<AdminTab, string> = {
  OVERVIEW: 'Overview',
  BOOKINGS: 'Bookings & Refunds',
  SCANNER: 'Check-In Scanner',
  TOURS: 'Tours Management',
  HOTELS: 'Hotels Management',
  VEHICLES: 'Vehicles Fleet Management',
  SPACES: 'Spaces & Experiences Management',
  EVENTS: 'Events & Festivals Management',
  DESTINATIONS: 'Destinations Management',
  GALLERY: 'Photo Gallery Management',
  BLOGS: 'Blogs & Editorial Management',
  SEO_CMS: 'SEO & Feeds',
  USERS: 'Users & Roles',
};

const PRESET_IMAGES = [
  { label: 'Sigiriya Lion Rock (/images/tour-sigiriya.jpg)', value: '/images/tour-sigiriya.jpg' },
  { label: 'Highland Train Expedition (/images/hero-highland-train.jpg)', value: '/images/hero-highland-train.jpg' },
  { label: 'Coastal Cliffside & Yacht (/images/tour-amalfi.jpg)', value: '/images/tour-amalfi.jpg' },
  { label: 'Kyoto Bamboo & Lanterns (/images/tour-kyoto.jpg)', value: '/images/tour-kyoto.jpg' },
  { label: 'Northern Fjord & Aurora (/images/tour-iceland.jpg)', value: '/images/tour-iceland.jpg' },
  { label: 'Alpine & Glacier Peaks (/images/tour-patagonia.jpg)', value: '/images/tour-patagonia.jpg' },
  { label: 'Desert Luxury Camp (/images/tour-sahara.jpg)', value: '/images/tour-sahara.jpg' },
  { label: 'Editorial Compass & Map (/images/blog-editorial.jpg)', value: '/images/blog-editorial.jpg' },
];

interface AdminImagePickerProps {
  label?: string;
  value: string;
  onChange: (newUrl: string) => void;
  error?: string;
  onNotify?: (notice: { type: 'ok' | 'err'; text: string }) => void;
}

function AdminImagePicker({
  label = 'Cover Image (Upload File or URL) *',
  value,
  onChange,
  error,
  onNotify,
}: AdminImagePickerProps) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onNotify?.({ type: 'err', text: 'Validation error: Please select a valid image file (JPG, PNG, WebP).' });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      onNotify?.({ type: 'err', text: 'Validation error: Image file size must be under 10 MB.' });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.url) {
          onChange(data.url);
          onNotify?.({ type: 'ok', text: `Uploaded image "${file.name}" to ${data.url}` });
          setUploading(false);
          return;
        }
      }
      // Fallback to instant local Data URL preview if server write is unavailable
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onChange(reader.result);
          onNotify?.({ type: 'ok', text: `Loaded image "${file.name}" from device.` });
        }
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onChange(reader.result);
          onNotify?.({ type: 'ok', text: `Loaded image "${file.name}" from device.` });
        }
        setUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="form-group">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
        <label className="form-label" style={{ marginBottom: 0 }}>
          {label}
        </label>
        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            fontSize: '0.74rem',
            fontWeight: 700,
            color: 'var(--color-ocean)',
            background: 'var(--bg-sand-light)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.22rem 0.6rem',
            cursor: uploading ? 'wait' : 'pointer',
          }}
        >
          {uploading ? 'Uploading...' : 'Upload from Computer'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            onChange={handleFileChange}
            disabled={uploading}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '56px 1fr', gap: '0.6rem', alignItems: 'center' }}>
        <div
          style={{
            width: '56px',
            height: '42px',
            borderRadius: '6px',
            overflow: 'hidden',
            border: '1px solid var(--border-subtle)',
            background: '#e2e8f0',
            flexShrink: 0,
          }}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Preview"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          ) : null}
        </div>
        <input
          type="text"
          className={`form-input ${error ? 'input-error' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/uploads/photo.jpg or https://..."
        />
      </div>

      <select
        className="form-select"
        style={{ marginTop: '0.45rem', fontSize: '0.76rem', paddingTop: '0.35rem', paddingBottom: '0.35rem' }}
        value={PRESET_IMAGES.some((p) => p.value === value) ? value : ''}
        onChange={(e) => {
          if (e.target.value) onChange(e.target.value);
        }}
      >
        <option value="">Or choose from built-in media library...</option>
        {PRESET_IMAGES.map((img) => (
          <option key={img.value} value={img.value}>
            {img.label}
          </option>
        ))}
      </select>

      {error && <div className="form-error-msg">{error}</div>}
    </div>
  );
}

export default function AdminBackOfficePage() {
  const { formatPrice, currentUser } = usePreferences();

  const [activeTab, setActiveTab] = useState<AdminTab>('OVERVIEW');
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({
    gmvUsd: 2795.5,
    netCollectedUsd: 1010.13,
    pendingBalanceUsd: 1785.37,
    totalBookingsCount: 2,
    activeBookingsCount: 2,
    occupancyRatePct: 68,
    verifiedUsersCount: 2,
    totalUsersCount: 3,
  });
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);

  // Catalog states for all 8 sections
  const [catalogTours, setCatalogTours] = useState<Tour[]>(TOURS);
  const [catalogHotels, setCatalogHotels] = useState<HotelListing[]>(HOTELS_CATALOG);
  const [catalogVehicles, setCatalogVehicles] = useState<VehicleListing[]>(VEHICLES_CATALOG);
  const [catalogSpaces, setCatalogSpaces] = useState<SpaceListing[]>(SPACES_CATALOG);
  const [catalogEvents, setCatalogEvents] = useState<EventListing[]>(EVENTS_CATALOG);
  const [catalogDestinations, setCatalogDestinations] = useState<AuraDestinationCard[]>(AURA_DESTINATIONS_CATALOG);
  const [catalogGallery, setCatalogGallery] = useState<GalleryItem[]>(GALLERY_CATALOG);
  const [catalogBlogs, setCatalogBlogs] = useState<BlogPost[]>(BLOG_POSTS);

  // Global status / validation banner
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Check-in scanner state & validation
  const [scanInput, setScanInput] = useState('TJ-2026-84920');
  const [scanInputError, setScanInputError] = useState('');
  const [scannedBooking, setScannedBooking] = useState<BookingRecord | null>(null);

  // 1. New Tour Form State
  const [newTourTitle, setNewTourTitle] = useState('');
  const [newTourCountry, setNewTourCountry] = useState('Sri Lanka');
  const [newTourRegion, setNewTourRegion] = useState('Sigiriya, Kandy, Nuwara Eliya, Bentota');
  const [newTourPackageStyle, setNewTourPackageStyle] = useState<
    'Tailor Made' | 'Small Group' | 'Private Chauffeur'
  >('Tailor Made');
  const [newTourSuitableFor, setNewTourSuitableFor] = useState('Family, Couple & Friends');
  const [newTourDays, setNewTourDays] = useState(10);
  const [newTourPrice, setNewTourPrice] = useState(1500);
  const [newTourImage, setNewTourImage] = useState('/images/tour-sigiriya.jpg');
  const [tourErrors, setTourErrors] = useState<Record<string, string>>({});

  // 2. New Hotel Form State
  const [hotelName, setHotelName] = useState('');
  const [hotelCountry, setHotelCountry] = useState('Sri Lanka');
  const [hotelCity, setHotelCity] = useState('Bentota');
  const [hotelStar, setHotelStar] = useState<HotelListing['starRating']>('4.5 Star');
  const [hotelCategory, setHotelCategory] = useState<HotelListing['category']>('Beach Resort');
  const [hotelMealPlan, setHotelMealPlan] = useState<HotelListing['mealPlan']>('Half Board');
  const [hotelRoomType, setHotelRoomType] = useState('Deluxe Ocean View');
  const [hotelPriceUsd, setHotelPriceUsd] = useState(150);
  const [hotelImage, setHotelImage] = useState('/images/tour-sigiriya.jpg');
  const [hotelDesc, setHotelDesc] = useState('');
  const [hotelErrors, setHotelErrors] = useState<Record<string, string>>({});

  // 3. New Vehicle Form State
  const [vehTitle, setVehTitle] = useState('');
  const [vehCountry, setVehCountry] = useState<VehicleListing['country']>('Sri Lanka');
  const [vehExp, setVehExp] = useState<VehicleListing['experienceCategory']>('Land Experience');
  const [vehType, setVehType] = useState<VehicleListing['vehicleType']>('Van');
  const [vehSeats, setVehSeats] = useState(8);
  const [vehLuggage, setVehLuggage] = useState('6 Large Suitcases');
  const [vehPriceUsd, setVehPriceUsd] = useState(90);
  const [vehImage, setVehImage] = useState('/images/hero-highland-train.jpg');
  const [vehDesc, setVehDesc] = useState('');
  const [vehErrors, setVehErrors] = useState<Record<string, string>>({});

  // 4. New Space Form State
  const [spaceTitle, setSpaceTitle] = useState('');
  const [spaceCountry, setSpaceCountry] = useState<SpaceListing['country']>('Sri Lanka');
  const [spaceLocation, setSpaceLocation] = useState('Kandy Heritage Precinct');
  const [spaceType, setSpaceType] = useState<SpaceListing['spaceType']>('Cultural');
  const [spaceDuration, setSpaceDuration] = useState('3 Hours');
  const [spaceCapacity, setSpaceCapacity] = useState('Up to 12 Guests');
  const [spacePriceUsd, setSpacePriceUsd] = useState(75);
  const [spaceImage, setSpaceImage] = useState('/images/tour-sigiriya.jpg');
  const [spaceDesc, setSpaceDesc] = useState('');
  const [spaceErrors, setSpaceErrors] = useState<Record<string, string>>({});

  // 5. New Event Form State
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCountry, setEvtCountry] = useState<EventListing['country']>('Sri Lanka');
  const [evtVenue, setEvtVenue] = useState('Galle Face Heritage Hall, Colombo');
  const [evtType, setEvtType] = useState<EventListing['eventType']>('Festival');
  const [evtTimeMode, setEvtTimeMode] = useState<EventListing['timeMode']>('Annual');
  const [evtStartDate, setEvtStartDate] = useState('2026-12-20');
  const [evtDateLabel, setEvtDateLabel] = useState('December 2026');
  const [evtPriceUsd, setEvtPriceUsd] = useState(65);
  const [evtImage, setEvtImage] = useState('/images/tour-amalfi.jpg');
  const [evtDesc, setEvtDesc] = useState('');
  const [evtErrors, setEvtErrors] = useState<Record<string, string>>({});

  // 6. New Destination Form State
  const [destName, setDestName] = useState('');
  const [destCountry, setDestCountry] = useState('Sri Lanka');
  const [destType, setDestType] = useState<AuraDestinationCard['destinationType']>('Mountain');
  const [destPriceUsd, setDestPriceUsd] = useState(1250);
  const [destHighlights, setDestHighlights] = useState('Nine Arch Bridge, Tea Estates, Waterfalls');
  const [destImage, setDestImage] = useState('/images/hero-highland-train.jpg');
  const [destDesc, setDestDesc] = useState('');
  const [destErrors, setDestErrors] = useState<Record<string, string>>({});

  // 7. New Gallery Item Form State
  const [galTitle, setGalTitle] = useState('');
  const [galCountry, setGalCountry] = useState('Sri Lanka');
  const [galCategory, setGalCategory] = useState<GalleryItem['category']>('Sri Lanka');
  const [galImage, setGalImage] = useState('/images/tour-sigiriya.jpg');
  const [galPhotographer, setGalPhotographer] = useState('Nimuthu Jayasinghe');
  const [galDesc, setGalDesc] = useState('');
  const [galErrors, setGalErrors] = useState<Record<string, string>>({});

  // 8. New Blog Post Form State
  const [blogTitle, setBlogTitle] = useState('');
  const [blogSubtitle, setBlogSubtitle] = useState('');
  const [blogCategory, setBlogCategory] = useState<BlogPost['category']>('Destination Guide');
  const [blogAuthor, setBlogAuthor] = useState('Nimuthu Jayasinghe');
  const [blogReadTime, setBlogReadTime] = useState(6);
  const [blogImage, setBlogImage] = useState('/images/blog-editorial.jpg');
  const [blogErrors, setBlogErrors] = useState<Record<string, string>>({});

  const fetchAdminData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/overview');
      if (res.ok) {
        const data = await res.json();
        if (data.kpis) setKpis(data.kpis);
        if (data.bookings) {
          setBookings(data.bookings);
          const match = data.bookings.find(
            (b: BookingRecord) => b.bookingReference === scanInput.trim().toUpperCase()
          );
          if (match) setScannedBooking(match);
        }
        if (data.users) setUsers(data.users);
      }
    } finally {
      setLoading(false);
    }
  }, [scanInput]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleBookingAction = async (
    action: 'CHECK_IN' | 'SETTLE_BALANCE' | 'REFUND',
    bookingReference: string
  ) => {
    setNotice(null);
    const target = bookings.find((b) => b.bookingReference === bookingReference);
    if (!target) {
      setNotice({ type: 'err', text: `Validation error: Booking ${bookingReference} not found.` });
      return;
    }

    if (action === 'CHECK_IN') {
      if (target.status === 'CANCELLED_REFUNDED') {
        setNotice({
          type: 'err',
          text: `Validation error: Cannot check in ${bookingReference} because it has been refunded.`,
        });
        return;
      }
      if (target.status === 'CHECKED_IN') {
        setNotice({
          type: 'err',
          text: `Validation error: Booking ${bookingReference} is already checked in.`,
        });
        return;
      }
    }

    if (action === 'SETTLE_BALANCE') {
      if (target.status === 'CANCELLED_REFUNDED') {
        setNotice({
          type: 'err',
          text: `Validation error: Cannot collect balance on a refunded booking (${bookingReference}).`,
        });
        return;
      }
      if (target.balanceDueUsd <= 0) {
        setNotice({
          type: 'err',
          text: `Validation error: Booking ${bookingReference} has no pending balance due.`,
        });
        return;
      }
    }

    if (action === 'REFUND' && target.status === 'CANCELLED_REFUNDED') {
      setNotice({
        type: 'err',
        text: `Validation error: Booking ${bookingReference} has already been refunded.`,
      });
      return;
    }

    const res = await fetch('/api/admin/overview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, bookingReference }),
    });
    if (res.ok) {
      await fetchAdminData();
      const labels = {
        CHECK_IN: `Checked in passenger for booking ${bookingReference}.`,
        SETTLE_BALANCE: `Collected remaining balance for booking ${bookingReference}.`,
        REFUND: `Processed full refund for ${bookingReference} and released seats.`,
      };
      setNotice({ type: 'ok', text: labels[action] });
    } else {
      setNotice({ type: 'err', text: `Failed to execute ${action} for ${bookingReference}.` });
    }
  };

  const handleRoleUpdate = async (email: string, role: UserRole) => {
    setNotice(null);
    const targetUser = users.find((u) => u.email === email);
    const superAdminCount = users.filter((u) => u.role === 'SUPER_ADMIN').length;

    if (targetUser?.role === 'SUPER_ADMIN' && role !== 'SUPER_ADMIN' && superAdminCount <= 1) {
      setNotice({
        type: 'err',
        text: 'Validation error: At least one SUPER_ADMIN account must remain active.',
      });
      return;
    }

    const res = await fetch('/api/admin/overview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'UPDATE_ROLE', email, role }),
    });
    if (res.ok) {
      await fetchAdminData();
      setNotice({ type: 'ok', text: `Updated role for ${email} to ${role}.` });
    } else {
      setNotice({ type: 'err', text: `Could not update role for ${email}.` });
    }
  };

  const handleQrLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setScanInputError('');
    setNotice(null);

    const code = scanInput.trim().toUpperCase();
    if (!code) {
      setScanInputError('Please enter a booking reference code.');
      return;
    }
    if (!/^TJ-\d{4}-\d{4,6}$/.test(code)) {
      setScanInputError('Invalid format. Use TJ-YYYY-XXXXX (for example: TJ-2026-84920).');
      return;
    }

    const found = bookings.find((b) => b.bookingReference === code) || null;
    setScannedBooking(found);
    if (!found) {
      setScanInputError(`No booking found matching reference "${code}".`);
    } else {
      setNotice({ type: 'ok', text: `Verified booking reference ${code}.` });
    }
  };

  // 1. Add New Tour Handler
  const handleCreateNewTour = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errors: Record<string, string> = {};

    const cleanTitle = newTourTitle.trim();
    const cleanCountry = newTourCountry.trim();
    const cleanRegion = newTourRegion.trim();
    const cleanSuitable = newTourSuitableFor.trim();
    const cleanImage = newTourImage.trim();

    if (!cleanTitle || cleanTitle.length < 6) {
      errors.title = 'Tour title is required (minimum 6 characters).';
    }

    const slug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (slug && catalogTours.some((t) => t.slug === slug)) {
      errors.title = 'A tour with this title already exists in the catalog.';
    }

    if (!cleanCountry || cleanCountry.length < 2) {
      errors.country = 'Please enter a valid country name.';
    }

    if (!cleanRegion || cleanRegion.length < 3) {
      errors.region = 'Please enter at least one city or region.';
    }

    if (!cleanSuitable || cleanSuitable.length < 3) {
      errors.suitableFor = 'Please specify who this tour is suitable for.';
    }

    if (!Number.isFinite(newTourDays) || newTourDays < 1 || newTourDays > 30) {
      errors.days = 'Duration must be between 1 and 30 days.';
    }

    if (!Number.isFinite(newTourPrice) || newTourPrice < 25 || newTourPrice > 25000) {
      errors.price = 'Price must be between $25 and $25,000 USD.';
    }

    if (!cleanImage) {
      errors.image = 'Please upload an image or provide an image URL.';
    }

    if (Object.keys(errors).length > 0) {
      setTourErrors(errors);
      setNotice({ type: 'err', text: 'Please fix the highlighted validation errors before publishing.' });
      return;
    }

    const parsedCities = cleanRegion
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    setTourErrors({});
    const nights = Math.max(0, newTourDays - 1);
    const created: Tour = {
      ...TOURS[0],
      id: `tour-custom-${Date.now()}`,
      slug,
      title: cleanTitle,
      subtitle: `${newTourDays} Days ${nights > 0 ? `${nights} Nights` : ''} ${newTourPackageStyle} package across ${parsedCities.join(', ')}.`,
      country: cleanCountry,
      region: parsedCities.join(' • '),
      packageStyle: newTourPackageStyle,
      suitableFor: cleanSuitable,
      citiesVisited: parsedCities.length > 0 ? parsedCities : [cleanRegion],
      durationDays: newTourDays,
      durationLabel: nights > 0 ? `${newTourDays} Days ${nights} Nights` : `${newTourDays} Day`,
      basePriceUsd: newTourPrice,
      heroImage: cleanImage,
      featuredBadge: `Verified • ${newTourPackageStyle}`,
    };
    setCatalogTours((prev) => [created, ...prev]);
    setNewTourTitle('');
    setNotice({
      type: 'ok',
      text: `Published new tour package "${created.title}" (${created.citiesVisited?.length || 1} cities) to catalog.`,
    });
  };

  // 2. Add New Hotel Handler
  const handleCreateNewHotel = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!hotelName.trim() || hotelName.trim().length < 4) {
      errs.name = 'Hotel name is required (minimum 4 characters).';
    }
    if (!hotelCountry.trim() || hotelCountry.trim().length < 2) {
      errs.country = 'Country is required.';
    }
    if (!hotelCity.trim() || hotelCity.trim().length < 2) {
      errs.city = 'City is required.';
    }
    if (!hotelRoomType.trim()) {
      errs.roomType = 'Room type is required.';
    }
    if (!Number.isFinite(hotelPriceUsd) || hotelPriceUsd < 15 || hotelPriceUsd > 10000) {
      errs.price = 'Nightly rate must be between $15 and $10,000 USD.';
    }
    if (!hotelImage.trim()) {
      errs.image = 'Please upload a hotel photo or enter an image URL.';
    }
    if (!hotelDesc.trim() || hotelDesc.trim().length < 10) {
      errs.desc = 'Please enter a short property description (at least 10 characters).';
    }

    if (Object.keys(errs).length > 0) {
      setHotelErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted hotel validation errors.' });
      return;
    }

    setHotelErrors({});
    const newHotel: HotelListing = {
      id: `hotel-${Date.now()}`,
      slug: hotelName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: hotelName.trim(),
      country: hotelCountry.trim(),
      city: hotelCity.trim(),
      starRating: hotelStar,
      category: hotelCategory,
      mealPlan: hotelMealPlan,
      pricePerNightUsd: hotelPriceUsd,
      ratingAvg: 4.9,
      reviewCount: 1,
      image: hotelImage.trim(),
      description: hotelDesc.trim(),
      amenities: [hotelMealPlan, 'Free Wi-Fi', 'Airport Transfer'],
      roomType: hotelRoomType.trim(),
    };
    setCatalogHotels((prev) => [newHotel, ...prev]);
    setHotelName('');
    setHotelDesc('');
    setNotice({ type: 'ok', text: `Added hotel "${newHotel.name}" (${newHotel.starRating}) to Hotels inventory.` });
  };

  // 3. Add New Vehicle Handler
  const handleCreateNewVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!vehTitle.trim() || vehTitle.trim().length < 4) {
      errs.title = 'Vehicle title is required (minimum 4 characters).';
    }
    if (!Number.isFinite(vehSeats) || vehSeats < 1 || vehSeats > 65) {
      errs.seats = 'Passenger capacity must be between 1 and 65 seats.';
    }
    if (!vehLuggage.trim()) {
      errs.luggage = 'Luggage capacity is required.';
    }
    if (!Number.isFinite(vehPriceUsd) || vehPriceUsd < 10 || vehPriceUsd > 25000) {
      errs.price = 'Daily rate must be between $10 and $25,000 USD.';
    }
    if (!vehImage.trim()) {
      errs.image = 'Please upload a vehicle photo or enter an image URL.';
    }
    if (!vehDesc.trim() || vehDesc.trim().length < 10) {
      errs.desc = 'Please enter a vehicle description (minimum 10 characters).';
    }

    if (Object.keys(errs).length > 0) {
      setVehErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted vehicle validation errors.' });
      return;
    }

    setVehErrors({});
    const created: VehicleListing = {
      id: `veh-${Date.now()}`,
      slug: vehTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: vehTitle.trim(),
      country: vehCountry,
      experienceCategory: vehExp,
      vehicleType: vehType,
      pricePerDayUsd: vehPriceUsd,
      pricePerDayLkr: vehPriceUsd * 300,
      seats: vehSeats,
      luggageCapacity: vehLuggage.trim(),
      transmission: 'Automatic • Climate Control',
      withChauffeur: true,
      image: vehImage.trim(),
      description: vehDesc.trim(),
      features: ['Chauffeur Included', 'Comprehensive Insurance'],
    };
    setCatalogVehicles((prev) => [created, ...prev]);
    setVehTitle('');
    setVehDesc('');
    setNotice({
      type: 'ok',
      text: `Added vehicle "${created.title}" (${created.experienceCategory} • ${created.vehicleType}) to fleet.`,
    });
  };

  // 4. Add New Space Handler
  const handleCreateNewSpace = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!spaceTitle.trim() || spaceTitle.trim().length < 4) {
      errs.title = 'Space title is required (minimum 4 characters).';
    }
    if (!spaceLocation.trim() || spaceLocation.trim().length < 3) {
      errs.location = 'Location is required.';
    }
    if (!spaceDuration.trim()) {
      errs.duration = 'Duration label is required (e.g., 3 Hours).';
    }
    if (!Number.isFinite(spacePriceUsd) || spacePriceUsd < 5 || spacePriceUsd > 10000) {
      errs.price = 'Session rate must be between $5 and $10,000 USD.';
    }
    if (!spaceImage.trim()) {
      errs.image = 'Please upload a space photo or enter an image URL.';
    }
    if (!spaceDesc.trim() || spaceDesc.trim().length < 10) {
      errs.desc = 'Please enter a space description (minimum 10 characters).';
    }

    if (Object.keys(errs).length > 0) {
      setSpaceErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted space validation errors.' });
      return;
    }

    setSpaceErrors({});
    const expMap: Record<SpaceListing['spaceType'], SpaceListing['experienceLabel']> = {
      Natural: 'Natural Experience',
      Cultural: 'Cultural Experience',
      Food: 'Food Experience',
      Region: 'Region Experience',
      Adventure: 'Adventure Experience',
    };
    const created: SpaceListing = {
      id: `space-${Date.now()}`,
      slug: spaceTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: spaceTitle.trim(),
      country: spaceCountry,
      location: spaceLocation.trim(),
      spaceType,
      experienceLabel: expMap[spaceType],
      pricePerSessionUsd: spacePriceUsd,
      capacityLabel: spaceCapacity.trim() || 'Up to 10 Guests',
      durationHours: spaceDuration.trim(),
      image: spaceImage.trim(),
      description: spaceDesc.trim(),
      highlights: [expMap[spaceType], spaceLocation.trim()],
    };
    setCatalogSpaces((prev) => [created, ...prev]);
    setSpaceTitle('');
    setSpaceDesc('');
    setNotice({
      type: 'ok',
      text: `Added space "${created.title}" (${created.experienceLabel}) to Spaces inventory.`,
    });
  };

  // 5. Add New Event Handler
  const handleCreateNewEvent = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!evtTitle.trim() || evtTitle.trim().length < 4) {
      errs.title = 'Event title is required (minimum 4 characters).';
    }
    if (!evtVenue.trim() || evtVenue.trim().length < 3) {
      errs.venue = 'Venue / city is required.';
    }
    if (!evtStartDate) {
      errs.startDate = 'Event date is required.';
    }
    if (!Number.isFinite(evtPriceUsd) || evtPriceUsd < 5 || evtPriceUsd > 10000) {
      errs.price = 'Ticket price must be between $5 and $10,000 USD.';
    }
    if (!evtImage.trim()) {
      errs.image = 'Please upload an event banner photo or enter an image URL.';
    }
    if (!evtDesc.trim() || evtDesc.trim().length < 10) {
      errs.desc = 'Please enter an event description (minimum 10 characters).';
    }

    if (Object.keys(errs).length > 0) {
      setEvtErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted event validation errors.' });
      return;
    }

    setEvtErrors({});
    const created: EventListing = {
      id: `evt-${Date.now()}`,
      slug: evtTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: evtTitle.trim(),
      country: evtCountry,
      city: evtVenue.trim(),
      eventType: evtType,
      timeMode: evtTimeMode,
      dateLabel: evtDateLabel.trim() || evtStartDate,
      startDate: evtStartDate,
      endDate: evtStartDate,
      priceUsd: evtPriceUsd,
      priceLkr: evtPriceUsd * 300,
      image: evtImage.trim(),
      description: evtDesc.trim(),
      venue: evtVenue.trim(),
    };
    setCatalogEvents((prev) => [created, ...prev]);
    setEvtTitle('');
    setEvtDesc('');
    setNotice({
      type: 'ok',
      text: `Published event "${created.title}" (${created.eventType} • ${created.timeMode}) to Events catalog.`,
    });
  };

  // 6. Add New Destination Handler
  const handleCreateNewDestination = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!destName.trim() || destName.trim().length < 3) {
      errs.name = 'Destination name is required (minimum 3 characters).';
    }
    if (!destCountry.trim() || destCountry.trim().length < 2) {
      errs.country = 'Country name is required.';
    }
    if (!Number.isFinite(destPriceUsd) || destPriceUsd < 50 || destPriceUsd > 25000) {
      errs.price = 'Starting package price must be between $50 and $25,000 USD.';
    }
    if (!destImage.trim()) {
      errs.image = 'Please upload a destination photo or enter an image URL.';
    }
    if (!destDesc.trim() || destDesc.trim().length < 10) {
      errs.desc = 'Destination description is required (minimum 10 characters).';
    }

    if (Object.keys(errs).length > 0) {
      setDestErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted destination validation errors.' });
      return;
    }

    setDestErrors({});
    const created: AuraDestinationCard = {
      id: `dest-${Date.now()}`,
      slug: destName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: destName.trim(),
      country: destCountry.trim(),
      countryFlag: '',
      destinationType: destType,
      startingPriceUsd: destPriceUsd,
      rating: 4.9,
      image: destImage.trim(),
      description: destDesc.trim(),
      highlights: destHighlights
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      linkedGuideSlug: 'sri-lanka-highlands',
    };
    setCatalogDestinations((prev) => [created, ...prev]);
    setDestName('');
    setDestDesc('');
    setNotice({
      type: 'ok',
      text: `Added destination "${created.name}" (${created.destinationType}) to Destinations catalog.`,
    });
  };

  // 7. Add New Gallery Item Handler
  const handleCreateNewGalleryItem = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!galTitle.trim() || galTitle.trim().length < 3) {
      errs.title = 'Photo title is required (minimum 3 characters).';
    }
    if (!galCountry.trim()) {
      errs.country = 'Country / location is required.';
    }
    if (!galImage.trim()) {
      errs.image = 'Please upload a photo or enter an image URL.';
    }
    if (!galDesc.trim() || galDesc.trim().length < 10) {
      errs.desc = 'Photo caption is required (minimum 10 characters).';
    }

    if (Object.keys(errs).length > 0) {
      setGalErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted gallery validation errors.' });
      return;
    }

    setGalErrors({});
    const created: GalleryItem = {
      id: `gal-${Date.now()}`,
      title: galTitle.trim(),
      country: galCountry.trim(),
      category: galCategory,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      image: galImage.trim(),
      description: galDesc.trim(),
      photographer: galPhotographer.trim() || 'Editorial Team',
    };
    setCatalogGallery((prev) => [created, ...prev]);
    setGalTitle('');
    setGalDesc('');
    setNotice({ type: 'ok', text: `Added photo "${created.title}" to Gallery.` });
  };

  // 8. Add New Blog Post Handler
  const handleCreateNewBlog = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!blogTitle.trim() || blogTitle.trim().length < 6) {
      errs.title = 'Blog article title is required (minimum 6 characters).';
    }
    if (!blogSubtitle.trim() || blogSubtitle.trim().length < 12) {
      errs.subtitle = 'Article excerpt / subtitle is required (minimum 12 characters).';
    }
    if (!blogAuthor.trim()) {
      errs.author = 'Author name is required.';
    }
    if (!Number.isFinite(blogReadTime) || blogReadTime < 1 || blogReadTime > 60) {
      errs.readTime = 'Reading time must be between 1 and 60 minutes.';
    }
    if (!blogImage.trim()) {
      errs.image = 'Please upload a cover image or enter an image URL.';
    }

    if (Object.keys(errs).length > 0) {
      setBlogErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted blog validation errors.' });
      return;
    }

    setBlogErrors({});
    const created: BlogPost = {
      ...BLOG_POSTS[0],
      id: `blog-${Date.now()}`,
      slug: blogTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: blogTitle.trim(),
      subtitle: blogSubtitle.trim(),
      category: blogCategory,
      heroImage: blogImage.trim(),
      author: {
        name: blogAuthor.trim(),
        role: 'Destination Specialist',
        credentials: 'Verified Field Dispatch',
      },
      publishedAt: new Date().toISOString().slice(0, 10),
      lastVerifiedAt: new Date().toISOString().slice(0, 10),
      readingTimeMinutes: blogReadTime,
    };
    setCatalogBlogs((prev) => [created, ...prev]);
    setBlogTitle('');
    setBlogSubtitle('');
    setNotice({ type: 'ok', text: `Published blog article "${created.title}" to Blogs.` });
  };

  const handleExportManifestCsv = () => {
    if (bookings.length === 0) {
      setNotice({ type: 'err', text: 'Validation error: No bookings available to export.' });
      return;
    }
    const headers = [
      'Reference',
      'Status',
      'Tour',
      'Date',
      'Guest',
      'Email',
      'Phone',
      'Adults',
      'Children',
      'Gateway',
      'TotalUSD',
      'PaidUSD',
      'BalanceUSD',
    ];
    const rows = bookings.map((b) => [
      b.bookingReference,
      b.status,
      `"${b.tourTitle}"`,
      b.startDate,
      `"${b.leadTraveler.fullName}"`,
      b.leadTraveler.email,
      `"${b.leadTraveler.phone}"`,
      b.adults,
      b.children,
      b.paymentGateway,
      b.totalUsd,
      b.amountPaidUsd,
      b.balanceDueUsd,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `traveljob-bookings.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ type: 'ok', text: `Exported ${bookings.length} bookings to traveljob-bookings.csv.` });
  };

  const cellStyle: React.CSSProperties = {
    padding: '0.75rem 1rem',
    borderBottom: '1px solid var(--border-subtle)',
    fontSize: '0.84rem',
    textAlign: 'left',
  };

  const thStyle: React.CSSProperties = {
    ...cellStyle,
    fontSize: '0.74rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-muted)',
    background: 'var(--bg-canvas)',
  };

  return (
    <div className="admin-desktop-shell">
      {/* LEFT SIDEBAR */}
      <aside className="admin-sidebar" aria-label="Admin Navigation">
        <div className="admin-sidebar-brand">
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#fff' }}>
              TravelJob <span style={{ color: 'var(--color-sand)', fontWeight: 600 }}>Admin</span>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                color: 'rgba(248,250,252,0.5)',
                marginTop: '0.15rem',
              }}
            >
              /ops-console-tj9x8k
            </div>
          </div>
        </div>

        <nav className="admin-sidebar-nav" role="tablist" aria-label="Admin Sections" style={{ overflowY: 'auto' }}>
          <div
            style={{
              fontSize: '0.66rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'rgba(248,250,252,0.42)',
              padding: '0.35rem 0.75rem 0.15rem',
            }}
          >
            Operations
          </div>
          {(
            [
              { id: 'OVERVIEW', label: 'Overview', count: null },
              { id: 'BOOKINGS', label: 'Bookings', count: bookings.length },
              { id: 'SCANNER', label: 'Check-In Scanner', count: null },
            ] as { id: AdminTab; label: string; count: number | null }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              id={`admin-tab-${item.id.toLowerCase()}`}
              role="tab"
              aria-selected={activeTab === item.id}
              className={`admin-sidebar-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setNotice(null);
              }}
            >
              <span>{item.label}</span>
              {item.count !== null && <span className="admin-sidebar-badge">{item.count}</span>}
            </button>
          ))}

          <div
            style={{
              fontSize: '0.66rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'rgba(248,250,252,0.42)',
              padding: '0.75rem 0.75rem 0.15rem',
            }}
          >
            Catalog Listings
          </div>
          {(
            [
              { id: 'TOURS', label: 'Tours', count: catalogTours.length },
              { id: 'HOTELS', label: 'Hotels', count: catalogHotels.length },
              { id: 'VEHICLES', label: 'Vehicles', count: catalogVehicles.length },
              { id: 'SPACES', label: 'Spaces', count: catalogSpaces.length },
              { id: 'EVENTS', label: 'Events', count: catalogEvents.length },
              { id: 'DESTINATIONS', label: 'Destinations', count: catalogDestinations.length },
              { id: 'GALLERY', label: 'Gallery', count: catalogGallery.length },
              { id: 'BLOGS', label: 'Blogs', count: catalogBlogs.length },
            ] as { id: AdminTab; label: string; count: number | null }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              id={`admin-tab-${item.id.toLowerCase()}`}
              role="tab"
              aria-selected={activeTab === item.id}
              className={`admin-sidebar-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setNotice(null);
              }}
            >
              <span>{item.label}</span>
              {item.count !== null && <span className="admin-sidebar-badge">{item.count}</span>}
            </button>
          ))}

          <div
            style={{
              fontSize: '0.66rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'rgba(248,250,252,0.42)',
              padding: '0.75rem 0.75rem 0.15rem',
            }}
          >
            System
          </div>
          {(
            [
              { id: 'SEO_CMS', label: 'SEO & Feeds', count: null },
              { id: 'USERS', label: 'Users & Roles', count: users.length },
            ] as { id: AdminTab; label: string; count: number | null }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              id={`admin-tab-${item.id.toLowerCase()}`}
              role="tab"
              aria-selected={activeTab === item.id}
              className={`admin-sidebar-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setNotice(null);
              }}
            >
              <span>{item.label}</span>
              {item.count !== null && <span className="admin-sidebar-badge">{item.count}</span>}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div
            style={{
              padding: '0.6rem 0.7rem',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.76rem',
            }}
          >
            <div style={{ fontWeight: 700, color: '#fff' }}>
              {currentUser?.fullName || 'Nimuthu Jayasinghe'}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'rgba(248,250,252,0.6)' }}>
              {currentUser?.role || 'SUPER_ADMIN'}
            </div>
          </div>

          <button
            type="button"
            id="admin-copy-secret-url-btn"
            className="btn btn-outline btn-sm"
            style={{
              width: '100%',
              borderColor: 'rgba(255,255,255,0.18)',
              color: '#fff',
              background: 'transparent',
              fontSize: '0.76rem',
            }}
            onClick={() => {
              if (typeof window !== 'undefined' && navigator.clipboard) {
                navigator.clipboard.writeText(`${window.location.origin}/ops-console-tj9x8k`);
                setNotice({ type: 'ok', text: 'Copied secret admin URL to clipboard.' });
              }
            }}
          >
            Copy Secret URL
          </button>

          <Link
            href="/"
            className="btn btn-outline btn-sm"
            style={{
              width: '100%',
              borderColor: 'rgba(255,255,255,0.18)',
              color: 'rgba(248,250,252,0.8)',
              background: 'transparent',
              fontSize: '0.76rem',
              textAlign: 'center',
            }}
          >
            Public Website
          </Link>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="admin-main-workspace">
        <header className="admin-desktop-topbar">
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{TAB_TITLES[activeTab]}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <button
              type="button"
              id="admin-export-csv-btn"
              className="btn btn-outline btn-sm"
              onClick={handleExportManifestCsv}
            >
              Export CSV
            </button>
          </div>
        </header>

        <div className="admin-desktop-canvas">
          {notice && (
            <div
              role="status"
              style={{
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '1.25rem',
                fontSize: '0.84rem',
                fontWeight: 600,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: notice.type === 'ok' ? 'var(--color-pine-soft)' : 'rgba(255,107,74,0.12)',
                color: notice.type === 'ok' ? 'var(--color-pine)' : 'var(--color-coral-hover)',
                border: `1px solid ${
                  notice.type === 'ok' ? 'rgba(27,67,50,0.25)' : 'rgba(255,107,74,0.35)'
                }`,
              }}
            >
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 700,
                  color: 'inherit',
                }}
              >
                Dismiss
              </button>
            </div>
          )}

          {loading ? (
            <div style={{ padding: '2rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Loading data...
            </div>
          ) : (
            <>
              {/* 1. OVERVIEW */}
              {activeTab === 'OVERVIEW' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: '1rem',
                    }}
                  >
                    <div
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.15rem',
                      }}
                    >
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                        Gross Booking Value
                      </div>
                      <div className="price-num" style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.3rem' }}>
                        {formatPrice(kpis.gmvUsd)}
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.15rem',
                      }}
                    >
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                        Net Collected
                      </div>
                      <div
                        className="price-num"
                        style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.3rem', color: 'var(--color-pine)' }}
                      >
                        {formatPrice(kpis.netCollectedUsd)}
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.15rem',
                      }}
                    >
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                        Pending Balances
                      </div>
                      <div
                        className="price-num"
                        style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.3rem', color: 'var(--color-ocean)' }}
                      >
                        {formatPrice(kpis.pendingBalanceUsd)}
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.15rem',
                      }}
                    >
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                        Active Bookings
                      </div>
                      <div className="price-num" style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.3rem' }}>
                        {kpis.activeBookingsCount} / {kpis.totalBookingsCount}
                      </div>
                    </div>
                  </div>

                  {/* Quick Catalog Inventory Summary Bar */}
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.25rem',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.85rem' }}>
                      Catalog Inventory Summary (Click any section to add or manage items)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                      {(
                        [
                          { id: 'TOURS', label: 'Tours', count: catalogTours.length },
                          { id: 'HOTELS', label: 'Hotels', count: catalogHotels.length },
                          { id: 'VEHICLES', label: 'Vehicles', count: catalogVehicles.length },
                          { id: 'SPACES', label: 'Spaces', count: catalogSpaces.length },
                          { id: 'EVENTS', label: 'Events', count: catalogEvents.length },
                          { id: 'DESTINATIONS', label: 'Destinations', count: catalogDestinations.length },
                          { id: 'GALLERY', label: 'Gallery Photos', count: catalogGallery.length },
                          { id: 'BLOGS', label: 'Blogs', count: catalogBlogs.length },
                        ] as { id: AdminTab; label: string; count: number }[]
                      ).map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setActiveTab(cat.id)}
                          style={{
                            padding: '0.75rem 0.9rem',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-strong)',
                            background: 'var(--bg-canvas)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            cursor: 'pointer',
                            fontSize: '0.84rem',
                            fontWeight: 600,
                          }}
                        >
                          <span>{cat.label}</span>
                          <span className="price-num" style={{ fontWeight: 800, color: 'var(--color-ocean)' }}>
                            {cat.count}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        padding: '0.9rem 1rem',
                        borderBottom: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>Recent Bookings</span>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setActiveTab('BOOKINGS')}
                      >
                        View All
                      </button>
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Reference</th>
                          <th style={thStyle}>Guest</th>
                          <th style={thStyle}>Tour</th>
                          <th style={thStyle}>Departure</th>
                          <th style={thStyle}>Paid</th>
                          <th style={thStyle}>Balance</th>
                          <th style={thStyle}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b) => (
                          <tr key={b.bookingReference}>
                            <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                              {b.bookingReference}
                            </td>
                            <td style={cellStyle}>{b.leadTraveler.fullName}</td>
                            <td style={cellStyle}>{b.tourTitle}</td>
                            <td style={cellStyle}>{b.startDate}</td>
                            <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)' }}>
                              {formatPrice(b.amountPaidUsd)}
                            </td>
                            <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)' }}>
                              {formatPrice(b.balanceDueUsd)}
                            </td>
                            <td style={cellStyle}>
                              <span
                                style={{
                                  fontSize: '0.74rem',
                                  fontWeight: 700,
                                  color:
                                    b.status === 'CANCELLED_REFUNDED'
                                      ? 'var(--color-coral)'
                                      : 'var(--color-pine)',
                                }}
                              >
                                {b.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 2. BOOKINGS & REFUNDS */}
              {activeTab === 'BOOKINGS' && (
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                  }}
                >
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>Reference</th>
                        <th style={thStyle}>Guest</th>
                        <th style={thStyle}>Tour &amp; Date</th>
                        <th style={thStyle}>Paid</th>
                        <th style={thStyle}>Balance</th>
                        <th style={thStyle}>Status</th>
                        <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.bookingReference}>
                          <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                            <Link
                              href={`/bookings/${b.bookingReference}`}
                              style={{ color: 'var(--color-ocean)' }}
                            >
                              {b.bookingReference}
                            </Link>
                          </td>
                          <td style={cellStyle}>
                            <div style={{ fontWeight: 600 }}>{b.leadTraveler.fullName}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              {b.leadTraveler.email}
                            </div>
                          </td>
                          <td style={cellStyle}>
                            <div>{b.tourTitle}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              {b.startDate} • {b.adults}A {b.children > 0 ? `${b.children}C` : ''}
                            </div>
                          </td>
                          <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)' }}>
                            {formatPrice(b.amountPaidUsd)}
                          </td>
                          <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)' }}>
                            {formatPrice(b.balanceDueUsd)}
                          </td>
                          <td style={cellStyle}>
                            <span
                              style={{
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                color:
                                  b.status === 'CANCELLED_REFUNDED'
                                    ? 'var(--color-coral)'
                                    : 'var(--color-pine)',
                              }}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td style={{ ...cellStyle, textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                              {b.status !== 'CHECKED_IN' && b.status !== 'CANCELLED_REFUNDED' && (
                                <button
                                  type="button"
                                  className="btn btn-ocean btn-sm"
                                  style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }}
                                  onClick={() => handleBookingAction('CHECK_IN', b.bookingReference)}
                                >
                                  Check In
                                </button>
                              )}
                              {b.balanceDueUsd > 0 && b.status !== 'CANCELLED_REFUNDED' && (
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }}
                                  onClick={() =>
                                    handleBookingAction('SETTLE_BALANCE', b.bookingReference)
                                  }
                                >
                                  Collect Balance
                                </button>
                              )}
                              {b.status !== 'CANCELLED_REFUNDED' && (
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  style={{
                                    padding: '0.3rem 0.65rem',
                                    fontSize: '0.75rem',
                                    color: 'var(--color-coral)',
                                    borderColor: 'rgba(255,107,74,0.35)',
                                  }}
                                  onClick={() => handleBookingAction('REFUND', b.bookingReference)}
                                >
                                  Refund
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* 3. CHECK-IN SCANNER */}
              {activeTab === 'SCANNER' && (
                <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '1.5rem' }}>
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                      Verify E-Voucher Reference
                    </h2>
                    <form onSubmit={handleQrLookup} noValidate>
                      <div className="form-group">
                        <label htmlFor="admin-qr-input" className="form-label">
                          Booking Reference
                        </label>
                        <input
                          id="admin-qr-input"
                          type="text"
                          className={`form-input ${scanInputError ? 'input-error' : ''}`}
                          value={scanInput}
                          onChange={(e) => {
                            setScanInput(e.target.value);
                            if (scanInputError) setScanInputError('');
                          }}
                          placeholder="TJ-2026-84920"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        />
                        {scanInputError && <div className="form-error-msg">{scanInputError}</div>}
                      </div>
                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        Lookup Booking
                      </button>
                    </form>
                  </div>

                  {scannedBooking && (
                    <div
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '1rem',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.78rem',
                            color: 'var(--color-ocean)',
                            fontWeight: 700,
                          }}
                        >
                          {scannedBooking.bookingReference} • {scannedBooking.status}
                        </div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '0.25rem' }}>
                          {scannedBooking.leadTraveler.fullName} ({scannedBooking.adults} Adults)
                        </h3>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                          {scannedBooking.tourTitle} • Departure: {scannedBooking.startDate}
                        </p>
                      </div>

                      {scannedBooking.status !== 'CHECKED_IN' &&
                      scannedBooking.status !== 'CANCELLED_REFUNDED' ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            handleBookingAction('CHECK_IN', scannedBooking.bookingReference)
                          }
                        >
                          Confirm Boarding Check-In
                        </button>
                      ) : (
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-pine)' }}>
                          Status: {scannedBooking.status}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 4. TOURS MANAGEMENT */}
              {activeTab === 'TOURS' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 370px', gap: '1.5rem', alignItems: 'start' }}>
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Tour Package</th>
                          <th style={thStyle}>Type &amp; Cities</th>
                          <th style={thStyle}>Duration</th>
                          <th style={thStyle}>Starting Price</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogTours.map((t) => {
                          const citiesCount = t.citiesVisited?.length || t.itinerary.length;
                          return (
                            <tr key={t.id}>
                              <td style={{ ...cellStyle, fontWeight: 600 }}>
                                <Link href={`/tours/${t.slug}`} style={{ color: 'var(--color-ocean)' }}>
                                  {t.title}
                                </Link>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 400 }}>
                                  {t.country} • Suitable for: {t.suitableFor || 'Family, Couple & Friends'}
                                </div>
                              </td>
                              <td style={cellStyle}>
                                <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>
                                  {t.packageStyle || 'Tailor Made'}
                                </div>
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                  {citiesCount} Cities
                                </div>
                              </td>
                              <td style={cellStyle}>{t.durationLabel}</td>
                              <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                                {formatPrice(t.basePriceUsd)}
                              </td>
                              <td style={{ ...cellStyle, textAlign: 'right' }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                  onClick={() => {
                                    setCatalogTours((prev) => prev.filter((item) => item.id !== t.id));
                                    setNotice({ type: 'ok', text: `Removed tour "${t.title}".` });
                                  }}
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '1rem' }}>
                      Add New Tour Package
                    </h2>
                    <form onSubmit={handleCreateNewTour} noValidate>
                      <div className="form-group">
                        <label className="form-label">Package Title *</label>
                        <input
                          type="text"
                          className={`form-input ${tourErrors.title ? 'input-error' : ''}`}
                          value={newTourTitle}
                          onChange={(e) => {
                            setNewTourTitle(e.target.value);
                            if (tourErrors.title) setTourErrors((p) => ({ ...p, title: '' }));
                          }}
                          placeholder="e.g. Sri Lanka 8 Days - Rhythms of Ceylon"
                        />
                        {tourErrors.title && <div className="form-error-msg">{tourErrors.title}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Country *</label>
                          <input
                            type="text"
                            className={`form-input ${tourErrors.country ? 'input-error' : ''}`}
                            value={newTourCountry}
                            onChange={(e) => {
                              setNewTourCountry(e.target.value);
                              if (tourErrors.country) setTourErrors((p) => ({ ...p, country: '' }));
                            }}
                          />
                          {tourErrors.country && <div className="form-error-msg">{tourErrors.country}</div>}
                        </div>

                        <div className="form-group">
                          <label className="form-label">Type of Tour</label>
                          <select
                            className="form-select"
                            value={newTourPackageStyle}
                            onChange={(e) =>
                              setNewTourPackageStyle(
                                e.target.value as 'Tailor Made' | 'Small Group' | 'Private Chauffeur'
                              )
                            }
                          >
                            <option value="Tailor Made">Tailor Made</option>
                            <option value="Small Group">Small Group</option>
                            <option value="Private Chauffeur">Private Chauffeur</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Suitable For *</label>
                        <input
                          type="text"
                          className={`form-input ${tourErrors.suitableFor ? 'input-error' : ''}`}
                          value={newTourSuitableFor}
                          onChange={(e) => {
                            setNewTourSuitableFor(e.target.value);
                            if (tourErrors.suitableFor) setTourErrors((p) => ({ ...p, suitableFor: '' }));
                          }}
                          placeholder="Family, Couple & Friends"
                        />
                        {tourErrors.suitableFor && <div className="form-error-msg">{tourErrors.suitableFor}</div>}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Cities Visited (Comma-Separated) *</label>
                        <input
                          type="text"
                          className={`form-input ${tourErrors.region ? 'input-error' : ''}`}
                          value={newTourRegion}
                          onChange={(e) => {
                            setNewTourRegion(e.target.value);
                            if (tourErrors.region) setTourErrors((p) => ({ ...p, region: '' }));
                          }}
                          placeholder="Negombo, Sigiriya, Kandy, Nuwara Eliya, Bentota"
                        />
                        {tourErrors.region && <div className="form-error-msg">{tourErrors.region}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Days (1–30) *</label>
                          <input
                            type="number"
                            className={`form-input ${tourErrors.days ? 'input-error' : ''}`}
                            value={newTourDays}
                            onChange={(e) => {
                              setNewTourDays(Number(e.target.value));
                              if (tourErrors.days) setTourErrors((p) => ({ ...p, days: '' }));
                            }}
                          />
                          {tourErrors.days && <div className="form-error-msg">{tourErrors.days}</div>}
                        </div>
                        <div className="form-group">
                          <label className="form-label">Starting At (USD) *</label>
                          <input
                            type="number"
                            className={`form-input ${tourErrors.price ? 'input-error' : ''}`}
                            value={newTourPrice}
                            onChange={(e) => {
                              setNewTourPrice(Number(e.target.value));
                              if (tourErrors.price) setTourErrors((p) => ({ ...p, price: '' }));
                            }}
                          />
                          {tourErrors.price && <div className="form-error-msg">{tourErrors.price}</div>}
                        </div>
                      </div>

                      <AdminImagePicker
                        label="Tour Cover Image *"
                        value={newTourImage}
                        onChange={(url) => {
                          setNewTourImage(url);
                          if (tourErrors.image) setTourErrors((p) => ({ ...p, image: '' }));
                        }}
                        error={tourErrors.image}
                        onNotify={setNotice}
                      />

                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        Publish Tour Package
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 5. HOTELS MANAGEMENT */}
              {activeTab === 'HOTELS' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 370px', gap: '1.5rem', alignItems: 'start' }}>
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Hotel / Resort</th>
                          <th style={thStyle}>Location</th>
                          <th style={thStyle}>Rating &amp; Category</th>
                          <th style={thStyle}>Meal Plan</th>
                          <th style={thStyle}>Rate / Night</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogHotels.map((h) => (
                          <tr key={h.id}>
                            <td style={{ ...cellStyle, fontWeight: 600 }}>
                              <div>{h.name}</div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 400 }}>
                                {h.roomType}
                              </div>
                            </td>
                            <td style={cellStyle}>
                              {h.city}, {h.country}
                            </td>
                            <td style={cellStyle}>
                              <div style={{ fontWeight: 600 }}>{h.starRating}</div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{h.category}</div>
                            </td>
                            <td style={cellStyle}>{h.mealPlan}</td>
                            <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                              {formatPrice(h.pricePerNightUsd)}
                            </td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                onClick={() => {
                                  setCatalogHotels((prev) => prev.filter((item) => item.id !== h.id));
                                  setNotice({ type: 'ok', text: `Removed hotel "${h.name}".` });
                                }}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '1rem' }}>
                      Add New Hotel
                    </h2>
                    <form onSubmit={handleCreateNewHotel} noValidate>
                      <div className="form-group">
                        <label className="form-label">Hotel Name *</label>
                        <input
                          type="text"
                          className={`form-input ${hotelErrors.name ? 'input-error' : ''}`}
                          value={hotelName}
                          onChange={(e) => {
                            setHotelName(e.target.value);
                            if (hotelErrors.name) setHotelErrors((p) => ({ ...p, name: '' }));
                          }}
                          placeholder="e.g. Heritance Tea Factory"
                        />
                        {hotelErrors.name && <div className="form-error-msg">{hotelErrors.name}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Country *</label>
                          <input
                            type="text"
                            className={`form-input ${hotelErrors.country ? 'input-error' : ''}`}
                            value={hotelCountry}
                            onChange={(e) => {
                              setHotelCountry(e.target.value);
                              if (hotelErrors.country) setHotelErrors((p) => ({ ...p, country: '' }));
                            }}
                          />
                          {hotelErrors.country && <div className="form-error-msg">{hotelErrors.country}</div>}
                        </div>
                        <div className="form-group">
                          <label className="form-label">City *</label>
                          <input
                            type="text"
                            className={`form-input ${hotelErrors.city ? 'input-error' : ''}`}
                            value={hotelCity}
                            onChange={(e) => {
                              setHotelCity(e.target.value);
                              if (hotelErrors.city) setHotelErrors((p) => ({ ...p, city: '' }));
                            }}
                          />
                          {hotelErrors.city && <div className="form-error-msg">{hotelErrors.city}</div>}
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Star Rating</label>
                          <select
                            className="form-select"
                            value={hotelStar}
                            onChange={(e) => setHotelStar(e.target.value as HotelListing['starRating'])}
                          >
                            <option value="5 Star">5 Star</option>
                            <option value="4.5 Star">4.5 Star</option>
                            <option value="4 Star">4 Star</option>
                            <option value="Boutique Villa">Boutique Villa</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Meal Plan</label>
                          <select
                            className="form-select"
                            value={hotelMealPlan}
                            onChange={(e) => setHotelMealPlan(e.target.value as HotelListing['mealPlan'])}
                          >
                            <option value="Half Board">Half Board</option>
                            <option value="Full Board">Full Board</option>
                            <option value="All Inclusive">All Inclusive</option>
                            <option value="Bed & Breakfast">Bed &amp; Breakfast</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Property Category</label>
                        <select
                          className="form-select"
                          value={hotelCategory}
                          onChange={(e) => setHotelCategory(e.target.value as HotelListing['category'])}
                        >
                          <option value="Beach Resort">Beach Resort</option>
                          <option value="Mountain Tea Bungalow">Mountain Tea Bungalow</option>
                          <option value="Jungle Eco-Lodge">Jungle Eco-Lodge</option>
                          <option value="City Luxury">City Luxury</option>
                          <option value="Overwater Villa">Overwater Villa</option>
                        </select>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Room Type *</label>
                          <input
                            type="text"
                            className={`form-input ${hotelErrors.roomType ? 'input-error' : ''}`}
                            value={hotelRoomType}
                            onChange={(e) => {
                              setHotelRoomType(e.target.value);
                              if (hotelErrors.roomType) setHotelErrors((p) => ({ ...p, roomType: '' }));
                            }}
                          />
                          {hotelErrors.roomType && <div className="form-error-msg">{hotelErrors.roomType}</div>}
                        </div>
                        <div className="form-group">
                          <label className="form-label">Nightly Rate (USD) *</label>
                          <input
                            type="number"
                            className={`form-input ${hotelErrors.price ? 'input-error' : ''}`}
                            value={hotelPriceUsd}
                            onChange={(e) => {
                              setHotelPriceUsd(Number(e.target.value));
                              if (hotelErrors.price) setHotelErrors((p) => ({ ...p, price: '' }));
                            }}
                          />
                          {hotelErrors.price && <div className="form-error-msg">{hotelErrors.price}</div>}
                        </div>
                      </div>

                      <AdminImagePicker
                        label="Hotel Photo *"
                        value={hotelImage}
                        onChange={(url) => {
                          setHotelImage(url);
                          if (hotelErrors.image) setHotelErrors((p) => ({ ...p, image: '' }));
                        }}
                        error={hotelErrors.image}
                        onNotify={setNotice}
                      />

                      <div className="form-group">
                        <label className="form-label">Description *</label>
                        <textarea
                          rows={2}
                          className={`form-textarea ${hotelErrors.desc ? 'input-error' : ''}`}
                          value={hotelDesc}
                          onChange={(e) => {
                            setHotelDesc(e.target.value);
                            if (hotelErrors.desc) setHotelErrors((p) => ({ ...p, desc: '' }));
                          }}
                          placeholder="Describe hotel highlights and location..."
                        />
                        {hotelErrors.desc && <div className="form-error-msg">{hotelErrors.desc}</div>}
                      </div>

                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        Publish Hotel
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 6. VEHICLES MANAGEMENT */}
              {activeTab === 'VEHICLES' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 370px', gap: '1.5rem', alignItems: 'start' }}>
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Vehicle</th>
                          <th style={thStyle}>Country</th>
                          <th style={thStyle}>Experience &amp; Type</th>
                          <th style={thStyle}>Capacity</th>
                          <th style={thStyle}>Rate / Day</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogVehicles.map((v) => (
                          <tr key={v.id}>
                            <td style={{ ...cellStyle, fontWeight: 600 }}>{v.title}</td>
                            <td style={cellStyle}>{v.country}</td>
                            <td style={cellStyle}>
                              <div style={{ fontWeight: 600 }}>{v.experienceCategory}</div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{v.vehicleType}</div>
                            </td>
                            <td style={cellStyle}>
                              {v.seats} Seats • {v.luggageCapacity}
                            </td>
                            <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                              {formatPrice(v.pricePerDayUsd)}
                            </td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                onClick={() => {
                                  setCatalogVehicles((prev) => prev.filter((item) => item.id !== v.id));
                                  setNotice({ type: 'ok', text: `Removed vehicle "${v.title}".` });
                                }}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '1rem' }}>
                      Add New Vehicle
                    </h2>
                    <form onSubmit={handleCreateNewVehicle} noValidate>
                      <div className="form-group">
                        <label className="form-label">Vehicle Title *</label>
                        <input
                          type="text"
                          className={`form-input ${vehErrors.title ? 'input-error' : ''}`}
                          value={vehTitle}
                          onChange={(e) => {
                            setVehTitle(e.target.value);
                            if (vehErrors.title) setVehErrors((p) => ({ ...p, title: '' }));
                          }}
                          placeholder="e.g. Toyota Prado TX-L SUV"
                        />
                        {vehErrors.title && <div className="form-error-msg">{vehErrors.title}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Country</label>
                          <select
                            className="form-select"
                            value={vehCountry}
                            onChange={(e) => setVehCountry(e.target.value as VehicleListing['country'])}
                          >
                            <option value="Sri Lanka">Sri Lanka</option>
                            <option value="Maldives">Maldives</option>
                            <option value="Thailand">Thailand</option>
                            <option value="UAE">UAE</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Vehicle Type</label>
                          <select
                            className="form-select"
                            value={vehType}
                            onChange={(e) => setVehType(e.target.value as VehicleListing['vehicleType'])}
                          >
                            <option value="Car">Car</option>
                            <option value="Van">Van</option>
                            <option value="Bus">Bus</option>
                            <option value="Boat">Boat</option>
                            <option value="Helicopter">Helicopter</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Experience Category</label>
                        <select
                          className="form-select"
                          value={vehExp}
                          onChange={(e) => setVehExp(e.target.value as VehicleListing['experienceCategory'])}
                        >
                          <option value="Land Experience">Land Experience</option>
                          <option value="Water Experience">Water Experience</option>
                          <option value="Air Experience">Air Experience</option>
                        </select>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Seats *</label>
                          <input
                            type="number"
                            className={`form-input ${vehErrors.seats ? 'input-error' : ''}`}
                            value={vehSeats}
                            onChange={(e) => {
                              setVehSeats(Number(e.target.value));
                              if (vehErrors.seats) setVehErrors((p) => ({ ...p, seats: '' }));
                            }}
                          />
                          {vehErrors.seats && <div className="form-error-msg">{vehErrors.seats}</div>}
                        </div>
                        <div className="form-group">
                          <label className="form-label">Daily Rate (USD) *</label>
                          <input
                            type="number"
                            className={`form-input ${vehErrors.price ? 'input-error' : ''}`}
                            value={vehPriceUsd}
                            onChange={(e) => {
                              setVehPriceUsd(Number(e.target.value));
                              if (vehErrors.price) setVehErrors((p) => ({ ...p, price: '' }));
                            }}
                          />
                          {vehErrors.price && <div className="form-error-msg">{vehErrors.price}</div>}
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Luggage Capacity *</label>
                        <input
                          type="text"
                          className={`form-input ${vehErrors.luggage ? 'input-error' : ''}`}
                          value={vehLuggage}
                          onChange={(e) => {
                            setVehLuggage(e.target.value);
                            if (vehErrors.luggage) setVehErrors((p) => ({ ...p, luggage: '' }));
                          }}
                        />
                        {vehErrors.luggage && <div className="form-error-msg">{vehErrors.luggage}</div>}
                      </div>

                      <AdminImagePicker
                        label="Vehicle Photo *"
                        value={vehImage}
                        onChange={(url) => {
                          setVehImage(url);
                          if (vehErrors.image) setVehErrors((p) => ({ ...p, image: '' }));
                        }}
                        error={vehErrors.image}
                        onNotify={setNotice}
                      />

                      <div className="form-group">
                        <label className="form-label">Description *</label>
                        <textarea
                          rows={2}
                          className={`form-textarea ${vehErrors.desc ? 'input-error' : ''}`}
                          value={vehDesc}
                          onChange={(e) => {
                            setVehDesc(e.target.value);
                            if (vehErrors.desc) setVehErrors((p) => ({ ...p, desc: '' }));
                          }}
                          placeholder="Explore your destination with our premium transport services..."
                        />
                        {vehErrors.desc && <div className="form-error-msg">{vehErrors.desc}</div>}
                      </div>

                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        Publish Vehicle
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 7. SPACES MANAGEMENT */}
              {activeTab === 'SPACES' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 370px', gap: '1.5rem', alignItems: 'start' }}>
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Space Title</th>
                          <th style={thStyle}>Country &amp; Location</th>
                          <th style={thStyle}>Space Type</th>
                          <th style={thStyle}>Duration</th>
                          <th style={thStyle}>Rate</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogSpaces.map((sp) => (
                          <tr key={sp.id}>
                            <td style={{ ...cellStyle, fontWeight: 600 }}>{sp.title}</td>
                            <td style={cellStyle}>
                              <div>{sp.country}</div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{sp.location}</div>
                            </td>
                            <td style={cellStyle}>{sp.experienceLabel}</td>
                            <td style={cellStyle}>{sp.durationHours}</td>
                            <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                              {formatPrice(sp.pricePerSessionUsd)}
                            </td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                onClick={() => {
                                  setCatalogSpaces((prev) => prev.filter((item) => item.id !== sp.id));
                                  setNotice({ type: 'ok', text: `Removed space "${sp.title}".` });
                                }}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '1rem' }}>
                      Add New Space
                    </h2>
                    <form onSubmit={handleCreateNewSpace} noValidate>
                      <div className="form-group">
                        <label className="form-label">Space Title *</label>
                        <input
                          type="text"
                          className={`form-input ${spaceErrors.title ? 'input-error' : ''}`}
                          value={spaceTitle}
                          onChange={(e) => {
                            setSpaceTitle(e.target.value);
                            if (spaceErrors.title) setSpaceErrors((p) => ({ ...p, title: '' }));
                          }}
                          placeholder="e.g. Galle Fort Spice Courtyard"
                        />
                        {spaceErrors.title && <div className="form-error-msg">{spaceErrors.title}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Country</label>
                          <select
                            className="form-select"
                            value={spaceCountry}
                            onChange={(e) => setSpaceCountry(e.target.value as SpaceListing['country'])}
                          >
                            <option value="Sri Lanka">Sri Lanka</option>
                            <option value="Maldives">Maldives</option>
                            <option value="Thailand">Thailand</option>
                            <option value="India">India</option>
                            <option value="Bali">Bali</option>
                            <option value="Japan">Japan</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Space Type</label>
                          <select
                            className="form-select"
                            value={spaceType}
                            onChange={(e) => setSpaceType(e.target.value as SpaceListing['spaceType'])}
                          >
                            <option value="Natural">Natural</option>
                            <option value="Cultural">Cultural</option>
                            <option value="Food">Food</option>
                            <option value="Region">Region</option>
                            <option value="Adventure">Adventure</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Location *</label>
                        <input
                          type="text"
                          className={`form-input ${spaceErrors.location ? 'input-error' : ''}`}
                          value={spaceLocation}
                          onChange={(e) => {
                            setSpaceLocation(e.target.value);
                            if (spaceErrors.location) setSpaceErrors((p) => ({ ...p, location: '' }));
                          }}
                        />
                        {spaceErrors.location && <div className="form-error-msg">{spaceErrors.location}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Duration *</label>
                          <input
                            type="text"
                            className={`form-input ${spaceErrors.duration ? 'input-error' : ''}`}
                            value={spaceDuration}
                            onChange={(e) => {
                              setSpaceDuration(e.target.value);
                              if (spaceErrors.duration) setSpaceErrors((p) => ({ ...p, duration: '' }));
                            }}
                          />
                          {spaceErrors.duration && <div className="form-error-msg">{spaceErrors.duration}</div>}
                        </div>
                        <div className="form-group">
                          <label className="form-label">Session Rate (USD) *</label>
                          <input
                            type="number"
                            className={`form-input ${spaceErrors.price ? 'input-error' : ''}`}
                            value={spacePriceUsd}
                            onChange={(e) => {
                              setSpacePriceUsd(Number(e.target.value));
                              if (spaceErrors.price) setSpaceErrors((p) => ({ ...p, price: '' }));
                            }}
                          />
                          {spaceErrors.price && <div className="form-error-msg">{spaceErrors.price}</div>}
                        </div>
                      </div>

                      <AdminImagePicker
                        label="Space Photo *"
                        value={spaceImage}
                        onChange={(url) => {
                          setSpaceImage(url);
                          if (spaceErrors.image) setSpaceErrors((p) => ({ ...p, image: '' }));
                        }}
                        error={spaceErrors.image}
                        onNotify={setNotice}
                      />

                      <div className="form-group">
                        <label className="form-label">Description *</label>
                        <textarea
                          rows={2}
                          className={`form-textarea ${spaceErrors.desc ? 'input-error' : ''}`}
                          value={spaceDesc}
                          onChange={(e) => {
                            setSpaceDesc(e.target.value);
                            if (spaceErrors.desc) setSpaceErrors((p) => ({ ...p, desc: '' }));
                          }}
                          placeholder="Discover the hidden gems and unique local experiences..."
                        />
                        {spaceErrors.desc && <div className="form-error-msg">{spaceErrors.desc}</div>}
                      </div>

                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        Publish Space
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 8. EVENTS MANAGEMENT */}
              {activeTab === 'EVENTS' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 370px', gap: '1.5rem', alignItems: 'start' }}>
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Event Title</th>
                          <th style={thStyle}>Country &amp; Venue</th>
                          <th style={thStyle}>Type &amp; Mode</th>
                          <th style={thStyle}>Date</th>
                          <th style={thStyle}>Ticket Price</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogEvents.map((evt) => (
                          <tr key={evt.id}>
                            <td style={{ ...cellStyle, fontWeight: 600 }}>{evt.title}</td>
                            <td style={cellStyle}>
                              <div>{evt.country}</div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{evt.venue}</div>
                            </td>
                            <td style={cellStyle}>
                              <div style={{ fontWeight: 600 }}>{evt.eventType}</div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{evt.timeMode}</div>
                            </td>
                            <td style={cellStyle}>{evt.dateLabel}</td>
                            <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                              {formatPrice(evt.priceUsd)}
                            </td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                onClick={() => {
                                  setCatalogEvents((prev) => prev.filter((item) => item.id !== evt.id));
                                  setNotice({ type: 'ok', text: `Removed event "${evt.title}".` });
                                }}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '1rem' }}>
                      Add New Event
                    </h2>
                    <form onSubmit={handleCreateNewEvent} noValidate>
                      <div className="form-group">
                        <label className="form-label">Event Title *</label>
                        <input
                          type="text"
                          className={`form-input ${evtErrors.title ? 'input-error' : ''}`}
                          value={evtTitle}
                          onChange={(e) => {
                            setEvtTitle(e.target.value);
                            if (evtErrors.title) setEvtErrors((p) => ({ ...p, title: '' }));
                          }}
                          placeholder="e.g. Colombo Jazz & Cultural Festival"
                        />
                        {evtErrors.title && <div className="form-error-msg">{evtErrors.title}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Country</label>
                          <select
                            className="form-select"
                            value={evtCountry}
                            onChange={(e) => setEvtCountry(e.target.value as EventListing['country'])}
                          >
                            <option value="Sri Lanka">Sri Lanka</option>
                            <option value="Maldives">Maldives</option>
                            <option value="Switzerland">Switzerland</option>
                            <option value="Japan">Japan</option>
                            <option value="Brazil">Brazil</option>
                            <option value="France">France</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Event Type</label>
                          <select
                            className="form-select"
                            value={evtType}
                            onChange={(e) => setEvtType(e.target.value as EventListing['eventType'])}
                          >
                            <option value="Festival">Festival</option>
                            <option value="Concert">Concert</option>
                            <option value="Conference">Conference</option>
                            <option value="Workshop">Workshop</option>
                            <option value="Sports">Sports</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Time Mode</label>
                          <select
                            className="form-select"
                            value={evtTimeMode}
                            onChange={(e) => setEvtTimeMode(e.target.value as EventListing['timeMode'])}
                          >
                            <option value="Annual">Annual</option>
                            <option value="Monthly">Monthly</option>
                            <option value="Daily">Daily</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Event Date *</label>
                          <input
                            type="date"
                            className={`form-input ${evtErrors.startDate ? 'input-error' : ''}`}
                            value={evtStartDate}
                            onChange={(e) => {
                              setEvtStartDate(e.target.value);
                              if (evtErrors.startDate) setEvtErrors((p) => ({ ...p, startDate: '' }));
                            }}
                          />
                          {evtErrors.startDate && <div className="form-error-msg">{evtErrors.startDate}</div>}
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Venue / City *</label>
                          <input
                            type="text"
                            className={`form-input ${evtErrors.venue ? 'input-error' : ''}`}
                            value={evtVenue}
                            onChange={(e) => {
                              setEvtVenue(e.target.value);
                              if (evtErrors.venue) setEvtErrors((p) => ({ ...p, venue: '' }));
                            }}
                          />
                          {evtErrors.venue && <div className="form-error-msg">{evtErrors.venue}</div>}
                        </div>
                        <div className="form-group">
                          <label className="form-label">Ticket Price (USD) *</label>
                          <input
                            type="number"
                            className={`form-input ${evtErrors.price ? 'input-error' : ''}`}
                            value={evtPriceUsd}
                            onChange={(e) => {
                              setEvtPriceUsd(Number(e.target.value));
                              if (evtErrors.price) setEvtErrors((p) => ({ ...p, price: '' }));
                            }}
                          />
                          {evtErrors.price && <div className="form-error-msg">{evtErrors.price}</div>}
                        </div>
                      </div>

                      <AdminImagePicker
                        label="Event Banner Image *"
                        value={evtImage}
                        onChange={(url) => {
                          setEvtImage(url);
                          if (evtErrors.image) setEvtErrors((p) => ({ ...p, image: '' }));
                        }}
                        error={evtErrors.image}
                        onNotify={setNotice}
                      />

                      <div className="form-group">
                        <label className="form-label">Description *</label>
                        <textarea
                          rows={2}
                          className={`form-textarea ${evtErrors.desc ? 'input-error' : ''}`}
                          value={evtDesc}
                          onChange={(e) => {
                            setEvtDesc(e.target.value);
                            if (evtErrors.desc) setEvtErrors((p) => ({ ...p, desc: '' }));
                          }}
                          placeholder="Describe the event schedule and ticket inclusions..."
                        />
                        {evtErrors.desc && <div className="form-error-msg">{evtErrors.desc}</div>}
                      </div>

                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        Publish Event
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 9. DESTINATIONS MANAGEMENT */}
              {activeTab === 'DESTINATIONS' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 370px', gap: '1.5rem', alignItems: 'start' }}>
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Destination Name</th>
                          <th style={thStyle}>Country</th>
                          <th style={thStyle}>Type</th>
                          <th style={thStyle}>Packages From</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogDestinations.map((d) => (
                          <tr key={d.id}>
                            <td style={{ ...cellStyle, fontWeight: 600 }}>{d.name}</td>
                            <td style={cellStyle}>{d.country}</td>
                            <td style={cellStyle}>{d.destinationType}</td>
                            <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                              {formatPrice(d.startingPriceUsd)}
                            </td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                onClick={() => {
                                  setCatalogDestinations((prev) => prev.filter((item) => item.id !== d.id));
                                  setNotice({ type: 'ok', text: `Removed destination "${d.name}".` });
                                }}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '1rem' }}>
                      Add New Destination
                    </h2>
                    <form onSubmit={handleCreateNewDestination} noValidate>
                      <div className="form-group">
                        <label className="form-label">Destination Name *</label>
                        <input
                          type="text"
                          className={`form-input ${destErrors.name ? 'input-error' : ''}`}
                          value={destName}
                          onChange={(e) => {
                            setDestName(e.target.value);
                            if (destErrors.name) setDestErrors((p) => ({ ...p, name: '' }));
                          }}
                          placeholder="e.g. Mirissa Southern Coast"
                        />
                        {destErrors.name && <div className="form-error-msg">{destErrors.name}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Country *</label>
                          <input
                            type="text"
                            className={`form-input ${destErrors.country ? 'input-error' : ''}`}
                            value={destCountry}
                            onChange={(e) => {
                              setDestCountry(e.target.value);
                              if (destErrors.country) setDestErrors((p) => ({ ...p, country: '' }));
                            }}
                          />
                          {destErrors.country && <div className="form-error-msg">{destErrors.country}</div>}
                        </div>
                        <div className="form-group">
                          <label className="form-label">Destination Type</label>
                          <select
                            className="form-select"
                            value={destType}
                            onChange={(e) =>
                              setDestType(e.target.value as AuraDestinationCard['destinationType'])
                            }
                          >
                            <option value="Beach">Beach</option>
                            <option value="Mountain">Mountain</option>
                            <option value="Urban">Urban</option>
                            <option value="Nature">Nature</option>
                            <option value="Island">Island</option>
                            <option value="Luxury">Luxury</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Starting Package Price (USD) *</label>
                        <input
                          type="number"
                          className={`form-input ${destErrors.price ? 'input-error' : ''}`}
                          value={destPriceUsd}
                          onChange={(e) => {
                            setDestPriceUsd(Number(e.target.value));
                            if (destErrors.price) setDestErrors((p) => ({ ...p, price: '' }));
                          }}
                        />
                        {destErrors.price && <div className="form-error-msg">{destErrors.price}</div>}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Key Highlights (Comma-Separated)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={destHighlights}
                          onChange={(e) => setDestHighlights(e.target.value)}
                        />
                      </div>

                      <AdminImagePicker
                        label="Destination Cover Image *"
                        value={destImage}
                        onChange={(url) => {
                          setDestImage(url);
                          if (destErrors.image) setDestErrors((p) => ({ ...p, image: '' }));
                        }}
                        error={destErrors.image}
                        onNotify={setNotice}
                      />

                      <div className="form-group">
                        <label className="form-label">Description *</label>
                        <textarea
                          rows={2}
                          className={`form-textarea ${destErrors.desc ? 'input-error' : ''}`}
                          value={destDesc}
                          onChange={(e) => {
                            setDestDesc(e.target.value);
                            if (destErrors.desc) setDestErrors((p) => ({ ...p, desc: '' }));
                          }}
                          placeholder="Describe the destination..."
                        />
                        {destErrors.desc && <div className="form-error-msg">{destErrors.desc}</div>}
                      </div>

                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        Publish Destination
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 10. GALLERY MANAGEMENT */}
              {activeTab === 'GALLERY' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 370px', gap: '1.5rem', alignItems: 'start' }}>
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Photo Title</th>
                          <th style={thStyle}>Location</th>
                          <th style={thStyle}>Category</th>
                          <th style={thStyle}>Date</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogGallery.map((g) => (
                          <tr key={g.id}>
                            <td style={{ ...cellStyle, fontWeight: 600 }}>{g.title}</td>
                            <td style={cellStyle}>{g.country}</td>
                            <td style={cellStyle}>{g.category}</td>
                            <td style={cellStyle}>{g.date}</td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                onClick={() => {
                                  setCatalogGallery((prev) => prev.filter((item) => item.id !== g.id));
                                  setNotice({ type: 'ok', text: `Removed photo "${g.title}".` });
                                }}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '1rem' }}>
                      Add New Gallery Photo
                    </h2>
                    <form onSubmit={handleCreateNewGalleryItem} noValidate>
                      <div className="form-group">
                        <label className="form-label">Photo Title *</label>
                        <input
                          type="text"
                          className={`form-input ${galErrors.title ? 'input-error' : ''}`}
                          value={galTitle}
                          onChange={(e) => {
                            setGalTitle(e.target.value);
                            if (galErrors.title) setGalErrors((p) => ({ ...p, title: '' }));
                          }}
                          placeholder="e.g. Galle Lighthouse at Golden Hour"
                        />
                        {galErrors.title && <div className="form-error-msg">{galErrors.title}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Country *</label>
                          <input
                            type="text"
                            className={`form-input ${galErrors.country ? 'input-error' : ''}`}
                            value={galCountry}
                            onChange={(e) => {
                              setGalCountry(e.target.value);
                              if (galErrors.country) setGalErrors((p) => ({ ...p, country: '' }));
                            }}
                          />
                          {galErrors.country && <div className="form-error-msg">{galErrors.country}</div>}
                        </div>
                        <div className="form-group">
                          <label className="form-label">Category</label>
                          <select
                            className="form-select"
                            value={galCategory}
                            onChange={(e) => setGalCategory(e.target.value as GalleryItem['category'])}
                          >
                            <option value="Sri Lanka">Sri Lanka</option>
                            <option value="Beach & Islands">Beach &amp; Islands</option>
                            <option value="Mountains">Mountains</option>
                            <option value="Culture & Heritage">Culture &amp; Heritage</option>
                            <option value="Cities">Cities</option>
                          </select>
                        </div>
                      </div>

                      <AdminImagePicker
                        label="Gallery Photo *"
                        value={galImage}
                        onChange={(url) => {
                          setGalImage(url);
                          if (galErrors.image) setGalErrors((p) => ({ ...p, image: '' }));
                        }}
                        error={galErrors.image}
                        onNotify={setNotice}
                      />

                      <div className="form-group">
                        <label className="form-label">Caption / Description *</label>
                        <textarea
                          rows={2}
                          className={`form-textarea ${galErrors.desc ? 'input-error' : ''}`}
                          value={galDesc}
                          onChange={(e) => {
                            setGalDesc(e.target.value);
                            if (galErrors.desc) setGalErrors((p) => ({ ...p, desc: '' }));
                          }}
                          placeholder="Experience the breathtaking beauty of this location..."
                        />
                        {galErrors.desc && <div className="form-error-msg">{galErrors.desc}</div>}
                      </div>

                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        Publish Photo
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 11. BLOGS MANAGEMENT */}
              {activeTab === 'BLOGS' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 370px', gap: '1.5rem', alignItems: 'start' }}>
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Article Title</th>
                          <th style={thStyle}>Category</th>
                          <th style={thStyle}>Author</th>
                          <th style={thStyle}>Read Time</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogBlogs.map((b) => (
                          <tr key={b.id}>
                            <td style={{ ...cellStyle, fontWeight: 600 }}>
                              <Link href={`/blog/${b.slug}`} style={{ color: 'var(--color-ocean)' }}>
                                {b.title}
                              </Link>
                            </td>
                            <td style={cellStyle}>{b.category}</td>
                            <td style={cellStyle}>{b.author.name}</td>
                            <td style={cellStyle}>{b.readingTimeMinutes} min</td>
                            <td style={{ ...cellStyle, textAlign: 'right' }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                onClick={() => {
                                  setCatalogBlogs((prev) => prev.filter((item) => item.id !== b.id));
                                  setNotice({ type: 'ok', text: `Removed blog article "${b.title}".` });
                                }}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '1rem' }}>
                      Add New Blog Article
                    </h2>
                    <form onSubmit={handleCreateNewBlog} noValidate>
                      <div className="form-group">
                        <label className="form-label">Article Title *</label>
                        <input
                          type="text"
                          className={`form-input ${blogErrors.title ? 'input-error' : ''}`}
                          value={blogTitle}
                          onChange={(e) => {
                            setBlogTitle(e.target.value);
                            if (blogErrors.title) setBlogErrors((p) => ({ ...p, title: '' }));
                          }}
                          placeholder="e.g. Best Time to Visit Yala & Bentota"
                        />
                        {blogErrors.title && <div className="form-error-msg">{blogErrors.title}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Category</label>
                          <select
                            className="form-select"
                            value={blogCategory}
                            onChange={(e) => setBlogCategory(e.target.value as BlogPost['category'])}
                          >
                            <option value="Destination Guide">Destination Guide</option>
                            <option value="Itinerary Blueprint">Itinerary Blueprint</option>
                            <option value="Packing & Gear">Packing &amp; Gear</option>
                            <option value="Culinary & Culture">Culinary &amp; Culture</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Read Time (Min) *</label>
                          <input
                            type="number"
                            className={`form-input ${blogErrors.readTime ? 'input-error' : ''}`}
                            value={blogReadTime}
                            onChange={(e) => {
                              setBlogReadTime(Number(e.target.value));
                              if (blogErrors.readTime) setBlogErrors((p) => ({ ...p, readTime: '' }));
                            }}
                          />
                          {blogErrors.readTime && <div className="form-error-msg">{blogErrors.readTime}</div>}
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Author Name *</label>
                        <input
                          type="text"
                          className={`form-input ${blogErrors.author ? 'input-error' : ''}`}
                          value={blogAuthor}
                          onChange={(e) => {
                            setBlogAuthor(e.target.value);
                            if (blogErrors.author) setBlogErrors((p) => ({ ...p, author: '' }));
                          }}
                        />
                        {blogErrors.author && <div className="form-error-msg">{blogErrors.author}</div>}
                      </div>

                      <AdminImagePicker
                        label="Article Cover Image *"
                        value={blogImage}
                        onChange={(url) => {
                          setBlogImage(url);
                          if (blogErrors.image) setBlogErrors((p) => ({ ...p, image: '' }));
                        }}
                        error={blogErrors.image}
                        onNotify={setNotice}
                      />

                      <div className="form-group">
                        <label className="form-label">Article Excerpt / Summary *</label>
                        <textarea
                          rows={3}
                          className={`form-textarea ${blogErrors.subtitle ? 'input-error' : ''}`}
                          value={blogSubtitle}
                          onChange={(e) => {
                            setBlogSubtitle(e.target.value);
                            if (blogErrors.subtitle) setBlogErrors((p) => ({ ...p, subtitle: '' }));
                          }}
                          placeholder="Summarize the key insights of this travel article..."
                        />
                        {blogErrors.subtitle && <div className="form-error-msg">{blogErrors.subtitle}</div>}
                      </div>

                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        Publish Blog Article
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* 12. SEO & FEEDS */}
              {activeTab === 'SEO_CMS' && (
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                  }}
                >
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>Resource / Feed</th>
                        <th style={thStyle}>Coverage</th>
                        <th style={thStyle}>Status</th>
                        <th style={thStyle}>Endpoint</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>Tour JSON-LD (Product + TouristTrip)</td>
                        <td style={cellStyle}>{catalogTours.length} Tours</td>
                        <td style={{ ...cellStyle, color: 'var(--color-pine)', fontWeight: 700 }}>Active</td>
                        <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                          /tours/[slug]
                        </td>
                      </tr>
                      <tr>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>Hotels, Vehicles, Spaces &amp; Events</td>
                        <td style={cellStyle}>
                          {catalogHotels.length +
                            catalogVehicles.length +
                            catalogSpaces.length +
                            catalogEvents.length}{' '}
                          Listings
                        </td>
                        <td style={{ ...cellStyle, color: 'var(--color-pine)', fontWeight: 700 }}>Active</td>
                        <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                          /hotels • /vehicles • /spaces • /events
                        </td>
                      </tr>
                      <tr>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>Destinations &amp; Gallery</td>
                        <td style={cellStyle}>
                          {catalogDestinations.length} Hubs • {catalogGallery.length} Photos
                        </td>
                        <td style={{ ...cellStyle, color: 'var(--color-pine)', fontWeight: 700 }}>Active</td>
                        <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                          /destinations • /gallery
                        </td>
                      </tr>
                      <tr>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>Editorial Blog Posts</td>
                        <td style={cellStyle}>{catalogBlogs.length} Articles</td>
                        <td style={{ ...cellStyle, color: 'var(--color-pine)', fontWeight: 700 }}>Active</td>
                        <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                          /blogs
                        </td>
                      </tr>
                      <tr>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>Google Things to Do Feed</td>
                        <td style={cellStyle}>All Products</td>
                        <td style={{ ...cellStyle, color: 'var(--color-pine)', fontWeight: 700 }}>Active</td>
                        <td style={cellStyle}>
                          <a
                            href="/api/feeds/google-things-to-do"
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--color-ocean)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}
                          >
                            /api/feeds/google-things-to-do
                          </a>
                        </td>
                      </tr>
                      <tr>
                        <td style={{ ...cellStyle, fontWeight: 600 }}>XML Sitemap</td>
                        <td style={cellStyle}>All Public Routes</td>
                        <td style={{ ...cellStyle, color: 'var(--color-pine)', fontWeight: 700 }}>Active</td>
                        <td style={cellStyle}>
                          <a
                            href="/sitemap.xml"
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--color-ocean)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}
                          >
                            /sitemap.xml
                          </a>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* 13. USERS & ROLES */}
              {activeTab === 'USERS' && (
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                  }}
                >
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>Name</th>
                        <th style={thStyle}>Email</th>
                        <th style={thStyle}>Phone</th>
                        <th style={thStyle}>Auth Provider</th>
                        <th style={thStyle}>Verification</th>
                        <th style={thStyle}>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td style={{ ...cellStyle, fontWeight: 600 }}>{u.fullName}</td>
                          <td style={cellStyle}>{u.email}</td>
                          <td style={cellStyle}>{u.phone || '—'}</td>
                          <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                            {u.authProvider}
                          </td>
                          <td style={cellStyle}>
                            <span
                              style={{
                                fontSize: '0.74rem',
                                fontWeight: 600,
                                color:
                                  u.emailVerified && u.phoneVerified
                                    ? 'var(--color-pine)'
                                    : 'var(--text-secondary)',
                              }}
                            >
                              Email: {u.emailVerified ? 'Verified' : 'Pending'} • Phone:{' '}
                              {u.phoneVerified ? 'Verified' : 'Pending'}
                            </span>
                          </td>
                          <td style={cellStyle}>
                            <select
                              aria-label={`Role for ${u.fullName}`}
                              className="form-select"
                              style={{ width: '175px', padding: '0.35rem 2.2rem 0.35rem 0.65rem', fontSize: '0.8rem' }}
                              value={u.role}
                              onChange={(e) => handleRoleUpdate(u.email, e.target.value as UserRole)}
                            >
                              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                              <option value="TOUR_MANAGER">TOUR_MANAGER</option>
                              <option value="CONTENT_EDITOR">CONTENT_EDITOR</option>
                              <option value="TOUR_GUIDE">TOUR_GUIDE</option>
                              <option value="TRAVELER">TRAVELER</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
