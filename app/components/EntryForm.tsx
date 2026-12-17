'use client';

import { useState } from 'react';
import {
  BoardGameStatus,
  CafePlaceType,
  CATEGORY_META,
  CategoryId,
  formatRatingValue,
  hasNumericRating,
  JournalEntry,
  JournalEntryInput,
  parseRatingValue,
  TrekDifficulty,
  TripScope,
} from '../types/journal';
import { RatingPicker } from './RatingPicker';

interface EntryFormProps {
  category: CategoryId;
  initialEntry?: JournalEntry | null;
  existingEntries: JournalEntry[];
  saving: boolean;
  onCancel: () => void;
  onSubmit: (data: JournalEntryInput) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
}

const INPUT_CLASS =
  'w-full bg-[#141414] border border-[#2D2D2D] p-3 rounded-[16px] text-sm text-[#F5F2EB] focus:border-[#E6C687] outline-none transition-colors';

function PillSelector<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div>
      <label className="block text-xs text-[#8A8780] mb-1.5">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`flex-1 min-w-[70px] py-2 px-3 rounded-[14px] text-xs font-medium border transition-all cursor-pointer ${
              value === opt
                ? 'bg-[#E6C687]/15 border-[#E6C687] text-[#E6C687]'
                : 'bg-[#141414] border-[#2D2D2D] text-[#8A8780] hover:text-[#F5F2EB]'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export function EntryForm({
  category,
  initialEntry,
  existingEntries,
  saving,
  onCancel,
  onSubmit,
  onDelete,
}: EntryFormProps) {
  const meta = CATEGORY_META[category];
  const isEditing = Boolean(initialEntry);

  const [name, setName] = useState(initialEntry?.name || '');
  const [date, setDate] = useState(initialEntry?.date?.includes('-') ? initialEntry.date : '');
  const [rating, setRating] = useState(() => {
    if (initialEntry) {
      return hasNumericRating(initialEntry.rating)
        ? formatRatingValue(parseRatingValue(initialEntry.rating))
        : '';
    }
    return category === 'boardgames' ? '' : '4.9 ⭐';
  });
  const [memory, setMemory] = useState(initialEntry?.memory || '');

  // Category-specific states
  const [theatre, setTheatre] = useState(initialEntry?.theatre || '');
  const [scope, setScope] = useState<TripScope>(initialEntry?.scope || 'Local');
  const [destination, setDestination] = useState(initialEntry?.destination || '');
  const [endDate, setEndDate] = useState(initialEntry?.endDate?.includes('-') ? initialEntry.endDate : '');
  const [location, setLocation] = useState(initialEntry?.location || '');
  const [difficulty, setDifficulty] = useState<TrekDifficulty>(initialEntry?.difficulty || 'Moderate');
  const [placeType, setPlaceType] = useState<CafePlaceType>(initialEntry?.placeType || 'Cafe');
  const [area, setArea] = useState(initialEntry?.area || '');
  const [mustTry, setMustTry] = useState(initialEntry?.mustTry || '');
  const [price, setPrice] = useState(initialEntry?.price || '');
  const [store, setStore] = useState(initialEntry?.store || '');
  const [playedStatus, setPlayedStatus] = useState<BoardGameStatus>(
    initialEntry?.playedStatus || 'Unplayed'
  );

  // Suggestions from existing entries in the same category
  const getSuggestions = (pick: (entry: JournalEntry) => string | undefined) =>
    Array.from(new Set(existingEntries.map(pick).filter((v): v is string => Boolean(v && v.trim()))));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date) return;

    const formattedRating = hasNumericRating(rating)
      ? formatRatingValue(parseRatingValue(rating))
      : '';

    const payload: JournalEntryInput = {
      category,
      name: name.trim(),
      date,
      rating: formattedRating,
      memory: memory.trim() || meta.defaultMemory,
      ...(category === 'movies' && { theatre: theatre.trim() }),
      ...(category === 'trips' && {
        scope,
        destination: destination.trim(),
        endDate: endDate || '',
      }),
      ...(category === 'treks' && {
        location: location.trim(),
        difficulty,
      }),
      ...(category === 'cafes' && {
        placeType,
        area: area.trim(),
        mustTry: mustTry.trim(),
      }),
      ...(category === 'boardgames' && {
        price: price.trim(),
        store: store.trim(),
        playedStatus,
      }),
    };

    await onSubmit(payload);
  };

  return (
    <div className="space-y-4 animate-slideUp relative z-10">
      <div className="flex justify-between items-center">
        <button
          type="button"
          onClick={onCancel}
          className="bg-[#1C1C1C] border border-[#2D2D2D] text-[#A8A59F] px-4 py-2 rounded-[16px] text-xs font-medium hover:bg-[#252525] transition-all cursor-pointer"
        >
          ← Cancel
        </button>

        {isEditing && initialEntry && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(initialEntry.id)}
            className="bg-[#D94F4F]/10 border border-[#D94F4F]/30 text-[#D94F4F] px-4 py-2 rounded-[16px] text-xs font-medium hover:bg-[#D94F4F]/20 transition-all cursor-pointer flex items-center gap-1"
          >
            <span>🗑️</span> Delete
          </button>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#1C1C1C]/90 backdrop-blur-md border border-[#2D2D2D] p-6 rounded-[24px] space-y-4 shadow-xl"
      >
        <h2 className="text-xl font-serif font-normal text-[#F5F2EB] mb-1">
          {meta.icon} {isEditing ? meta.editHeading : meta.addHeading}
        </h2>

        <div>
          <label className="block text-xs text-[#8A8780] mb-1">{meta.nameLabel}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={meta.namePlaceholder}
            required
            className={INPUT_CLASS}
          />
        </div>

        {category === 'trips' && (
          <PillSelector
            label="Trip Type"
            options={['Local', 'International'] as const}
            value={scope}
            onChange={setScope}
          />
        )}

        {category === 'cafes' && (
          <PillSelector
            label="Type"
            options={['Cafe', 'Restaurant', 'Dessert', 'Other'] as const}
            value={placeType}
            onChange={setPlaceType}
          />
        )}

        {category === 'boardgames' && (
          <PillSelector
            label="Status"
            options={['Unplayed', 'Played'] as const}
            value={playedStatus}
            onChange={setPlayedStatus}
          />
        )}

        <div className={category === 'trips' ? 'grid grid-cols-2 gap-3' : ''}>
          <div>
            <label className="block text-xs text-[#8A8780] mb-1">{meta.dateLabel}</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className={`${INPUT_CLASS} color-scheme-dark`}
            />
          </div>

          {category === 'trips' && (
            <div>
              <label className="block text-xs text-[#8A8780] mb-1">End Date (Optional)</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={date || undefined}
                className={`${INPUT_CLASS} color-scheme-dark`}
              />
            </div>
          )}
        </div>

        {category === 'movies' && (
          <div>
            <label className="block text-xs text-[#8A8780] mb-1">Theatre</label>
            <input
              type="text"
              value={theatre}
              onChange={(e) => setTheatre(e.target.value)}
              placeholder="e.g., BSR Mall"
              required
              list="movie-theatre-options"
              className={INPUT_CLASS}
            />
            <datalist id="movie-theatre-options">
              {getSuggestions((e) => e.theatre).map((val) => (
                <option key={val} value={val} />
              ))}
            </datalist>
          </div>
        )}

        {category === 'trips' && (
          <div>
            <label className="block text-xs text-[#8A8780] mb-1">Destination / Country</label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder={scope === 'International' ? 'e.g., Tokyo, Japan' : 'e.g., Coorg, Karnataka'}
              required
              list="trip-destination-options"
              className={INPUT_CLASS}
            />
            <datalist id="trip-destination-options">
              {getSuggestions((e) => e.destination).map((val) => (
                <option key={val} value={val} />
              ))}
            </datalist>
          </div>
        )}

        {category === 'treks' && (
          <>
            <div>
              <label className="block text-xs text-[#8A8780] mb-1">Location / Region</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Chikmagalur"
                required
                list="trek-location-options"
                className={INPUT_CLASS}
              />
              <datalist id="trek-location-options">
                {getSuggestions((e) => e.location).map((val) => (
                  <option key={val} value={val} />
                ))}
              </datalist>
            </div>
            <PillSelector
              label="Difficulty"
              options={['Easy', 'Moderate', 'Hard'] as const}
              value={difficulty}
              onChange={setDifficulty}
            />
          </>
        )}

        {category === 'cafes' && (
          <>
            <div>
              <label className="block text-xs text-[#8A8780] mb-1">Area / Location</label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g., Indiranagar"
                required
                list="cafe-area-options"
                className={INPUT_CLASS}
              />
              <datalist id="cafe-area-options">
                {getSuggestions((e) => e.area).map((val) => (
                  <option key={val} value={val} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs text-[#8A8780] mb-1">Must-Try / Favorite Dish (Optional)</label>
              <input
                type="text"
                value={mustTry}
                onChange={(e) => setMustTry(e.target.value)}
                placeholder="e.g., Iced Vietnamese Coffee & Tiramisu"
                className={INPUT_CLASS}
              />
            </div>
          </>
        )}

        {category === 'boardgames' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#8A8780] mb-1">Price (Optional)</label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g., 2499"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs text-[#8A8780] mb-1">Store (Optional)</label>
              <input
                type="text"
                value={store}
                onChange={(e) => setStore(e.target.value)}
                placeholder="e.g., Amazon"
                list="boardgame-store-options"
                className={INPUT_CLASS}
              />
              <datalist id="boardgame-store-options">
                {getSuggestions((e) => e.store).map((val) => (
                  <option key={val} value={val} />
                ))}
              </datalist>
            </div>
          </div>
        )}

        <RatingPicker
          value={rating}
          onChange={setRating}
          allowUnrated={category === 'boardgames'}
        />

        <div>
          <label className="block text-xs text-[#8A8780] mb-1">{meta.memoryLabel}</label>
          <textarea
            value={memory}
            onChange={(e) => setMemory(e.target.value)}
            placeholder={meta.memoryPlaceholder}
            rows={3}
            className={`${INPUT_CLASS} resize-none`}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-[#F5F2EB] hover:bg-white text-[#141414] font-semibold p-3.5 rounded-[16px] transition-all transform hover:scale-[1.01] shadow-lg mt-2 cursor-pointer disabled:opacity-50 text-sm"
        >
          {saving ? 'Saving...' : isEditing ? 'Save Changes ❤️' : `Save ${meta.shortLabel} Memory ❤️`}
        </button>
      </form>
    </div>
  );
}
