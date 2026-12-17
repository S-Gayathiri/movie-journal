'use client';

import { useState } from 'react';
import {
  CATEGORY_META,
  CategoryId,
  getEntryYear,
  hasNumericRating,
  JournalEntry,
  parsePriceValue,
  parseRatingValue,
} from '../types/journal';

interface StatsViewProps {
  category: CategoryId;
  entries: JournalEntry[];
  onSelectEntry: (entry: JournalEntry) => void;
}

function computeAverageRating(entries: JournalEntry[]): string {
  const rated = entries.filter((e) => hasNumericRating(e.rating));
  if (rated.length === 0) return '—';
  const sum = rated.reduce((acc, e) => acc + parseRatingValue(e.rating), 0);
  return `${(sum / rated.length).toFixed(1)} ⭐`;
}

function computeDaysSinceEarliest(entries: JournalEntry[]): number {
  const times = entries
    .map((e) => new Date(e.date).getTime())
    .filter((t) => !isNaN(t));
  if (times.length === 0) return 0;
  const earliest = Math.min(...times);
  const diff = Math.max(0, Date.now() - earliest);
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function StatsView({ category, entries, onSelectEntry }: StatsViewProps) {
  const [expandedYear, setExpandedYear] = useState<number | 'Unknown' | null>(null);
  const meta = CATEGORY_META[category];

  const years = Array.from(new Set(entries.map(getEntryYear))).sort((a, b) => {
    if (a === 'Unknown') return 1;
    if (b === 'Unknown') return -1;
    return (b as number) - (a as number);
  });

  const daysSinceFirst = computeDaysSinceEarliest(entries);
  const overallAvg = computeAverageRating(entries);

  // Category-specific summary cards
  const renderCategoryBreakdown = () => {
    if (category === 'trips') {
      const localCount = entries.filter((e) => (e.scope || 'Local') === 'Local').length;
      const intlCount = entries.filter((e) => e.scope === 'International').length;
      return (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#1C1C1C]/80 border border-[#2D2D2D]/80 p-4 rounded-[22px] space-y-1">
            <p className="text-[10px] uppercase tracking-widest text-[#8A8780] font-medium">
              🚗 Local Trips
            </p>
            <p className="text-lg font-serif text-[#F5F2EB] mt-1">{localCount}</p>
          </div>
          <div className="bg-[#1C1C1C]/80 border border-[#2D2D2D]/80 p-4 rounded-[22px] space-y-1">
            <p className="text-[10px] uppercase tracking-widest text-[#8A8780] font-medium">
              🌍 International
            </p>
            <p className="text-lg font-serif text-[#E6C687] mt-1">{intlCount}</p>
          </div>
        </div>
      );
    }

    if (category === 'treks') {
      const easy = entries.filter((e) => e.difficulty === 'Easy').length;
      const mod = entries.filter((e) => e.difficulty === 'Moderate').length;
      const hard = entries.filter((e) => e.difficulty === 'Hard').length;
      return (
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: 'Easy', count: easy },
            { label: 'Moderate', count: mod },
            { label: 'Hard', count: hard },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-[#1C1C1C]/80 border border-[#2D2D2D]/80 p-3.5 rounded-[20px] space-y-1 text-center"
            >
              <p className="text-[10px] uppercase tracking-widest text-[#8A8780] font-medium">
                {item.label}
              </p>
              <p className="text-lg font-serif text-[#F5F2EB]">{item.count}</p>
            </div>
          ))}
        </div>
      );
    }

    if (category === 'cafes') {
      const cafes = entries.filter((e) => (e.placeType || 'Cafe') === 'Cafe').length;
      const restaurants = entries.filter((e) => e.placeType === 'Restaurant').length;
      const others = entries.length - cafes - restaurants;
      return (
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: 'Cafes', count: cafes },
            { label: 'Restaurants', count: restaurants },
            { label: 'Dessert/Other', count: others },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-[#1C1C1C]/80 border border-[#2D2D2D]/80 p-3.5 rounded-[20px] space-y-1 text-center"
            >
              <p className="text-[10px] uppercase tracking-widest text-[#8A8780] font-medium">
                {item.label}
              </p>
              <p className="text-lg font-serif text-[#F5F2EB]">{item.count}</p>
            </div>
          ))}
        </div>
      );
    }

    if (category === 'boardgames') {
      const played = entries.filter((e) => e.playedStatus === 'Played').length;
      const unplayed = entries.filter((e) => e.playedStatus !== 'Played').length;
      const totalSpent = entries.reduce((sum, e) => sum + parsePriceValue(e.price), 0);
      return (
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-[#1C1C1C]/80 border border-[#2D2D2D]/80 p-3.5 rounded-[20px] space-y-1 text-center">
            <p className="text-[10px] uppercase tracking-widest text-[#8A8780] font-medium">
              Played
            </p>
            <p className="text-lg font-serif text-[#E6C687]">{played}</p>
          </div>
          <div className="bg-[#1C1C1C]/80 border border-[#2D2D2D]/80 p-3.5 rounded-[20px] space-y-1 text-center">
            <p className="text-[10px] uppercase tracking-widest text-[#8A8780] font-medium">
              Unplayed
            </p>
            <p className="text-lg font-serif text-[#F5F2EB]">{unplayed}</p>
          </div>
          <div className="bg-[#1C1C1C]/80 border border-[#2D2D2D]/80 p-3.5 rounded-[20px] space-y-1 text-center">
            <p className="text-[10px] uppercase tracking-widest text-[#8A8780] font-medium">
              Total Spent
            </p>
            <p className="text-base font-serif text-[#F5F2EB]">
              ₹{totalSpent.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      );
    }

    return null;
  };

  if (entries.length === 0) {
    return (
      <div className="bg-[#1C1C1C]/60 border border-[#262626] rounded-[24px] p-8 text-center space-y-2">
        <p className="text-2xl">{meta.icon}</p>
        <p className="text-sm font-serif text-[#F5F2EB]">No {meta.itemPlural} recorded yet.</p>
        <p className="text-xs text-[#8A8780]">Add your first one to start building stats!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {years.map((year) => {
        const yearEntries = entries.filter((e) => getEntryYear(e) === year);
        const isExpanded = expandedYear === year;
        const yearAvg = computeAverageRating(yearEntries);

        return (
          <div key={String(year)} className="space-y-3">
            <div className="flex items-center gap-3">
              <h2 className="text-sm font-serif font-normal text-[#E6C687] tracking-wider">
                {year} Wrapped
              </h2>
              <div className="h-[1px] bg-[#2A2A2A] flex-1" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div
                onClick={() => setExpandedYear(isExpanded ? null : year)}
                className="bg-[#1C1C1C]/80 border border-[#2D2D2D]/80 hover:border-[#E6C687]/40 p-4 rounded-[22px] shadow-sm space-y-1 cursor-pointer transition-all"
              >
                <p className="text-[10px] uppercase tracking-widest text-[#8A8780] font-medium flex justify-between items-center">
                  <span>
                    {meta.icon} In {year}
                  </span>
                  <span className="text-xs">{isExpanded ? '▲' : '▼'}</span>
                </p>
                <p className="text-xl font-serif font-normal text-[#F5F2EB] mt-1">
                  {yearEntries.length} {meta.itemPlural}
                </p>
              </div>

              <div className="bg-[#1C1C1C]/80 border border-[#2D2D2D]/80 p-4 rounded-[22px] shadow-sm space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-[#8A8780] font-medium">
                  ⭐ {year} Avg Rating
                </p>
                <p className="text-xl font-serif font-normal text-[#E6C687] mt-1">{yearAvg}</p>
              </div>
            </div>

            {isExpanded && (
              <div className="bg-[#181818] border border-[#2D2D2D] rounded-[20px] p-4 space-y-2 animate-fadeIn">
                <p className="text-[11px] text-[#8A8780] uppercase tracking-wider font-semibold mb-2">
                  {meta.label} ({year}):
                </p>
                {yearEntries.map((entry) => (
                  <div
                    key={entry.id}
                    onClick={() => onSelectEntry(entry)}
                    className="flex justify-between items-center py-2 px-3 rounded-[12px] bg-[#222222]/60 hover:bg-[#282828] cursor-pointer transition-colors"
                  >
                    <span className="text-sm font-serif text-[#F5F2EB]">{entry.name}</span>
                    <span className="text-xs text-[#E6C687]">
                      {entry.rating || entry.playedStatus || ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {/* All-Time Totals */}
      <div className="pt-2 space-y-3">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-serif font-normal text-[#F5F2EB] tracking-wider">
            All-Time Totals
          </h2>
          <div className="h-[1px] bg-[#2A2A2A] flex-1" />
        </div>

        {renderCategoryBreakdown()}

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#1C1C1C]/80 border border-[#2D2D2D]/80 p-4 rounded-[22px] shadow-sm space-y-1">
            <p className="text-[10px] uppercase tracking-widest text-[#8A8780] font-medium">
              ✨ Since First {meta.itemNoun}
            </p>
            <p className="text-lg font-serif font-normal text-[#E6C687] mt-1">
              {daysSinceFirst} Days
            </p>
          </div>
          <div className="bg-[#1C1C1C]/80 border border-[#2D2D2D]/80 p-4 rounded-[22px] shadow-sm space-y-1">
            <p className="text-[10px] uppercase tracking-widest text-[#8A8780] font-medium">
              ⭐ Overall Average
            </p>
            <p className="text-lg font-serif font-normal text-[#F5F2EB] mt-1">{overallAvg}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
