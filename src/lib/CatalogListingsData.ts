export interface HotelListing {
  id: string;
  slug: string;
  name: string;
  country: string;
  city: string;
  starRating: '5 Star' | '4.5 Star' | '4 Star' | 'Boutique Villa';
  category: 'Beach Resort' | 'Mountain Tea Bungalow' | 'Jungle Eco-Lodge' | 'City Luxury' | 'Overwater Villa';
  mealPlan: 'Half Board' | 'Full Board' | 'All Inclusive' | 'Bed & Breakfast';
  pricePerNightUsd: number;
  ratingAvg: number;
  reviewCount: number;
  image: string;
  description: string;
  amenities: string[];
  roomType: string;
}

export interface VehicleListing {
  id: string;
  slug: string;
  title: string;
  country: 'Sri Lanka' | 'Maldives' | 'Thailand' | 'UAE';
  experienceCategory: 'Land Experience' | 'Water Experience' | 'Air Experience';
  vehicleType: 'Car' | 'Van' | 'Bus' | 'Boat' | 'Helicopter';
  pricePerDayUsd: number;
  pricePerDayLkr: number;
  seats: number;
  luggageCapacity: string;
  transmission: string;
  withChauffeur: boolean;
  image: string;
  description: string;
  features: string[];
}

export interface SpaceListing {
  id: string;
  slug: string;
  title: string;
  country: 'Sri Lanka' | 'Maldives' | 'Thailand' | 'India' | 'Bali' | 'Japan';
  location: string;
  spaceType: 'Natural' | 'Cultural' | 'Food' | 'Region' | 'Adventure';
  experienceLabel:
    | 'Natural Experience'
    | 'Cultural Experience'
    | 'Food Experience'
    | 'Region Experience'
    | 'Adventure Experience';
  pricePerSessionUsd: number;
  capacityLabel: string;
  durationHours: string;
  image: string;
  description: string;
  highlights: string[];
}

export interface EventListing {
  id: string;
  slug: string;
  title: string;
  country: 'Sri Lanka' | 'Maldives' | 'Switzerland' | 'Japan' | 'Brazil' | 'France';
  city: string;
  eventType: 'Concert' | 'Conference' | 'Workshop' | 'Festival' | 'Sports';
  timeMode: 'Annual' | 'Monthly' | 'Daily' | 'Other';
  dateLabel: string;
  startDate: string;
  endDate: string;
  priceUsd: number;
  priceLkr: number;
  image: string;
  description: string;
  venue: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  country: string;
  category: 'Sri Lanka' | 'Beach & Islands' | 'Mountains' | 'Culture & Heritage' | 'Cities';
  date: string;
  image: string;
  description: string;
  photographer: string;
}

export interface AuraDestinationCard {
  id: string;
  slug: string;
  name: string;
  country: string;
  countryFlag: string;
  destinationType: 'Beach' | 'Mountain' | 'Urban' | 'Nature' | 'Island' | 'Luxury';
  startingPriceUsd: number;
  rating: number;
  image: string;
  description: string;
  highlights: string[];
  linkedGuideSlug?: string;
}

export const HOTELS_CATALOG: HotelListing[] = [
  {
    id: 'hotel-sigiriya-jungles',
    slug: 'sigiriya-jungles-resort-spa',
    name: 'Sigiriya Jungles Resort & Spa',
    country: 'Sri Lanka',
    city: 'Sigiriya',
    starRating: '4.5 Star',
    category: 'Jungle Eco-Lodge',
    mealPlan: 'Half Board',
    pricePerNightUsd: 165,
    ratingAvg: 4.9,
    reviewCount: 312,
    image: '/images/tour-sigiriya.jpg',
    description:
      'Sanctuary chalet resort nestled inside a 10-acre wilderness corridor with direct views toward Sigiriya Lion Rock, Ayurvedic spa pavilions, and an expansive birdwatching lagoon.',
    amenities: ['Infinity Pool', 'Ayurveda Spa', 'Breakfast & Dinner Included', 'Chauffeur Quarters', 'Free Wi-Fi'],
    roomType: 'Deluxe Jungle Chalet',
  },
  {
    id: 'hotel-regal-reseau-negombo',
    slug: 'regal-reseau-hotel-spa-negombo',
    name: 'Regal Réseau Hotel & Spa',
    country: 'Sri Lanka',
    city: 'Negombo',
    starRating: '4 Star',
    category: 'Beach Resort',
    mealPlan: 'Half Board',
    pricePerNightUsd: 120,
    ratingAvg: 4.7,
    reviewCount: 218,
    image: '/images/tour-amalfi.jpg',
    description:
      'Oceanfront Negombo beach hotel just 15 minutes from Bandaranaike International Airport, featuring a rooftop infinity pool overlooking the Indian Ocean sunset.',
    amenities: ['Rooftop Ocean Pool', 'Airport Pick-up', 'Half Board Dining', 'Beachfront Access'],
    roomType: 'Superior Ocean View King',
  },
  {
    id: 'hotel-galway-heights-nuwara-eliya',
    slug: 'galway-heights-hotel-nuwara-eliya',
    name: 'Galway Heights Colonial Retreat',
    country: 'Sri Lanka',
    city: 'Nuwara Eliya',
    starRating: '4 Star',
    category: 'Mountain Tea Bungalow',
    mealPlan: 'Half Board',
    pricePerNightUsd: 135,
    ratingAvg: 4.8,
    reviewCount: 184,
    image: '/images/hero-highland-train.jpg',
    description:
      'High-altitude retreat in Little England surrounded by misty Ceylon tea estates, Galway’s Land National Park birdlife, and log-fire dining salons.',
    amenities: ['Heated Highland Suites', 'Ceylon Tea Lounge', 'Fine Dining', 'Guided Estate Walks'],
    roomType: 'Executive Highland Suite',
  },
  {
    id: 'hotel-chaarya-resort-yala',
    slug: 'chaarya-resort-spa-tissamaharama-yala',
    name: 'Chaarya Resort & Spa by Chandrika',
    country: 'Sri Lanka',
    city: 'Yala / Tissamaharama',
    starRating: '4 Star',
    category: 'Jungle Eco-Lodge',
    mealPlan: 'Half Board',
    pricePerNightUsd: 145,
    ratingAvg: 4.85,
    reviewCount: 196,
    image: '/images/tour-marrakech.jpg',
    description:
      'Tranquil safari chalet resort in Tissamaharama offering pre-dawn 4x4 Jeep departures to Yala National Park, outdoor pool cabanas, and starlit Sri Lankan buffets.',
    amenities: ['Safari Jeep Desk', 'Lagoon Pool', 'Packed Safari Breakfasts', 'Garden Chalets'],
    roomType: 'Deluxe Safari Chalet',
  },
  {
    id: 'hotel-turyaa-kalutara',
    slug: 'turyaa-kalutara-beach-resort',
    name: 'Turyaa Kalutara 5-Acre Beach Resort',
    country: 'Sri Lanka',
    city: 'Kalutara & Bentota',
    starRating: '4.5 Star',
    category: 'Beach Resort',
    mealPlan: 'Half Board',
    pricePerNightUsd: 155,
    ratingAvg: 4.82,
    reviewCount: 274,
    image: '/images/tour-amalfi.jpg',
    description:
      'Palm-fringed beachfront sanctuary along Sri Lanka’s golden southwest coast with private ocean balconies, Āyura spa therapies, and Madu River boat excursion desk.',
    amenities: ['Private Golden Beach', '2 Swimming Pools', 'Seafood Grill', 'Water Sports Access'],
    roomType: 'Ocean Balcony Deluxe',
  },
  {
    id: 'hotel-cinnamon-red-colombo',
    slug: 'cinnamon-red-colombo-city-hotel',
    name: 'Cinnamon Red Colombo',
    country: 'Sri Lanka',
    city: 'Colombo',
    starRating: '4 Star',
    category: 'City Luxury',
    mealPlan: 'Bed & Breakfast',
    pricePerNightUsd: 130,
    ratingAvg: 4.88,
    reviewCount: 410,
    image: '/images/blog-editorial.jpg',
    description:
      'Contemporary skyline hotel in the heart of Colombo 03 featuring a 26th-floor rooftop infinity pool and bar overlooking the Indian Ocean and Lotus Tower.',
    amenities: ['26th-Floor Rooftop Pool', 'Skyline Lounge', 'Express Check-in', 'Colombo City Center'],
    roomType: 'Skyline Standard King',
  },
  {
    id: 'hotel-male-emerald-lagoon',
    slug: 'male-emerald-lagoon-overwater-villas',
    name: 'Emerald Atoll Overwater Villas',
    country: 'Maldives',
    city: 'North Malé Atoll',
    starRating: '5 Star',
    category: 'Overwater Villa',
    mealPlan: 'All Inclusive',
    pricePerNightUsd: 490,
    ratingAvg: 4.97,
    reviewCount: 289,
    image: '/images/tour-amalfi.jpg',
    description:
      'Direct lagoon-access overwater villas with private coral reef decks, sunset dolphin cruises, and speed-boat transfers from Velana International Airport.',
    amenities: ['Private Plunge Pool', 'House Reef Snorkeling', 'All-Inclusive Dining', 'Seaplane Lounge'],
    roomType: 'Sunset Water Villa with Pool',
  },
  {
    id: 'hotel-kyoto-machiya-ryokan',
    slug: 'kyoto-higashiyama-cedar-ryokan',
    name: 'Kansai Cedar Onsen Ryokan',
    country: 'Japan',
    city: 'Kyoto (Higashiyama)',
    starRating: 'Boutique Villa',
    category: 'City Luxury',
    mealPlan: 'Half Board',
    pricePerNightUsd: 320,
    ratingAvg: 4.96,
    reviewCount: 162,
    image: '/images/tour-kyoto.jpg',
    description:
      'Restored Meiji-era cypress ryokan steps from Gion’s lantern alleys with private hinoki soaking tubs, moss courtyard gardens, and multi-course Kaiseki dinners.',
    amenities: ['Private Cypress Onsen', 'Kaiseki Dinner & Breakfast', 'Zen Moss Garden', 'Yukata Robes'],
    roomType: 'Garden View Tatami Suite',
  },
];

export const VEHICLES_CATALOG: VehicleListing[] = [
  {
    id: 'veh-van-sri-lanka-1',
    slug: 'van-premium-edition-sri-lanka',
    title: 'Van Premium Edition (Toyota KDH High-Roof)',
    country: 'Sri Lanka',
    experienceCategory: 'Land Experience',
    vehicleType: 'Van',
    pricePerDayUsd: 85,
    pricePerDayLkr: 25500,
    seats: 9,
    luggageCapacity: '8 Large Suitcases',
    transmission: 'Automatic • Dual A/C',
    withChauffeur: true,
    image: '/images/hero-highland-train.jpg',
    description:
      'Explore your destination with our premium transport services. Includes English-speaking SLTDA licensed chauffeur-guide, fuel, highway tolls, and onboard Wi-Fi.',
    features: ['English-Speaking Chauffeur', 'Dual-Zone Climate Control', 'Reclining Captain Seats', 'Airport Meet & Greet'],
  },
  {
    id: 'veh-car-sri-lanka-2',
    slug: 'car-premium-edition-sri-lanka',
    title: 'Car Premium Edition (Executive Hybrid Sedan)',
    country: 'Sri Lanka',
    experienceCategory: 'Land Experience',
    vehicleType: 'Car',
    pricePerDayUsd: 65,
    pricePerDayLkr: 19500,
    seats: 3,
    luggageCapacity: '3 Large Suitcases',
    transmission: 'Automatic • Climate A/C',
    withChauffeur: true,
    image: '/images/tour-sigiriya.jpg',
    description:
      'Explore your destination with our premium transport services. Ideal for couples and solo travelers touring Sri Lanka’s Cultural Triangle and Southern Coast.',
    features: ['Private Chauffeur-Guide', 'Complimentary Mineral Water', 'Expressway Toll Pass', 'Flexible Photo Stops'],
  },
  {
    id: 'veh-boat-maldives-3',
    slug: 'boat-premium-edition-maldives',
    title: 'Boat Premium Edition (Luxury Atoll Speedboat)',
    country: 'Maldives',
    experienceCategory: 'Water Experience',
    vehicleType: 'Boat',
    pricePerDayUsd: 240,
    pricePerDayLkr: 72000,
    seats: 8,
    luggageCapacity: '6 Cabin Bags',
    transmission: 'Twin Outboard Marine',
    withChauffeur: true,
    image: '/images/tour-amalfi.jpg',
    description:
      'Explore your destination with our premium transport services. Private island-hopping, sandbank picnics, and coral reef snorkeling charter with marine crew.',
    features: ['Licensed Marine Captain & Crew', 'Snorkeling & Reef Gear', 'Sun Deck Loungers', 'Fresh Coconut & Refreshments'],
  },
  {
    id: 'veh-helicopter-sri-lanka-4',
    slug: 'helicopter-premium-edition-sri-lanka',
    title: 'Helicopter Premium Edition (Bell 407 Scenic Charter)',
    country: 'Sri Lanka',
    experienceCategory: 'Air Experience',
    vehicleType: 'Helicopter',
    pricePerDayUsd: 890,
    pricePerDayLkr: 267000,
    seats: 5,
    luggageCapacity: '5 Soft Duffel Bags',
    transmission: 'Turboshaft Aviation',
    withChauffeur: true,
    image: '/images/tour-patagonia.jpg',
    description:
      'Explore your destination with our premium transport services. Point-to-point aerial transfers between Colombo, Sigiriya, Nuwara Eliya, and Yala in under 45 minutes.',
    features: ['Commercial Twin-Pilot Crew', 'Panoramic Bubble Windows', 'VIP Helipad Transfers', 'Noise-Canceling Headsets'],
  },
  {
    id: 'veh-car-uae-5',
    slug: 'car-premium-edition-uae',
    title: 'Car Premium Edition (Mercedes S-Class Chauffeur)',
    country: 'UAE',
    experienceCategory: 'Land Experience',
    vehicleType: 'Car',
    pricePerDayUsd: 195,
    pricePerDayLkr: 58500,
    seats: 3,
    luggageCapacity: '3 Large Suitcases',
    transmission: 'Automatic • Executive',
    withChauffeur: true,
    image: '/images/tour-marrakech.jpg',
    description:
      'Explore your destination with our premium transport services. First-class executive transfers across Dubai, Abu Dhabi, and desert resort enclaves.',
    features: ['VIP Airport Fast-Track Pickup', 'Leather Executive Rear Cabin', 'Onboard 5G Wi-Fi', '24/7 Dispatch'],
  },
  {
    id: 'veh-boat-sri-lanka-6',
    slug: 'boat-premium-edition-sri-lanka',
    title: 'Boat Premium Edition (Mirissa & Bentota Catamaran)',
    country: 'Sri Lanka',
    experienceCategory: 'Water Experience',
    vehicleType: 'Boat',
    pricePerDayUsd: 180,
    pricePerDayLkr: 54000,
    seats: 12,
    luggageCapacity: 'Day Charter',
    transmission: 'Twin Sail & Marine Diesel',
    withChauffeur: true,
    image: '/images/tour-amalfi.jpg',
    description:
      'Explore your destination with our premium transport services. Private blue-whale watching and sunset coastal cruising from Mirissa or Bentota harbour.',
    features: ['Skipper & Marine Naturalist', 'Paddleboards & Kayaks', 'Fresh Grilled Seafood Lunch', 'Safety Life Vests'],
  },
  {
    id: 'veh-bus-sri-lanka-7',
    slug: 'bus-premium-edition-sri-lanka',
    title: 'Bus Premium Edition (33-Seater Luxury King Long Coach)',
    country: 'Sri Lanka',
    experienceCategory: 'Land Experience',
    vehicleType: 'Bus',
    pricePerDayUsd: 165,
    pricePerDayLkr: 49500,
    seats: 33,
    luggageCapacity: '35 Full Suitcases',
    transmission: 'Air-Suspension Coach',
    withChauffeur: true,
    image: '/images/hero-highland-train.jpg',
    description:
      'Explore your destination with our premium transport services. Built for corporate MICE delegations, destination weddings, and extended family tours across Sri Lanka.',
    features: ['PA Microphone System', 'Air-Suspension Ride', 'Dedicated Driver & Assistant', 'Cold Towel & Water Cooler'],
  },
  {
    id: 'veh-van-thailand-8',
    slug: 'van-premium-edition-thailand',
    title: 'Van Premium Edition (VIP Commuter Lounge)',
    country: 'Thailand',
    experienceCategory: 'Land Experience',
    vehicleType: 'Van',
    pricePerDayUsd: 95,
    pricePerDayLkr: 28500,
    seats: 8,
    luggageCapacity: '8 Large Suitcases',
    transmission: 'Automatic • VIP Cabin',
    withChauffeur: true,
    image: '/images/tour-kyoto.jpg',
    description:
      'Explore your destination with our premium transport services. Seamless private touring across Bangkok, Chiang Mai highlands, and Phuket coastal resorts.',
    features: ['Bilingual Driver', 'USB Charging at Every Seat', 'Hotel-to-Hotel Transfers', 'Fuel & Toll Inclusive'],
  },
];

export const SPACES_CATALOG: SpaceListing[] = [
  {
    id: 'space-natural-sri-lanka-1',
    slug: 'natural-discovery-sigiriya-pidurangala',
    title: 'Sigiriya & Pidurangala Wilderness Sanctuary',
    country: 'Sri Lanka',
    location: 'Sigiriya & Habarana Forest Reserve',
    spaceType: 'Natural',
    experienceLabel: 'Natural Experience',
    pricePerSessionUsd: 75,
    capacityLabel: 'Up to 12 Guests',
    durationHours: '4 Hours',
    image: '/images/tour-sigiriya.jpg',
    description:
      'Discover the hidden gems and unique local experiences of this beautiful destination. Private dawn access trail, lakeside organic breakfast pergola, and naturalist birdwatching walk.',
    highlights: ['Dawn Pidurangala Summit View', 'Jungle Lake Breakfast Deck', 'Private Wildlife Naturalist'],
  },
  {
    id: 'space-cultural-sri-lanka-2',
    slug: 'cultural-discovery-kandy-heritage-pavilion',
    title: 'Kandy Royal Kandyan Dance & Heritage Courtyard',
    country: 'Sri Lanka',
    location: 'Kandy Lakefront Cultural Precinct',
    spaceType: 'Cultural',
    experienceLabel: 'Cultural Experience',
    pricePerSessionUsd: 65,
    capacityLabel: 'Up to 20 Guests',
    durationHours: '3 Hours',
    image: '/images/hero-highland-train.jpg',
    description:
      'Discover the hidden gems and unique local experiences of this beautiful destination. Intimate Kandyan drumming performance, traditional brassware artisan studio, and Temple of the Tooth briefing.',
    highlights: ['Private Kandyan Dance Seating', 'Artisan Craft Workshop', 'Sacred Tooth Relic Walk'],
  },
  {
    id: 'space-food-sri-lanka-3',
    slug: 'food-discovery-ceylon-spice-tea-bungalow',
    title: 'Nuwara Eliya Tea Taster’s & Clay-Pot Culinary Space',
    country: 'Sri Lanka',
    location: 'Nuwara Eliya & Pedro Estate Ridge',
    spaceType: 'Food',
    experienceLabel: 'Food Experience',
    pricePerSessionUsd: 80,
    capacityLabel: 'Up to 10 Guests',
    durationHours: '3.5 Hours',
    image: '/images/blog-editorial.jpg',
    description:
      'Discover the hidden gems and unique local experiences of this beautiful destination. Hands-on Ceylon Orange Pekoe grading session followed by a 7-curry clay-pot heirloom lunch.',
    highlights: ['Master Tea Sommelier Flight', 'Heirloom Spice Grinding', 'Estate Garden Dining Deck'],
  },
  {
    id: 'space-adventure-sri-lanka-4',
    slug: 'adventure-discovery-bentota-madu-river',
    title: 'Bentota Lagoon & Madu River Mangrove Eco-Space',
    country: 'Sri Lanka',
    location: 'Balapitiya & Bentota Estuary',
    spaceType: 'Adventure',
    experienceLabel: 'Adventure Experience',
    pricePerSessionUsd: 70,
    capacityLabel: 'Up to 8 Guests',
    durationHours: '4 Hours',
    image: '/images/tour-amalfi.jpg',
    description:
      'Discover the hidden gems and unique local experiences of this beautiful destination. Private boat safari through 64 mangrove islets, cinnamon peeling island stop, and river kayaking.',
    highlights: ['Cinnamon Island Peeling Demo', 'Mangrove Tunnel Boat Safari', 'Sunset Estuary Lounge'],
  },
  {
    id: 'space-natural-maldives-5',
    slug: 'natural-discovery-maldives-coral-sandbank',
    title: 'Baa Atoll Private Coral Sandbank & Manta Space',
    country: 'Maldives',
    location: 'Baa Atoll UNESCO Biosphere',
    spaceType: 'Natural',
    experienceLabel: 'Natural Experience',
    pricePerSessionUsd: 210,
    capacityLabel: 'Up to 6 Guests',
    durationHours: '5 Hours',
    image: '/images/tour-amalfi.jpg',
    description:
      'Discover the hidden gems and unique local experiences of this beautiful destination. Exclusive sandbank canopy setup in the Indian Ocean with guided reef snorkeling.',
    highlights: ['Private Sandbank Canopy', 'Marine Biologist Reef Guide', 'Sunset Mezze Picnic'],
  },
  {
    id: 'space-region-japan-6',
    slug: 'region-discovery-kyoto-daitokuji-zen-house',
    title: 'Daitoku-ji Moss Sub-Temple Tea & Calligraphy Space',
    country: 'Japan',
    location: 'Kita Ward, Kyoto',
    spaceType: 'Region',
    experienceLabel: 'Region Experience',
    pricePerSessionUsd: 125,
    capacityLabel: 'Up to 8 Guests',
    durationHours: '2.5 Hours',
    image: '/images/tour-kyoto.jpg',
    description:
      'Discover the hidden gems and unique local experiences of this beautiful destination. Quiet architectural sanctuary normally closed to the public, reserved for private matcha ceremonies.',
    highlights: ['400-Year-Old Tatami Tearoom', 'Uji Matcha Whisking', 'Zen Dry-Landscape Garden'],
  },
];

export const EVENTS_CATALOG: EventListing[] = [
  {
    id: 'evt-kandy-perahera-1',
    slug: 'kandy-esala-perahera-royal-festival',
    title: 'Kandy Esala Perahera Grand Cultural Festival (VIP Gallery)',
    country: 'Sri Lanka',
    city: 'Kandy',
    eventType: 'Festival',
    timeMode: 'Annual',
    dateLabel: 'August 2026',
    startDate: '2026-08-10',
    endDate: '2026-08-20',
    priceUsd: 95,
    priceLkr: 28500,
    image: '/images/tour-sigiriya.jpg',
    description:
      'Experience the ultimate getaway with breathtaking views and unforgettable memories. Reserved elevated Queens Corridor seating for Sri Lanka’s most celebrated torchlit procession of Kandyan dancers and drummers.',
    venue: 'Dalada Veediya Royal Procession Route, Kandy',
  },
  {
    id: 'evt-colombo-tea-conference-2',
    slug: 'colombo-international-ceylon-tea-conference',
    title: 'Colombo International Ceylon Tea & Hospitality Conference',
    country: 'Sri Lanka',
    city: 'Colombo',
    eventType: 'Conference',
    timeMode: 'Annual',
    dateLabel: 'November 2026',
    startDate: '2026-11-22',
    endDate: '2026-11-24',
    priceUsd: 120,
    priceLkr: 36000,
    image: '/images/blog-editorial.jpg',
    description:
      'Experience the ultimate getaway with breathtaking views and unforgettable memories. Global tea estate masters, live charity tea auctions, and single-origin highland tastings.',
    venue: 'BMICH & Galle Face Heritage Hall, Colombo',
  },
  {
    id: 'evt-mirissa-beach-concert-3',
    slug: 'mirissa-sunset-acoustic-beach-concert',
    title: 'Mirissa & Bentota Acoustic Sunset Beach Concert',
    country: 'Sri Lanka',
    city: 'Mirissa / Bentota',
    eventType: 'Concert',
    timeMode: 'Monthly',
    dateLabel: 'December 2026',
    startDate: '2026-12-12',
    endDate: '2026-12-12',
    priceUsd: 45,
    priceLkr: 13500,
    image: '/images/tour-amalfi.jpg',
    description:
      'Experience the ultimate getaway with breathtaking views and unforgettable memories. Live island acoustic ensembles, Baila fusion percussion, and beachfront seafood grill under the palms.',
    venue: 'Secret Bay Palm Cove, Southern Province',
  },
  {
    id: 'evt-galle-culinary-workshop-4',
    slug: 'galle-fort-ceylon-spice-culinary-workshop',
    title: 'Galle Dutch Fort Heritage Spice & Artisan Workshop',
    country: 'Sri Lanka',
    city: 'Galle Fort',
    eventType: 'Workshop',
    timeMode: 'Daily',
    dateLabel: 'November 2026',
    startDate: '2026-11-18',
    endDate: '2026-12-31',
    priceUsd: 55,
    priceLkr: 16500,
    image: '/images/hero-highland-train.jpg',
    description:
      'Experience the ultimate getaway with breathtaking views and unforgettable memories. Interactive cinnamon and curry-leaf masterclass inside a 17th-century Dutch colonial townhouse.',
    venue: 'Pedlar Street Heritage Courtyard, Galle Fort',
  },
  {
    id: 'evt-nuwara-eliya-golf-sports-5',
    slug: 'nuwara-eliya-highland-cup-sports',
    title: 'Nuwara Eliya 1889 Highland Golf & Equestrian Cup',
    country: 'Sri Lanka',
    city: 'Nuwara Eliya',
    eventType: 'Sports',
    timeMode: 'Annual',
    dateLabel: 'April 2027',
    startDate: '2027-04-10',
    endDate: '2027-04-14',
    priceUsd: 85,
    priceLkr: 25500,
    image: '/images/hero-highland-train.jpg',
    description:
      'Experience the ultimate getaway with breathtaking views and unforgettable memories. Championship rounds at one of Asia’s oldest golf clubs (founded 1889) followed by Gregory Park festivities.',
    venue: 'Nuwara Eliya Golf Club & Gregory Park',
  },
  {
    id: 'evt-kyoto-gion-festival-6',
    slug: 'kyoto-autumn-maple-lightup-festival',
    title: 'Kyoto Higashiyama Autumn Maple Illumination Festival',
    country: 'Japan',
    city: 'Kyoto',
    eventType: 'Festival',
    timeMode: 'Annual',
    dateLabel: 'November 2026',
    startDate: '2026-11-15',
    endDate: '2026-11-30',
    priceUsd: 70,
    priceLkr: 21000,
    image: '/images/tour-kyoto.jpg',
    description:
      'Experience the ultimate getaway with breathtaking views and unforgettable memories. Evening temple garden illuminations and traditional koto performances.',
    venue: 'Kodai-ji & Higashiyama District, Kyoto',
  },
  {
    id: 'evt-maldives-regatta-sports-7',
    slug: 'maldives-dhoni-sailing-regatta',
    title: 'Maldives Traditional Dhoni Atoll Sailing Regatta',
    country: 'Maldives',
    city: 'Malé Atoll',
    eventType: 'Sports',
    timeMode: 'Annual',
    dateLabel: 'January 2027',
    startDate: '2027-01-18',
    endDate: '2027-01-20',
    priceUsd: 110,
    priceLkr: 33000,
    image: '/images/tour-amalfi.jpg',
    description:
      'Experience the ultimate getaway with breathtaking views and unforgettable memories. Watch traditional wooden Dhoni boats race across turquoise lagoons with spectator catamaran access.',
    venue: 'North Malé Lagoon Marina',
  },
  {
    id: 'evt-swiss-alpine-concert-8',
    slug: 'zermatt-unplugged-alpine-concert',
    title: 'Swiss Alpine Acoustic Summit Concert',
    country: 'Switzerland',
    city: 'Zermatt',
    eventType: 'Concert',
    timeMode: 'Annual',
    dateLabel: 'March 2027',
    startDate: '2027-03-14',
    endDate: '2027-03-16',
    priceUsd: 140,
    priceLkr: 42000,
    image: '/images/tour-patagonia.jpg',
    description:
      'Experience the ultimate getaway with breathtaking views and unforgettable memories. Open-air acoustic stages set against the Matterhorn snow peaks.',
    venue: 'Zermatt Mountain Terrace',
  },
];

export const GALLERY_CATALOG: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Sigiriya Lion Rock at Dawn',
    country: 'Sri Lanka',
    category: 'Sri Lanka',
    date: 'October 24, 2026',
    image: '/images/tour-sigiriya.jpg',
    description:
      'Experience the breathtaking beauty of this location. A perfect blend of nature and culture that offers unforgettable memories for every traveler.',
    photographer: 'Nimuthu Jayasinghe',
  },
  {
    id: 'gal-2',
    title: 'Nine Arch Viaduct & Ella Blue Train',
    country: 'Sri Lanka',
    category: 'Sri Lanka',
    date: 'October 24, 2026',
    image: '/images/hero-highland-train.jpg',
    description:
      'Experience the breathtaking beauty of this location. A perfect blend of nature and culture that offers unforgettable memories for every traveler.',
    photographer: 'TravelJob Visuals',
  },
  {
    id: 'gal-3',
    title: 'Sunset Coast & Wooden Yacht',
    country: 'Italy / Sri Lanka',
    category: 'Beach & Islands',
    date: 'October 24, 2026',
    image: '/images/tour-amalfi.jpg',
    description:
      'Experience the breathtaking beauty of this location. A perfect blend of nature and culture that offers unforgettable memories for every traveler.',
    photographer: 'Lorenzo Esposito',
  },
  {
    id: 'gal-4',
    title: 'Alps & Patagonia Granite Spires',
    country: 'Switzerland / Argentina',
    category: 'Mountains',
    date: 'October 24, 2026',
    image: '/images/tour-patagonia.jpg',
    description:
      'Experience the breathtaking beauty of this location. A perfect blend of nature and culture that offers unforgettable memories for every traveler.',
    photographer: 'Mateo Valdés',
  },
  {
    id: 'gal-5',
    title: 'Kyoto Bamboo & Gion Lanterns',
    country: 'Japan',
    category: 'Culture & Heritage',
    date: 'October 24, 2026',
    image: '/images/tour-kyoto.jpg',
    description:
      'Experience the breathtaking beauty of this location. A perfect blend of nature and culture that offers unforgettable memories for every traveler.',
    photographer: 'Kenji Takahashi',
  },
  {
    id: 'gal-6',
    title: 'Sahara & Yala Golden Dunes',
    country: 'Morocco / Sri Lanka',
    category: 'Culture & Heritage',
    date: 'October 24, 2026',
    image: '/images/tour-marrakech.jpg',
    description:
      'Experience the breathtaking beauty of this location. A perfect blend of nature and culture that offers unforgettable memories for every traveler.',
    photographer: 'Youssef Benali',
  },
  {
    id: 'gal-7',
    title: 'Icelandic Aurora & Sapphire Fjord',
    country: 'Iceland',
    category: 'Mountains',
    date: 'October 24, 2026',
    image: '/images/tour-iceland.jpg',
    description:
      'Experience the breathtaking beauty of this location. A perfect blend of nature and culture that offers unforgettable memories for every traveler.',
    photographer: 'Sigridur Jónsdóttir',
  },
  {
    id: 'gal-8',
    title: 'Colombo & Nuwara Eliya Heritage Notes',
    country: 'Sri Lanka',
    category: 'Cities',
    date: 'October 24, 2026',
    image: '/images/blog-editorial.jpg',
    description:
      'Experience the breathtaking beauty of this location. A perfect blend of nature and culture that offers unforgettable memories for every traveler.',
    photographer: 'Sharanie Perera',
  },
];

export const AURA_DESTINATIONS_CATALOG: AuraDestinationCard[] = [
  {
    id: 'dest-ella-hill-country',
    slug: 'ella-hill-country-escape',
    name: 'Ella Hill Country Escape',
    country: 'Sri Lanka',
    countryFlag: '🇱🇰',
    destinationType: 'Mountain',
    startingPriceUsd: 1290,
    rating: 4.95,
    image: '/images/hero-highland-train.jpg',
    description:
      'Ella is a scenic mountain town in Sri Lanka’s central highlands, known for its misty hills, tea plantations and relaxed atmosphere. Visitors can walk to Little Adam’s Peak, hike Ella Rock, admire the Nine Arch Bridge and enjoy views of Ravana Falls.',
    highlights: ['Nine Arch Bridge', 'Little Adam’s Peak', 'Ceylon Tea Estates', 'Ravana Falls'],
    linkedGuideSlug: 'sri-lanka-highlands',
  },
  {
    id: 'dest-nuwara-eliya-post-office',
    slug: 'nuwara-eliya-post-office',
    name: 'Nuwara Eliya Colonial Highlands & Post Office',
    country: 'Sri Lanka',
    countryFlag: '🇱🇰',
    destinationType: 'Urban',
    startingPriceUsd: 1500,
    rating: 4.92,
    image: '/images/blog-editorial.jpg',
    description:
      'Built by the British in 1894, the Tudor-style red-brick Nuwara Eliya Post Office with its clock spire is a living landmark in the heart of "Little England", surrounded by highland tea estates and colonial bungalows.',
    highlights: ['1894 Tudor Clock Spire', 'Victoria Park', 'Highland Tea Factories', 'Colonial Architecture'],
    linkedGuideSlug: 'sri-lanka-highlands',
  },
  {
    id: 'dest-gregory-park',
    slug: 'gregory-park-nuwara-eliya',
    name: 'Gregory Park & Lake Gregory',
    country: 'Sri Lanka',
    countryFlag: '🇱🇰',
    destinationType: 'Nature',
    startingPriceUsd: 1500,
    rating: 4.9,
    image: '/images/tour-sigiriya.jpg',
    description:
      'Centered around the 225-acre Lake Gregory constructed in 1873 by Governor Sir William Gregory, this alpine-style retreat offers swan-boat cruises, lakeside cycling paths, manicured flower gardens, and hot Ceylon tea stalls.',
    highlights: ['225-Acre Lake Gregory', 'Jet Skiing & Boat Rides', 'Lakeside Cycling Paths', 'Misty Mountain Views'],
    linkedGuideSlug: 'sri-lanka-highlands',
  },
  {
    id: 'dest-male-maldives',
    slug: 'male-maldives-island-escape',
    name: 'Malé & Coral Atolls, Maldives',
    country: 'Maldives',
    countryFlag: '🇲🇻',
    destinationType: 'Beach',
    startingPriceUsd: 1450,
    rating: 4.96,
    image: '/images/tour-amalfi.jpg',
    description:
      'Malé is a breathtaking island destination known for crystal-clear turquoise waters, luxury overwater resorts, vibrant coral marine life, and unforgettable Indian Ocean sunsets.',
    highlights: ['Overwater Lagoon Villas', 'Coral Reef Snorkeling', 'Sandbank Sunset Dining', 'Dolphin Cruises'],
    linkedGuideSlug: 'amalfi-coast-italy',
  },
  {
    id: 'dest-kyoto-japan',
    slug: 'kyoto-historic-temples-japan',
    name: 'Kyoto Imperial Gardens & Gion',
    country: 'Japan',
    countryFlag: '🇯🇵',
    destinationType: 'Luxury',
    startingPriceUsd: 1500,
    rating: 4.98,
    image: '/images/tour-kyoto.jpg',
    description:
      'Ancient Zen sub-temples, traditional wooden machiya tea houses, Arashiyama bamboo groves, and lantern-lit kaiseki dining along the Kamo River.',
    highlights: ['Arashiyama Bamboo Grove', 'Private Zen Tea Ceremony', 'Gion Geiko District', 'Fushimi Inari Gates'],
    linkedGuideSlug: 'kyoto-kansai-japan',
  },
  {
    id: 'dest-amalfi-santorini',
    slug: 'amalfi-coast-mediterranean-escape',
    name: 'Amalfi Coast & Positano Cliffside',
    country: 'Italy',
    countryFlag: '🇮🇹',
    destinationType: 'Island',
    startingPriceUsd: 890,
    rating: 4.94,
    image: '/images/tour-amalfi.jpg',
    description:
      'Pastel cliffside villages cascading into the Tyrrhenian Sea, terraced Sfusato lemon groves in Ravello, the high-ridge Path of the Gods hike, and wooden yacht voyages to Capri.',
    highlights: ['Path of the Gods Trek', 'Positano & Ravello', 'Capri Wooden Yacht Charter', 'Heritage Lemon Groves'],
    linkedGuideSlug: 'amalfi-coast-italy',
  },
  {
    id: 'dest-sanya-china',
    slug: 'sanya-hainan-island-china',
    name: 'Sanya, Hainan Island',
    country: 'China',
    countryFlag: '🇨🇳',
    destinationType: 'Beach',
    startingPriceUsd: 980,
    rating: 4.85,
    image: '/images/tour-amalfi.jpg',
    description:
      'Sanya is a coastal city on Hainan Island known for its tropical climate, palm-lined Yalong Bay and Dadonghai beaches, Wuzhizhou Island boat trips, and the coastal Nanshan Temple.',
    highlights: ['Yalong Bay', 'Wuzhizhou Island', 'Nanshan Coastal Temple', 'Seafood Markets'],
    linkedGuideSlug: 'sri-lanka-highlands',
  },
  {
    id: 'dest-patagonia-glaciers',
    slug: 'patagonia-fitz-roy-glaciers',
    name: 'Southern Patagonia & Mount Fitz Roy',
    country: 'Argentina',
    countryFlag: '🇦🇷',
    destinationType: 'Mountain',
    startingPriceUsd: 1850,
    rating: 4.97,
    image: '/images/tour-patagonia.jpg',
    description:
      'Soaring granite towers in El Chaltén, electric-blue ice walls on Perito Moreno Glacier, and windswept lenga forests across Los Glaciares National Park.',
    highlights: ['Laguna de los Tres', 'Perito Moreno Ice Trek', 'El Chaltén Trails', 'Estancia Asado'],
    linkedGuideSlug: 'patagonia-glaciers',
  },
];
