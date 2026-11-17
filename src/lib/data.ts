export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'LKR' | 'AUD';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rateFromUsd: number;
  label: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', rateFromUsd: 1, label: 'USD ($)' },
  EUR: { code: 'EUR', symbol: '€', rateFromUsd: 0.92, label: 'EUR (€)' },
  GBP: { code: 'GBP', symbol: '£', rateFromUsd: 0.79, label: 'GBP (£)' },
  LKR: { code: 'LKR', symbol: 'Rs ', rateFromUsd: 302, label: 'LKR (Rs)' },
  AUD: { code: 'AUD', symbol: 'A$', rateFromUsd: 1.53, label: 'AUD (A$)' },
};

export function formatMoney(amountUsd: number, currency: CurrencyCode = 'USD'): string {
  const cfg = CURRENCIES[currency] || CURRENCIES.USD;
  const converted = Math.round(amountUsd * cfg.rateFromUsd);
  return `${cfg.symbol}${converted.toLocaleString('en-US')}`;
}

export interface ItineraryDay {
  day: number;
  dayLabel?: string; // e.g., 'Day 01', 'Day 07 & 08'
  cityName?: string; // e.g., 'Negombo', 'Anuradhapura', 'Sigiriya'
  dayImage?: string;
  title: string;
  location: string;
  coordinates: { lat: number; lng: number };
  elevationMeters: number;
  distanceKm?: number;
  summary: string;
  activities?: string[]; // Detailed bullet points for 'Day XX Activities'
  meals: ('Breakfast' | 'Lunch' | 'Dinner')[];
  mealPlan?: string; // e.g., 'Half Board', 'Breakfast & Dinner'
  accommodation?: string; // e.g., 'Regal Reseau (4★ Hotel)'
  travelTime?: string; // e.g., 'Negombo to Anuradhapura - 4 Hours'
  transportMode?: string; // e.g., 'Private Car (Air Conditioned)'
  highlights: string[];
}

export interface TourDeparture {
  id: string;
  startDate: string;
  endDate: string;
  totalCapacity: number;
  bookedSeats: number;
  heldSeats: number;
  priceUsdOverride?: number;
  isGuaranteed: boolean;
  guideName: string;
  status: 'OPEN' | 'FAST_FILLING' | 'SOLD_OUT';
}

export interface TourAddon {
  id: string;
  name: string;
  description: string;
  priceUsd: number;
  perPerson: boolean;
}

export interface TourReview {
  id: string;
  authorName: string;
  authorCountry: string;
  travelerType: 'Solo Traveler' | 'Couple' | 'Family' | 'Small Group';
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedBookingRef: string;
}

export interface TourFAQ {
  question: string;
  answer: string;
}

export interface Tour {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  destinationSlug: string;
  destinationName: string;
  country: string;
  region: string;
  tourType: 'MULTI_DAY' | 'DAY_TOUR' | 'WEEKEND_ESCAPE';
  packageStyle?: 'Tailor Made' | 'Small Group' | 'Private Chauffeur';
  suitableFor?: string; // e.g., 'Family, Couple & Friends'
  summaryDescription?: string;
  keyInclusionsSummary?: string[]; // e.g., ['Accommodation', 'Airport Pick-up', 'Airport Drop-off', 'Breakfast & Dinner', 'Private Luxury Car', 'Private Driver/Guide']
  tourThemes?: string[]; // e.g., ['Beach', 'City Tours', 'Culture', 'History', 'Wildlife']
  citiesVisited?: string[]; // e.g., ['Negombo', 'Anuradhapura', 'Sigiriya', 'Kandy', 'Nuwara Eliya', 'Yala', 'Kalutara', 'Colombo']
  conditions?: string[];
  category: 'Cultural & Culinary' | 'Mountain & Trekking' | 'Coastal & Sailing' | 'Wildlife & Nature';
  durationDays: number;
  durationLabel: string;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  minGroupSize: number;
  maxGroupSize: number;
  minAge: number;
  basePriceUsd: number;
  childPriceUsd: number;
  depositPercentage: number; // e.g., 25 for multi-day, 100 for day tour
  freeCancellationHours: number;
  ratingAvg: number;
  reviewCount: number;
  heroImage: string;
  galleryImages: string[];
  featuredBadge?: string;
  bestSeason: string;
  startingPoint: string;
  endingPoint: string;
  languages: string[];
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  guide: {
    name: string;
    role: string;
    yearsExperience: number;
    bio: string;
    languages: string[];
  };
  itinerary: ItineraryDay[];
  departures: TourDeparture[];
  addons: TourAddon[];
  reviews: TourReview[];
  faqs: TourFAQ[];
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  country: string;
  continent: string;
  tagline: string;
  heroImage: string;
  summary: string;
  bestTimeToVisit: string;
  currencyInfo: string;
  languageInfo: string;
  visaSummary: string;
  avgDailyBudgetUsd: string;
  coordinates: { lat: number; lng: number };
  insiderTips: string[];
  mustSeeRegions: {
    name: string;
    vibe: string;
    description: string;
  }[];
  seasonalMatrix: {
    season: string;
    months: string;
    weather: string;
    crowdLevel: 'Low' | 'Moderate' | 'Peak';
    recommendation: string;
  }[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: 'Destination Guide' | 'Itinerary Blueprint' | 'Packing & Gear' | 'Culinary & Culture';
  destinationSlug: string;
  embeddedTourSlug: string;
  heroImage: string;
  author: {
    name: string;
    role: string;
    credentials: string;
  };
  publishedAt: string;
  lastVerifiedAt: string;
  readingTimeMinutes: number;
  quickFacts: { label: string; value: string }[];
  sections: {
    id: string;
    heading: string;
    paragraphs: string[];
    calloutTip?: string;
    checklistItems?: string[];
  }[];
  faqs: TourFAQ[];
}

export const DESTINATIONS: Destination[] = [
  {
    id: 'dest-sri-lanka',
    slug: 'sri-lanka-highlands',
    name: 'Ceylon Tea Highlands & Cultural Triangle',
    country: 'Sri Lanka',
    continent: 'Asia',
    tagline: 'Emerald tea ridges, ancient sky fortresses, and mist-wrapped mountain railways.',
    heroImage: '/images/hero-highland-train.jpg',
    summary:
      'Stretching from the 5th-century rock citadel of Sigiriya to the cloud forests of Ella and Nuwara Eliya, Sri Lanka’s interior blends UNESCO-listed kingdoms with some of the most scenic rail and trekking trails on Earth.',
    bestTimeToVisit: 'December – April (Hill Country & South) | May – September (Cultural Triangle & East)',
    currencyInfo: 'Sri Lankan Rupee (LKR) • Cards widely accepted in boutique hotels; carry cash for estate trails',
    languageInfo: 'Sinhala, Tamil & widely spoken English across all hospitality hubs',
    visaSummary: 'Electronic Travel Authorization (ETA) available online prior to arrival (30-day tourist validity)',
    avgDailyBudgetUsd: '$85 – $220 / day',
    coordinates: { lat: 6.8667, lng: 81.0466 },
    insiderTips: [
      'Book the Kandy-to-Ella observation saloon or first-class Odyssey train seats exactly 30 days out when railway quotas open.',
      'Climb Sigiriya Lion Rock or Pidurangala at 5:30 AM before tropical midday heat builds and tour buses arrive.',
      'Pair the Pekoe Trail Stage 15 (Makulella to Ella) with a private tea-tasting session at an artisanal factory in Halpewatte.',
    ],
    mustSeeRegions: [
      {
        name: 'Ella & The Nine Arch Valley',
        vibe: 'Mist-draped tea peaks & colonial viaducts',
        description: 'Home to Little Adam’s Peak, Ella Rock, and the 1921 stone Nine Arch Bridge.',
      },
      {
        name: 'Sigiriya & Dambulla',
        vibe: 'Ancient royal citadels & wildlife corridors',
        description: 'Granite monolith palaces surrounded by lotus moats and elephant-rich national parks.',
      },
      {
        name: 'Kandy & Knuckles Range',
        vibe: 'Sacred heritage & cloud-forest trekking',
        description: 'Royal botanical gardens, the Temple of the Sacred Tooth Relic, and UNESCO biodiversity trails.',
      },
    ],
    seasonalMatrix: [
      {
        season: 'Dry Highland Peak',
        months: 'Dec – Mar',
        weather: 'Crisp mornings (14°C), sunny afternoons (26°C)',
        crowdLevel: 'Peak',
        recommendation: 'Ideal for the Pekoe Trail, Nine Arch sunrise photography, and southern coast extensions.',
      },
      {
        season: 'Emerald Shoulder',
        months: 'Apr – Jun',
        weather: 'Warm & lush (18°C–28°C), brief afternoon showers',
        crowdLevel: 'Moderate',
        recommendation: 'Vibrant tea harvest season and Sinhala/Tamil New Year cultural festivities.',
      },
      {
        season: 'Cultural Triangle Prime',
        months: 'Jul – Sep',
        weather: 'Dry north-central plains (24°C–32°C)',
        crowdLevel: 'Moderate',
        recommendation: 'Best for Sigiriya, Minneriya "Gathering" of wild elephants, and Kandy Esala Perahera.',
      },
    ],
  },
  {
    id: 'dest-kyoto',
    slug: 'kyoto-kansai-japan',
    name: 'Kyoto & Imperial Kansai',
    country: 'Japan',
    continent: 'Asia',
    tagline: 'Hidden Zen moss gardens, lantern-lit machiya alleys, and multi-generational kaiseki mastery.',
    heroImage: '/images/tour-kyoto.jpg',
    summary:
      'Beyond Kyoto’s famous golden pavilions lies a quiet world of private sub-temples, cedar-forested mountain trails between Kurama and Kibune, and intimate counter-seat izakayas known only to locals.',
    bestTimeToVisit: 'March – May (Cherry Blossoms & Spring Maple) | October – December (Autumn Foliage)',
    currencyInfo: 'Japanese Yen (JPY) • IC cards (Suica/Icoca) & contactless accepted; small temples require cash',
    languageInfo: 'Japanese • Curated bilingual historians accompany all TravelJob departures',
    visaSummary: 'Visa-free entry up to 90 days for 70+ countries (Visit Japan Web QR registration recommended)',
    avgDailyBudgetUsd: '$150 – $320 / day',
    coordinates: { lat: 35.0116, lng: 135.7681 },
    insiderTips: [
      'Enter Arashiyama via Otagi Nenbutsu-ji at the northern hilltop at 8:00 AM and walk downhill through Saga-Toriimoto.',
      'Reserve private tea ceremonies at Daitoku-ji sub-temples rather than crowded commercial tearooms.',
      'Store luggage or use Yamato Takkyubin same-day hotel forwarding so you can start sightseeing straight from Kyoto Station.',
    ],
    mustSeeRegions: [
      {
        name: 'Gion & Higashiyama',
        vibe: 'Preserved wooden teahouses & stone lanes',
        description: 'Atmospheric evening walks past lantern-lit ochaya and centuries-old pagodas.',
      },
      {
        name: 'Arashiyama & Sagano',
        vibe: 'Towering bamboo groves & riverside villas',
        description: 'Scenic Hozugawa river gorges, moss monasteries, and mountain monkey parks.',
      },
      {
        name: 'Uji & Nara Backcountry',
        vibe: 'Ceremonial matcha estates & ancient shrines',
        description: 'Japan’s oldest tea cultivation valley and tranquil forest shrines.',
      },
    ],
    seasonalMatrix: [
      {
        season: 'Sakura & Fresh Bamboo',
        months: 'Mar – May',
        weather: 'Mild & crisp (10°C–22°C)',
        crowdLevel: 'Peak',
        recommendation: 'Early-morning private temple access is essential during late March and early April.',
      },
      {
        season: 'Momiji Crimson Autumn',
        months: 'Oct – Nov',
        weather: 'Clear skies, cool evenings (8°C–19°C)',
        crowdLevel: 'Peak',
        recommendation: 'Spectacular night illuminations at Zen temples and seasonal matsutake cuisine.',
      },
      {
        season: 'Zen Winter Quiet',
        months: 'Dec – Feb',
        weather: 'Crisp & serene (2°C–11°C)',
        crowdLevel: 'Low',
        recommendation: 'Unbeatable photography without crowds, steaming yudofu hotpots, and snow-dusted roofs.',
      },
    ],
  },
  {
    id: 'dest-amalfi',
    slug: 'amalfi-coast-italy',
    name: 'Amalfi Coast & Sorrento Peninsula',
    country: 'Italy',
    continent: 'Europe',
    tagline: 'Vertical lemon terraces, cliffside limestone trails, and private wooden gozzo sailing.',
    heroImage: '/images/tour-amalfi.jpg',
    summary:
      'Carved into dramatic Campanian cliffs above the Tyrrhenian Sea, the Amalfi Coast rewards travelers who trade crowded highway buses for high-altitude shepherd trails (Sentiero degli Dei) and private wooden boats.',
    bestTimeToVisit: 'May – June & September – October (Warm seas, golden light, fewer day-trippers)',
    currencyInfo: 'Euro (EUR €) • Contactless & Apple Pay universally accepted',
    languageInfo: 'Italian & English',
    visaSummary: 'Schengen Area rules (90 days within 180-day period for US/UK/CA/AU passports)',
    avgDailyBudgetUsd: '$190 – $400 / day',
    coordinates: { lat: 40.6333, lng: 14.6029 },
    insiderTips: [
      'Hike the Path of the Gods (Bomerano to Nocelle) before 8:30 AM, then stop at a family lemon pergola for fresh granita.',
      'Use coastal ferries and private gozzo boats instead of the SS163 road between 10:00 AM and 5:00 PM.',
      'Spend at least one evening in Ravello after the day-trippers depart for cliffside chamber music overlooking Maiori.',
    ],
    mustSeeRegions: [
      {
        name: 'Positano & Nocelle',
        vibe: 'Vertical pastel villas & hidden coves',
        description: 'Iconic cliffside architecture and the scenic terminus of the Path of the Gods.',
      },
      {
        name: 'Ravello & Scala',
        vibe: 'Aristocratic gardens & eagle-nest vistas',
        description: 'Villa Cimbrone’s Terrace of Infinity perched 365 meters above the sea.',
      },
      {
        name: 'Capri & Nerano Bay',
        vibe: 'Sea grottoes & seaside spaghetti alla Nerano',
        description: 'Limestone sea arches and family-run waterfront trattorias reachable by boat.',
      },
    ],
    seasonalMatrix: [
      {
        season: 'Late Spring Bloom',
        months: 'May – Jun',
        weather: 'Sunny & breezy (18°C–26°C)',
        crowdLevel: 'Moderate',
        recommendation: 'Fragrant Sfusato Amalfitano lemon harvest and ideal hiking temperatures.',
      },
      {
        season: 'High Mediterranean Summer',
        months: 'Jul – Aug',
        weather: 'Hot & sunny (24°C–32°C)',
        crowdLevel: 'Peak',
        recommendation: 'Focus on private yacht charters and nocturnal village dining.',
      },
      {
        season: 'Golden Vendemmia',
        months: 'Sep – Oct',
        weather: 'Warm sea water (23°C), mild air (24°C)',
        crowdLevel: 'Moderate',
        recommendation: 'Best balance of swimming weather, coastal grape harvests, and relaxed trattorias.',
      },
    ],
  },
  {
    id: 'dest-patagonia',
    slug: 'patagonia-glaciers',
    name: 'Southern Patagonia & Los Glaciares',
    country: 'Argentina & Chile',
    continent: 'South America',
    tagline: 'Granite spires, calving blue icefields, and windswept estancia trails at the end of the world.',
    heroImage: '/images/tour-patagonia.jpg',
    summary:
      'Spanning El Chaltén’s jagged Fitz Roy massif, the thunderous Perito Moreno glacier, and Torres del Paine, Patagonia is the ultimate frontier for trekkers and wilderness photographers.',
    bestTimeToVisit: 'November – March (Austral Summer with 16+ hours of daylight)',
    currencyInfo: 'Argentine Peso (ARS) & Chilean Peso (CLP) • USD cash & Visa/Mastercard widely supported',
    languageInfo: 'Spanish & English-speaking UIAGM/WFR certified mountain guides',
    visaSummary: 'Visa-free entry up to 90 days for most Western nationalities',
    avgDailyBudgetUsd: '$160 – $350 / day',
    coordinates: { lat: -49.3315, lng: -72.8863 },
    insiderTips: [
      'Pack a true 4-season layering system (merino base, fleece mid, Gore-Tex shell) even in January.',
      'Start the Laguna de los Tres ascent from El Pilar trailhead for panoramic glacier views without doubling back.',
      'Book eco-domes and mountain refugios at least 4–6 months ahead for peak austral summer dates.',
    ],
    mustSeeRegions: [
      {
        name: 'El Chaltén & Fitz Roy',
        vibe: 'World trekking capital & granite needles',
        description: 'Walk-from-town trailheads leading directly to Laguna de los Tres and Cerro Torre.',
      },
      {
        name: 'Perito Moreno & El Calafate',
        vibe: 'Advancing ice walls & turquoise Lago Argentino',
        description: 'Crampon ice-trekking across deep blue crevasses and serac formations.',
      },
      {
        name: 'Torres del Paine',
        vibe: 'Guanaco plains, horn peaks & grey glaciers',
        description: 'Chile’s crown-jewel biosphere reserve of emerald lakes and condor cliffs.',
      },
    ],
    seasonalMatrix: [
      {
        season: 'Austral Summer Prime',
        months: 'Dec – Feb',
        weather: 'Long daylight (5 AM – 10 PM), 8°C–20°C',
        crowdLevel: 'Peak',
        recommendation: 'Warmest trekking window; reserve departures early.',
      },
      {
        season: 'Golden Lenga Autumn',
        months: 'Mar – Apr',
        weather: 'Calmer winds, fiery red forests (4°C–14°C)',
        crowdLevel: 'Low',
        recommendation: 'Favorite season for landscape photographers seeking mirror-like glacial lakes.',
      },
    ],
  },
];

export const TOURS: Tour[] = [
  {
    id: 'tour-sri-lanka-dream-route-14',
    slug: 'tour-package-14',
    title: 'Sri Lanka 10 Days - Sri Lanka Dream Route',
    subtitle: 'Ancient Cities, Misty Hills, Wildlife Safaris & Golden Southern Beaches across 8 iconic Sri Lankan destinations.',
    destinationSlug: 'sri-lanka-highlands',
    destinationName: 'Sri Lanka',
    country: 'Sri Lanka',
    region: 'Negombo • Anuradhapura • Sigiriya • Kandy • Nuwara Eliya • Yala • Kalutara • Colombo',
    tourType: 'MULTI_DAY',
    packageStyle: 'Tailor Made',
    suitableFor: 'Family, Couple & Friends',
    summaryDescription:
      'Sri Lanka is perfect for couples, families, and friends to relax on stunning beaches, explore misty hills and waterfalls, or go on adventures through rainforests and mountains. Try water sports, wildlife safaris, and village life, then unwind with a luxurious spa after a day of fun and flavor.',
    keyInclusionsSummary: [
      'Accommodation',
      'Airport Pick-up',
      'Airport Drop-off',
      'Breakfast & Dinner',
      'Private Luxury Car',
      'Private Driver/Guide',
    ],
    tourThemes: ['Beach', 'City Tours', 'Culture', 'History', 'Wildlife'],
    citiesVisited: [
      'Negombo',
      'Anuradhapura',
      'Sigiriya',
      'Kandy',
      'Nuwara Eliya',
      'Yala',
      'Kalutara',
      'Colombo',
    ],
    conditions: [
      'Tailor-made itinerary can be customized to adjust hotel star categories (4★, 4.5★, or 5★ Luxury) and pace.',
      'Free cancellation up to 72 hours prior to arrival; 25% deposit locks your private luxury vehicle and hotels.',
      'Child rates apply for travelers aged 2–11 sharing existing bedding with parents.',
      'Peak season supplements may apply during December 20 – January 10 and Kandy Esala Perahera dates.',
    ],
    category: 'Cultural & Culinary',
    durationDays: 10,
    durationLabel: '10 Days 9 Nights',
    difficulty: 'Easy',
    minGroupSize: 1,
    maxGroupSize: 14,
    minAge: 2,
    basePriceUsd: 1500,
    childPriceUsd: 1050,
    depositPercentage: 25,
    freeCancellationHours: 72,
    ratingAvg: 4.98,
    reviewCount: 312,
    heroImage: '/images/tour-sigiriya.jpg',
    galleryImages: [
      '/images/tour-sigiriya.jpg',
      '/images/hero-highland-train.jpg',
      '/images/blog-editorial.jpg',
    ],
    featuredBadge: 'Verified • Tailor Made',
    bestSeason: 'Year-Round (Dec – Apr & Jul – Sep Prime)',
    startingPoint: 'Bandaranaike International Airport (CMB) / Negombo',
    endingPoint: 'Colombo / Airport Drop-off',
    languages: ['English', 'French', 'German'],
    highlights: [
      'Climb the 5th-century UNESCO Sigiriya Lion Rock Fortress & Pidurangala panoramic viewpoint',
      'Private 4x4 Jeep Safaris in Wilpattu, Minneriya, and Yala National Parks to spot Sri Lankan leopards & elephants',
      'Sacred Anuradhapura ancient kingdom monuments, Mihintale sunset rock & Kandy Temple of the Sacred Tooth Relic',
      'Cool-climate Nuwara Eliya tea plantations, Ramboda Waterfall & High Tea at the historic Grand Hotel',
      'Bentota & Kalutara coastal escape with Madu River mangrove boat safari, Galle Dutch Fort & Lunuganga Estate',
    ],
    inclusions: [
      '9 Nights accommodation in handpicked 4★ & 4.5★ hotels (Regal Reseau, The Lake Forest, Sigiriya Jungles, Thilanka, Galway Heights, Chaarya Resort, Turyaa Kalutara, Cinnamon Red)',
      'Half Board Meal Plan (Daily Breakfast & Dinner at all hotels)',
      'Airport Pick-up & Airport Drop-off in an air-conditioned private luxury car',
      'Dedicated English-speaking private chauffeur-guide throughout the 10-day journey',
      'All highway tolls, fuel, chauffeur accommodation, and parking fees included',
    ],
    exclusions: [
      'International airfare & Sri Lanka Electronic Travel Authorization (ETA) visa',
      'Lunches, beverages, and optional water sports / entrance tickets not specified in your quote tier',
      'Personal expenses and tips for driver/guide',
    ],
    guide: {
      name: 'Sharanie Perera',
      role: 'Senior Destination Expert — Sri Lanka Tailor-Made',
      yearsExperience: 9,
      bio: 'Dedicated Sri Lanka Destination Specialist available 24/7 to customize your route, boutique hotel upgrades, and private chauffeur logistics with near-instant response times.',
      languages: ['English', 'Sinhala'],
    },
    itinerary: [
      {
        day: 1,
        dayLabel: 'Day 01',
        cityName: 'Negombo',
        dayImage: '/images/blog-editorial.jpg',
        title: 'Negombo — Coastal Heritage & Lagoon Canals',
        location: 'Airport → Negombo',
        coordinates: { lat: 7.2008, lng: 79.8737 },
        elevationMeters: 10,
        distanceKm: 12,
        summary:
          'Just minutes from the airport, Negombo is a lively beach town known for its vibrant culture, seafood, watersports, and nightlife. Its unique blend of fishing heritage and Catholic influence sets it apart, making it a perfect first stop in Sri Lanka.',
        activities: [
          'Arrival and assistance at the airport, proceed to Negombo',
          'Visit St. Mary’s Church Negombo, often called "Little Rome" by the Portuguese',
          'Go on a boat ride along the Hamilton Canal and pay a visit to the Old Dutch Fort in Negombo',
          'Pay a visit to a nearby fishing village to get a glimpse of the local lifestyle',
          'Experience the colorful evening sky and the setting sun as you enjoy the evening breeze',
          'Enjoy the vibrant nightlife of the city after a relaxing beach walk',
        ],
        meals: ['Dinner'],
        mealPlan: 'Half Board',
        accommodation: 'Regal Reseau (4★ Hotel)',
        travelTime: 'Airport to Hotel - 15 Minutes',
        transportMode: 'Private Car (Air Conditioned)',
        highlights: [
          'Hamilton Canal',
          'Muthurajawela Wetland',
          'Negombo Fish Market',
          'Fishing Village Life',
          'Scenic Sunset',
          'Traditional Oruwa Sail Boats',
        ],
      },
      {
        day: 2,
        dayLabel: 'Day 02',
        cityName: 'Anuradhapura',
        dayImage: '/images/hero-highland-train.jpg',
        title: 'Anuradhapura — Ancient Sacred Kingdom & Wilpattu Safari',
        location: 'Negombo → Wilpattu → Anuradhapura',
        coordinates: { lat: 8.3114, lng: 80.4037 },
        elevationMeters: 81,
        distanceKm: 175,
        summary:
          'Celebrate your journey in Anuradhapura, Sri Lanka’s first kingdom, filled with ancient temples, palaces, and serene lakes. Wander through paddy fields, embrace the simplicity of village life, share a lotus-leaf lunch, and watch the sunset over the river as catamarans drift by.',
        activities: [
          'After breakfast at the hotel proceed to Anuradhapura',
          'Enjoy a half-day jeep safari at Wilpattu National Park',
          'Visit Ruwanwelisaya, Mirisawetiya, Jetavanaramaya, Thuparamaya, Lovamahapaya, Kuttam Pokuna, Samadhi Statue, Sathmahal Prasadaya & Guard Stone',
          'Admire the stonework at Isurumuniya Temple along with its Lovers’ Statue, elephant pond, and stone carvings',
          'Visit Mihintale, where Buddhism was introduced to Sri Lanka, and climb Mihintale Rock to witness the beautiful sunset',
          'Dinner & overnight stay in hotel',
        ],
        meals: ['Breakfast', 'Dinner'],
        mealPlan: 'Breakfast & Dinner',
        accommodation: 'The Lake Forest (4★ Hotel)',
        travelTime: 'Negombo to Anuradhapura - 4 Hours',
        transportMode: 'Private Car (Air Conditioned)',
        highlights: [
          'Atamasthanaya Eight Sacred Sites',
          'Isurumuniya Lovers Sculpture',
          'Mihintale Sunset Temple',
          'Kuttam Pokuna Twin Ponds',
          'Ancient Moonstone Carvings',
          'Avukana Buddha Statue',
        ],
      },
      {
        day: 3,
        dayLabel: 'Day 03',
        cityName: 'Sigiriya',
        dayImage: '/images/tour-sigiriya.jpg',
        title: 'Sigiriya — 5th-Century Sky Fortress & Minneriya Safari',
        location: 'Anuradhapura → Sigiriya & Minneriya',
        coordinates: { lat: 7.957, lng: 80.7603 },
        elevationMeters: 349,
        distanceKm: 75,
        summary:
          'Sigiriya, with its 5th-century frescoes and stunning water gardens, stands as a marvel of ancient Sri Lankan art and engineering. Rising 600 feet high, its views and design reflect the brilliance of a long-lost royal era.',
        activities: [
          'After breakfast at the hotel proceed to Sigiriya',
          'Climb the Sigiriya Rock Fortress, a legendary citadel built on a monolith rock 1,500+ years ago',
          'Climb the famous Pidurangala Rock for the iconic panoramic view of Sigiriya Lion Rock',
          'Take part in a wildlife safari ride in Minneriya National Park to sightsee wild elephants, leopards, and endemic birds',
          'Go on a peaceful traditional Sri Lankan village catamaran boat ride',
          'Dinner & overnight stay at the hotel',
        ],
        meals: ['Breakfast', 'Dinner'],
        mealPlan: 'Breakfast & Dinner',
        accommodation: 'Sigiriya Jungles (4.5★ Hotel)',
        travelTime: 'Anuradhapura to Sigiriya - 2 Hours',
        transportMode: 'Private Car (Air Conditioned)',
        highlights: [
          'Sigiriya Rock Fortress',
          'Boat Ride Experience',
          'Safari at Minneriya',
          'Authentic Village Experience',
          'Pidurangala Rock Viewpoint',
          'Dambulla Cave Temple',
        ],
      },
      {
        day: 4,
        dayLabel: 'Day 04',
        cityName: 'Kandy',
        dayImage: '/images/blog-editorial.jpg',
        title: 'Kandy — Last Royal Capital & Sacred Tooth Relic',
        location: 'Sigiriya → Dambulla → Kandy',
        coordinates: { lat: 7.2906, lng: 80.6337 },
        elevationMeters: 500,
        distanceKm: 92,
        summary:
          'Founded in 1592, Kandy served as the last royal capital during colonial rule. Surrounded by lush mountains, tea plantations, and rainforests, this cultural gem blends history, natural beauty, and rich tradition in one breathtaking setting.',
        activities: [
          'After breakfast at the hotel proceed to Kandy',
          'En route, stop by the Dambulla Cave Temple (UNESCO World Heritage Site) to explore ancient Buddhist murals and statues',
          'Experience the Spice Village tour and learn about world-famous Ceylon spices and herbs',
          'Wander through the Royal Botanical Gardens in Peradeniya, Kandy',
          'Witness how Sri Lankan handicrafts, wood carvings, and famous batiks are made, and learn about Ceylon Gems',
          'Explore the world-famous Temple of the Sacred Tooth Relic and attend the Sri Lankan Traditional Cultural Dance Show',
          'Dinner & overnight stay at the hotel',
        ],
        meals: ['Breakfast', 'Dinner'],
        mealPlan: 'Breakfast & Dinner',
        accommodation: 'Thilanka Hotel (4★ Hotel)',
        travelTime: 'Sigiriya to Kandy - 3 Hours',
        transportMode: 'Private luxury car (air-conditioned)',
        highlights: [
          'Temple of the Tooth',
          'Royal Botanical Garden',
          'Kandy Food Trail',
          'Kandyan Cultural Dance',
          'Traditional Batik & Craft Artisans',
          'Ceylon Gems Museum',
        ],
      },
      {
        day: 5,
        dayLabel: 'Day 05',
        cityName: 'Nuwara Eliya',
        dayImage: '/images/hero-highland-train.jpg',
        title: 'Nuwara Eliya — Misty Tea Highlands & Colonial Grandeur',
        location: 'Kandy → Ramboda → Nuwara Eliya',
        coordinates: { lat: 6.9497, lng: 80.7891 },
        elevationMeters: 1884,
        distanceKm: 78,
        summary:
          'Set at 6,182 feet above sea level near Sri Lanka’s highest peak, Nuwara Eliya is known for its cool climate, scenic beauty, and colonial charm. Discovered in 1819 by Sir Samuel Baker, it became a seasonal retreat for British officials escaping Colombo’s heat.',
        activities: [
          'After breakfast at the hotel proceed to Nuwara Eliya',
          'En route near Ramboda village, visit Shri Bhakta Hanuman Hindu Temple',
          'Stop to photograph the cascading Ramboda Waterfall',
          'Tour Labookellie Tea Garden & factory to sample fresh high-grown Ceylon Orange Pekoe tea',
          'Visit the scenic Seetha Amman Hindu Kovil by the mountain stream',
          'Take a serene walk through Gregory Park, watch sunset by Lake Gregory, and enjoy High Tea at the Grand Hotel',
          'Dinner & overnight stay at the hotel',
        ],
        meals: ['Breakfast', 'Dinner'],
        mealPlan: 'Breakfast & Dinner',
        accommodation: 'Galway Heights (4★ Hotel)',
        travelTime: 'Kandy to Nuwara Eliya - 3 Hours',
        transportMode: 'Private luxury car (air-conditioned)',
        highlights: [
          'Scenic Train Ride Option',
          'Ceylon Tea Estate Experience',
          'Horton Plains & World’s End',
          'Grand Hotel High Tea Experience',
          'Colonial Architecture',
          'Seetha Amman Kovil',
        ],
      },
      {
        day: 6,
        dayLabel: 'Day 06',
        cityName: 'Yala',
        dayImage: '/images/tour-sigiriya.jpg',
        title: 'Yala — Nine Arches Viaduct, Little Adam’s Peak & Leopard Safari',
        location: 'Nuwara Eliya → Ella → Yala National Park',
        coordinates: { lat: 6.3725, lng: 81.5185 },
        elevationMeters: 1040,
        distanceKm: 135,
        summary:
          'Yala is Sri Lanka’s most famous wildlife park, home to elephants, leopards, sloth bears, deer, and vibrant birdlife. Known for having one of the highest leopard densities in the world, this vast reserve offers unforgettable jeep safaris through untamed nature.',
        activities: [
          'After breakfast at the hotel proceed via Ella toward Yala',
          'Visit the iconic Nine Arches Bridge in Demodara built entirely of stone and brick during the British era',
          'Hike Little Adam’s Peak along a gentle ridge trail passing scenic tea plantations',
          'Explore Yala National Park on a 3–4 hour private 4x4 safari tracking exotic wildlife',
          'Learn from an experienced naturalist about the park’s endemic mammals and bird species while keeping watch for elusive Sri Lankan leopards',
          'Dinner & overnight stay at the hotel',
        ],
        meals: ['Breakfast', 'Dinner'],
        mealPlan: 'Breakfast & Dinner',
        accommodation: 'Chaarya Resort (4★ Hotel)',
        travelTime: 'Nuwara Eliya to Yala - 4 Hours',
        transportMode: 'Private luxury car (air-conditioned)',
        highlights: [
          'Sri Lankan Leopard Safari',
          'Sloth Bear Spotting',
          'Mugger Crocodile Lagoons',
          'Wild Elephants in Sri Lanka',
          'Kataragama Sacred Temple',
          'Jungle Sundowner',
        ],
      },
      {
        day: 7,
        dayLabel: 'Day 07 & 08',
        cityName: 'Kalutara & Bentota',
        dayImage: '/images/blog-editorial.jpg',
        title: 'Kalutara & Bentota — Galle Fort, Madu River & Golden Coast Water Sports',
        location: 'Yala → Galle Fort → Bentota / Kalutara (2 Nights)',
        coordinates: { lat: 6.4213, lng: 79.9979 },
        elevationMeters: 12,
        distanceKm: 165,
        summary:
          'Located on Sri Lanka’s southwest coast, Bentota and Kalutara offer thrilling water sports like parasailing and jet skiing alongside peaceful river safaris on the Madu River. The long, sun-soaked golden beaches are ideal for relaxation and coastal strolls.',
        activities: [
          'Day 07: After breakfast proceed along the southern coast toward Bentota & Kalutara',
          'Day 07: Visit Rumassala Temple perched above the bay and witness traditional Sri Lankan stilt fishermen',
          'Day 07: Walk the ramparts of Galle Dutch Fort, a 17th-century UNESCO World Heritage coastal fortress',
          'Day 07: Embark on a boat safari along the Madu River through lush mangrove tunnels and Cinnamon Island',
          'Day 08: Visit architect Geoffrey Bawa’s celebrated country estate, Lunuganga',
          'Day 08: Enjoy Bentota water sports (jet ski, tube rides, snorkeling) and visit the Kosgoda Sea Turtle Conservation Hatchery',
          'Dinner & 2 nights overnight stay at the beach resort',
        ],
        meals: ['Breakfast', 'Dinner'],
        mealPlan: 'Breakfast & Dinner',
        accommodation: 'Turyaa Kalutara (4★ Hotel)',
        travelTime: 'Yala to Bentota - 3 Hours',
        transportMode: 'Private Car (Air Conditioned)',
        highlights: [
          'Traditional Stilt Fishermen',
          'Galle Dutch Fort',
          'Kosgoda Turtle Conservation',
          'Madu River Mangrove Safari',
          'Bentota Water Sports',
          'Geoffrey Bawa Lunuganga Estate',
        ],
      },
      {
        day: 9,
        dayLabel: 'Day 09 & 10',
        cityName: 'Colombo',
        dayImage: '/images/hero-highland-train.jpg',
        title: 'Colombo — Oceanfront Promenade, Heritage Bazaars & Departure',
        location: 'Kalutara → Colombo → Airport Drop-off',
        coordinates: { lat: 6.9271, lng: 79.8612 },
        elevationMeters: 8,
        distanceKm: 58,
        summary:
          'Sri Lanka’s vibrant commercial capital, Colombo blends modern oceanfront skyline views with colonial heritage. Explore Fort’s historic architecture, Gangaramaya Temple, Pettah bazaars, and Galle Face Green before your seamless airport transfer.',
        activities: [
          'After breakfast at the resort proceed to Colombo',
          'Visit Gangaramaya Buddhist Temple & Seema Malaka Pavilion on Beira Lake',
          'Walk through the lively Colombo Fort district, Jami Ul-Alfar Red Mosque & Dutch Hospital Precinct',
          'Visit Galle Face Green oceanfront promenade and the Old Parliament building',
          'Enjoy curated shopping at ODEL, Noritake porcelain, Ceylon tea boutiques, and Laksala handicrafts',
          'Day 10: Private transfer to Bandaranaike International Airport (CMB) for your onward flight',
        ],
        meals: ['Breakfast', 'Dinner'],
        mealPlan: 'Half Board',
        accommodation: 'Cinnamon Red Colombo (4★ Hotel)',
        travelTime: 'Bentota to Colombo - 2 Hours',
        transportMode: 'Private Car (Air Conditioned)',
        highlights: [
          'Gangaramaya Temple',
          'Colombo Boutique Shopping',
          'Jami Ul-Alfar Red Mosque',
          'Colonial Fort Architecture',
          'Galle Face Green Sunset',
          'Colombo Street Food & Crab Dining',
        ],
      },
    ],
    departures: [
      {
        id: 'dep-olanka-14-01',
        startDate: '2026-12-08',
        endDate: '2026-12-17',
        totalCapacity: 14,
        bookedSeats: 8,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Sharanie Perera',
        status: 'FAST_FILLING',
      },
      {
        id: 'dep-olanka-14-02',
        startDate: '2026-12-22',
        endDate: '2026-12-31',
        totalCapacity: 14,
        bookedSeats: 6,
        heldSeats: 0,
        priceUsdOverride: 1580,
        isGuaranteed: true,
        guideName: 'Sharanie Perera',
        status: 'OPEN',
      },
      {
        id: 'dep-olanka-14-03',
        startDate: '2027-01-12',
        endDate: '2027-01-21',
        totalCapacity: 14,
        bookedSeats: 4,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Nimuthu Jayasinghe',
        status: 'OPEN',
      },
    ],
    addons: [
      {
        id: 'addon-14-luxury-5star',
        name: 'Upgrade All 9 Nights to 5★ Luxury Heritage & Beach Resorts',
        description: 'Upgrades hotels to Jetwing Lagoon, Cinnamon Lodge, Heritance Kandalama, Grand Hotel Nuwara Eliya & Cinnamon Bentota Beach.',
        priceUsd: 490,
        perPerson: true,
      },
      {
        id: 'addon-14-all-entrances',
        name: 'All-Inclusive Monument & 3x National Park Jeep Safari Pass',
        description: 'Pre-paid entrance tickets & private 4x4 safari jeeps for Wilpattu, Sigiriya, Minneriya, Dambulla, Tooth Relic, Yala & Madu River.',
        priceUsd: 260,
        perPerson: true,
      },
      {
        id: 'addon-14-scenic-train',
        name: '1st-Class Reserved Observation Train (Nanu Oya to Ella)',
        description: 'Chauffeur drops you at Nanu Oya station and meets you at Ella station with your luggage.',
        priceUsd: 45,
        perPerson: true,
      },
    ],
    reviews: [
      {
        id: 'rev-14-1',
        authorName: 'Liam & Hannah O’Connor',
        authorCountry: 'Australia',
        travelerType: 'Couple',
        rating: 5,
        date: '2026-11-04',
        title: 'The 10-Day Dream Route covered every highlight of Sri Lanka seamlessly',
        comment:
          'Sharanie customized our 10-day itinerary within two hours of our inquiry. Having a private air-conditioned car from Negombo through Anuradhapura, Sigiriya, Kandy, Nuwara Eliya, Yala, and Bentota made the whole trip feel effortless.',
        verifiedBookingRef: 'TJ-2026-84920',
      },
      {
        id: 'rev-14-2',
        authorName: 'David & Priya Patel Family',
        authorCountry: 'United Kingdom',
        travelerType: 'Family',
        rating: 5,
        date: '2026-10-19',
        title: 'Spotless 4-star hotels, leopards in Yala, and great pace for families',
        comment:
          'We loved how each day clearly listed the travel time, hotel, and activities. Sigiriya Jungles and Turyaa Kalutara were fantastic for our kids, and we saw two leopards on our Yala safari!',
        verifiedBookingRef: 'TJ-2026-91044',
      },
    ],
    faqs: [
      {
        question: 'Can this 10-day Sri Lanka tour package be customized to our dates and hotel preferences?',
        answer:
          'Yes! Because this is a Tailor-Made private car tour, you can depart on any date, add extra beach nights in Bentota/Mirissa, or upgrade any hotel to 5-star boutique properties.',
      },
      {
        question: 'What vehicle is provided for the 10-day itinerary?',
        answer:
          'Couples receive a late-model air-conditioned luxury sedan or SUV, while families and groups of 3–8 travel in a high-roof air-conditioned Toyota KDH luxury micro-van with Wi-Fi and chilled water.',
      },
    ],
  },
  {
    id: 'tour-ceylon-highland-odyssey',
    slug: 'ceylon-highlands-sigiriya-nine-arch-expedition',
    title: 'Ceylon Highlands, Sigiriya Sky Fortress & Nine Arch Rail Odyssey',
    subtitle: '7-Day small-group expedition through Sri Lanka’s ancient citadels, Pekoe tea trails, and iconic mountain railway.',
    destinationSlug: 'sri-lanka-highlands',
    destinationName: 'Ceylon Tea Highlands',
    country: 'Sri Lanka',
    region: 'Central Highlands & Cultural Triangle',
    tourType: 'MULTI_DAY',
    packageStyle: 'Small Group',
    suitableFor: 'Couple, Solo & Small Groups',
    summaryDescription:
      'Experience the cultural and highland heart of Sri Lanka on a 7-day curated route linking the 5th-century Sigiriya Sky Fortress, sacred Kandy, cool-climate Nuwara Eliya tea estates, and the famous Nine Arch mountain railway in Ella.',
    keyInclusionsSummary: [
      'Accommodation',
      'Airport Pick-up',
      '1st-Class Scenic Train',
      'Breakfast & Dinner',
      'Private Micro-Coach',
      'Licensed Guide',
    ],
    tourThemes: ['Culture', 'History', 'Mountain & Tea', 'Scenic Rail', 'Wildlife'],
    citiesVisited: ['Negombo', 'Dambulla', 'Sigiriya', 'Matale', 'Kandy', 'Nuwara Eliya', 'Ella'],
    category: 'Cultural & Culinary',
    durationDays: 7,
    durationLabel: '7 Days / 6 Nights',
    difficulty: 'Moderate',
    minGroupSize: 2,
    maxGroupSize: 12,
    minAge: 8,
    basePriceUsd: 1290,
    childPriceUsd: 950,
    depositPercentage: 25,
    freeCancellationHours: 72,
    ratingAvg: 4.96,
    reviewCount: 184,
    heroImage: '/images/hero-highland-train.jpg',
    galleryImages: [
      '/images/hero-highland-train.jpg',
      '/images/tour-sigiriya.jpg',
      '/images/blog-editorial.jpg',
    ],
    featuredBadge: 'Flagship Expedition',
    bestSeason: 'Dec – Apr & Jul – Sep',
    startingPoint: 'Colombo / Negombo Boutique Hotel',
    endingPoint: 'Ella or Galle Fort Drop-off',
    languages: ['English', 'French (On Request)'],
    highlights: [
      'Dawn ascent of UNESCO-listed Sigiriya Lion Rock & Pidurangala panoramic ridge before crowds arrive',
      'Reserved 1st-Class Observation tickets aboard the scenic Kandy-to-Ella mountain train over the Nine Arch Bridge',
      'Guided trek along Stage 15 of The Pekoe Trail with artisanal tea plucking & single-estate tasting',
      'Private jeep safari in Minneriya National Park to witness wild Asian elephant herds',
      'Farm-to-table clay-pot curry masterclass in a spice garden overlooking the Knuckles Mountain Range',
    ],
    inclusions: [
      '6 nights in handpicked 4.5★ eco-luxury lodges & heritage tea planters’ bungalows',
      'All breakfasts, 4 curated local lunches, and 5 dinners including welcome & farewell feasts',
      'Private air-conditioned luxury micro-coach + reserved 1st-Class scenic train tickets',
      'Licensed National Tourist Guide Lecturer throughout the entire 7-day journey',
      'All UNESCO entrance tickets (Sigiriya, Dambulla Cave Temple, Temple of the Tooth) & safari jeep permits',
    ],
    exclusions: [
      'International flights & Sri Lanka ETA visa ($50 online)',
      'Optional hot-air balloon flight over Dambulla at sunrise',
      'Personal travel insurance & discretionary tips for guide/driver',
    ],
    guide: {
      name: 'Nimuthu Jayasinghe',
      role: 'Lead Highland Expedition Curator & Historian',
      yearsExperience: 11,
      bio: 'Born in Kandy and certified by the Sri Lanka Institute of Tourism & Hotel Management, Nimuthu has mapped all 22 stages of the Pekoe Trail and specializes in ancient Sinhalese hydraulic engineering.',
      languages: ['English', 'Sinhala', 'German'],
    },
    itinerary: [
      {
        day: 1,
        dayLabel: 'Day 01',
        cityName: 'Dambulla & Sigiriya',
        dayImage: '/images/tour-sigiriya.jpg',
        title: 'Arrival & Dambulla Golden Cave Sanctuaries',
        location: 'Negombo → Dambulla → Sigiriya',
        coordinates: { lat: 7.957, lng: 80.7603 },
        elevationMeters: 180,
        distanceKm: 145,
        summary:
          'Meet your expedition leader at our coastal boutique hotel before ascending into the Cultural Triangle. Explore the 1st-century BCE painted rock caves of Dambulla at golden hour and settle into your jungle eco-lodge facing Sigiriya Rock.',
        activities: [
          'Airport / Negombo welcome briefing with your National Guide Lecturer',
          'Scenic drive into Sri Lanka’s Cultural Triangle',
          'Guided visit of the 5 sanctuary caves of Dambulla Royal Cave Temple (UNESCO)',
          'Check-in and Ceylon cinnamon welcome dinner at Water Garden Eco Villa',
        ],
        meals: ['Lunch', 'Dinner'],
        mealPlan: 'Half Board + Lunch',
        accommodation: 'Water Garden Eco Villa, Sigiriya (4.5★)',
        travelTime: 'Negombo to Sigiriya - 3.5 Hours',
        transportMode: 'Private Luxury Micro-Coach (AC)',
        highlights: ['Dambulla Royal Cave Temple', 'Ceylon Cinnamon Welcome Dinner', 'Sigiriya View Eco Villa'],
      },
      {
        day: 2,
        title: 'Sigiriya Sky Fortress at Dawn & Minneriya Elephant Gathering',
        location: 'Sigiriya & Minneriya National Park',
        coordinates: { lat: 8.016, lng: 80.7992 },
        elevationMeters: 349,
        distanceKm: 42,
        summary:
          'Step through the symmetrical water gardens at 6:00 AM to climb King Kashyapa’s 5th-century sky citadel. After a village lake lunch served on lotus leaves, board private 4x4 jeeps into Minneriya to observe wild elephants along the ancient reservoir.',
        meals: ['Breakfast', 'Lunch'],
        accommodation: 'Water Garden Eco Villa, Sigiriya',
        highlights: ['Sigiriya Lion Paws & Frescoes', 'Catamaran Village Crossing', '4x4 Elephant Safari'],
      },
      {
        day: 3,
        title: 'Matale Spice Trails & Sacred Kandy by Candlelight',
        location: 'Sigiriya → Matale → Kandy',
        coordinates: { lat: 7.2906, lng: 80.6337 },
        elevationMeters: 500,
        distanceKm: 92,
        summary:
          'Journey south into the hill country via an organic forest spice estate in Matale for a hands-on clay-pot cooking workshop. Arrive in the royal capital of Kandy in time for the evening drumming ceremony at the Temple of the Sacred Tooth Relic.',
        meals: ['Breakfast', 'Lunch', 'Dinner'],
        accommodation: 'Theva Residency, Kandy Hills',
        highlights: ['Hands-on Spice & Curry Class', 'Evening Puja at Temple of the Tooth'],
      },
      {
        day: 4,
        title: 'Peradeniya Botanical Canopy & Tea Planter’s Bungalow in Nuwara Eliya',
        location: 'Kandy → Ramboda → Nuwara Eliya',
        coordinates: { lat: 6.9497, lng: 80.7891 },
        elevationMeters: 1868,
        distanceKm: 78,
        summary:
          'Stroll through royal orchid houses and giant Java fig trees in Peradeniya before winding up into the mist-cooled tea country at 1,800m. Check into a restored 19th-century Scottish planter’s bungalow with butler service and log fireplaces.',
        meals: ['Breakfast', 'Dinner'],
        accommodation: 'Heritance Tea Factory / Planter’s Bungalow',
        highlights: ['Royal Botanical Gardens Walk', 'High-Grown Orange Pekoe Cupping'],
      },
      {
        day: 5,
        title: 'The Iconic Blue Train across the Clouds to Ella',
        location: 'Nanu Oya → Nine Arch Bridge → Ella',
        coordinates: { lat: 6.8768, lng: 81.0608 },
        elevationMeters: 1041,
        distanceKm: 65,
        summary:
          'Board our reserved observation carriage at Nanu Oya station for the world-famous mountain rail journey through pine forests, cloud tunnels, and rolling tea terraces into Ella.',
        meals: ['Breakfast', 'Dinner'],
        accommodation: '98 Acres Resort & Spa, Ella',
        highlights: ['Reserved 1st-Class Mountain Train', 'Sunset at Little Adam’s Peak'],
      },
      {
        day: 6,
        title: 'Nine Arch Sunrise & The Pekoe Trail Stage 15 Trek',
        location: 'Ella & Demodara Loop',
        coordinates: { lat: 6.8768, lng: 81.0608 },
        elevationMeters: 1180,
        distanceKm: 11,
        summary:
          'Photograph the morning blue train crossing the 30-meter-high Nine Arch stone viaduct, then hike a curated 9km ridge section of The Pekoe Trail through remote estate villages and artisanal tea factories.',
        meals: ['Breakfast', 'Lunch', 'Dinner'],
        accommodation: '98 Acres Resort & Spa, Ella',
        highlights: ['Nine Arch Viaduct Dawn Shoot', 'Pekoe Trail Ridge Hike', 'Farewell Highland Banquet'],
      },
      {
        day: 7,
        title: 'Ravana Falls Descent & Southern Coast or Airport Transfer',
        location: 'Ella → Galle Fort / Colombo',
        coordinates: { lat: 6.0269, lng: 80.217 },
        elevationMeters: 15,
        distanceKm: 195,
        summary:
          'Descend from the southern escarpment past Ravana Falls with private drop-off either at UNESCO-listed Galle Dutch Fort for your beach extension or directly at Bandaranaike International Airport.',
        meals: ['Breakfast'],
        highlights: ['Ravana Ella Waterfall Stop', 'Seamless Coast or Airport Drop-off'],
      },
    ],
    departures: [
      {
        id: 'dep-sl-01',
        startDate: '2026-12-05',
        endDate: '2026-12-11',
        totalCapacity: 12,
        bookedSeats: 9,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Nimuthu Jayasinghe',
        status: 'FAST_FILLING',
      },
      {
        id: 'dep-sl-02',
        startDate: '2026-12-19',
        endDate: '2026-12-25',
        totalCapacity: 12,
        bookedSeats: 6,
        heldSeats: 0,
        priceUsdOverride: 1350,
        isGuaranteed: true,
        guideName: 'Nimuthu Jayasinghe',
        status: 'OPEN',
      },
      {
        id: 'dep-sl-03',
        startDate: '2027-01-16',
        endDate: '2027-01-22',
        totalCapacity: 12,
        bookedSeats: 4,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Kasun Perera',
        status: 'OPEN',
      },
    ],
    addons: [
      {
        id: 'addon-sl-balloon',
        name: 'Sunrise Hot-Air Balloon over Sigiriya & Kandalama',
        description: '1-hour dawn flight over jungle lakes and Lion Rock with champagne landing toast.',
        priceUsd: 210,
        perPerson: true,
      },
      {
        id: 'addon-sl-single',
        name: 'Private Solo Room Sanctuary Upgrade',
        description: 'Guaranteed private luxury suite/villa across all 6 nights.',
        priceUsd: 420,
        perPerson: true,
      },
      {
        id: 'addon-sl-transfer',
        name: 'Private Chauffeur Airport Pickup (CMB)',
        description: 'Meet-and-greet at arrival gate with chilled king coconut & private SUV transfer.',
        priceUsd: 65,
        perPerson: false,
      },
    ],
    reviews: [
      {
        id: 'rev-1',
        authorName: 'Clara & Henrik Lindqvist',
        authorCountry: 'Sweden',
        travelerType: 'Couple',
        rating: 5,
        date: '2026-10-28',
        title: 'The train into Ella and Nimuthu’s historical knowledge were unforgettable',
        comment:
          'We debated piecing Sri Lanka together ourselves, but having reserved 1st-class seats on the Ella train, early 6 AM access to Sigiriya before the heat, and boutique tea bungalows made every single day effortless.',
        verifiedBookingRef: 'TJ-2026-78214',
      },
      {
        id: 'rev-2',
        authorName: 'Marcus Vance',
        authorCountry: 'United States',
        travelerType: 'Solo Traveler',
        rating: 5,
        date: '2026-10-12',
        title: 'Best small-group tour I have ever booked—zero tourist traps',
        comment:
          'Unlike big OTA bus tours, our group of 8 hiked a quiet ridge of the Pekoe Trail where we didn’t see another tourist for 3 hours, followed by lunch with a tea estate family.',
        verifiedBookingRef: 'TJ-2026-64902',
      },
    ],
    faqs: [
      {
        question: 'How does the 25% deposit payment option work?',
        answer:
          'You can lock in your confirmed seats today by paying just 25% ($322.50 per adult). The remaining 75% balance is automatically scheduled 30 days prior to departure, or can be paid anytime from your My Bookings portal.',
      },
      {
        question: 'Are the Kandy-to-Ella scenic train seats guaranteed?',
        answer:
          'Yes. Our operations desk secures official reserved seats as soon as railway allocations open. In the rare event of a railway maintenance closure, our luxury coach escorts you along the parallel scenic mountain ridge.',
      },
      {
        question: 'What fitness level is needed for Sigiriya and the Pekoe Trail?',
        answer:
          'Sigiriya involves approximately 1,200 stepped stairs with handrails, taken at an unhurried dawn pace. The Pekoe Trail hike is a gentle 9km undulating ridge walk with vehicle support available at midpoint.',
      },
    ],
  },
  {
    id: 'tour-kyoto-hidden-zen-foodie',
    slug: 'kyoto-hidden-temples-gion-night-foodie-walk',
    title: 'Kyoto Secret Zen Gardens & Gion Lantern Izakaya Expedition',
    subtitle: 'Full-day private-access cultural walk from Arashiyama’s quiet northern bamboo temples to a 10-dish Gion evening tasting.',
    destinationSlug: 'kyoto-kansai-japan',
    destinationName: 'Kyoto & Imperial Kansai',
    country: 'Japan',
    region: 'Kyoto Prefecture',
    tourType: 'DAY_TOUR',
    category: 'Cultural & Culinary',
    durationDays: 1,
    durationLabel: '8 Hours (Full Day)',
    difficulty: 'Easy',
    minGroupSize: 1,
    maxGroupSize: 8,
    minAge: 10,
    basePriceUsd: 165,
    childPriceUsd: 115,
    depositPercentage: 100,
    freeCancellationHours: 24,
    ratingAvg: 4.98,
    reviewCount: 246,
    heroImage: '/images/tour-kyoto.jpg',
    galleryImages: [
      '/images/tour-kyoto.jpg',
      '/images/blog-editorial.jpg',
    ],
    featuredBadge: 'Editor’s Choice',
    bestSeason: 'Year-Round (Peak: Mar–May & Oct–Nov)',
    startingPoint: 'JR Saga-Arashiyama North Exit',
    endingPoint: 'Gion-Shijo Station, Kyoto',
    languages: ['English', 'Japanese'],
    highlights: [
      'Reverse-route entry into Arashiyama via 1,200 stone rakan statues at Otagi Nenbutsu-ji',
      'Private matcha whisking ceremony inside a 400-year-old Daitoku-ji Zen sub-temple',
      'Dusk architectural walk through preserved Shirakawa & Miyagawacho geiko districts',
      '10-course seasonal obanzai & sake pairing dinner across two hidden Pontocho counter izakayas',
    ],
    inclusions: [
      'Licensed Kyoto Cultural Historian & Bilingual Culinary Host',
      'All temple admission fees & private tea ceremony seating',
      '10 seasonal Kyoto dishes + 3 artisanal local sake or craft non-alcoholic pairings',
      'Private taxi transfer between northern Zen temples and Higashiyama',
    ],
    exclusions: [
      'Hotel pickup (central meeting point easily reachable by JR/Subway)',
      'Additional premium bottle orders beyond included sake flight',
    ],
    guide: {
      name: 'Kenji Takahashi',
      role: 'Kyoto Architectural Historian & Certified Sake Sommelier',
      yearsExperience: 9,
      bio: 'A Kyoto native and former wooden machiya restoration researcher, Kenji holds a Kikisake-shi sake sommelier license and curates menus with third-generation Gion chefs.',
      languages: ['English', 'Japanese'],
    },
    itinerary: [
      {
        day: 1,
        title: 'Northern Arashiyama Moss Temples, Daitoku-ji Tea & Gion Night Tasting',
        location: 'Saga-Toriimoto → Daitoku-ji → Gion & Pontocho',
        coordinates: { lat: 35.0116, lng: 135.7681 },
        elevationMeters: 68,
        distanceKm: 7.5,
        summary:
          'Begin in the quiet northern hills of Saga-Toriimoto, descending through bamboo groves into a serene Zen garden for whisked Uji matcha. As lanterns flicker on at dusk, trace the stone alleys of Gion before settling into an intimate 8-seat counter for Kyoto obanzai delicacies.',
        meals: ['Lunch', 'Dinner'],
        highlights: ['Otagi Nenbutsu-ji Stone Statues', 'Private Zen Matcha Ritual', 'Gion Dusk Walk & Izakaya Feast'],
      },
    ],
    departures: [
      {
        id: 'dep-ky-01',
        startDate: '2026-11-24',
        endDate: '2026-11-24',
        totalCapacity: 8,
        bookedSeats: 6,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Kenji Takahashi',
        status: 'FAST_FILLING',
      },
      {
        id: 'dep-ky-02',
        startDate: '2026-11-28',
        endDate: '2026-11-28',
        totalCapacity: 8,
        bookedSeats: 3,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Kenji Takahashi',
        status: 'OPEN',
      },
      {
        id: 'dep-ky-03',
        startDate: '2026-12-04',
        endDate: '2026-12-04',
        totalCapacity: 8,
        bookedSeats: 2,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Yuki Sato',
        status: 'OPEN',
      },
    ],
    addons: [
      {
        id: 'addon-ky-photo',
        name: 'Leica Portrait Mini-Session in Gion',
        description: '25 edited high-resolution editorial portraits along Shirakawa canal at blue hour.',
        priceUsd: 85,
        perPerson: false,
      },
    ],
    reviews: [
      {
        id: 'rev-ky-1',
        authorName: 'Elena Rostova',
        authorCountry: 'United Kingdom',
        travelerType: 'Couple',
        rating: 5,
        date: '2026-11-02',
        title: 'We escaped 95% of the Kyoto crowds and ate the best meal of our trip',
        comment:
          'Kenji knew every quiet backstreet and timing trick. The private sub-temple garden had zero other visitors, and the family-run izakaya in Pontocho doesn’t even have an English sign.',
        verifiedBookingRef: 'TJ-2026-81044',
      },
    ],
    faqs: [
      {
        question: 'Can vegetarian, pescatarian, or gluten-free diets be accommodated?',
        answer:
          'Yes! Kyoto is the birthplace of Shojin Ryori (Buddhist temple cuisine). Please note your dietary profile at checkout at least 24 hours prior so our partner chefs can prepare custom dashi broths.',
      },
    ],
  },
  {
    id: 'tour-amalfi-path-of-gods-wooden-yacht',
    slug: 'amalfi-coast-path-of-gods-positano-wooden-yacht-escape',
    title: 'Amalfi Cliffside Trek & Private Wooden Gozzo Yacht Escape',
    subtitle: '3-Day coastal weekend escape combining the Path of the Gods hike, a family lemon farm lunch, and Positano-to-Capri sailing.',
    destinationSlug: 'amalfi-coast-italy',
    destinationName: 'Amalfi Coast & Sorrento',
    country: 'Italy',
    region: 'Campania',
    tourType: 'WEEKEND_ESCAPE',
    category: 'Coastal & Sailing',
    durationDays: 3,
    durationLabel: '3 Days / 2 Nights',
    difficulty: 'Moderate',
    minGroupSize: 2,
    maxGroupSize: 10,
    minAge: 12,
    basePriceUsd: 890,
    childPriceUsd: 690,
    depositPercentage: 25,
    freeCancellationHours: 48,
    ratingAvg: 4.94,
    reviewCount: 132,
    heroImage: '/images/tour-amalfi.jpg',
    galleryImages: [
      '/images/tour-amalfi.jpg',
      '/images/blog-editorial.jpg',
    ],
    featuredBadge: 'Weekend Escape',
    bestSeason: 'May – Oct',
    startingPoint: 'Amalfi Harbour / Naples High-Speed Rail Pickup',
    endingPoint: 'Positano Pier / Naples Transfer',
    languages: ['English', 'Italian'],
    highlights: [
      'Guided early-morning trek along the Sentiero degli Dei (Path of the Gods) with cliffside shepherd cheese tasting',
      'Full-day charter aboard a classic wooden Sorrentine Gozzo yacht to Li Galli islands & Capri sea caves',
      'Private Sfusato lemon grove lunch & handmade limoncello workshop in Ravello',
    ],
    inclusions: [
      '2 nights in a cliffside boutique sea-view hotel in Praiano/Amalfi',
      'Full-day wooden yacht charter with skipper, fuel, prosecco, and snorkeling gear',
      'All breakfasts, 2 farm/seaside lunches, and 1 cliffside tasting dinner',
      'Licensed AIGAE Environmental Hiking Guide for the Path of the Gods',
    ],
    exclusions: [
      'Capri Blue Grotto rowboat ticket (€18 optional on site)',
      'City tourist tax (€4/night paid directly at hotel)',
    ],
    guide: {
      name: 'Lorenzo Esposito',
      role: 'Campanian Coastal Skipper & Alpine Trail Guide',
      yearsExperience: 14,
      bio: 'Third-generation Amalfitano mariner and certified environmental hiking guide who divides his year between Bomerano’s limestone ridges and wooden boat restoration in Sorrento.',
      languages: ['English', 'Italian', 'Spanish'],
    },
    itinerary: [
      {
        day: 1,
        title: 'Ravello Cliff Gardens & Organic Lemon Pergola Feast',
        location: 'Naples → Ravello → Praiano',
        coordinates: { lat: 40.6489, lng: 14.6128 },
        elevationMeters: 365,
        distanceKm: 45,
        summary:
          'Private coastal transfer up to Ravello’s Villa Cimbrone gardens, followed by a terraced lemon orchard walk and handmade scialatielli pasta lunch.',
        meals: ['Lunch', 'Dinner'],
        accommodation: 'Hotel Villa Bellavista, Praiano',
        highlights: ['Villa Cimbrone Infinity Terrace', 'Heritage Lemon Grove Tasting'],
      },
      {
        day: 2,
        title: 'Sentiero degli Dei (Path of the Gods) High-Ridge Hike',
        location: 'Bomerano → Nocelle → Positano',
        coordinates: { lat: 40.6281, lng: 14.485 },
        elevationMeters: 580,
        distanceKm: 8.5,
        summary:
          'Step onto the limestone trail at 7:30 AM above the clouds, visiting a cliffside shepherd before descending into colourful Positano for a beachside aperitivo.',
        meals: ['Breakfast', 'Lunch'],
        accommodation: 'Hotel Villa Bellavista, Praiano',
        highlights: ['Path of the Gods Guided Trek', 'Shepherd Fior di Latte Tasting'],
      },
      {
        day: 3,
        title: 'Wooden Gozzo Yacht Voyage: Positano, Nerano & Capri',
        location: 'Praiano → Li Galli → Capri → Naples',
        coordinates: { lat: 40.5532, lng: 14.2222 },
        elevationMeters: 0,
        distanceKm: 38,
        summary:
          'Set sail aboard a classic mahogany deck yacht, swimming in emerald coves and anchoring at Nerano Bay for waterfront spaghetti alla Nerano.',
        meals: ['Breakfast', 'Lunch'],
        highlights: ['Faraglioni Sea Arch Cruise', 'Hidden Grotto Swim'],
      },
    ],
    departures: [
      {
        id: 'dep-am-01',
        startDate: '2027-05-14',
        endDate: '2027-05-16',
        totalCapacity: 10,
        bookedSeats: 7,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Lorenzo Esposito',
        status: 'FAST_FILLING',
      },
      {
        id: 'dep-am-02',
        startDate: '2027-06-04',
        endDate: '2027-06-06',
        totalCapacity: 10,
        bookedSeats: 4,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Lorenzo Esposito',
        status: 'OPEN',
      },
    ],
    addons: [
      {
        id: 'addon-am-sunset',
        name: 'Private Sunset Prosecco Cruise Extension',
        description: 'Extra 90-minute golden hour sail along Positano’s illuminated cliffside.',
        priceUsd: 140,
        perPerson: true,
      },
    ],
    reviews: [
      {
        id: 'rev-am-1',
        authorName: 'Sophie & Liam O’Connor',
        authorCountry: 'Ireland',
        travelerType: 'Couple',
        rating: 5,
        date: '2026-09-29',
        title: 'Hiked above the clouds in the morning, swam off a wooden yacht the next day',
        comment:
          'Lorenzo’s timing meant we had the Path of the Gods nearly to ourselves and never once sat in Amalfi bus traffic.',
        verifiedBookingRef: 'TJ-2026-59102',
      },
    ],
    faqs: [
      {
        question: 'Is the Path of the Gods suitable for travelers with mild vertigo?',
        answer:
          'The upper Bomerano-to-Nocelle trail is wide and well-maintained, though there are open cliff vistas. Lorenzo sets a steady pace and provides trekking poles for every guest.',
      },
    ],
  },
  {
    id: 'tour-patagonia-fitz-roy-glaciers',
    slug: 'patagonia-fitz-roy-perito-moreno-glacier-trek',
    title: 'Patagonia Granite Spires & Perito Moreno Blue-Ice Expedition',
    subtitle: '6-Day wilderness trekking adventure across El Chaltén’s Mount Fitz Roy trails and Los Glaciares National Park.',
    destinationSlug: 'patagonia-glaciers',
    destinationName: 'Southern Patagonia',
    country: 'Argentina',
    region: 'Santa Cruz Province',
    tourType: 'MULTI_DAY',
    category: 'Mountain & Trekking',
    durationDays: 6,
    durationLabel: '6 Days / 5 Nights',
    difficulty: 'Challenging',
    minGroupSize: 4,
    maxGroupSize: 10,
    minAge: 14,
    basePriceUsd: 1850,
    childPriceUsd: 1550,
    depositPercentage: 25,
    freeCancellationHours: 72,
    ratingAvg: 4.97,
    reviewCount: 98,
    heroImage: '/images/tour-patagonia.jpg',
    galleryImages: [
      '/images/tour-patagonia.jpg',
      '/images/blog-editorial.jpg',
    ],
    featuredBadge: 'Bucket-List Trek',
    bestSeason: 'Nov – Mar',
    startingPoint: 'El Calafate Airport (FTE)',
    endingPoint: 'El Calafate Airport (FTE)',
    languages: ['English', 'Spanish'],
    highlights: [
      'Alpenglow sunrise trek to Laguna de los Tres at the base of Mount Fitz Roy (3,405m)',
      'Guided crampon ice-trekking directly on the Perito Moreno Glacier crevasse field',
      'Remote estancia Patagonian lamb asado & Malbec tasting beside Lago Roca',
    ],
    inclusions: [
      '3 nights in boutique mountain lodge in El Chaltén + 2 nights in El Calafate',
      'Certified WFR / APN National Park Mountain Guides (1:5 guide-to-trekker ratio)',
      'Perito Moreno ice-trekking crampons, harness, boat crossing & park permits',
      'All breakfasts, 4 high-energy trail box lunches, and 4 dinners',
    ],
    exclusions: [
      'Domestic flights from Buenos Aires to El Calafate (FTE)',
      'Personal trekking boots (ankle-high waterproof boots required)',
    ],
    guide: {
      name: 'Mateo Valdés',
      role: 'UIAGM Certified Patagonian Alpinist & Naturalist',
      yearsExperience: 12,
      bio: 'Based in El Chaltén for over a decade, Mateo has led over 120 expeditions across the Southern Patagonian Ice Field and lectures on glaciology and Andean condor conservation.',
      languages: ['English', 'Spanish'],
    },
    itinerary: [
      {
        day: 1,
        title: 'Arrival in El Calafate & Route 40 Steppe Drive to El Chaltén',
        location: 'El Calafate → La Leona → El Chaltén',
        coordinates: { lat: -49.3315, lng: -72.8863 },
        elevationMeters: 405,
        distanceKm: 215,
        summary:
          'Cross the Patagonian steppe along legendary Ruta 40 with a historic stop at Hotel La Leona before gear briefing and welcome dinner under the shadow of Fitz Roy.',
        meals: ['Dinner'],
        accommodation: 'Destino Sur Mountain Lodge, El Chaltén',
        highlights: ['Ruta 40 Scenic Drive', 'Mountaineer Gear Briefing'],
      },
      {
        day: 2,
        title: 'Laguna de los Tres & Mount Fitz Roy Base Camp Ascent',
        location: 'El Pilar → Río Blanco → Laguna de los Tres',
        coordinates: { lat: -49.2764, lng: -72.9852 },
        elevationMeters: 1170,
        distanceKm: 21,
        summary:
          'Traverse ancient lenga forests and Piedras Blancas glacier viewpoints before the final moraine climb to the turquoise glacial lagoon beneath Fitz Roy’s granite wall.',
        meals: ['Breakfast', 'Lunch', 'Dinner'],
        accommodation: 'Destino Sur Mountain Lodge, El Chaltén',
        highlights: ['Laguna de los Tres Summit View', 'Piedras Blancas Glacier'],
      },
      {
        day: 3,
        title: 'Laguna Torre & Cerro Torre Spire Trek',
        location: 'El Chaltén → Mirador Maestri',
        coordinates: { lat: -49.3133, lng: -73.005 },
        elevationMeters: 650,
        distanceKm: 18,
        summary:
          'Hike the Fitz Roy River valley to iceberg-dotted Laguna Torre facing the razor-sharp granite needle of Cerro Torre.',
        meals: ['Breakfast', 'Lunch'],
        accommodation: 'Destino Sur Mountain Lodge, El Chaltén',
        highlights: ['Cerro Torre Iceberg Lagoon', 'Craft Beer Tasting in El Chaltén'],
      },
      {
        day: 4,
        title: 'Loma del Pliegue Tumbado Panorama & Return to El Calafate',
        location: 'El Chaltén → El Calafate',
        coordinates: { lat: -50.3379, lng: -72.2648 },
        elevationMeters: 1100,
        distanceKm: 220,
        summary:
          'Morning panoramic ridge walk or optional kayak on Río de las Vueltas before transferring south to Lago Argentino.',
        meals: ['Breakfast', 'Dinner'],
        accommodation: 'Kau Yatún Estancia Hotel, El Calafate',
        highlights: ['360° Massif Viewpoint', 'Estancia Hearth Dinner'],
      },
      {
        day: 5,
        title: 'Perito Moreno Glacier Navigation & Crampon Ice Trek',
        location: 'Los Glaciares National Park',
        coordinates: { lat: -50.4957, lng: -73.0478 },
        elevationMeters: 280,
        distanceKm: 85,
        summary:
          'Sail past the 70-meter calving face of Perito Moreno, strap on crampons with ice guides, and explore sapphire meltwater lagoons and seracs.',
        meals: ['Breakfast', 'Lunch', 'Dinner'],
        accommodation: 'Kau Yatún Estancia Hotel, El Calafate',
        highlights: ['Crampon Glacier Trek', 'Whisky over 1,000-Year Glacier Ice'],
      },
      {
        day: 6,
        title: 'Laguna Nimez Bird Sanctuary & Departure',
        location: 'El Calafate Airport (FTE)',
        coordinates: { lat: -50.2803, lng: -72.0531 },
        elevationMeters: 190,
        distanceKm: 25,
        summary:
          'Morning walk observing Chilean flamingos along Lago Argentino before your private airport transfer.',
        meals: ['Breakfast'],
        highlights: ['Laguna Nimez Flamingo Reserve'],
      },
    ],
    departures: [
      {
        id: 'dep-pat-01',
        startDate: '2026-12-10',
        endDate: '2026-12-15',
        totalCapacity: 10,
        bookedSeats: 8,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Mateo Valdés',
        status: 'FAST_FILLING',
      },
      {
        id: 'dep-pat-02',
        startDate: '2027-01-20',
        endDate: '2027-01-25',
        totalCapacity: 10,
        bookedSeats: 5,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Mateo Valdés',
        status: 'OPEN',
      },
    ],
    addons: [
      {
        id: 'addon-pat-poles',
        name: 'Black Diamond Carbon Trekking Poles + Gaiter Rental',
        description: 'Fitted at El Chaltén base camp for the entire 6-day trek.',
        priceUsd: 45,
        perPerson: true,
      },
    ],
    reviews: [
      {
        id: 'rev-pat-1',
        authorName: 'David & Priya Nair',
        authorCountry: 'Canada',
        travelerType: 'Couple',
        rating: 5,
        date: '2026-03-18',
        title: 'Standing on Perito Moreno and watching Fitz Roy turn crimson at dawn',
        comment:
          'Mateo watched wind forecasts down to the hour and flipped Day 2 and Day 3 so we got dead-calm mirror reflections at Laguna de los Tres.',
        verifiedBookingRef: 'TJ-2026-34119',
      },
    ],
    faqs: [
      {
        question: 'Is there an age limit for the Perito Moreno crampon ice trek?',
        answer:
          'National Park regulations allow guests aged 10 to 65 on the crampon ice trek. Guests outside this bracket still enjoy the full glacier boat navigation and balcony walkways.',
      },
    ],
  },
  {
    id: 'tour-sahara-starlight-atlas-expedition',
    slug: 'morocco-high-atlas-sahara-luxury-starlight-camp',
    title: 'High Atlas Kasbahs & Sahara Erg Chebbi Luxury Starlight Camp',
    subtitle: '5-Day Moroccan desert & mountain expedition from Marrakech across Tizi n’Tichka to private tented dunes.',
    destinationSlug: 'sri-lanka-highlands',
    destinationName: 'High Atlas & Sahara',
    country: 'Morocco',
    region: 'Marrakech-Safi & Drâa-Tafilalet',
    tourType: 'MULTI_DAY',
    category: 'Cultural & Culinary',
    durationDays: 5,
    durationLabel: '5 Days / 4 Nights',
    difficulty: 'Easy',
    minGroupSize: 2,
    maxGroupSize: 10,
    minAge: 6,
    basePriceUsd: 1120,
    childPriceUsd: 840,
    depositPercentage: 25,
    freeCancellationHours: 72,
    ratingAvg: 4.95,
    reviewCount: 119,
    heroImage: '/images/tour-sahara.jpg',
    galleryImages: ['/images/tour-sahara.jpg', '/images/blog-editorial.jpg'],
    featuredBadge: 'Luxury Desert Camp',
    bestSeason: 'Oct – Apr',
    startingPoint: 'Marrakech Medina Riad',
    endingPoint: 'Marrakech Medina Riad',
    languages: ['English', 'French', 'Arabic'],
    highlights: [
      'Private luxury desert camp in Erg Chebbi with en-suite king bed tents, brass lanterns, and stargazing telescope',
      'UNESCO-listed Aït Benhaddou earthen ksar walk at sunset after tour buses leave',
      '4x4 off-road crossing through Dades Gorge, Rose Valley & Draa date-palm oases',
    ],
    inclusions: [
      '2 nights in boutique Atlas & Dades kasbahs + 2 nights in Sahara Luxury Starlight Camp',
      'Private Toyota Land Cruiser 4x4 transport with Amazigh driver-guide',
      'All breakfasts, 3 oasis lunches, and 4 candlelit dinners with live Gnawa music',
    ],
    exclusions: ['International flights to Marrakech (RAK)', 'Optional quad-bike dune excursion'],
    guide: {
      name: 'Youssef Amzil',
      role: 'Amazigh Desert Navigator & Cultural Storyteller',
      yearsExperience: 13,
      bio: 'Raised in the Draa Valley, Youssef bridges Amazigh oral history, desert astronomy, and architectural preservation of southern Morocco’s earthen kasbahs.',
      languages: ['English', 'French', 'Tamazight', 'Arabic'],
    },
    itinerary: [
      {
        day: 1,
        title: 'High Atlas Pass & Aït Benhaddou Earthen Citadel',
        location: 'Marrakech → Tizi n’Tichka → Aït Benhaddou',
        coordinates: { lat: 31.047, lng: -7.1319 },
        elevationMeters: 2260,
        distanceKm: 185,
        summary: 'Ascend the High Atlas mountains and walk the mud-brick towers of Aït Benhaddou at golden hour.',
        meals: ['Lunch', 'Dinner'],
        accommodation: 'Ksar Ighnda Boutique Kasbah',
        highlights: ['Tizi n’Tichka Mountain Pass', 'Aït Benhaddou Sunset Walk'],
      },
      {
        day: 2,
        title: 'Skoura Palm Oasis & Dades Canyon Switchbacks',
        location: 'Ouarzazate → Skoura → Dades Gorge',
        coordinates: { lat: 31.4508, lng: -5.9669 },
        elevationMeters: 1612,
        distanceKm: 160,
        summary: 'Explore 17th-century Amridil Kasbah and hike through crimson sandstone canyons in Dades.',
        meals: ['Breakfast', 'Dinner'],
        accommodation: 'Chez Pierre Dades Retreat',
        highlights: ['Kasbah Amridil', 'Monkey Fingers Sandstone Walk'],
      },
      {
        day: 3,
        title: 'Todra Limestone Cliffs & Erg Chebbi Golden Dunes by Camel',
        location: 'Todra → Merzouga → Erg Chebbi Camp',
        coordinates: { lat: 31.1492, lng: -3.9722 },
        elevationMeters: 740,
        distanceKm: 245,
        summary: 'Arrive at the edge of the great Erg Chebbi sand sea for a twilight camel caravan or 4x4 transfer into our lantern-lit camp.',
        meals: ['Breakfast', 'Dinner'],
        accommodation: 'TravelJob Starlight Desert Camp',
        highlights: ['Erg Chebbi Sunset Ridge', 'Berber Firepit & Telescope Stargazing'],
      },
      {
        day: 4,
        title: 'Sahara Dawn, Khamlia Gnawa Music & Draa Valley',
        location: 'Erg Chebbi → Rissani → Agdz',
        coordinates: { lat: 30.6972, lng: -6.4494 },
        elevationMeters: 940,
        distanceKm: 300,
        summary: 'Watch sunrise paint 150-meter dunes rose gold, visit desert nomads, and journey through Morocco’s longest date-palm oasis.',
        meals: ['Breakfast', 'Lunch', 'Dinner'],
        accommodation: 'Dar Qamar Kasbah, Agdz',
        highlights: ['Dune Sunrise', 'Khamlia Gnawa Musicians', 'Draa Palm Oasis'],
      },
      {
        day: 5,
        title: 'Telouet Pasha Palace & Return to Marrakech',
        location: 'Agdz → Telouet → Marrakech',
        coordinates: { lat: 31.6295, lng: -7.9811 },
        elevationMeters: 466,
        distanceKm: 265,
        summary: 'Visit the hidden zellij tilework of Telouet Kasbah along the old salt caravan route before evening arrival in Marrakech.',
        meals: ['Breakfast', 'Lunch'],
        highlights: ['Telouet Salt Caravan Kasbah'],
      },
    ],
    departures: [
      {
        id: 'dep-mor-01',
        startDate: '2026-12-08',
        endDate: '2026-12-12',
        totalCapacity: 10,
        bookedSeats: 6,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Youssef Amzil',
        status: 'OPEN',
      },
    ],
    addons: [
      {
        id: 'addon-mor-hammam',
        name: 'Post-Desert Luxury Hammam & Argan Spa in Marrakech',
        description: '90-minute traditional black-soap eucalyptus scrub & argan oil massage upon return.',
        priceUsd: 95,
        perPerson: true,
      },
    ],
    reviews: [
      {
        id: 'rev-mor-1',
        authorName: 'Hannah & Tomoko',
        authorCountry: 'Australia',
        travelerType: 'Small Group',
        rating: 5,
        date: '2026-10-19',
        title: 'Sleeping under the Milky Way in the Sahara was pure magic',
        comment:
          'Having hot showers, proper king beds, and a private astronomer at the camp made it feel like a 5-star boutique hotel in the middle of the dunes.',
        verifiedBookingRef: 'TJ-2026-61029',
      },
    ],
    faqs: [
      {
        question: 'Can we take a 4x4 into the desert camp instead of riding camels?',
        answer: 'Absolutely! Every departure includes a dedicated 4x4 transfer directly to the camp at no additional cost if you prefer not to ride camels.',
      },
    ],
  },
  {
    id: 'tour-iceland-aurora-ice-caves',
    slug: 'iceland-northern-lights-crystal-ice-caves-expedition',
    title: 'Iceland Aurora Borealis, Snaefellsnes & Crystal Ice Caves',
    subtitle: '4-Day winter photography & geothermal expedition chasing the Northern Lights across West and South Iceland.',
    destinationSlug: 'patagonia-glaciers',
    destinationName: 'Icelandic Fjords & Glaciers',
    country: 'Iceland',
    region: 'Snæfellsnes & Vatnajökull',
    tourType: 'WEEKEND_ESCAPE',
    category: 'Wildlife & Nature',
    durationDays: 4,
    durationLabel: '4 Days / 3 Nights',
    difficulty: 'Moderate',
    minGroupSize: 2,
    maxGroupSize: 10,
    minAge: 10,
    basePriceUsd: 1490,
    childPriceUsd: 1190,
    depositPercentage: 25,
    freeCancellationHours: 72,
    ratingAvg: 4.95,
    reviewCount: 156,
    heroImage: '/images/tour-iceland.jpg',
    galleryImages: ['/images/tour-iceland.jpg', '/images/blog-editorial.jpg'],
    featuredBadge: 'Aurora Guarantee',
    bestSeason: 'Oct – Mar',
    startingPoint: 'Reykjavik City Center',
    endingPoint: 'Reykjavik / Keflavik Airport',
    languages: ['English'],
    highlights: [
      'Real-time cloud-cover radar Aurora Borealis hunts at Kirkjufell & Jökulsárlón Diamond Beach',
      'Super-Jeep access into a natural sapphire ice cave beneath Vatnajökull Glacier',
      'Soak in Hvammsvík fjord geothermal hot springs away from commercial crowds',
    ],
    inclusions: [
      '3 nights in dark-sky boutique aurora hotels with wake-up call service',
      'Modified Mercedes 4x4 Sprinter + Super-Jeep ice cave excursion with helmets & microspikes',
      'Professional astrophotography tripod loan & camera settings coaching',
      'All breakfasts and 2 Nordic tasting dinners',
    ],
    exclusions: ['Flights to Keflavik (KEF)', 'Thermal base layers'],
    guide: {
      name: 'Sigridur Jónsdóttir',
      role: 'Glaciologist & Night-Sky Astrophotographer',
      yearsExperience: 10,
      bio: 'Sigridur combines satellite magnetogram forecasting with decades of glacier navigation to position guests under clear skies every night.',
      languages: ['English', 'Icelandic', 'Danish'],
    },
    itinerary: [
      {
        day: 1,
        title: 'Whale Fjord Hot Springs & Kirkjufell Aurora Chase',
        location: 'Reykjavik → Hvammsvík → Snæfellsnes',
        coordinates: { lat: 64.925, lng: -23.3119 },
        elevationMeters: 463,
        distanceKm: 190,
        summary: 'Soak in ocean-edge geothermal pools before setting up tripods beneath Kirkjufell mountain.',
        meals: ['Dinner'],
        accommodation: 'Hotel Budir, Snæfellsnes',
        highlights: ['Hvammsvík Hot Springs', 'Kirkjufell Night Shoot'],
      },
      {
        day: 2,
        title: 'South Coast Waterfalls & Reynisfjara Basalt Stacks',
        location: 'Snæfellsnes → Skógafoss → Vík',
        coordinates: { lat: 63.4186, lng: -19.006 },
        elevationMeters: 120,
        distanceKm: 280,
        summary: 'Explore Seljalandsfoss, Skógafoss, and black volcanic beaches before an evening aurora vigil.',
        meals: ['Breakfast', 'Dinner'],
        accommodation: 'Hotel Kría, Vík',
        highlights: ['Skógafoss Waterfall', 'Reynisfjara Sea Stacks'],
      },
      {
        day: 3,
        title: 'Vatnajökull Sapphire Ice Cave & Diamond Beach',
        location: 'Vík → Jökulsárlón → Vatnajökull',
        coordinates: { lat: 64.0784, lng: -16.2306 },
        elevationMeters: 310,
        distanceKm: 195,
        summary: 'Board a Super-Jeep onto Europe’s largest glacier to step inside a glowing blue sub-glacial ice cave.',
        meals: ['Breakfast'],
        accommodation: 'Fosshotel Glacier Lagoon',
        highlights: ['Natural Blue Ice Cave', 'Jökulsárlón Diamond Beach'],
      },
      {
        day: 4,
        title: 'Fjaðrárgljúfur Canyon & Return to Reykjavik',
        location: 'Vatnajökull → Fjaðrárgljúfur → Reykjavik',
        coordinates: { lat: 63.7712, lng: -18.1718 },
        elevationMeters: 150,
        distanceKm: 260,
        summary: 'Walk the moss-draped rim of Fjaðrárgljúfur canyon on our scenic return to Reykjavik.',
        meals: ['Breakfast'],
        highlights: ['Fjaðrárgljúfur Moss Canyon'],
      },
    ],
    departures: [
      {
        id: 'dep-ice-01',
        startDate: '2026-12-02',
        endDate: '2026-12-05',
        totalCapacity: 10,
        bookedSeats: 8,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Sigridur Jónsdóttir',
        status: 'FAST_FILLING',
      },
      {
        id: 'dep-ice-02',
        startDate: '2027-01-12',
        endDate: '2027-01-15',
        totalCapacity: 10,
        bookedSeats: 3,
        heldSeats: 0,
        isGuaranteed: true,
        guideName: 'Sigridur Jónsdóttir',
        status: 'OPEN',
      },
    ],
    addons: [
      {
        id: 'addon-ice-parka',
        name: '66°North Expedition Down Parka & Insulated Boot Rental',
        description: 'Delivered to your hotel room on Day 1 morning.',
        priceUsd: 75,
        perPerson: true,
      },
    ],
    reviews: [
      {
        id: 'rev-ice-1',
        authorName: 'Jonathan & Mei Lin',
        authorCountry: 'Singapore',
        travelerType: 'Couple',
        rating: 5,
        date: '2026-11-05',
        title: 'KP-6 solar storm right over Kirkjufell waterfalls!',
        comment:
          'Sigridur drove us 20 minutes away from coastal clouds using live satellite maps and we watched green and violet curtains dance for two hours straight.',
        verifiedBookingRef: 'TJ-2026-83910',
      },
    ],
    faqs: [
      {
        question: 'What if clouds block the Northern Lights during our trip?',
        answer:
          'Because we spend 3 nights in rural dark-sky regions across both West and South Iceland and relocate based on Vedur.is cloud-layer forecasts, our historical aurora sighting rate exceeds 94%.',
      },
    ],
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    slug: 'kandy-to-ella-train-complete-insider-guide',
    title: 'The Ultimate Kandy to Ella Train & Pekoe Trail Blueprint (2026/2027 Edition)',
    subtitle: 'How to secure observation carriages, which side of the train to sit on, and the quietest ridge stages to hike once you arrive in Ella.',
    category: 'Destination Guide',
    destinationSlug: 'sri-lanka-highlands',
    embeddedTourSlug: 'ceylon-highlands-sigiriya-nine-arch-expedition',
    heroImage: '/images/hero-highland-train.jpg',
    author: {
      name: 'Nimuthu Jayasinghe',
      role: 'Lead Highland Expedition Curator',
      credentials: '11 Years Guiding in Sri Lanka • Mapped all 22 Pekoe Trail Stages',
    },
    publishedAt: '2026-11-04',
    lastVerifiedAt: '2026-11-15',
    readingTimeMinutes: 7,
    quickFacts: [
      { label: 'Best Months', value: 'December – April (Hill Country Dry Season)' },
      { label: 'Train Duration', value: '6.5 hrs (Kandy–Ella) or 2.5 hrs (Nanu Oya–Ella)' },
      { label: 'Best Seat Side', value: 'Right side (Kandy to Nuwara Eliya), Left side (Nanu Oya to Ella)' },
      { label: 'Ticket Release Window', value: 'Exactly 30 days before departure at 10:00 AM SLST' },
    ],
    sections: [
      {
        id: 'why-nanu-oya-to-ella',
        heading: '1. Why Smart Travelers Board at Nanu Oya Instead of Riding All 7 Hours',
        paragraphs: [
          'While social media romanticizes the entire 7-hour Kandy-to-Ella rail journey, the most dramatic cloud-forest viaducts, tea estate switchbacks, and high-altitude tunnels actually occur on the final 2.5-hour stretch between Nanu Oya (Nuwara Eliya) and Ella.',
          'By spending a night in a historic tea planter’s bungalow in Nuwara Eliya first, you board rested at 1,800 meters elevation and enjoy the most photogenic leg—crossing Pattipola (Sri Lanka’s highest railway station at 1,897m) and gliding through Idalgashinna.',
        ],
        calloutTip:
          'Insider Seat Rule: Between Nanu Oya and Ella, sit on the LEFT side of the train in the direction of travel for unobstructed views across the southern escarpment and Haputale gap.',
      },
      {
        id: 'nine-arch-bridge-timing',
        heading: '2. Photographing the Nine Arch Bridge Without the Midday Crowds',
        paragraphs: [
          'Built entirely of stone, brick, and cement without a single girder of steel during World War I, the Nine Arch Bridge in Demodara is deservedly iconic. However, between 9:30 AM and 4:00 PM, the tracks can feel busy.',
          'Arrive at the northern tea-terrace viewpoint by 6:15 AM. Soft golden mist rises out of the bamboo valley, and the 6:40 AM regional blue train crosses in serene quiet.',
        ],
        checklistItems: [
          'Arrive at Asanka Cafe upper tea ridge by 6:15 AM for elevated tripod framing',
          'Carry a 24–70mm lens for the wide valley arch and 85mm for compressed tea-plucker portraits',
          'Continue straight onto Stage 15 of The Pekoe Trail toward Demodara loop station',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I buy Kandy-to-Ella reserved tickets at the station on the day of travel?',
        answer:
          'Reserved 1st, 2nd, and Observation class tickets almost always sell out 30 days in advance. Same-day purchases only grant unreserved 2nd/3rd class standing tickets—unless you book a curated tour with pre-allocated seats.',
      },
    ],
  },
  {
    id: 'blog-2',
    slug: 'kyoto-crowd-free-itinerary-secret-temples',
    title: 'Kyoto Without the Crowds: 5 Secret Sub-Temples & Counter Izakayas',
    subtitle: 'A Kyoto historian’s playbook for trading congested bus routes for moss-carpeted Zen gardens and lantern-lit backstreets.',
    category: 'Itinerary Blueprint',
    destinationSlug: 'kyoto-kansai-japan',
    embeddedTourSlug: 'kyoto-hidden-temples-gion-night-foodie-walk',
    heroImage: '/images/tour-kyoto.jpg',
    author: {
      name: 'Kenji Takahashi',
      role: 'Kyoto Architectural Historian & Sake Sommelier',
      credentials: '9 Years Curating Private Kansai Cultural Walks',
    },
    publishedAt: '2026-10-29',
    lastVerifiedAt: '2026-11-14',
    readingTimeMinutes: 6,
    quickFacts: [
      { label: 'Golden Window', value: '6:30 AM – 8:45 AM & Dusk (5:00 PM – 8:00 PM)' },
      { label: 'Best District Alternative', value: 'Daitoku-ji & Saga-Toriimoto' },
      { label: 'Must-Try Dish', value: 'Seasonal Obanzai & Yudofu (Simmered Kyoto Tofu)' },
      { label: 'Transport Secret', value: 'Use Subway Karasuma/Tozai + Short Taxis (Avoid City Buses)' },
    ],
    sections: [
      {
        id: 'reverse-arashiyama',
        heading: '1. The Reverse-Arashiyama Strategy: Start at Otagi Nenbutsu-ji',
        paragraphs: [
          'Ninety percent of visitors exit Arashiyama station and walk straight into the main bamboo alley at 10:00 AM. Instead, take a 7-minute taxi north to Otagi Nenbutsu-ji—where 1,200 whimsical moss-covered stone disciples smile from a forested hillside.',
          'From there, stroll downhill through the preserved thatched farmhouses of Saga-Toriimoto and enter the bamboo grove from its quiet upper exit.',
        ],
        calloutTip:
          'Stop at Adashino Nenbutsu-ji along the descent—it features its own tranquil bamboo path with a fraction of the visitors.',
      },
    ],
    faqs: [
      {
        question: 'Are tourists still allowed in Gion’s narrow private lanes?',
        answer:
          'Public streets like Hanamikoji and Shirakawa remain open to respectful pedestrians, while small private side-alleys have signage restricting entry. Walking with a licensed local historian ensures respectful access to heritage corridors.',
      },
    ],
  },
  {
    id: 'blog-3',
    slug: 'patagonia-layering-and-packing-checklist',
    title: 'Four Seasons in One Hour: The Definitive Patagonia Packing & Layering Guide',
    subtitle: 'Field-tested mountain gear recommendations from our UIAGM guides in El Chaltén and Torres del Paine.',
    category: 'Packing & Gear',
    destinationSlug: 'patagonia-glaciers',
    embeddedTourSlug: 'patagonia-fitz-roy-perito-moreno-glacier-trek',
    heroImage: '/images/blog-editorial.jpg',
    author: {
      name: 'Mateo Valdés',
      role: 'UIAGM Certified Patagonian Alpinist',
      credentials: '120+ Southern Ice Field Expeditions Led',
    },
    publishedAt: '2026-10-18',
    lastVerifiedAt: '2026-11-12',
    readingTimeMinutes: 5,
    quickFacts: [
      { label: 'Base Pack Weight', value: 'Under 8 kg (Daypack for Lodge-to-Lodge Treks)' },
      { label: 'Waterproofing Rating', value: 'Minimum 20,000mm Hydrostatic Head Shell' },
      { label: 'Boot Requirement', value: 'Broken-in Ankle-High Gore-Tex Boots (Crampon Compatible)' },
      { label: 'Wind Gusts', value: 'Up to 80 km/h on Laguna de los Tres Moraine' },
    ],
    sections: [
      {
        id: 'three-layer-system',
        heading: 'The Non-Negotiable 3-Layer Merino & Hardshell System',
        paragraphs: [
          'In Southern Patagonia, you will sweat in 20°C sunshine ascending through sheltered lenga forest and encounter 2°C glacial gusts 45 minutes later at the moraine crest. Cotton is strictly off-limits.',
        ],
        checklistItems: [
          '2x 200gsm Merino Wool base layer tops (odor-resistant across multi-day hikes)',
          '1x Grid-fleece active mid-layer + 1x 800-fill packable down jacket for summit lunches',
          '1x 3-layer Gore-Tex windproof/waterproof jacket & rain pants with side zips',
          'UV400 Glacier Sunglasses + SPF 50 lip balm (ozone layer is thin over southern latitudes)',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do I need to buy my own ice crampons for Perito Moreno?',
        answer:
          'No—certified steel glacier crampons are custom-fitted to your hiking boots right before boarding the glacier walkway.',
      },
    ],
  },
];

export const PROMO_CODES: Record<
  string,
  { code: string; discountType: 'PERCENT' | 'FIXED'; value: number; description: string }
> = {
  WANDERLUST10: {
    code: 'WANDERLUST10',
    discountType: 'PERCENT',
    value: 10,
    description: '10% Founder’s Adventure Discount',
  },
  EARLYBIRD50: {
    code: 'EARLYBIRD50',
    discountType: 'FIXED',
    value: 50,
    description: '$50 Instant Early-Booking Credit',
  },
  TRAVELJOB15: {
    code: 'TRAVELJOB15',
    discountType: 'PERCENT',
    value: 15,
    description: '15% VIP Newsletter Member Discount',
  },
};
