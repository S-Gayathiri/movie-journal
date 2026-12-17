'use server';

import { GoogleSpreadsheet, GoogleSpreadsheetRow, GoogleSpreadsheetWorksheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import {
  BoardGameStatus,
  CafePlaceType,
  CATEGORY_ORDER,
  CategoryId,
  JournalEntry,
  JournalEntryInput,
  JournalStore,
  TrekDifficulty,
  TripScope,
} from '../types/journal';

const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
];

interface SheetSpec {
  useFirstSheet?: boolean;
  sheetTitle: string;
  headers: string[];
  fromRow: (row: GoogleSpreadsheetRow<Record<string, unknown>>) => JournalEntry;
  toRowFields: (data: JournalEntryInput) => Record<string, string | number>;
}

function str(row: GoogleSpreadsheetRow<Record<string, unknown>>, key: string): string {
  const val = row.get(key);
  return val == null ? '' : String(val);
}

const SHEET_SPECS: Record<CategoryId, SheetSpec> = {
  movies: {
    useFirstSheet: true,
    sheetTitle: 'Movies',
    headers: ['ID', 'Created At', 'Movie Name', 'Date', 'Theatre', 'Rating', 'Memory'],
    fromRow: (row) => ({
      id: Number(row.get('ID')),
      category: 'movies',
      name: str(row, 'Movie Name'),
      date: str(row, 'Date'),
      theatre: str(row, 'Theatre'),
      rating: str(row, 'Rating'),
      memory: str(row, 'Memory'),
    }),
    toRowFields: (data) => ({
      'Movie Name': data.name,
      'Date': data.date,
      'Theatre': data.theatre || '',
      'Rating': data.rating,
      'Memory': data.memory,
    }),
  },
  trips: {
    sheetTitle: 'Trips',
    headers: ['ID', 'Created At', 'Trip Name', 'Scope', 'Destination', 'Start Date', 'End Date', 'Rating', 'Memory'],
    fromRow: (row) => ({
      id: Number(row.get('ID')),
      category: 'trips',
      name: str(row, 'Trip Name'),
      scope: (str(row, 'Scope') as TripScope) || 'Local',
      destination: str(row, 'Destination'),
      date: str(row, 'Start Date'),
      endDate: str(row, 'End Date'),
      rating: str(row, 'Rating'),
      memory: str(row, 'Memory'),
    }),
    toRowFields: (data) => ({
      'Trip Name': data.name,
      'Scope': data.scope || 'Local',
      'Destination': data.destination || '',
      'Start Date': data.date,
      'End Date': data.endDate || '',
      'Rating': data.rating,
      'Memory': data.memory,
    }),
  },
  treks: {
    sheetTitle: 'Treks',
    headers: ['ID', 'Created At', 'Trek Name', 'Date', 'Location', 'Difficulty', 'Rating', 'Memory'],
    fromRow: (row) => ({
      id: Number(row.get('ID')),
      category: 'treks',
      name: str(row, 'Trek Name'),
      date: str(row, 'Date'),
      location: str(row, 'Location'),
      difficulty: (str(row, 'Difficulty') as TrekDifficulty) || 'Moderate',
      rating: str(row, 'Rating'),
      memory: str(row, 'Memory'),
    }),
    toRowFields: (data) => ({
      'Trek Name': data.name,
      'Date': data.date,
      'Location': data.location || '',
      'Difficulty': data.difficulty || 'Moderate',
      'Rating': data.rating,
      'Memory': data.memory,
    }),
  },
  cafes: {
    sheetTitle: 'Cafes & Restaurants',
    headers: ['ID', 'Created At', 'Place Name', 'Place Type', 'Date', 'Area', 'Must Try', 'Rating', 'Memory'],
    fromRow: (row) => ({
      id: Number(row.get('ID')),
      category: 'cafes',
      name: str(row, 'Place Name'),
      placeType: (str(row, 'Place Type') as CafePlaceType) || 'Cafe',
      date: str(row, 'Date'),
      area: str(row, 'Area'),
      mustTry: str(row, 'Must Try'),
      rating: str(row, 'Rating'),
      memory: str(row, 'Memory'),
    }),
    toRowFields: (data) => ({
      'Place Name': data.name,
      'Place Type': data.placeType || 'Cafe',
      'Date': data.date,
      'Area': data.area || '',
      'Must Try': data.mustTry || '',
      'Rating': data.rating,
      'Memory': data.memory,
    }),
  },
  boardgames: {
    sheetTitle: 'Board Games',
    headers: ['ID', 'Created At', 'Game Name', 'Purchase Date', 'Price', 'Store', 'Played Status', 'Rating', 'Notes'],
    fromRow: (row) => ({
      id: Number(row.get('ID')),
      category: 'boardgames',
      name: str(row, 'Game Name'),
      date: str(row, 'Purchase Date'),
      price: str(row, 'Price'),
      store: str(row, 'Store'),
      playedStatus: (str(row, 'Played Status') as BoardGameStatus) || 'Unplayed',
      rating: str(row, 'Rating'),
      memory: str(row, 'Notes'),
    }),
    toRowFields: (data) => ({
      'Game Name': data.name,
      'Purchase Date': data.date,
      'Price': data.price || '',
      'Store': data.store || '',
      'Played Status': data.playedStatus || 'Unplayed',
      'Rating': data.rating,
      'Notes': data.memory,
    }),
  },
};

async function getDoc() {
  const jwt = new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    scopes: SCOPES,
  });

  const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID || '', jwt);
  await doc.loadInfo();
  return doc;
}

function findExistingSheet(
  doc: GoogleSpreadsheet,
  category: CategoryId
): GoogleSpreadsheetWorksheet | undefined {
  const spec = SHEET_SPECS[category];
  if (spec.useFirstSheet) {
    return doc.sheetsByIndex[0];
  }
  return doc.sheetsByTitle[spec.sheetTitle];
}

async function getOrCreateSheet(
  doc: GoogleSpreadsheet,
  category: CategoryId
): Promise<GoogleSpreadsheetWorksheet> {
  const existing = findExistingSheet(doc, category);
  if (existing) return existing;

  const spec = SHEET_SPECS[category];
  return doc.addSheet({
    title: spec.sheetTitle,
    headerValues: spec.headers,
  });
}

export async function getAllJournalEntries(): Promise<JournalStore> {
  const emptyStore: JournalStore = {
    movies: [],
    trips: [],
    treks: [],
    cafes: [],
    boardgames: [],
  };

  try {
    const doc = await getDoc();

    const results = await Promise.all(
      CATEGORY_ORDER.map(async (category): Promise<[CategoryId, JournalEntry[]]> => {
        try {
          const sheet = findExistingSheet(doc, category);
          if (!sheet) return [category, []];

          const rows = await sheet.getRows();
          const entries = rows
            .map((row) => SHEET_SPECS[category].fromRow(row))
            .filter((entry) => !isNaN(entry.id) && entry.name.trim() !== '');
          return [category, entries];
        } catch (err) {
          console.error(`Failed to fetch ${category}`, err);
          return [category, []];
        }
      })
    );

    for (const [category, entries] of results) {
      emptyStore[category] = entries;
    }

    return emptyStore;
  } catch (error) {
    console.error('Failed to load Google Sheet', error);
    return emptyStore;
  }
}

export async function addJournalEntry(data: JournalEntryInput) {
  try {
    const doc = await getDoc();
    const sheet = await getOrCreateSheet(doc, data.category);
    const spec = SHEET_SPECS[data.category];

    const newId = Date.now();
    const newRow = {
      'ID': newId,
      'Created At': new Date().toISOString(),
      ...spec.toRowFields(data),
    };

    await sheet.addRow(newRow);

    return {
      success: true as const,
      entry: {
        ...data,
        id: newId,
      } satisfies JournalEntry,
    };
  } catch (error) {
    console.error(`Failed to add ${data.category} entry`, error);
    return { success: false as const, error: 'Failed to save entry' };
  }
}

export async function updateJournalEntry(id: number, data: JournalEntryInput) {
  try {
    const doc = await getDoc();
    const sheet = findExistingSheet(doc, data.category);
    if (!sheet) throw new Error('Sheet not found');

    const rows = await sheet.getRows();
    const targetRow = rows.find((r) => Number(r.get('ID')) === id);
    if (!targetRow) throw new Error('Entry not found');

    const fields = SHEET_SPECS[data.category].toRowFields(data);
    for (const [key, value] of Object.entries(fields)) {
      targetRow.set(key, value);
    }

    await targetRow.save();

    return {
      success: true as const,
      entry: {
        ...data,
        id,
      } satisfies JournalEntry,
    };
  } catch (error) {
    console.error(`Failed to update ${data.category} entry`, error);
    return { success: false as const, error: 'Failed to update entry' };
  }
}

export async function deleteJournalEntry(category: CategoryId, id: number) {
  try {
    const doc = await getDoc();
    const sheet = findExistingSheet(doc, category);
    if (!sheet) throw new Error('Sheet not found');

    const rows = await sheet.getRows();
    const targetRow = rows.find((r) => Number(r.get('ID')) === id);
    if (!targetRow) throw new Error('Entry not found');

    await targetRow.delete();
    return { success: true as const };
  } catch (error) {
    console.error(`Failed to delete ${category} entry`, error);
    return { success: false as const, error: 'Failed to delete entry' };
  }
}
