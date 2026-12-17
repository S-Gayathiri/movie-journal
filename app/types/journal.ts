export type CategoryId = 'movies' | 'trips' | 'treks' | 'cafes' | 'boardgames';

export type TripScope = 'Local' | 'International';
export type TrekDifficulty = 'Easy' | 'Moderate' | 'Hard';
export type CafePlaceType = 'Cafe' | 'Restaurant' | 'Dessert' | 'Other';
export type BoardGameStatus = 'Played' | 'Unplayed';

export interface JournalEntry {
  id: number;
  category: CategoryId;
  name: string;
  date: string;
  rating: string;
  memory: string;
  media_url?: string;

  // Movies
  theatre?: string;

  // Trips
  scope?: TripScope;
  destination?: string;
  endDate?: string;

  // Treks
  location?: string;
  difficulty?: TrekDifficulty;

  // Cafes & Restaurants
  placeType?: CafePlaceType;
  area?: string;
  mustTry?: string;

  // Board Games
  price?: string;
  store?: string;
  playedStatus?: BoardGameStatus;
}

export type JournalEntryInput = Omit<JournalEntry, 'id'>;
export type JournalStore = Record<CategoryId, JournalEntry[]>;

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  icon: string;
  itemNoun: string;
  itemPlural: string;
  addButtonLabel: string;
  addHeading: string;
  editHeading: string;
  nameLabel: string;
  namePlaceholder: string;
  dateLabel: string;
  memoryLabel: string;
  memoryPlaceholder: string;
  defaultMemory: string;
  tab1Label: string;
  subFilters?: string[];
}

export const CATEGORY_ORDER: CategoryId[] = [
  'movies',
  'trips',
  'treks',
  'cafes',
  'boardgames',
];

export const CATEGORY_META: Record<CategoryId, CategoryMeta> = {
  movies: {
    id: 'movies',
    label: 'Movies',
    shortLabel: 'Movies',
    icon: '🎬',
    itemNoun: 'movie',
    itemPlural: 'memories',
    addButtonLabel: '+ Add Movie',
    addHeading: 'Add New Movie Date',
    editHeading: 'Edit Movie Memory',
    nameLabel: 'Movie Name',
    namePlaceholder: 'e.g., Leo',
    dateLabel: 'Date',
    memoryLabel: 'One Memory',
    memoryPlaceholder: 'Write a special note about this movie date...',
    defaultMemory: 'Another magical movie memory together.',
    tab1Label: '📅 Timeline',
  },
  trips: {
    id: 'trips',
    label: 'Trips',
    shortLabel: 'Trips',
    icon: '✈️',
    itemNoun: 'trip',
    itemPlural: 'trips',
    addButtonLabel: '+ Add Trip',
    addHeading: 'Add New Trip',
    editHeading: 'Edit Trip Memory',
    nameLabel: 'Trip Title',
    namePlaceholder: 'e.g., Monsoon Escape to Coorg',
    dateLabel: 'Start Date',
    memoryLabel: 'Trip Highlights',
    memoryPlaceholder: 'Favorite moments, stays, or stories from this trip...',
    defaultMemory: 'Another unforgettable journey together.',
    tab1Label: '📅 Timeline',
    subFilters: ['All', 'Local', 'International'],
  },
  treks: {
    id: 'treks',
    label: 'Treks',
    shortLabel: 'Treks',
    icon: '🥾',
    itemNoun: 'trek',
    itemPlural: 'treks',
    addButtonLabel: '+ Add Trek',
    addHeading: 'Add New Trek',
    editHeading: 'Edit Trek Memory',
    nameLabel: 'Trek / Trail Name',
    namePlaceholder: 'e.g., Kudremukh Peak',
    dateLabel: 'Date',
    memoryLabel: 'Trail Memory',
    memoryPlaceholder: 'Views, weather, or memorable moments on the trail...',
    defaultMemory: 'Another summit conquered together.',
    tab1Label: '📅 Timeline',
    subFilters: ['All', 'Easy', 'Moderate', 'Hard'],
  },
  cafes: {
    id: 'cafes',
    label: 'Cafes & Food',
    shortLabel: 'Cafes',
    icon: '☕',
    itemNoun: 'spot',
    itemPlural: 'spots',
    addButtonLabel: '+ Add Spot',
    addHeading: 'Add Cafe or Restaurant',
    editHeading: 'Edit Cafe / Restaurant',
    nameLabel: 'Place Name',
    namePlaceholder: 'e.g., Third Wave Coffee',
    dateLabel: 'Date Visited',
    memoryLabel: 'Notes & Vibe',
    memoryPlaceholder: 'Ambience, favorite dishes, or would we go back?',
    defaultMemory: 'Great food and even better company.',
    tab1Label: '🍽️ Places',
    subFilters: ['All', 'Cafe', 'Restaurant', 'Dessert', 'Other'],
  },
  boardgames: {
    id: 'boardgames',
    label: 'Board Games',
    shortLabel: 'Games',
    icon: '🎲',
    itemNoun: 'game',
    itemPlural: 'games',
    addButtonLabel: '+ Add Game',
    addHeading: 'Add Board Game Purchase',
    editHeading: 'Edit Board Game',
    nameLabel: 'Game Name',
    namePlaceholder: 'e.g., Azul',
    dateLabel: 'Purchase Date',
    memoryLabel: 'Notes / First Impressions',
    memoryPlaceholder: 'Who won, how it plays, or why we picked it up...',
    defaultMemory: 'A new addition to game night.',
    tab1Label: '🎲 Collection',
    subFilters: ['All', 'Played', 'Unplayed'],
  },
};

export function parseRatingValue(ratingStr: string): number {
  if (!ratingStr) return 0;
  const num = parseFloat(ratingStr);
  if (isNaN(num)) return 0;
  return Math.min(5, Math.max(0, Math.round(num * 10) / 10));
}

export function hasNumericRating(ratingStr: string): boolean {
  if (!ratingStr || ratingStr.trim() === '') return false;
  return !isNaN(parseFloat(ratingStr));
}

export function formatRatingValue(value: number): string {
  const clamped = Math.min(5, Math.max(0, Math.round(value * 10) / 10));
  return `${clamped.toFixed(1)} ⭐`;
}

export function parsePriceValue(priceStr?: string): number {
  if (!priceStr) return 0;
  const cleaned = priceStr.replace(/[^0-9.]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

export function formatHumanDate(dateString: string): string {
  if (!dateString) return '';
  if (!dateString.includes('-')) return dateString;
  const parts = dateString.split('-');
  if (parts.length === 3) {
    const year = parts[0];
    const monthIndex = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const months = [
      'January',
      'Feb',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    if (months[monthIndex]) {
      return `${day} ${months[monthIndex]} ${year}`;
    }
  }
  return dateString;
}

export function sortEntriesNewestFirst(entries: JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) => {
    const timeA = new Date(a.date).getTime();
    const timeB = new Date(b.date).getTime();
    if (isNaN(timeA) && isNaN(timeB)) return b.id - a.id;
    if (isNaN(timeA)) return 1;
    if (isNaN(timeB)) return -1;
    if (timeB !== timeA) return timeB - timeA;
    return b.id - a.id;
  });
}

export function getEntryYear(entry: JournalEntry): number | 'Unknown' {
  const y = new Date(entry.date).getFullYear();
  return isNaN(y) ? 'Unknown' : y;
}

export function getEntrySubtitle(entry: JournalEntry): string {
  switch (entry.category) {
    case 'movies':
      return entry.theatre ? `📍 ${entry.theatre}` : '';
    case 'trips': {
      const parts = [entry.scope, entry.destination].filter(Boolean);
      return parts.length ? `📍 ${parts.join(' • ')}` : '';
    }
    case 'treks': {
      const parts = [entry.location, entry.difficulty].filter(Boolean);
      return parts.length ? `⛰️ ${parts.join(' • ')}` : '';
    }
    case 'cafes': {
      const parts = [entry.placeType, entry.area].filter(Boolean);
      return parts.length ? `📍 ${parts.join(' • ')}` : '';
    }
    case 'boardgames': {
      const parts = [
        entry.playedStatus,
        entry.store,
        entry.price ? (/[₹$€£]/.test(entry.price) ? entry.price : `₹${entry.price}`) : '',
      ].filter(Boolean);
      return parts.length ? `🎲 ${parts.join(' • ')}` : '';
    }
  }
}
