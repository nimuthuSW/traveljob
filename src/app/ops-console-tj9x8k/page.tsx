'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { TOURS, BLOG_POSTS, Tour, BlogPost, ItineraryDay, TourFAQ } from '@/lib/data';
import {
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
  const {
    formatPrice,
    currentUser,
    catalogTours,
    setCatalogTours,
    catalogHotels,
    setCatalogHotels,
    catalogVehicles,
    setCatalogVehicles,
    catalogSpaces,
    setCatalogSpaces,
    catalogEvents,
    setCatalogEvents,
    catalogDestinations,
    setCatalogDestinations,
    catalogGallery,
    setCatalogGallery,
    catalogBlogs,
    setCatalogBlogs,
    resetCatalogToDefaults,
  } = usePreferences();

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

  // Global status / validation banner
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Check-in scanner state & validation
  const [scanInput, setScanInput] = useState('TJ-2026-84920');
  const [scanInputError, setScanInputError] = useState('');
  const [scannedBooking, setScannedBooking] = useState<BookingRecord | null>(null);

  // ============================================================================
  // 1. TOURS FORM STATE (CREATE & FULL EDIT OF ALL FIELDS + ITINERARY + FAQS)
  // ============================================================================
  const [editingTourId, setEditingTourId] = useState<string | null>(null);
  const [newTourTitle, setNewTourTitle] = useState('');
  const [newTourSlug, setNewTourSlug] = useState('');
  const [newTourSubtitle, setNewTourSubtitle] = useState('');
  const [newTourCountry, setNewTourCountry] = useState('Sri Lanka');
  const [newTourCategory, setNewTourCategory] = useState<Tour['category']>('Cultural & Culinary');
  const [newTourDifficulty, setNewTourDifficulty] = useState<Tour['difficulty']>('Easy');
  const [newTourPackageStyle, setNewTourPackageStyle] = useState<
    'Tailor Made' | 'Small Group' | 'Private Chauffeur'
  >('Tailor Made');
  const [newTourSuitableFor, setNewTourSuitableFor] = useState('Family, Couple & Friends');
  const [newTourRegion, setNewTourRegion] = useState('Negombo, Sigiriya, Kandy, Nuwara Eliya, Bentota');
  const [newTourThemesText, setNewTourThemesText] = useState('Beach, Culture, History, Nature, Wildlife');
  const [newTourKeyInclusionsText, setNewTourKeyInclusionsText] = useState(
    'Accommodation, Airport Pick-up, Airport Drop-off, Breakfast & Dinner, Private Luxury Car, Private Driver/Guide'
  );
  const [newTourDays, setNewTourDays] = useState(10);
  const [newTourDurationLabel, setNewTourDurationLabel] = useState('10 Days 9 Nights');
  const [newTourPrice, setNewTourPrice] = useState(1500);
  const [newTourChildPrice, setNewTourChildPrice] = useState(1050);
  const [newTourDepositPct, setNewTourDepositPct] = useState(25);
  const [newTourCancelHours, setNewTourCancelHours] = useState(72);
  const [newTourMinGroup, setNewTourMinGroup] = useState(1);
  const [newTourMaxGroup, setNewTourMaxGroup] = useState(14);
  const [newTourFeaturedBadge, setNewTourFeaturedBadge] = useState('Tailor Made • Best Seller');
  const [newTourBestSeason, setNewTourBestSeason] = useState('Year-round (Peak Dec – Apr)');
  const [newTourStartPoint, setNewTourStartPoint] = useState('Colombo Airport (CMB)');
  const [newTourEndPoint, setNewTourEndPoint] = useState('Colombo Airport (CMB)');
  const [newTourImage, setNewTourImage] = useState('/images/tour-sigiriya.jpg');
  const [newTourGalleryText, setNewTourGalleryText] = useState(
    '/images/tour-sigiriya.jpg, /images/hero-highland-train.jpg, /images/tour-amalfi.jpg'
  );
  const [newTourSummaryDesc, setNewTourSummaryDesc] = useState('');
  const [newTourInclusionsLines, setNewTourInclusionsLines] = useState(
    '4★/5★ Handpicked Hotel & Resort Stays\nDaily Breakfast & Dinner (Half-Board)\nPrivate Air-Conditioned Luxury Vehicle\nEnglish-Speaking Chauffeur Guide\nAirport Pick-up & Drop-off'
  );
  const [newTourExclusionsLines, setNewTourExclusionsLines] = useState(
    'International Airfare\nPersonal Expenses & Tips\nLunch & Beverages'
  );
  const [newTourConditionsLines, setNewTourConditionsLines] = useState(
    'Free cancellation up to 72 hours prior to departure.\nReserve online with a 25% deposit or request a custom tailor-made quote.\nHotel categories and daily pacing can be customized on request.'
  );
  const [newTourGuideName, setNewTourGuideName] = useState('Kasun Perera');
  const [newTourGuideRole, setNewTourGuideRole] = useState('Senior Chauffeur-Guide & Cultural Specialist');
  const [newTourGuideBio, setNewTourGuideBio] = useState(
    '12+ years leading private tailor-made expeditions across Sri Lanka.'
  );
  const [newTourItinerary, setNewTourItinerary] = useState<ItineraryDay[]>(TOURS[0].itinerary);
  const [newTourFaqs, setNewTourFaqs] = useState<TourFAQ[]>(TOURS[0].faqs);
  const [tourErrors, setTourErrors] = useState<Record<string, string>>({});

  // ============================================================================
  // 2. HOTELS FORM STATE (CREATE & FULL EDIT)
  // ============================================================================
  const [editingHotelId, setEditingHotelId] = useState<string | null>(null);
  const [hotelName, setHotelName] = useState('');
  const [hotelSlug, setHotelSlug] = useState('');
  const [hotelCountry, setHotelCountry] = useState('Sri Lanka');
  const [hotelCity, setHotelCity] = useState('Bentota');
  const [hotelStar, setHotelStar] = useState<HotelListing['starRating']>('4.5 Star');
  const [hotelCategory, setHotelCategory] = useState<HotelListing['category']>('Beach Resort');
  const [hotelMealPlan, setHotelMealPlan] = useState<HotelListing['mealPlan']>('Half Board');
  const [hotelRoomType, setHotelRoomType] = useState('Deluxe Ocean View');
  const [hotelPriceUsd, setHotelPriceUsd] = useState(150);
  const [hotelRatingAvg, setHotelRatingAvg] = useState(4.9);
  const [hotelReviewCount, setHotelReviewCount] = useState(84);
  const [hotelAmenitiesText, setHotelAmenitiesText] = useState(
    'Infinity Pool, Oceanfront Spa, Free Wi-Fi, Airport Transfer'
  );
  const [hotelImage, setHotelImage] = useState('/images/tour-sigiriya.jpg');
  const [hotelDesc, setHotelDesc] = useState('');
  const [hotelErrors, setHotelErrors] = useState<Record<string, string>>({});

  // ============================================================================
  // 3. VEHICLES FORM STATE (CREATE & FULL EDIT)
  // ============================================================================
  const [editingVehId, setEditingVehId] = useState<string | null>(null);
  const [vehTitle, setVehTitle] = useState('');
  const [vehSlug, setVehSlug] = useState('');
  const [vehCountry, setVehCountry] = useState<VehicleListing['country']>('Sri Lanka');
  const [vehExp, setVehExp] = useState<VehicleListing['experienceCategory']>('Land Experience');
  const [vehType, setVehType] = useState<VehicleListing['vehicleType']>('Van');
  const [vehSeats, setVehSeats] = useState(8);
  const [vehLuggage, setVehLuggage] = useState('6 Large Suitcases');
  const [vehTransmission, setVehTransmission] = useState('Automatic • Dual A/C');
  const [vehWithChauffeur, setVehWithChauffeur] = useState(true);
  const [vehPriceUsd, setVehPriceUsd] = useState(90);
  const [vehPriceLkr, setVehPriceLkr] = useState(27000);
  const [vehFeaturesText, setVehFeaturesText] = useState(
    'English-Speaking Chauffeur, Fuel & Insurance Included, Wi-Fi Onboard, Bottled Water'
  );
  const [vehImage, setVehImage] = useState('/images/hero-highland-train.jpg');
  const [vehDesc, setVehDesc] = useState('');
  const [vehErrors, setVehErrors] = useState<Record<string, string>>({});

  // ============================================================================
  // 4. SPACES FORM STATE (CREATE & FULL EDIT)
  // ============================================================================
  const [editingSpaceId, setEditingSpaceId] = useState<string | null>(null);
  const [spaceTitle, setSpaceTitle] = useState('');
  const [spaceSlug, setSpaceSlug] = useState('');
  const [spaceCountry, setSpaceCountry] = useState<SpaceListing['country']>('Sri Lanka');
  const [spaceLocation, setSpaceLocation] = useState('Kandy Heritage Precinct');
  const [spaceType, setSpaceType] = useState<SpaceListing['spaceType']>('Cultural');
  const [spaceExpLabel, setSpaceExpLabel] = useState<SpaceListing['experienceLabel']>('Cultural Experience');
  const [spaceDuration, setSpaceDuration] = useState('3 Hours');
  const [spaceCapacity, setSpaceCapacity] = useState('Up to 12 Guests');
  const [spacePriceUsd, setSpacePriceUsd] = useState(75);
  const [spaceHighlightsText, setSpaceHighlightsText] = useState(
    'Private Local Host, Refreshments Included, Curated Cultural Access'
  );
  const [spaceImage, setSpaceImage] = useState('/images/tour-sigiriya.jpg');
  const [spaceDesc, setSpaceDesc] = useState('');
  const [spaceErrors, setSpaceErrors] = useState<Record<string, string>>({});

  // ============================================================================
  // 5. EVENTS FORM STATE (CREATE & FULL EDIT)
  // ============================================================================
  const [editingEvtId, setEditingEvtId] = useState<string | null>(null);
  const [evtTitle, setEvtTitle] = useState('');
  const [evtSlug, setEvtSlug] = useState('');
  const [evtCountry, setEvtCountry] = useState<EventListing['country']>('Sri Lanka');
  const [evtCity, setEvtCity] = useState('Kandy');
  const [evtVenue, setEvtVenue] = useState('Temple of the Sacred Tooth Precinct, Kandy');
  const [evtType, setEvtType] = useState<EventListing['eventType']>('Festival');
  const [evtTimeMode, setEvtTimeMode] = useState<EventListing['timeMode']>('Annual');
  const [evtStartDate, setEvtStartDate] = useState('2026-12-20');
  const [evtEndDate, setEvtEndDate] = useState('2026-12-22');
  const [evtDateLabel, setEvtDateLabel] = useState('December 2026');
  const [evtPriceUsd, setEvtPriceUsd] = useState(65);
  const [evtPriceLkr, setEvtPriceLkr] = useState(19500);
  const [evtImage, setEvtImage] = useState('/images/tour-amalfi.jpg');
  const [evtDesc, setEvtDesc] = useState('');
  const [evtErrors, setEvtErrors] = useState<Record<string, string>>({});

  // ============================================================================
  // 6. DESTINATIONS FORM STATE (CREATE & FULL EDIT)
  // ============================================================================
  const [editingDestId, setEditingDestId] = useState<string | null>(null);
  const [destName, setDestName] = useState('');
  const [destSlug, setDestSlug] = useState('');
  const [destCountry, setDestCountry] = useState('Sri Lanka');
  const [destFlag, setDestFlag] = useState('LK');
  const [destType, setDestType] = useState<AuraDestinationCard['destinationType']>('Mountain');
  const [destPriceUsd, setDestPriceUsd] = useState(1250);
  const [destRating, setDestRating] = useState(4.9);
  const [destLinkedGuideSlug, setDestLinkedGuideSlug] = useState('sri-lanka-highlands');
  const [destHighlights, setDestHighlights] = useState('Nine Arch Bridge, Tea Estates, Waterfalls');
  const [destImage, setDestImage] = useState('/images/hero-highland-train.jpg');
  const [destDesc, setDestDesc] = useState('');
  const [destErrors, setDestErrors] = useState<Record<string, string>>({});

  // ============================================================================
  // 7. GALLERY FORM STATE (CREATE & FULL EDIT)
  // ============================================================================
  const [editingGalId, setEditingGalId] = useState<string | null>(null);
  const [galTitle, setGalTitle] = useState('');
  const [galCountry, setGalCountry] = useState('Sri Lanka');
  const [galCategory, setGalCategory] = useState<GalleryItem['category']>('Sri Lanka');
  const [galDate, setGalDate] = useState('November 2026');
  const [galImage, setGalImage] = useState('/images/tour-sigiriya.jpg');
  const [galPhotographer, setGalPhotographer] = useState('Nimuthu Jayasinghe');
  const [galDesc, setGalDesc] = useState('');
  const [galErrors, setGalErrors] = useState<Record<string, string>>({});

  // ============================================================================
  // 8. BLOGS FORM STATE (CREATE & FULL EDIT)
  // ============================================================================
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [blogTitle, setBlogTitle] = useState('');
  const [blogSlug, setBlogSlug] = useState('');
  const [blogSubtitle, setBlogSubtitle] = useState('');
  const [blogCategory, setBlogCategory] = useState<BlogPost['category']>('Destination Guide');
  const [blogAuthor, setBlogAuthor] = useState('Nimuthu Jayasinghe');
  const [blogAuthorRole, setBlogAuthorRole] = useState('Destination Specialist');
  const [blogAuthorCreds, setBlogAuthorCreds] = useState('Verified Field Dispatch');
  const [blogPublishedAt, setBlogPublishedAt] = useState('2026-11-17');
  const [blogReadTime, setBlogReadTime] = useState(6);
  const [blogEmbeddedTourSlug, setBlogEmbeddedTourSlug] = useState('sri-lanka-10-days-dream-route');
  const [blogTakeawaysLines, setBlogTakeawaysLines] = useState(
    'Book scenic highland rail seats at least 30 days ahead.\nCombine Cultural Triangle mornings with afternoon wildlife safaris.\nChoose boutique tea bungalows with half-board dining.'
  );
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

  // ============================================================================
  // 1. TOURS EDIT / CREATE HANDLERS
  // ============================================================================
  const resetTourForm = () => {
    setEditingTourId(null);
    setNewTourTitle('');
    setNewTourSlug('');
    setNewTourSubtitle('');
    setNewTourCountry('Sri Lanka');
    setNewTourCategory('Cultural & Culinary');
    setNewTourDifficulty('Easy');
    setNewTourPackageStyle('Tailor Made');
    setNewTourSuitableFor('Family, Couple & Friends');
    setNewTourRegion('Negombo, Sigiriya, Kandy, Nuwara Eliya, Bentota');
    setNewTourThemesText('Beach, Culture, History, Nature, Wildlife');
    setNewTourKeyInclusionsText(
      'Accommodation, Airport Pick-up, Airport Drop-off, Breakfast & Dinner, Private Luxury Car, Private Driver/Guide'
    );
    setNewTourDays(10);
    setNewTourDurationLabel('10 Days 9 Nights');
    setNewTourPrice(1500);
    setNewTourChildPrice(1050);
    setNewTourDepositPct(25);
    setNewTourCancelHours(72);
    setNewTourMinGroup(1);
    setNewTourMaxGroup(14);
    setNewTourFeaturedBadge('Tailor Made • Best Seller');
    setNewTourBestSeason('Year-round (Peak Dec – Apr)');
    setNewTourStartPoint('Colombo Airport (CMB)');
    setNewTourEndPoint('Colombo Airport (CMB)');
    setNewTourImage('/images/tour-sigiriya.jpg');
    setNewTourGalleryText('/images/tour-sigiriya.jpg, /images/hero-highland-train.jpg, /images/tour-amalfi.jpg');
    setNewTourSummaryDesc('');
    setNewTourInclusionsLines(
      '4★/5★ Handpicked Hotel & Resort Stays\nDaily Breakfast & Dinner (Half-Board)\nPrivate Air-Conditioned Luxury Vehicle\nEnglish-Speaking Chauffeur Guide\nAirport Pick-up & Drop-off'
    );
    setNewTourExclusionsLines('International Airfare\nPersonal Expenses & Tips\nLunch & Beverages');
    setNewTourConditionsLines(
      'Free cancellation up to 72 hours prior to departure.\nReserve online with a 25% deposit or request a custom tailor-made quote.\nHotel categories and daily pacing can be customized on request.'
    );
    setNewTourGuideName('Kasun Perera');
    setNewTourGuideRole('Senior Chauffeur-Guide & Cultural Specialist');
    setNewTourGuideBio('12+ years leading private tailor-made expeditions across Sri Lanka.');
    setNewTourItinerary(TOURS[0].itinerary);
    setNewTourFaqs(TOURS[0].faqs);
    setTourErrors({});
  };

  const handleSelectTourForEdit = (t: Tour) => {
    setEditingTourId(t.id);
    setNewTourTitle(t.title);
    setNewTourSlug(t.slug);
    setNewTourSubtitle(t.subtitle);
    setNewTourCountry(t.country);
    setNewTourCategory(t.category);
    setNewTourDifficulty(t.difficulty);
    setNewTourPackageStyle(t.packageStyle || 'Tailor Made');
    setNewTourSuitableFor(t.suitableFor || 'Family, Couple & Friends');
    setNewTourRegion((t.citiesVisited && t.citiesVisited.length > 0 ? t.citiesVisited : [t.region]).join(', '));
    setNewTourThemesText((t.tourThemes || ['Culture', 'History', 'Nature']).join(', '));
    setNewTourKeyInclusionsText(
      (
        t.keyInclusionsSummary || [
          'Accommodation',
          'Airport Pick-up',
          'Airport Drop-off',
          'Breakfast & Dinner',
          'Private Luxury Car',
          'Private Driver/Guide',
        ]
      ).join(', ')
    );
    setNewTourDays(t.durationDays);
    setNewTourDurationLabel(t.durationLabel);
    setNewTourPrice(t.basePriceUsd);
    setNewTourChildPrice(t.childPriceUsd);
    setNewTourDepositPct(t.depositPercentage);
    setNewTourCancelHours(t.freeCancellationHours);
    setNewTourMinGroup(t.minGroupSize);
    setNewTourMaxGroup(t.maxGroupSize);
    setNewTourFeaturedBadge(t.featuredBadge || '');
    setNewTourBestSeason(t.bestSeason);
    setNewTourStartPoint(t.startingPoint);
    setNewTourEndPoint(t.endingPoint);
    setNewTourImage(t.heroImage);
    setNewTourGalleryText((t.galleryImages || [t.heroImage]).join(', '));
    setNewTourSummaryDesc(t.summaryDescription || t.subtitle);
    setNewTourInclusionsLines((t.inclusions || []).join('\n'));
    setNewTourExclusionsLines((t.exclusions || []).join('\n'));
    setNewTourConditionsLines((t.conditions || []).join('\n'));
    setNewTourGuideName(t.guide.name);
    setNewTourGuideRole(t.guide.role);
    setNewTourGuideBio(t.guide.bio);
    setNewTourItinerary(t.itinerary.map((d) => ({ ...d })));
    setNewTourFaqs((t.faqs || []).map((f) => ({ ...f })));
    setTourErrors({});
    setNotice({ type: 'ok', text: `Loaded tour "${t.title}" into editor. Modify any field or day and click Save Changes.` });
  };

  const handleUpdateItineraryDay = (idx: number, patch: Partial<ItineraryDay>) => {
    setNewTourItinerary((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const handleAddItineraryDay = () => {
    const nextDayNum = newTourItinerary.length + 1;
    const padded = String(nextDayNum).padStart(2, '0');
    const newDay: ItineraryDay = {
      day: nextDayNum,
      dayLabel: `Day ${padded}`,
      cityName: 'Colombo',
      dayImage: newTourImage || '/images/tour-sigiriya.jpg',
      title: `Day ${padded} Cultural & Scenic Exploration`,
      location: 'Colombo',
      coordinates: { lat: 6.9271, lng: 79.8612 },
      elevationMeters: 15,
      summary: 'Guided morning excursion followed by leisure afternoon at your resort.',
      activities: ['Morning guided cultural walk', 'Afternoon leisure & sunset coastal drive'],
      meals: ['Breakfast', 'Dinner'],
      mealPlan: 'Breakfast & Dinner (Half Board)',
      accommodation: '4★ / 5★ Boutique Hotel',
      travelTime: '2 Hours Scenic Drive',
      transportMode: 'Private Air-Conditioned Vehicle',
      highlights: ['Guided Tour', 'Boutique Stay'],
    };
    setNewTourItinerary((prev) => [...prev, newDay]);
  };

  const handleRemoveItineraryDay = (idx: number) => {
    if (newTourItinerary.length <= 1) {
      setNotice({ type: 'err', text: 'Validation error: A tour must have at least 1 itinerary day.' });
      return;
    }
    setNewTourItinerary((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((d, i) => ({
          ...d,
          day: i + 1,
          dayLabel: d.dayLabel || `Day ${String(i + 1).padStart(2, '0')}`,
        }))
    );
  };

  const handleCreateOrSaveTour = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errors: Record<string, string> = {};

    const cleanTitle = newTourTitle.trim();
    const cleanCountry = newTourCountry.trim();
    const cleanRegion = newTourRegion.trim();
    const cleanSuitable = newTourSuitableFor.trim();
    const cleanImage = newTourImage.trim();

    if (!cleanTitle || cleanTitle.length < 4) {
      errors.title = 'Tour title is required (minimum 4 characters).';
    }

    const slug = (newTourSlug.trim() || cleanTitle)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (
      slug &&
      catalogTours.some((t) => t.slug === slug && t.id !== editingTourId)
    ) {
      errors.title = 'Another tour with this slug/title already exists.';
    }

    if (!cleanCountry || cleanCountry.length < 2) {
      errors.country = 'Please enter a valid country name.';
    }

    if (!cleanRegion || cleanRegion.length < 2) {
      errors.region = 'Please enter at least one city or region.';
    }

    if (!cleanSuitable || cleanSuitable.length < 2) {
      errors.suitableFor = 'Please specify who this tour is suitable for.';
    }

    if (!Number.isFinite(newTourDays) || newTourDays < 1 || newTourDays > 60) {
      errors.days = 'Duration must be between 1 and 60 days.';
    }

    if (!Number.isFinite(newTourPrice) || newTourPrice < 10 || newTourPrice > 50000) {
      errors.price = 'Price must be between $10 and $50,000 USD.';
    }

    if (!cleanImage) {
      errors.image = 'Please upload an image or provide an image URL.';
    }

    if (Object.keys(errors).length > 0) {
      setTourErrors(errors);
      setNotice({ type: 'err', text: 'Please fix the highlighted validation errors before saving.' });
      return;
    }

    const parsedCities = cleanRegion
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    const parsedThemes = newTourThemesText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const parsedKeyInc = newTourKeyInclusionsText
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);
    const parsedGallery = newTourGalleryText
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);
    const parsedInclusions = newTourInclusionsLines
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const parsedExclusions = newTourExclusionsLines
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const parsedConditions = newTourConditionsLines
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    setTourErrors({});
    const nights = Math.max(0, newTourDays - 1);
    const durationLabelFinal =
      newTourDurationLabel.trim() ||
      (nights > 0 ? `${newTourDays} Days ${nights} Nights` : `${newTourDays} Day`);
    const subtitleFinal =
      newTourSubtitle.trim() ||
      `${durationLabelFinal} ${newTourPackageStyle} package across ${parsedCities.join(', ')}.`;

    const existingTour = editingTourId ? catalogTours.find((t) => t.id === editingTourId) : null;
    const baseTemplate = existingTour || TOURS[0];

    const updatedOrCreated: Tour = {
      ...baseTemplate,
      id: existingTour ? existingTour.id : `tour-custom-${Date.now()}`,
      slug,
      title: cleanTitle,
      subtitle: subtitleFinal,
      summaryDescription: newTourSummaryDesc.trim() || subtitleFinal,
      country: cleanCountry,
      destinationName: cleanCountry,
      region: parsedCities.join(' • '),
      category: newTourCategory,
      difficulty: newTourDifficulty,
      packageStyle: newTourPackageStyle,
      suitableFor: cleanSuitable,
      citiesVisited: parsedCities.length > 0 ? parsedCities : [cleanRegion],
      tourThemes: parsedThemes,
      keyInclusionsSummary: parsedKeyInc,
      durationDays: newTourDays,
      durationLabel: durationLabelFinal,
      basePriceUsd: newTourPrice,
      childPriceUsd: Number.isFinite(newTourChildPrice) ? newTourChildPrice : Math.round(newTourPrice * 0.7),
      depositPercentage: Number.isFinite(newTourDepositPct) ? newTourDepositPct : 25,
      freeCancellationHours: Number.isFinite(newTourCancelHours) ? newTourCancelHours : 72,
      minGroupSize: Number.isFinite(newTourMinGroup) ? newTourMinGroup : 1,
      maxGroupSize: Number.isFinite(newTourMaxGroup) ? newTourMaxGroup : 14,
      heroImage: cleanImage,
      galleryImages: parsedGallery.length > 0 ? parsedGallery : [cleanImage],
      featuredBadge: newTourFeaturedBadge.trim() || `Verified • ${newTourPackageStyle}`,
      bestSeason: newTourBestSeason.trim() || 'Year-round',
      startingPoint: newTourStartPoint.trim() || 'International Airport',
      endingPoint: newTourEndPoint.trim() || 'International Airport',
      inclusions: parsedInclusions,
      exclusions: parsedExclusions,
      conditions: parsedConditions,
      highlights: parsedCities.map((c) => `Guided exploration in ${c}`),
      guide: {
        ...baseTemplate.guide,
        name: newTourGuideName.trim() || 'Destination Specialist',
        role: newTourGuideRole.trim() || 'Senior Chauffeur-Guide',
        bio: newTourGuideBio.trim() || baseTemplate.guide.bio,
      },
      itinerary: newTourItinerary,
      faqs: newTourFaqs,
    };

    if (editingTourId) {
      setCatalogTours((prev) => prev.map((t) => (t.id === editingTourId ? updatedOrCreated : t)));
      setNotice({
        type: 'ok',
        text: `Saved all changes to tour "${updatedOrCreated.title}" (${updatedOrCreated.itinerary.length} itinerary days).`,
      });
    } else {
      setCatalogTours((prev) => [updatedOrCreated, ...prev]);
      resetTourForm();
      setNotice({
        type: 'ok',
        text: `Published new tour package "${updatedOrCreated.title}" to live website catalog.`,
      });
    }
  };

  // ============================================================================
  // 2. HOTELS EDIT / CREATE HANDLERS
  // ============================================================================
  const resetHotelForm = () => {
    setEditingHotelId(null);
    setHotelName('');
    setHotelSlug('');
    setHotelCountry('Sri Lanka');
    setHotelCity('Bentota');
    setHotelStar('4.5 Star');
    setHotelCategory('Beach Resort');
    setHotelMealPlan('Half Board');
    setHotelRoomType('Deluxe Ocean View');
    setHotelPriceUsd(150);
    setHotelRatingAvg(4.9);
    setHotelReviewCount(84);
    setHotelAmenitiesText('Infinity Pool, Oceanfront Spa, Free Wi-Fi, Airport Transfer');
    setHotelImage('/images/tour-sigiriya.jpg');
    setHotelDesc('');
    setHotelErrors({});
  };

  const handleSelectHotelForEdit = (h: HotelListing) => {
    setEditingHotelId(h.id);
    setHotelName(h.name);
    setHotelSlug(h.slug);
    setHotelCountry(h.country);
    setHotelCity(h.city);
    setHotelStar(h.starRating);
    setHotelCategory(h.category);
    setHotelMealPlan(h.mealPlan);
    setHotelRoomType(h.roomType);
    setHotelPriceUsd(h.pricePerNightUsd);
    setHotelRatingAvg(h.ratingAvg);
    setHotelReviewCount(h.reviewCount);
    setHotelAmenitiesText((h.amenities || []).join(', '));
    setHotelImage(h.image);
    setHotelDesc(h.description);
    setHotelErrors({});
    setNotice({ type: 'ok', text: `Loaded hotel "${h.name}" for editing.` });
  };

  const handleCreateOrSaveHotel = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!hotelName.trim() || hotelName.trim().length < 3) {
      errs.name = 'Hotel name is required (minimum 3 characters).';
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
    if (!Number.isFinite(hotelPriceUsd) || hotelPriceUsd < 10 || hotelPriceUsd > 25000) {
      errs.price = 'Nightly rate must be between $10 and $25,000 USD.';
    }
    if (!hotelImage.trim()) {
      errs.image = 'Please upload a hotel photo or enter an image URL.';
    }
    if (!hotelDesc.trim() || hotelDesc.trim().length < 6) {
      errs.desc = 'Please enter a property description.';
    }

    if (Object.keys(errs).length > 0) {
      setHotelErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted hotel validation errors.' });
      return;
    }

    setHotelErrors({});
    const parsedAmenities = hotelAmenitiesText
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);

    const updatedHotel: HotelListing = {
      id: editingHotelId || `hotel-${Date.now()}`,
      slug: (hotelSlug.trim() || hotelName.trim()).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: hotelName.trim(),
      country: hotelCountry.trim(),
      city: hotelCity.trim(),
      starRating: hotelStar,
      category: hotelCategory,
      mealPlan: hotelMealPlan,
      pricePerNightUsd: hotelPriceUsd,
      ratingAvg: Number.isFinite(hotelRatingAvg) ? hotelRatingAvg : 4.9,
      reviewCount: Number.isFinite(hotelReviewCount) ? hotelReviewCount : 1,
      image: hotelImage.trim(),
      description: hotelDesc.trim(),
      amenities: parsedAmenities.length > 0 ? parsedAmenities : [hotelMealPlan, 'Free Wi-Fi'],
      roomType: hotelRoomType.trim(),
    };

    if (editingHotelId) {
      setCatalogHotels((prev) => prev.map((h) => (h.id === editingHotelId ? updatedHotel : h)));
      setNotice({ type: 'ok', text: `Saved changes to hotel "${updatedHotel.name}".` });
    } else {
      setCatalogHotels((prev) => [updatedHotel, ...prev]);
      resetHotelForm();
      setNotice({ type: 'ok', text: `Added hotel "${updatedHotel.name}" to live Hotels catalog.` });
    }
  };

  // ============================================================================
  // 3. VEHICLES EDIT / CREATE HANDLERS
  // ============================================================================
  const resetVehicleForm = () => {
    setEditingVehId(null);
    setVehTitle('');
    setVehSlug('');
    setVehCountry('Sri Lanka');
    setVehExp('Land Experience');
    setVehType('Van');
    setVehSeats(8);
    setVehLuggage('6 Large Suitcases');
    setVehTransmission('Automatic • Dual A/C');
    setVehWithChauffeur(true);
    setVehPriceUsd(90);
    setVehPriceLkr(27000);
    setVehFeaturesText('English-Speaking Chauffeur, Fuel & Insurance Included, Wi-Fi Onboard, Bottled Water');
    setVehImage('/images/hero-highland-train.jpg');
    setVehDesc('');
    setVehErrors({});
  };

  const handleSelectVehicleForEdit = (v: VehicleListing) => {
    setEditingVehId(v.id);
    setVehTitle(v.title);
    setVehSlug(v.slug);
    setVehCountry(v.country);
    setVehExp(v.experienceCategory);
    setVehType(v.vehicleType);
    setVehSeats(v.seats);
    setVehLuggage(v.luggageCapacity);
    setVehTransmission(v.transmission);
    setVehWithChauffeur(v.withChauffeur);
    setVehPriceUsd(v.pricePerDayUsd);
    setVehPriceLkr(v.pricePerDayLkr);
    setVehFeaturesText((v.features || []).join(', '));
    setVehImage(v.image);
    setVehDesc(v.description);
    setVehErrors({});
    setNotice({ type: 'ok', text: `Loaded vehicle "${v.title}" for editing.` });
  };

  const handleCreateOrSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!vehTitle.trim() || vehTitle.trim().length < 3) {
      errs.title = 'Vehicle title is required (minimum 3 characters).';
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
    if (!vehDesc.trim() || vehDesc.trim().length < 6) {
      errs.desc = 'Please enter a vehicle description.';
    }

    if (Object.keys(errs).length > 0) {
      setVehErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted vehicle validation errors.' });
      return;
    }

    setVehErrors({});
    const parsedFeatures = vehFeaturesText
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);

    const updatedVehicle: VehicleListing = {
      id: editingVehId || `veh-${Date.now()}`,
      slug: (vehSlug.trim() || vehTitle.trim()).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: vehTitle.trim(),
      country: vehCountry,
      experienceCategory: vehExp,
      vehicleType: vehType,
      pricePerDayUsd: vehPriceUsd,
      pricePerDayLkr: Number.isFinite(vehPriceLkr) && vehPriceLkr > 0 ? vehPriceLkr : vehPriceUsd * 300,
      seats: vehSeats,
      luggageCapacity: vehLuggage.trim(),
      transmission: vehTransmission.trim() || 'Automatic • Climate Control',
      withChauffeur: vehWithChauffeur,
      image: vehImage.trim(),
      description: vehDesc.trim(),
      features: parsedFeatures.length > 0 ? parsedFeatures : ['Comprehensive Insurance'],
    };

    if (editingVehId) {
      setCatalogVehicles((prev) => prev.map((v) => (v.id === editingVehId ? updatedVehicle : v)));
      setNotice({ type: 'ok', text: `Saved changes to vehicle "${updatedVehicle.title}".` });
    } else {
      setCatalogVehicles((prev) => [updatedVehicle, ...prev]);
      resetVehicleForm();
      setNotice({
        type: 'ok',
        text: `Added vehicle "${updatedVehicle.title}" (${updatedVehicle.experienceCategory}) to live fleet.`,
      });
    }
  };

  // ============================================================================
  // 4. SPACES EDIT / CREATE HANDLERS
  // ============================================================================
  const resetSpaceForm = () => {
    setEditingSpaceId(null);
    setSpaceTitle('');
    setSpaceSlug('');
    setSpaceCountry('Sri Lanka');
    setSpaceLocation('Kandy Heritage Precinct');
    setSpaceType('Cultural');
    setSpaceExpLabel('Cultural Experience');
    setSpaceDuration('3 Hours');
    setSpaceCapacity('Up to 12 Guests');
    setSpacePriceUsd(75);
    setSpaceHighlightsText('Private Local Host, Refreshments Included, Curated Cultural Access');
    setSpaceImage('/images/tour-sigiriya.jpg');
    setSpaceDesc('');
    setSpaceErrors({});
  };

  const handleSelectSpaceForEdit = (sp: SpaceListing) => {
    setEditingSpaceId(sp.id);
    setSpaceTitle(sp.title);
    setSpaceSlug(sp.slug);
    setSpaceCountry(sp.country);
    setSpaceLocation(sp.location);
    setSpaceType(sp.spaceType);
    setSpaceExpLabel(sp.experienceLabel);
    setSpaceDuration(sp.durationHours);
    setSpaceCapacity(sp.capacityLabel);
    setSpacePriceUsd(sp.pricePerSessionUsd);
    setSpaceHighlightsText((sp.highlights || []).join(', '));
    setSpaceImage(sp.image);
    setSpaceDesc(sp.description);
    setSpaceErrors({});
    setNotice({ type: 'ok', text: `Loaded space "${sp.title}" for editing.` });
  };

  const handleCreateOrSaveSpace = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!spaceTitle.trim() || spaceTitle.trim().length < 3) {
      errs.title = 'Space title is required (minimum 3 characters).';
    }
    if (!spaceLocation.trim() || spaceLocation.trim().length < 2) {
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
    if (!spaceDesc.trim() || spaceDesc.trim().length < 6) {
      errs.desc = 'Please enter a space description.';
    }

    if (Object.keys(errs).length > 0) {
      setSpaceErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted space validation errors.' });
      return;
    }

    setSpaceErrors({});
    const parsedHighlights = spaceHighlightsText
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean);

    const updatedSpace: SpaceListing = {
      id: editingSpaceId || `space-${Date.now()}`,
      slug: (spaceSlug.trim() || spaceTitle.trim()).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: spaceTitle.trim(),
      country: spaceCountry,
      location: spaceLocation.trim(),
      spaceType,
      experienceLabel: spaceExpLabel,
      pricePerSessionUsd: spacePriceUsd,
      capacityLabel: spaceCapacity.trim() || 'Up to 10 Guests',
      durationHours: spaceDuration.trim(),
      image: spaceImage.trim(),
      description: spaceDesc.trim(),
      highlights: parsedHighlights.length > 0 ? parsedHighlights : [spaceExpLabel, spaceLocation.trim()],
    };

    if (editingSpaceId) {
      setCatalogSpaces((prev) => prev.map((sp) => (sp.id === editingSpaceId ? updatedSpace : sp)));
      setNotice({ type: 'ok', text: `Saved changes to space "${updatedSpace.title}".` });
    } else {
      setCatalogSpaces((prev) => [updatedSpace, ...prev]);
      resetSpaceForm();
      setNotice({ type: 'ok', text: `Added space "${updatedSpace.title}" to live Spaces catalog.` });
    }
  };

  // ============================================================================
  // 5. EVENTS EDIT / CREATE HANDLERS
  // ============================================================================
  const resetEventForm = () => {
    setEditingEvtId(null);
    setEvtTitle('');
    setEvtSlug('');
    setEvtCountry('Sri Lanka');
    setEvtCity('Kandy');
    setEvtVenue('Temple of the Sacred Tooth Precinct, Kandy');
    setEvtType('Festival');
    setEvtTimeMode('Annual');
    setEvtStartDate('2026-12-20');
    setEvtEndDate('2026-12-22');
    setEvtDateLabel('December 2026');
    setEvtPriceUsd(65);
    setEvtPriceLkr(19500);
    setEvtImage('/images/tour-amalfi.jpg');
    setEvtDesc('');
    setEvtErrors({});
  };

  const handleSelectEventForEdit = (evt: EventListing) => {
    setEditingEvtId(evt.id);
    setEvtTitle(evt.title);
    setEvtSlug(evt.slug);
    setEvtCountry(evt.country);
    setEvtCity(evt.city);
    setEvtVenue(evt.venue);
    setEvtType(evt.eventType);
    setEvtTimeMode(evt.timeMode);
    setEvtStartDate(evt.startDate);
    setEvtEndDate(evt.endDate);
    setEvtDateLabel(evt.dateLabel);
    setEvtPriceUsd(evt.priceUsd);
    setEvtPriceLkr(evt.priceLkr);
    setEvtImage(evt.image);
    setEvtDesc(evt.description);
    setEvtErrors({});
    setNotice({ type: 'ok', text: `Loaded event "${evt.title}" for editing.` });
  };

  const handleCreateOrSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!evtTitle.trim() || evtTitle.trim().length < 3) {
      errs.title = 'Event title is required (minimum 3 characters).';
    }
    if (!evtVenue.trim() || evtVenue.trim().length < 2) {
      errs.venue = 'Venue / city is required.';
    }
    if (!evtStartDate) {
      errs.startDate = 'Event start date is required.';
    }
    if (!Number.isFinite(evtPriceUsd) || evtPriceUsd < 5 || evtPriceUsd > 10000) {
      errs.price = 'Ticket price must be between $5 and $10,000 USD.';
    }
    if (!evtImage.trim()) {
      errs.image = 'Please upload an event banner photo or enter an image URL.';
    }
    if (!evtDesc.trim() || evtDesc.trim().length < 6) {
      errs.desc = 'Please enter an event description.';
    }

    if (Object.keys(errs).length > 0) {
      setEvtErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted event validation errors.' });
      return;
    }

    setEvtErrors({});
    const updatedEvt: EventListing = {
      id: editingEvtId || `evt-${Date.now()}`,
      slug: (evtSlug.trim() || evtTitle.trim()).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: evtTitle.trim(),
      country: evtCountry,
      city: evtCity.trim() || evtVenue.trim(),
      eventType: evtType,
      timeMode: evtTimeMode,
      dateLabel: evtDateLabel.trim() || evtStartDate,
      startDate: evtStartDate,
      endDate: evtEndDate || evtStartDate,
      priceUsd: evtPriceUsd,
      priceLkr: Number.isFinite(evtPriceLkr) && evtPriceLkr > 0 ? evtPriceLkr : evtPriceUsd * 300,
      image: evtImage.trim(),
      description: evtDesc.trim(),
      venue: evtVenue.trim(),
    };

    if (editingEvtId) {
      setCatalogEvents((prev) => prev.map((item) => (item.id === editingEvtId ? updatedEvt : item)));
      setNotice({ type: 'ok', text: `Saved changes to event "${updatedEvt.title}".` });
    } else {
      setCatalogEvents((prev) => [updatedEvt, ...prev]);
      resetEventForm();
      setNotice({ type: 'ok', text: `Published event "${updatedEvt.title}" to live Events catalog.` });
    }
  };

  // ============================================================================
  // 6. DESTINATIONS EDIT / CREATE HANDLERS
  // ============================================================================
  const resetDestinationForm = () => {
    setEditingDestId(null);
    setDestName('');
    setDestSlug('');
    setDestCountry('Sri Lanka');
    setDestFlag('LK');
    setDestType('Mountain');
    setDestPriceUsd(1250);
    setDestRating(4.9);
    setDestLinkedGuideSlug('sri-lanka-highlands');
    setDestHighlights('Nine Arch Bridge, Tea Estates, Waterfalls');
    setDestImage('/images/hero-highland-train.jpg');
    setDestDesc('');
    setDestErrors({});
  };

  const handleSelectDestinationForEdit = (d: AuraDestinationCard) => {
    setEditingDestId(d.id);
    setDestName(d.name);
    setDestSlug(d.slug);
    setDestCountry(d.country);
    setDestFlag(d.countryFlag || '');
    setDestType(d.destinationType);
    setDestPriceUsd(d.startingPriceUsd);
    setDestRating(d.rating);
    setDestLinkedGuideSlug(d.linkedGuideSlug || 'sri-lanka-highlands');
    setDestHighlights((d.highlights || []).join(', '));
    setDestImage(d.image);
    setDestDesc(d.description);
    setDestErrors({});
    setNotice({ type: 'ok', text: `Loaded destination "${d.name}" for editing.` });
  };

  const handleCreateOrSaveDestination = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!destName.trim() || destName.trim().length < 2) {
      errs.name = 'Destination name is required.';
    }
    if (!destCountry.trim() || destCountry.trim().length < 2) {
      errs.country = 'Country name is required.';
    }
    if (!Number.isFinite(destPriceUsd) || destPriceUsd < 20 || destPriceUsd > 25000) {
      errs.price = 'Starting package price must be between $20 and $25,000 USD.';
    }
    if (!destImage.trim()) {
      errs.image = 'Please upload a destination photo or enter an image URL.';
    }
    if (!destDesc.trim() || destDesc.trim().length < 6) {
      errs.desc = 'Destination description is required.';
    }

    if (Object.keys(errs).length > 0) {
      setDestErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted destination validation errors.' });
      return;
    }

    setDestErrors({});
    const updatedDest: AuraDestinationCard = {
      id: editingDestId || `dest-${Date.now()}`,
      slug: (destSlug.trim() || destName.trim()).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: destName.trim(),
      country: destCountry.trim(),
      countryFlag: destFlag.trim(),
      destinationType: destType,
      startingPriceUsd: destPriceUsd,
      rating: Number.isFinite(destRating) ? destRating : 4.9,
      image: destImage.trim(),
      description: destDesc.trim(),
      highlights: destHighlights
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      linkedGuideSlug: destLinkedGuideSlug.trim() || 'sri-lanka-highlands',
    };

    if (editingDestId) {
      setCatalogDestinations((prev) => prev.map((d) => (d.id === editingDestId ? updatedDest : d)));
      setNotice({ type: 'ok', text: `Saved changes to destination "${updatedDest.name}".` });
    } else {
      setCatalogDestinations((prev) => [updatedDest, ...prev]);
      resetDestinationForm();
      setNotice({ type: 'ok', text: `Added destination "${updatedDest.name}" to live Destinations catalog.` });
    }
  };

  // ============================================================================
  // 7. GALLERY EDIT / CREATE HANDLERS
  // ============================================================================
  const resetGalleryForm = () => {
    setEditingGalId(null);
    setGalTitle('');
    setGalCountry('Sri Lanka');
    setGalCategory('Sri Lanka');
    setGalDate('November 2026');
    setGalImage('/images/tour-sigiriya.jpg');
    setGalPhotographer('Nimuthu Jayasinghe');
    setGalDesc('');
    setGalErrors({});
  };

  const handleSelectGalleryForEdit = (g: GalleryItem) => {
    setEditingGalId(g.id);
    setGalTitle(g.title);
    setGalCountry(g.country);
    setGalCategory(g.category);
    setGalDate(g.date);
    setGalImage(g.image);
    setGalPhotographer(g.photographer);
    setGalDesc(g.description);
    setGalErrors({});
    setNotice({ type: 'ok', text: `Loaded gallery photo "${g.title}" for editing.` });
  };

  const handleCreateOrSaveGalleryItem = (e: React.FormEvent) => {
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
    if (!galDesc.trim() || galDesc.trim().length < 5) {
      errs.desc = 'Photo caption is required.';
    }

    if (Object.keys(errs).length > 0) {
      setGalErrors(errs);
      setNotice({ type: 'err', text: 'Please fix the highlighted gallery validation errors.' });
      return;
    }

    setGalErrors({});
    const updatedGal: GalleryItem = {
      id: editingGalId || `gal-${Date.now()}`,
      title: galTitle.trim(),
      country: galCountry.trim(),
      category: galCategory,
      date:
        galDate.trim() ||
        new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      image: galImage.trim(),
      description: galDesc.trim(),
      photographer: galPhotographer.trim() || 'Editorial Team',
    };

    if (editingGalId) {
      setCatalogGallery((prev) => prev.map((item) => (item.id === editingGalId ? updatedGal : item)));
      setNotice({ type: 'ok', text: `Saved changes to gallery photo "${updatedGal.title}".` });
    } else {
      setCatalogGallery((prev) => [updatedGal, ...prev]);
      resetGalleryForm();
      setNotice({ type: 'ok', text: `Added photo "${updatedGal.title}" to live Gallery.` });
    }
  };

  // ============================================================================
  // 8. BLOGS EDIT / CREATE HANDLERS
  // ============================================================================
  const resetBlogForm = () => {
    setEditingBlogId(null);
    setBlogTitle('');
    setBlogSlug('');
    setBlogSubtitle('');
    setBlogCategory('Destination Guide');
    setBlogAuthor('Nimuthu Jayasinghe');
    setBlogAuthorRole('Destination Specialist');
    setBlogAuthorCreds('Verified Field Dispatch');
    setBlogPublishedAt('2026-11-17');
    setBlogReadTime(6);
    setBlogEmbeddedTourSlug('sri-lanka-10-days-dream-route');
    setBlogTakeawaysLines(
      'Book scenic highland rail seats at least 30 days ahead.\nCombine Cultural Triangle mornings with afternoon wildlife safaris.\nChoose boutique tea bungalows with half-board dining.'
    );
    setBlogImage('/images/blog-editorial.jpg');
    setBlogErrors({});
  };

  const handleSelectBlogForEdit = (b: BlogPost) => {
    setEditingBlogId(b.id);
    setBlogTitle(b.title);
    setBlogSlug(b.slug);
    setBlogSubtitle(b.subtitle);
    setBlogCategory(b.category);
    setBlogAuthor(b.author.name);
    setBlogAuthorRole(b.author.role);
    setBlogAuthorCreds(b.author.credentials);
    setBlogPublishedAt(b.publishedAt);
    setBlogReadTime(b.readingTimeMinutes);
    setBlogEmbeddedTourSlug(b.embeddedTourSlug);
    setBlogTakeawaysLines((b.sections?.[0]?.checklistItems || []).join('\n'));
    setBlogImage(b.heroImage);
    setBlogErrors({});
    setNotice({ type: 'ok', text: `Loaded blog article "${b.title}" for editing.` });
  };

  const handleCreateOrSaveBlog = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs: Record<string, string> = {};
    if (!blogTitle.trim() || blogTitle.trim().length < 4) {
      errs.title = 'Blog article title is required (minimum 4 characters).';
    }
    if (!blogSubtitle.trim() || blogSubtitle.trim().length < 8) {
      errs.subtitle = 'Article excerpt / subtitle is required.';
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
    const existingBlog = editingBlogId ? catalogBlogs.find((b) => b.id === editingBlogId) : null;
    const baseBlog = existingBlog || BLOG_POSTS[0];
    const parsedTakeaways = blogTakeawaysLines
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const updatedSections = baseBlog.sections.map((sec, idx) =>
      idx === 0 && parsedTakeaways.length > 0
        ? { ...sec, checklistItems: parsedTakeaways }
        : sec
    );

    const updatedBlog: BlogPost = {
      ...baseBlog,
      id: existingBlog ? existingBlog.id : `blog-${Date.now()}`,
      slug: (blogSlug.trim() || blogTitle.trim()).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: blogTitle.trim(),
      subtitle: blogSubtitle.trim(),
      category: blogCategory,
      heroImage: blogImage.trim(),
      author: {
        name: blogAuthor.trim(),
        role: blogAuthorRole.trim() || 'Destination Specialist',
        credentials: blogAuthorCreds.trim() || 'Verified Field Dispatch',
      },
      publishedAt: blogPublishedAt.trim() || new Date().toISOString().slice(0, 10),
      lastVerifiedAt: new Date().toISOString().slice(0, 10),
      readingTimeMinutes: blogReadTime,
      embeddedTourSlug: blogEmbeddedTourSlug.trim() || TOURS[0].slug,
      sections: updatedSections,
    };

    if (editingBlogId) {
      setCatalogBlogs((prev) => prev.map((b) => (b.id === editingBlogId ? updatedBlog : b)));
      setNotice({ type: 'ok', text: `Saved changes to blog article "${updatedBlog.title}".` });
    } else {
      setCatalogBlogs((prev) => [updatedBlog, ...prev]);
      resetBlogForm();
      setNotice({ type: 'ok', text: `Published blog article "${updatedBlog.title}" to live Blogs.` });
    }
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
              className="btn btn-outline btn-sm"
              onClick={async () => {
                await resetCatalogToDefaults();
                setNotice({ type: 'ok', text: 'Restored all 8 catalog categories to factory default items.' });
              }}
            >
              Reset Default Catalog
            </button>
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
                      Catalog Inventory Summary (Click any section to add, edit, or remove items)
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

              {/* ================================================================
                  4. TOURS MANAGEMENT (CREATE + FULL EDIT OF EVERY TOUR & DAY)
                 ================================================================ */}
              {activeTab === 'TOURS' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 480px', gap: '1.5rem', alignItems: 'start' }}>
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
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                        All Tours ({catalogTours.length}) — Click &ldquo;Edit&rdquo; on any row to modify all details &amp; itinerary
                      </span>
                      {editingTourId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                          onClick={resetTourForm}
                        >
                          + Add New Tour
                        </button>
                      )}
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Tour Package</th>
                          <th style={thStyle}>Type &amp; Cities</th>
                          <th style={thStyle}>Duration</th>
                          <th style={thStyle}>Starting Price</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogTours.map((t) => {
                          const citiesCount = t.citiesVisited?.length || t.itinerary.length;
                          const isEditing = editingTourId === t.id;
                          return (
                            <tr
                              key={t.id}
                              style={{
                                background: isEditing ? 'rgba(11, 79, 108, 0.06)' : undefined,
                              }}
                            >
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
                                  {citiesCount} Cities • {t.itinerary.length} Days
                                </div>
                              </td>
                              <td style={cellStyle}>{t.durationLabel}</td>
                              <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                                {formatPrice(t.basePriceUsd)}
                              </td>
                              <td style={{ ...cellStyle, textAlign: 'right' }}>
                                <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-ocean btn-sm"
                                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                                    onClick={() => handleSelectTourForEdit(t)}
                                  >
                                    {isEditing ? 'Editing' : 'Edit'}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                    onClick={() => {
                                      setCatalogTours((prev) => prev.filter((item) => item.id !== t.id));
                                      if (editingTourId === t.id) resetTourForm();
                                      setNotice({ type: 'ok', text: `Removed tour "${t.title}".` });
                                    }}
                                  >
                                    Remove
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* TOUR FULL EDITOR PANEL */}
                  <div
                    style={{
                      background: 'var(--bg-surface)',
                      border: editingTourId ? '2px solid var(--color-ocean)' : '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                      maxHeight: '85vh',
                      overflowY: 'auto',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '1rem',
                      }}
                    >
                      <h2 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>
                        {editingTourId ? 'Edit Tour Package (All Fields)' : 'Add New Tour Package'}
                      </h2>
                      {editingTourId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.2rem 0.55rem', fontSize: '0.72rem' }}
                          onClick={resetTourForm}
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>

                    <form onSubmit={handleCreateOrSaveTour} noValidate>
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
                          placeholder="e.g. Sri Lanka 10 Days - Dream Route"
                        />
                        {tourErrors.title && <div className="form-error-msg">{tourErrors.title}</div>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">URL Slug</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTourSlug}
                            onChange={(e) => setNewTourSlug(e.target.value)}
                            placeholder="auto-generated-from-title"
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Featured Badge</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTourFeaturedBadge}
                            onChange={(e) => setNewTourFeaturedBadge(e.target.value)}
                            placeholder="Tailor Made • Best Seller"
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Subtitle / Short Tagline</label>
                        <input
                          type="text"
                          className="form-input"
                          value={newTourSubtitle}
                          onChange={(e) => setNewTourSubtitle(e.target.value)}
                          placeholder="10 Days 9 Nights Tailor-Made Sri Lanka Journey..."
                        />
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

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Primary Category</label>
                          <select
                            className="form-select"
                            value={newTourCategory}
                            onChange={(e) => setNewTourCategory(e.target.value as Tour['category'])}
                          >
                            <option value="Cultural & Culinary">Cultural &amp; Culinary</option>
                            <option value="Mountain & Trekking">Mountain &amp; Trekking</option>
                            <option value="Coastal & Sailing">Coastal &amp; Sailing</option>
                            <option value="Wildlife & Nature">Wildlife &amp; Nature</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Difficulty</label>
                          <select
                            className="form-select"
                            value={newTourDifficulty}
                            onChange={(e) => setNewTourDifficulty(e.target.value as Tour['difficulty'])}
                          >
                            <option value="Easy">Easy</option>
                            <option value="Moderate">Moderate</option>
                            <option value="Challenging">Challenging</option>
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

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Days (1–60) *</label>
                          <input
                            type="number"
                            className={`form-input ${tourErrors.days ? 'input-error' : ''}`}
                            value={newTourDays}
                            onChange={(e) => {
                              const d = Number(e.target.value);
                              setNewTourDays(d);
                              const n = Math.max(0, d - 1);
                              setNewTourDurationLabel(n > 0 ? `${d} Days ${n} Nights` : `${d} Day`);
                              if (tourErrors.days) setTourErrors((p) => ({ ...p, days: '' }));
                            }}
                          />
                          {tourErrors.days && <div className="form-error-msg">{tourErrors.days}</div>}
                        </div>
                        <div className="form-group">
                          <label className="form-label">Duration Label</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTourDurationLabel}
                            onChange={(e) => setNewTourDurationLabel(e.target.value)}
                            placeholder="10 Days 9 Nights"
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Adult Price (USD) *</label>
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
                        <div className="form-group">
                          <label className="form-label">Child Price (USD)</label>
                          <input
                            type="number"
                            className="form-input"
                            value={newTourChildPrice}
                            onChange={(e) => setNewTourChildPrice(Number(e.target.value))}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.5rem' }}>
                        <div className="form-group">
                          <label className="form-label">Deposit %</label>
                          <input
                            type="number"
                            className="form-input"
                            value={newTourDepositPct}
                            onChange={(e) => setNewTourDepositPct(Number(e.target.value))}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Free Cancel (h)</label>
                          <input
                            type="number"
                            className="form-input"
                            value={newTourCancelHours}
                            onChange={(e) => setNewTourCancelHours(Number(e.target.value))}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Min Guests</label>
                          <input
                            type="number"
                            className="form-input"
                            value={newTourMinGroup}
                            onChange={(e) => setNewTourMinGroup(Number(e.target.value))}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Max Guests</label>
                          <input
                            type="number"
                            className="form-input"
                            value={newTourMaxGroup}
                            onChange={(e) => setNewTourMaxGroup(Number(e.target.value))}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                        <div className="form-group">
                          <label className="form-label">Best Season</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTourBestSeason}
                            onChange={(e) => setNewTourBestSeason(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Start Point</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTourStartPoint}
                            onChange={(e) => setNewTourStartPoint(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">End Point</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTourEndPoint}
                            onChange={(e) => setNewTourEndPoint(e.target.value)}
                          />
                        </div>
                      </div>

                      <AdminImagePicker
                        label="Primary Cover Image *"
                        value={newTourImage}
                        onChange={(url) => {
                          setNewTourImage(url);
                          if (tourErrors.image) setTourErrors((p) => ({ ...p, image: '' }));
                        }}
                        error={tourErrors.image}
                        onNotify={setNotice}
                      />

                      <div className="form-group">
                        <label className="form-label">Gallery Carousel Images (Comma-Separated URLs)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={newTourGalleryText}
                          onChange={(e) => setNewTourGalleryText(e.target.value)}
                          placeholder="/images/tour-sigiriya.jpg, /images/hero-highland-train.jpg"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Tour Summary Description</label>
                        <textarea
                          rows={3}
                          className="form-textarea"
                          value={newTourSummaryDesc}
                          onChange={(e) => setNewTourSummaryDesc(e.target.value)}
                          placeholder="Detailed overview shown in the Tour Summary card..."
                        />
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
                          placeholder="Negombo, Anuradhapura, Sigiriya, Kandy, Nuwara Eliya, Yala, Kalutara, Colombo"
                        />
                        {tourErrors.region && <div className="form-error-msg">{tourErrors.region}</div>}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Tour Themes (Comma-Separated)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={newTourThemesText}
                          onChange={(e) => setNewTourThemesText(e.target.value)}
                          placeholder="Beach, City Tours, Culture, History, Nature, Wildlife"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Top Key Inclusions Chips (Comma-Separated)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={newTourKeyInclusionsText}
                          onChange={(e) => setNewTourKeyInclusionsText(e.target.value)}
                          placeholder="Accommodation, Airport Pick-up, Airport Drop-off, Breakfast & Dinner..."
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Full Inclusions List (One per line)</label>
                        <textarea
                          rows={3}
                          className="form-textarea"
                          value={newTourInclusionsLines}
                          onChange={(e) => setNewTourInclusionsLines(e.target.value)}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Full Exclusions List (One per line)</label>
                        <textarea
                          rows={2}
                          className="form-textarea"
                          value={newTourExclusionsLines}
                          onChange={(e) => setNewTourExclusionsLines(e.target.value)}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Booking Conditions (One per line)</label>
                        <textarea
                          rows={2}
                          className="form-textarea"
                          value={newTourConditionsLines}
                          onChange={(e) => setNewTourConditionsLines(e.target.value)}
                        />
                      </div>

                      {/* Lead Guide Info */}
                      <div
                        style={{
                          padding: '0.85rem',
                          background: 'var(--bg-canvas)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-sm)',
                          marginBottom: '1rem',
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '0.8rem', marginBottom: '0.55rem' }}>
                          Lead Specialist / Guide Details
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                          <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                            <label className="form-label">Guide Name</label>
                            <input
                              type="text"
                              className="form-input"
                              value={newTourGuideName}
                              onChange={(e) => setNewTourGuideName(e.target.value)}
                            />
                          </div>
                          <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                            <label className="form-label">Guide Role</label>
                            <input
                              type="text"
                              className="form-input"
                              value={newTourGuideRole}
                              onChange={(e) => setNewTourGuideRole(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">Guide Bio</label>
                          <input
                            type="text"
                            className="form-input"
                            value={newTourGuideBio}
                            onChange={(e) => setNewTourGuideBio(e.target.value)}
                          />
                        </div>
                      </div>

                      {/* DAY-BY-DAY ITINERARY EDITOR */}
                      <div
                        style={{
                          padding: '0.9rem',
                          background: 'var(--bg-canvas)',
                          border: '1px solid var(--border-strong)',
                          borderRadius: 'var(--radius-sm)',
                          marginBottom: '1rem',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '0.75rem',
                          }}
                        >
                          <span style={{ fontWeight: 800, fontSize: '0.84rem' }}>
                            Day-by-Day Itinerary ({newTourItinerary.length} Blocks)
                          </span>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.22rem 0.6rem', fontSize: '0.74rem' }}
                            onClick={handleAddItineraryDay}
                          >
                            + Add Day
                          </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                          {newTourItinerary.map((dayItem, idx) => (
                            <div
                              key={idx}
                              style={{
                                background: 'var(--bg-surface)',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: 'var(--radius-sm)',
                                padding: '0.75rem',
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  marginBottom: '0.5rem',
                                }}
                              >
                                <strong style={{ fontSize: '0.78rem', color: 'var(--color-ocean)' }}>
                                  #{idx + 1}: {dayItem.dayLabel || `Day ${dayItem.day}`} — {dayItem.cityName || dayItem.location}
                                </strong>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  style={{
                                    padding: '0.15rem 0.45rem',
                                    fontSize: '0.7rem',
                                    color: 'var(--color-coral)',
                                  }}
                                  onClick={() => handleRemoveItineraryDay(idx)}
                                >
                                  Remove Day
                                </button>
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                <div className="form-group" style={{ marginBottom: '0.45rem' }}>
                                  <label className="form-label" style={{ fontSize: '0.72rem' }}>
                                    Day Label (e.g. Day 01, Day 07 &amp; 08)
                                  </label>
                                  <input
                                    type="text"
                                    className="form-input"
                                    style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                                    value={dayItem.dayLabel || `Day ${String(dayItem.day).padStart(2, '0')}`}
                                    onChange={(e) => handleUpdateItineraryDay(idx, { dayLabel: e.target.value })}
                                  />
                                </div>
                                <div className="form-group" style={{ marginBottom: '0.45rem' }}>
                                  <label className="form-label" style={{ fontSize: '0.72rem' }}>
                                    City Name
                                  </label>
                                  <input
                                    type="text"
                                    className="form-input"
                                    style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                                    value={dayItem.cityName || dayItem.location}
                                    onChange={(e) =>
                                      handleUpdateItineraryDay(idx, {
                                        cityName: e.target.value,
                                        location: e.target.value,
                                      })
                                    }
                                  />
                                </div>
                              </div>

                              <div className="form-group" style={{ marginBottom: '0.45rem' }}>
                                <label className="form-label" style={{ fontSize: '0.72rem' }}>
                                  Day Headline / Title
                                </label>
                                <input
                                  type="text"
                                  className="form-input"
                                  style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                                  value={dayItem.title}
                                  onChange={(e) => handleUpdateItineraryDay(idx, { title: e.target.value })}
                                />
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                <div className="form-group" style={{ marginBottom: '0.45rem' }}>
                                  <label className="form-label" style={{ fontSize: '0.72rem' }}>
                                    Accommodation / Hotel
                                  </label>
                                  <input
                                    type="text"
                                    className="form-input"
                                    style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                                    value={dayItem.accommodation || ''}
                                    onChange={(e) => handleUpdateItineraryDay(idx, { accommodation: e.target.value })}
                                  />
                                </div>
                                <div className="form-group" style={{ marginBottom: '0.45rem' }}>
                                  <label className="form-label" style={{ fontSize: '0.72rem' }}>
                                    Meal Plan
                                  </label>
                                  <input
                                    type="text"
                                    className="form-input"
                                    style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                                    value={dayItem.mealPlan || ''}
                                    onChange={(e) => handleUpdateItineraryDay(idx, { mealPlan: e.target.value })}
                                  />
                                </div>
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                <div className="form-group" style={{ marginBottom: '0.45rem' }}>
                                  <label className="form-label" style={{ fontSize: '0.72rem' }}>
                                    Travel Time
                                  </label>
                                  <input
                                    type="text"
                                    className="form-input"
                                    style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                                    value={dayItem.travelTime || ''}
                                    onChange={(e) => handleUpdateItineraryDay(idx, { travelTime: e.target.value })}
                                  />
                                </div>
                                <div className="form-group" style={{ marginBottom: '0.45rem' }}>
                                  <label className="form-label" style={{ fontSize: '0.72rem' }}>
                                    Transport Mode
                                  </label>
                                  <input
                                    type="text"
                                    className="form-input"
                                    style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                                    value={dayItem.transportMode || ''}
                                    onChange={(e) => handleUpdateItineraryDay(idx, { transportMode: e.target.value })}
                                  />
                                </div>
                              </div>

                              <div className="form-group" style={{ marginBottom: '0.45rem' }}>
                                <label className="form-label" style={{ fontSize: '0.72rem' }}>
                                  Day Summary
                                </label>
                                <textarea
                                  rows={2}
                                  className="form-textarea"
                                  style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                                  value={dayItem.summary}
                                  onChange={(e) => handleUpdateItineraryDay(idx, { summary: e.target.value })}
                                />
                              </div>

                              <div className="form-group" style={{ marginBottom: '0.45rem' }}>
                                <label className="form-label" style={{ fontSize: '0.72rem' }}>
                                  Activities (Comma-Separated)
                                </label>
                                <input
                                  type="text"
                                  className="form-input"
                                  style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                                  value={(dayItem.activities || []).join(', ')}
                                  onChange={(e) =>
                                    handleUpdateItineraryDay(idx, {
                                      activities: e.target.value
                                        .split(',')
                                        .map((a) => a.trim())
                                        .filter(Boolean),
                                    })
                                  }
                                />
                              </div>

                              <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label" style={{ fontSize: '0.72rem' }}>
                                  Day Image URL
                                </label>
                                <input
                                  type="text"
                                  className="form-input"
                                  style={{ padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}
                                  value={dayItem.dayImage || ''}
                                  onChange={(e) => handleUpdateItineraryDay(idx, { dayImage: e.target.value })}
                                  placeholder="/images/tour-sigiriya.jpg"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* FAQS EDITOR */}
                      <div
                        style={{
                          padding: '0.9rem',
                          background: 'var(--bg-canvas)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-sm)',
                          marginBottom: '1rem',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '0.65rem',
                          }}
                        >
                          <span style={{ fontWeight: 800, fontSize: '0.82rem' }}>
                            Package FAQs ({newTourFaqs.length})
                          </span>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.2rem 0.55rem', fontSize: '0.72rem' }}
                            onClick={() =>
                              setNewTourFaqs((prev) => [
                                ...prev,
                                {
                                  question: 'Can we customize hotel categories?',
                                  answer: 'Yes, all hotels and daily pacing can be tailored to your group.',
                                },
                              ])
                            }
                          >
                            + Add FAQ
                          </button>
                        </div>
                        {newTourFaqs.map((faq, fIdx) => (
                          <div
                            key={fIdx}
                            style={{
                              background: 'var(--bg-surface)',
                              border: '1px solid var(--border-subtle)',
                              borderRadius: 'var(--radius-sm)',
                              padding: '0.6rem',
                              marginBottom: '0.5rem',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                              <span style={{ fontSize: '0.72rem', fontWeight: 700 }}>FAQ #{fIdx + 1}</span>
                              <button
                                type="button"
                                onClick={() => setNewTourFaqs((prev) => prev.filter((_, i) => i !== fIdx))}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--color-coral)',
                                  fontSize: '0.7rem',
                                  cursor: 'pointer',
                                  fontWeight: 700,
                                }}
                              >
                                Remove
                              </button>
                            </div>
                            <input
                              type="text"
                              className="form-input"
                              style={{ padding: '0.35rem 0.55rem', fontSize: '0.76rem', marginBottom: '0.35rem' }}
                              value={faq.question}
                              onChange={(e) =>
                                setNewTourFaqs((prev) =>
                                  prev.map((item, i) => (i === fIdx ? { ...item, question: e.target.value } : item))
                                )
                              }
                              placeholder="Question"
                            />
                            <textarea
                              rows={2}
                              className="form-textarea"
                              style={{ padding: '0.35rem 0.55rem', fontSize: '0.76rem' }}
                              value={faq.answer}
                              onChange={(e) =>
                                setNewTourFaqs((prev) =>
                                  prev.map((item, i) => (i === fIdx ? { ...item, answer: e.target.value } : item))
                                )
                              }
                              placeholder="Answer"
                            />
                          </div>
                        ))}
                      </div>

                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        {editingTourId ? 'Save Changes to Tour Package' : 'Publish New Tour Package'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* ================================================================
                  5. HOTELS MANAGEMENT (CREATE + FULL EDIT)
                 ================================================================ */}
              {activeTab === 'HOTELS' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 440px', gap: '1.5rem', alignItems: 'start' }}>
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
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                        All Hotels ({catalogHotels.length}) — Click &ldquo;Edit&rdquo; on any row to modify
                      </span>
                      {editingHotelId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                          onClick={resetHotelForm}
                        >
                          + Add New Hotel
                        </button>
                      )}
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Hotel / Resort</th>
                          <th style={thStyle}>Location</th>
                          <th style={thStyle}>Rating &amp; Category</th>
                          <th style={thStyle}>Meal Plan</th>
                          <th style={thStyle}>Rate / Night</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogHotels.map((h) => {
                          const isEditing = editingHotelId === h.id;
                          return (
                            <tr
                              key={h.id}
                              style={{ background: isEditing ? 'rgba(11, 79, 108, 0.06)' : undefined }}
                            >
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
                                <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-ocean btn-sm"
                                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                                    onClick={() => handleSelectHotelForEdit(h)}
                                  >
                                    {isEditing ? 'Editing' : 'Edit'}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                    onClick={() => {
                                      setCatalogHotels((prev) => prev.filter((item) => item.id !== h.id));
                                      if (editingHotelId === h.id) resetHotelForm();
                                      setNotice({ type: 'ok', text: `Removed hotel "${h.name}".` });
                                    }}
                                  >
                                    Remove
                                  </button>
                                </div>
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
                      border: editingHotelId ? '2px solid var(--color-ocean)' : '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h2 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>
                        {editingHotelId ? 'Edit Hotel Listing' : 'Add New Hotel'}
                      </h2>
                      {editingHotelId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.2rem 0.55rem', fontSize: '0.72rem' }}
                          onClick={resetHotelForm}
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <form onSubmit={handleCreateOrSaveHotel} noValidate>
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

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Guest Score (1.0–5.0)</label>
                          <input
                            type="number"
                            step="0.1"
                            className="form-input"
                            value={hotelRatingAvg}
                            onChange={(e) => setHotelRatingAvg(Number(e.target.value))}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Reviews Count</label>
                          <input
                            type="number"
                            className="form-input"
                            value={hotelReviewCount}
                            onChange={(e) => setHotelReviewCount(Number(e.target.value))}
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Amenities (Comma-Separated)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={hotelAmenitiesText}
                          onChange={(e) => setHotelAmenitiesText(e.target.value)}
                          placeholder="Infinity Pool, Spa, Free Wi-Fi, Airport Transfer"
                        />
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
                          rows={3}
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
                        {editingHotelId ? 'Save Changes to Hotel' : 'Publish Hotel'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* ================================================================
                  6. VEHICLES MANAGEMENT (CREATE + FULL EDIT)
                 ================================================================ */}
              {activeTab === 'VEHICLES' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 440px', gap: '1.5rem', alignItems: 'start' }}>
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
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                        All Vehicles ({catalogVehicles.length}) — Click &ldquo;Edit&rdquo; on any row to modify
                      </span>
                      {editingVehId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                          onClick={resetVehicleForm}
                        >
                          + Add New Vehicle
                        </button>
                      )}
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Vehicle</th>
                          <th style={thStyle}>Country</th>
                          <th style={thStyle}>Experience &amp; Type</th>
                          <th style={thStyle}>Capacity</th>
                          <th style={thStyle}>Rate / Day</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogVehicles.map((v) => {
                          const isEditing = editingVehId === v.id;
                          return (
                            <tr
                              key={v.id}
                              style={{ background: isEditing ? 'rgba(11, 79, 108, 0.06)' : undefined }}
                            >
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
                                <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-ocean btn-sm"
                                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                                    onClick={() => handleSelectVehicleForEdit(v)}
                                  >
                                    {isEditing ? 'Editing' : 'Edit'}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                    onClick={() => {
                                      setCatalogVehicles((prev) => prev.filter((item) => item.id !== v.id));
                                      if (editingVehId === v.id) resetVehicleForm();
                                      setNotice({ type: 'ok', text: `Removed vehicle "${v.title}".` });
                                    }}
                                  >
                                    Remove
                                  </button>
                                </div>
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
                      border: editingVehId ? '2px solid var(--color-ocean)' : '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h2 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>
                        {editingVehId ? 'Edit Vehicle Listing' : 'Add New Vehicle'}
                      </h2>
                      {editingVehId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.2rem 0.55rem', fontSize: '0.72rem' }}
                          onClick={resetVehicleForm}
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <form onSubmit={handleCreateOrSaveVehicle} noValidate>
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

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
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
                          <label className="form-label">Rate (USD) *</label>
                          <input
                            type="number"
                            className={`form-input ${vehErrors.price ? 'input-error' : ''}`}
                            value={vehPriceUsd}
                            onChange={(e) => {
                              const usd = Number(e.target.value);
                              setVehPriceUsd(usd);
                              setVehPriceLkr(usd * 300);
                              if (vehErrors.price) setVehErrors((p) => ({ ...p, price: '' }));
                            }}
                          />
                          {vehErrors.price && <div className="form-error-msg">{vehErrors.price}</div>}
                        </div>
                        <div className="form-group">
                          <label className="form-label">Rate (LKR)</label>
                          <input
                            type="number"
                            className="form-input"
                            value={vehPriceLkr}
                            onChange={(e) => setVehPriceLkr(Number(e.target.value))}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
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
                        <div className="form-group">
                          <label className="form-label">Transmission &amp; A/C</label>
                          <input
                            type="text"
                            className="form-input"
                            value={vehTransmission}
                            onChange={(e) => setVehTransmission(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', fontWeight: 600 }}>
                          <input
                            type="checkbox"
                            checked={vehWithChauffeur}
                            onChange={(e) => setVehWithChauffeur(e.target.checked)}
                          />
                          Includes Dedicated Chauffeur / Pilot / Captain
                        </label>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Included Features (Comma-Separated)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={vehFeaturesText}
                          onChange={(e) => setVehFeaturesText(e.target.value)}
                        />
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
                          rows={3}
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
                        {editingVehId ? 'Save Changes to Vehicle' : 'Publish Vehicle'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* ================================================================
                  7. SPACES MANAGEMENT (CREATE + FULL EDIT)
                 ================================================================ */}
              {activeTab === 'SPACES' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 440px', gap: '1.5rem', alignItems: 'start' }}>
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
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                        All Spaces ({catalogSpaces.length}) — Click &ldquo;Edit&rdquo; on any row to modify
                      </span>
                      {editingSpaceId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                          onClick={resetSpaceForm}
                        >
                          + Add New Space
                        </button>
                      )}
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Space Title</th>
                          <th style={thStyle}>Country &amp; Location</th>
                          <th style={thStyle}>Space Type</th>
                          <th style={thStyle}>Duration</th>
                          <th style={thStyle}>Rate</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogSpaces.map((sp) => {
                          const isEditing = editingSpaceId === sp.id;
                          return (
                            <tr
                              key={sp.id}
                              style={{ background: isEditing ? 'rgba(11, 79, 108, 0.06)' : undefined }}
                            >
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
                                <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-ocean btn-sm"
                                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                                    onClick={() => handleSelectSpaceForEdit(sp)}
                                  >
                                    {isEditing ? 'Editing' : 'Edit'}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                    onClick={() => {
                                      setCatalogSpaces((prev) => prev.filter((item) => item.id !== sp.id));
                                      if (editingSpaceId === sp.id) resetSpaceForm();
                                      setNotice({ type: 'ok', text: `Removed space "${sp.title}".` });
                                    }}
                                  >
                                    Remove
                                  </button>
                                </div>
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
                      border: editingSpaceId ? '2px solid var(--color-ocean)' : '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h2 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>
                        {editingSpaceId ? 'Edit Space Listing' : 'Add New Space'}
                      </h2>
                      {editingSpaceId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.2rem 0.55rem', fontSize: '0.72rem' }}
                          onClick={resetSpaceForm}
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <form onSubmit={handleCreateOrSaveSpace} noValidate>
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
                            onChange={(e) => {
                              const st = e.target.value as SpaceListing['spaceType'];
                              setSpaceType(st);
                              setSpaceExpLabel(`${st} Experience` as SpaceListing['experienceLabel']);
                            }}
                          >
                            <option value="Natural">Natural</option>
                            <option value="Cultural">Cultural</option>
                            <option value="Food">Food</option>
                            <option value="Region">Region</option>
                            <option value="Adventure">Adventure</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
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
                        <div className="form-group">
                          <label className="form-label">Capacity Label</label>
                          <input
                            type="text"
                            className="form-input"
                            value={spaceCapacity}
                            onChange={(e) => setSpaceCapacity(e.target.value)}
                            placeholder="Up to 12 Guests"
                          />
                        </div>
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

                      <div className="form-group">
                        <label className="form-label">Highlights (Comma-Separated)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={spaceHighlightsText}
                          onChange={(e) => setSpaceHighlightsText(e.target.value)}
                        />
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
                          rows={3}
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
                        {editingSpaceId ? 'Save Changes to Space' : 'Publish Space'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* ================================================================
                  8. EVENTS MANAGEMENT (CREATE + FULL EDIT)
                 ================================================================ */}
              {activeTab === 'EVENTS' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 440px', gap: '1.5rem', alignItems: 'start' }}>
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
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                        All Events ({catalogEvents.length}) — Click &ldquo;Edit&rdquo; on any row to modify
                      </span>
                      {editingEvtId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                          onClick={resetEventForm}
                        >
                          + Add New Event
                        </button>
                      )}
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Event Title</th>
                          <th style={thStyle}>Country &amp; Venue</th>
                          <th style={thStyle}>Type &amp; Mode</th>
                          <th style={thStyle}>Date</th>
                          <th style={thStyle}>Ticket Price</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogEvents.map((evt) => {
                          const isEditing = editingEvtId === evt.id;
                          return (
                            <tr
                              key={evt.id}
                              style={{ background: isEditing ? 'rgba(11, 79, 108, 0.06)' : undefined }}
                            >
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
                                <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-ocean btn-sm"
                                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                                    onClick={() => handleSelectEventForEdit(evt)}
                                  >
                                    {isEditing ? 'Editing' : 'Edit'}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                    onClick={() => {
                                      setCatalogEvents((prev) => prev.filter((item) => item.id !== evt.id));
                                      if (editingEvtId === evt.id) resetEventForm();
                                      setNotice({ type: 'ok', text: `Removed event "${evt.title}".` });
                                    }}
                                  >
                                    Remove
                                  </button>
                                </div>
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
                      border: editingEvtId ? '2px solid var(--color-ocean)' : '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h2 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>
                        {editingEvtId ? 'Edit Event Listing' : 'Add New Event'}
                      </h2>
                      {editingEvtId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.2rem 0.55rem', fontSize: '0.72rem' }}
                          onClick={resetEventForm}
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <form onSubmit={handleCreateOrSaveEvent} noValidate>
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
                          <label className="form-label">Display Date Label</label>
                          <input
                            type="text"
                            className="form-input"
                            value={evtDateLabel}
                            onChange={(e) => setEvtDateLabel(e.target.value)}
                            placeholder="August 2026"
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Start Date *</label>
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
                        <div className="form-group">
                          <label className="form-label">End Date</label>
                          <input
                            type="date"
                            className="form-input"
                            value={evtEndDate}
                            onChange={(e) => setEvtEndDate(e.target.value)}
                          />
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
                              setEvtCity(e.target.value);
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
                              const usd = Number(e.target.value);
                              setEvtPriceUsd(usd);
                              setEvtPriceLkr(usd * 300);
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
                          rows={3}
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
                        {editingEvtId ? 'Save Changes to Event' : 'Publish Event'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* ================================================================
                  9. DESTINATIONS MANAGEMENT (CREATE + FULL EDIT)
                 ================================================================ */}
              {activeTab === 'DESTINATIONS' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 440px', gap: '1.5rem', alignItems: 'start' }}>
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
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                        All Destinations ({catalogDestinations.length}) — Click &ldquo;Edit&rdquo; on any row to modify
                      </span>
                      {editingDestId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                          onClick={resetDestinationForm}
                        >
                          + Add New Destination
                        </button>
                      )}
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Destination Name</th>
                          <th style={thStyle}>Country</th>
                          <th style={thStyle}>Type</th>
                          <th style={thStyle}>Packages From</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogDestinations.map((d) => {
                          const isEditing = editingDestId === d.id;
                          return (
                            <tr
                              key={d.id}
                              style={{ background: isEditing ? 'rgba(11, 79, 108, 0.06)' : undefined }}
                            >
                              <td style={{ ...cellStyle, fontWeight: 600 }}>{d.name}</td>
                              <td style={cellStyle}>{d.country}</td>
                              <td style={cellStyle}>{d.destinationType}</td>
                              <td style={{ ...cellStyle, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                                {formatPrice(d.startingPriceUsd)}
                              </td>
                              <td style={{ ...cellStyle, textAlign: 'right' }}>
                                <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-ocean btn-sm"
                                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                                    onClick={() => handleSelectDestinationForEdit(d)}
                                  >
                                    {isEditing ? 'Editing' : 'Edit'}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                    onClick={() => {
                                      setCatalogDestinations((prev) => prev.filter((item) => item.id !== d.id));
                                      if (editingDestId === d.id) resetDestinationForm();
                                      setNotice({ type: 'ok', text: `Removed destination "${d.name}".` });
                                    }}
                                  >
                                    Remove
                                  </button>
                                </div>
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
                      border: editingDestId ? '2px solid var(--color-ocean)' : '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h2 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>
                        {editingDestId ? 'Edit Destination' : 'Add New Destination'}
                      </h2>
                      {editingDestId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.2rem 0.55rem', fontSize: '0.72rem' }}
                          onClick={resetDestinationForm}
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <form onSubmit={handleCreateOrSaveDestination} noValidate>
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

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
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
                          <label className="form-label">Guest Rating (1.0–5.0)</label>
                          <input
                            type="number"
                            step="0.1"
                            className="form-input"
                            value={destRating}
                            onChange={(e) => setDestRating(Number(e.target.value))}
                          />
                        </div>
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
                          rows={3}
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
                        {editingDestId ? 'Save Changes to Destination' : 'Publish Destination'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* ================================================================
                  10. GALLERY MANAGEMENT (CREATE + FULL EDIT)
                 ================================================================ */}
              {activeTab === 'GALLERY' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 440px', gap: '1.5rem', alignItems: 'start' }}>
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
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                        All Gallery Photos ({catalogGallery.length}) — Click &ldquo;Edit&rdquo; on any row to modify
                      </span>
                      {editingGalId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                          onClick={resetGalleryForm}
                        >
                          + Add New Photo
                        </button>
                      )}
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Photo Title</th>
                          <th style={thStyle}>Location</th>
                          <th style={thStyle}>Category</th>
                          <th style={thStyle}>Date</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogGallery.map((g) => {
                          const isEditing = editingGalId === g.id;
                          return (
                            <tr
                              key={g.id}
                              style={{ background: isEditing ? 'rgba(11, 79, 108, 0.06)' : undefined }}
                            >
                              <td style={{ ...cellStyle, fontWeight: 600 }}>{g.title}</td>
                              <td style={cellStyle}>{g.country}</td>
                              <td style={cellStyle}>{g.category}</td>
                              <td style={cellStyle}>{g.date}</td>
                              <td style={{ ...cellStyle, textAlign: 'right' }}>
                                <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-ocean btn-sm"
                                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                                    onClick={() => handleSelectGalleryForEdit(g)}
                                  >
                                    {isEditing ? 'Editing' : 'Edit'}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                    onClick={() => {
                                      setCatalogGallery((prev) => prev.filter((item) => item.id !== g.id));
                                      if (editingGalId === g.id) resetGalleryForm();
                                      setNotice({ type: 'ok', text: `Removed photo "${g.title}".` });
                                    }}
                                  >
                                    Remove
                                  </button>
                                </div>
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
                      border: editingGalId ? '2px solid var(--color-ocean)' : '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h2 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>
                        {editingGalId ? 'Edit Gallery Photo' : 'Add New Gallery Photo'}
                      </h2>
                      {editingGalId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.2rem 0.55rem', fontSize: '0.72rem' }}
                          onClick={resetGalleryForm}
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <form onSubmit={handleCreateOrSaveGalleryItem} noValidate>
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
                          <label className="form-label">Country / Location *</label>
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

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label">Date Label</label>
                          <input
                            type="text"
                            className="form-input"
                            value={galDate}
                            onChange={(e) => setGalDate(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Photographer Credit</label>
                          <input
                            type="text"
                            className="form-input"
                            value={galPhotographer}
                            onChange={(e) => setGalPhotographer(e.target.value)}
                          />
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
                          rows={3}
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
                        {editingGalId ? 'Save Changes to Photo' : 'Publish Photo'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* ================================================================
                  11. BLOGS MANAGEMENT (CREATE + FULL EDIT)
                 ================================================================ */}
              {activeTab === 'BLOGS' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 440px', gap: '1.5rem', alignItems: 'start' }}>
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
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                        All Blog Articles ({catalogBlogs.length}) — Click &ldquo;Edit&rdquo; on any row to modify
                      </span>
                      {editingBlogId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                          onClick={resetBlogForm}
                        >
                          + Add New Article
                        </button>
                      )}
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Article Title</th>
                          <th style={thStyle}>Category</th>
                          <th style={thStyle}>Author</th>
                          <th style={thStyle}>Read Time</th>
                          <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogBlogs.map((b) => {
                          const isEditing = editingBlogId === b.id;
                          return (
                            <tr
                              key={b.id}
                              style={{ background: isEditing ? 'rgba(11, 79, 108, 0.06)' : undefined }}
                            >
                              <td style={{ ...cellStyle, fontWeight: 600 }}>
                                <Link href={`/blog/${b.slug}`} style={{ color: 'var(--color-ocean)' }}>
                                  {b.title}
                                </Link>
                              </td>
                              <td style={cellStyle}>{b.category}</td>
                              <td style={cellStyle}>{b.author.name}</td>
                              <td style={cellStyle}>{b.readingTimeMinutes} min</td>
                              <td style={{ ...cellStyle, textAlign: 'right' }}>
                                <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-ocean btn-sm"
                                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.74rem' }}
                                    onClick={() => handleSelectBlogForEdit(b)}
                                  >
                                    {isEditing ? 'Editing' : 'Edit'}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem', color: 'var(--color-coral)' }}
                                    onClick={() => {
                                      setCatalogBlogs((prev) => prev.filter((item) => item.id !== b.id));
                                      if (editingBlogId === b.id) resetBlogForm();
                                      setNotice({ type: 'ok', text: `Removed blog article "${b.title}".` });
                                    }}
                                  >
                                    Remove
                                  </button>
                                </div>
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
                      border: editingBlogId ? '2px solid var(--color-ocean)' : '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.35rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h2 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>
                        {editingBlogId ? 'Edit Blog Article' : 'Add New Blog Article'}
                      </h2>
                      {editingBlogId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '0.2rem 0.55rem', fontSize: '0.72rem' }}
                          onClick={resetBlogForm}
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <form onSubmit={handleCreateOrSaveBlog} noValidate>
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

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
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
                        <div className="form-group">
                          <label className="form-label">Author Role</label>
                          <input
                            type="text"
                            className="form-input"
                            value={blogAuthorRole}
                            onChange={(e) => setBlogAuthorRole(e.target.value)}
                          />
                        </div>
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

                      <div className="form-group">
                        <label className="form-label">Key Takeaways (One per line)</label>
                        <textarea
                          rows={3}
                          className="form-textarea"
                          value={blogTakeawaysLines}
                          onChange={(e) => setBlogTakeawaysLines(e.target.value)}
                        />
                      </div>

                      <button type="submit" className="btn btn-ocean btn-sm" style={{ width: '100%' }}>
                        {editingBlogId ? 'Save Changes to Blog Article' : 'Publish Blog Article'}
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
