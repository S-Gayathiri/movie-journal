'use client';

import { useEffect, useState } from 'react';
import {
  addJournalEntry,
  deleteJournalEntry,
  getAllJournalEntries,
  updateJournalEntry,
} from './actions/journal';
import { EntryDetail } from './components/EntryDetail';
import { EntryForm } from './components/EntryForm';
import { StatsView } from './components/StatsView';
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  CategoryId,
  formatHumanDate,
  getEntrySubtitle,
  getEntryYear,
  JournalEntry,
  JournalEntryInput,
  JournalStore,
  sortEntriesNewestFirst,
} from './types/journal';

const EMPTY_STORE: JournalStore = {
  movies: [],
  trips: [],
  treks: [],
  cafes: [],
  boardgames: [],
};

function matchesSubFilter(entry: JournalEntry, filter: string): boolean {
  if (filter === 'All') return true;
  switch (entry.category) {
    case 'trips':
      return (entry.scope || 'Local') === filter;
    case 'treks':
      return (entry.difficulty || 'Moderate') === filter;
    case 'cafes':
      return (entry.placeType || 'Cafe') === filter;
    case 'boardgames':
      return (entry.playedStatus || 'Unplayed') === filter;
    default:
      return true;
  }
}

export default function Home() {
  const [store, setStore] = useState<JournalStore>(EMPTY_STORE);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('movies');
  const [activeTab, setActiveTab] = useState<'timeline' | 'stats'>('timeline');
  const [subFilter, setSubFilter] = useState<string>('All');
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [collapsedYears, setCollapsedYears] = useState<string[]>([]);

  useEffect(() => {
    fetchAllEntries();
  }, []);

  async function fetchAllEntries() {
    try {
      setLoading(true);
      const data = await getAllJournalEntries();
      setStore({
        movies: sortEntriesNewestFirst(data.movies),
        trips: sortEntriesNewestFirst(data.trips),
        treks: sortEntriesNewestFirst(data.treks),
        cafes: sortEntriesNewestFirst(data.cafes),
        boardgames: sortEntriesNewestFirst(data.boardgames),
      });
    } catch (err) {
      console.error('Error fetching journal entries:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleSelectCategory = (category: CategoryId) => {
    setActiveCategory(category);
    setSubFilter('All');
    setSelectedEntry(null);
    setIsAdding(false);
    setEditingEntry(null);
  };

  const toggleYearCollapse = (year: number | 'Unknown') => {
    const key = `${activeCategory}-${year}`;
    setCollapsedYears((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleAddSubmit = async (data: JournalEntryInput) => {
    setSaving(true);
    try {
      const res = await addJournalEntry(data);
      if (!res.success) throw new Error(res.error);

      setStore((prev) => ({
        ...prev,
        [data.category]: sortEntriesNewestFirst([...prev[data.category], res.entry]),
      }));
      setIsAdding(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      alert(`Failed to save: ${message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSubmit = async (data: JournalEntryInput) => {
    if (!editingEntry) return;
    setSaving(true);
    try {
      const res = await updateJournalEntry(editingEntry.id, data);
      if (!res.success) throw new Error(res.error);

      setStore((prev) => ({
        ...prev,
        [data.category]: sortEntriesNewestFirst(
          prev[data.category].map((item) => (item.id === editingEntry.id ? res.entry : item))
        ),
      }));
      setSelectedEntry(res.entry);
      setEditingEntry(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      alert(`Failed to update: ${message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const meta = CATEGORY_META[activeCategory];
    if (!confirm(`Are you sure you want to delete this ${meta.itemNoun}?`)) return;

    try {
      const res = await deleteJournalEntry(activeCategory, id);
      if (!res.success) throw new Error(res.error);

      setStore((prev) => ({
        ...prev,
        [activeCategory]: prev[activeCategory].filter((item) => item.id !== id),
      }));
      setEditingEntry(null);
      setSelectedEntry(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      alert(`Failed to delete: ${message}`);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#141414] text-[#F5F2EB] p-6 flex items-center justify-center font-serif tracking-wide animate-fadeIn">
        Opening PT Kadhaigal...
      </main>
    );
  }

  const meta = CATEGORY_META[activeCategory];
  const categoryEntries = store[activeCategory];
  const filteredEntries = categoryEntries.filter((entry) => matchesSubFilter(entry, subFilter));
  const latestEntry = filteredEntries.length > 0 ? filteredEntries[0] : null;

  const years = Array.from(new Set(filteredEntries.map(getEntryYear))).sort((a, b) => {
    if (a === 'Unknown') return 1;
    if (b === 'Unknown') return -1;
    return (b as number) - (a as number);
  });

  return (
    <main className="min-h-screen bg-[#141414] text-[#F5F2EB] p-6 max-w-md mx-auto font-sans antialiased animate-fadeIn pb-12 relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#E6C687]/5 rounded-full blur-3xl pointer-events-none" />

      {!selectedEntry && !isAdding && !editingEntry ? (
        <div className="space-y-5 relative z-10">
          <div className="bg-gradient-to-r from-[#1C1C1C] via-[#24201B] to-[#1C1C1C] border border-[#E6C687]/20 px-4 py-3 rounded-[16px] text-center shadow-sm">
            <p className="text-xs font-serif text-[#E6C687] italic">
              ✨ &ldquo;Every milestone with you is our favorite scene.&rdquo;
            </p>
          </div>

          {/* Header & Tagline */}
          <div className="flex justify-between items-center pt-1 gap-3">
            <div>
              <h1 className="text-2xl font-serif font-normal text-[#F5F2EB] tracking-wide">
                ❤️ PT Kadhaigal
              </h1>
              <p className="text-xs text-[#A8A59F] mt-1 italic font-serif tracking-wide">
                Every moment tells our story.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="bg-[#262626] border border-[#383838] hover:bg-[#303030] text-[#F5F2EB] px-3.5 py-2 rounded-[16px] text-xs font-medium transition-all transform hover:scale-[1.02] shadow-sm cursor-pointer shrink-0"
            >
              {meta.addButtonLabel}
            </button>
          </div>

          {/* Category Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {CATEGORY_ORDER.map((catId) => {
              const cat = CATEGORY_META[catId];
              const isActive = activeCategory === catId;
              const count = store[catId].length;

              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => handleSelectCategory(catId)}
                  className={`shrink-0 px-3.5 py-2 rounded-[16px] text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#E6C687]/15 border-[#E6C687]/60 text-[#E6C687] shadow-sm'
                      : 'bg-[#1C1C1C] border-[#2A2A2A] text-[#A8A59F] hover:text-[#F5F2EB] hover:border-[#383838]'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.shortLabel}</span>
                  {count > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        isActive ? 'bg-[#E6C687]/20 text-[#E6C687]' : 'bg-[#262626] text-[#8A8780]'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-[#222222]" />

          {/* View Tabs */}
          <div className="flex bg-[#1C1C1C] p-1 rounded-[18px] border border-[#2D2D2D]">
            <button
              type="button"
              onClick={() => setActiveTab('timeline')}
              className={`flex-1 py-2 text-xs font-medium rounded-[14px] transition-all cursor-pointer ${
                activeTab === 'timeline'
                  ? 'bg-[#282828] text-[#F5F2EB] shadow-sm'
                  : 'text-[#8A8780] hover:text-[#F5F2EB]'
              }`}
            >
              {meta.tab1Label}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('stats')}
              className={`flex-1 py-2 text-xs font-medium rounded-[14px] transition-all cursor-pointer ${
                activeTab === 'stats'
                  ? 'bg-[#282828] text-[#F5F2EB] shadow-sm'
                  : 'text-[#8A8780] hover:text-[#F5F2EB]'
              }`}
            >
              🏆 Milestones & Stats
            </button>
          </div>

          {activeTab === 'timeline' ? (
            <div className="space-y-5">
              {/* Sub-filters for categories that have them */}
              {meta.subFilters && (
                <div className="flex flex-wrap gap-1.5">
                  {meta.subFilters.map((filterOption) => (
                    <button
                      key={filterOption}
                      type="button"
                      onClick={() => setSubFilter(filterOption)}
                      className={`px-3 py-1.5 rounded-[12px] text-[11px] font-medium border transition-all cursor-pointer ${
                        subFilter === filterOption
                          ? 'bg-[#282828] border-[#E6C687]/40 text-[#E6C687]'
                          : 'bg-[#181818] border-[#262626] text-[#8A8780] hover:text-[#F5F2EB]'
                      }`}
                    >
                      {filterOption}
                    </button>
                  ))}
                </div>
              )}

              {/* Latest Memory Hero Card */}
              {latestEntry && (
                <div
                  onClick={() => setSelectedEntry(latestEntry)}
                  className="bg-gradient-to-br from-[#1C1C1C]/90 to-[#181818]/90 backdrop-blur-md border border-[#33302A]/80 p-6 rounded-[24px] cursor-pointer hover:border-[#E6C687]/50 hover:shadow-lg transition-all transform hover:scale-[1.02] space-y-4 group"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] text-[#D94F4F] font-semibold tracking-wider uppercase flex items-center gap-1 font-sans">
                      <span>❤️</span> Latest {meta.shortLabel}
                    </span>
                    <span className="text-xs text-[#706D66] group-hover:text-[#A8A59F] transition-colors">
                      Open →
                    </span>
                  </div>
                  <div className="space-y-2">
                    <p className="text-base font-serif text-[#F5F2EB] italic leading-relaxed">
                      &ldquo;{latestEntry.memory}&rdquo;
                    </p>
                    <p className="text-xs text-[#E6C687] font-serif font-medium">
                      — {latestEntry.name}
                    </p>
                  </div>
                </div>
              )}

              {/* History grouped by collapsible year */}
              <div className="pt-1 space-y-5">
                <div className="flex items-center gap-3">
                  <h2 className="text-base font-serif font-normal text-[#F5F2EB] tracking-wide">
                    Our {meta.label}
                  </h2>
                  <div className="h-[1px] bg-[#2A2A2A] flex-1" />
                </div>

                {years.length === 0 ? (
                  <div className="bg-[#1C1C1C]/50 border border-[#262626] rounded-[24px] p-8 text-center space-y-3">
                    <p className="text-3xl">{meta.icon}</p>
                    <p className="text-sm font-serif text-[#F5F2EB]">
                      {subFilter === 'All'
                        ? `No ${meta.itemPlural} added yet.`
                        : `No ${subFilter.toLowerCase()} ${meta.itemPlural} yet.`}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsAdding(true)}
                      className="bg-[#262626] border border-[#383838] hover:bg-[#303030] text-[#E6C687] px-4 py-2 rounded-[14px] text-xs font-medium cursor-pointer transition-all"
                    >
                      {meta.addButtonLabel}
                    </button>
                  </div>
                ) : (
                  years.map((year) => {
                    const yearEntries = filteredEntries.filter((e) => getEntryYear(e) === year);
                    const isCollapsed = collapsedYears.includes(`${activeCategory}-${year}`);

                    return (
                      <div
                        key={String(year)}
                        className="space-y-4 bg-[#1C1C1C]/40 border border-[#262626] p-4 rounded-[22px]"
                      >
                        <div
                          onClick={() => toggleYearCollapse(year)}
                          className="flex justify-between items-center cursor-pointer select-none group"
                        >
                          <span className="text-xs font-serif font-medium text-[#E6C687] tracking-wider uppercase">
                            {year} ({yearEntries.length} {meta.itemPlural})
                          </span>
                          <span className="text-xs text-[#8A8780] group-hover:text-[#F5F2EB] transition-colors">
                            {isCollapsed ? 'Expand ▼' : 'Collapse ▲'}
                          </span>
                        </div>

                        {!isCollapsed && (
                          <div className="relative pl-6 space-y-5 pt-2 before:absolute before:left-[11px] before:top-4 before:bottom-2 before:w-[2px] before:bg-[#282828]">
                            {yearEntries.map((entry) => {
                              const subtitle = getEntrySubtitle(entry);
                              return (
                                <div
                                  key={entry.id}
                                  onClick={() => setSelectedEntry(entry)}
                                  className="relative group cursor-pointer"
                                >
                                  <div className="absolute -left-[23px] top-1 w-6 h-6 rounded-full bg-[#1C1C1C] border border-[#383838] flex items-center justify-center text-[10px] shadow-sm group-hover:border-[#E6C687] transition-colors">
                                    {meta.icon}
                                  </div>

                                  <div className="bg-[#1C1C1C]/80 backdrop-blur-sm border border-[#282828]/70 p-4 rounded-[20px] group-hover:border-[#E6C687]/40 group-hover:bg-[#1C1C1C] group-hover:shadow-md transition-all transform group-hover:scale-[1.01]">
                                    <div className="flex justify-between items-start gap-2">
                                      <div className="min-w-0">
                                        <span className="text-[11px] font-medium text-[#E6C687] tracking-wider">
                                          {formatHumanDate(entry.date)}
                                        </span>
                                        <h3 className="font-serif font-normal text-lg text-[#F5F2EB] mt-0.5 break-words">
                                          {entry.name}
                                        </h3>
                                        {subtitle && (
                                          <p className="text-xs text-[#8A8780] font-sans mt-0.5">
                                            {subtitle}
                                          </p>
                                        )}
                                      </div>
                                      {entry.rating && (
                                        <span className="text-[#E6C687] text-xs font-semibold shrink-0">
                                          {entry.rating}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <StatsView
              key={activeCategory}
              category={activeCategory}
              entries={categoryEntries}
              onSelectEntry={setSelectedEntry}
            />
          )}
        </div>
      ) : isAdding ? (
        <EntryForm
          category={activeCategory}
          existingEntries={categoryEntries}
          saving={saving}
          onCancel={() => setIsAdding(false)}
          onSubmit={handleAddSubmit}
        />
      ) : editingEntry ? (
        <EntryForm
          category={editingEntry.category}
          initialEntry={editingEntry}
          existingEntries={store[editingEntry.category]}
          saving={saving}
          onCancel={() => setEditingEntry(null)}
          onSubmit={handleUpdateSubmit}
          onDelete={handleDelete}
        />
      ) : selectedEntry ? (
        <EntryDetail
          entry={selectedEntry}
          onBack={() => setSelectedEntry(null)}
          onEdit={(entry) => setEditingEntry(entry)}
        />
      ) : null}
    </main>
  );
}
