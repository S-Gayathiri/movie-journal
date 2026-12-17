'use client';

import {
  CATEGORY_META,
  formatHumanDate,
  getEntrySubtitle,
  JournalEntry,
} from '../types/journal';

interface EntryDetailProps {
  entry: JournalEntry;
  onBack: () => void;
  onEdit: (entry: JournalEntry) => void;
}

export function EntryDetail({ entry, onBack, onEdit }: EntryDetailProps) {
  const meta = CATEGORY_META[entry.category];
  const subtitle = getEntrySubtitle(entry);

  const dateText =
    entry.category === 'trips' && entry.endDate
      ? `${formatHumanDate(entry.date)} – ${formatHumanDate(entry.endDate)}`
      : formatHumanDate(entry.date);

  return (
    <div className="space-y-5 animate-slideUp relative z-10">
      {entry.media_url && (
        <div className="absolute inset-0 -mx-6 -mt-6 h-96 overflow-hidden pointer-events-none opacity-20 filter blur-3xl z-0">
          <img src={entry.media_url} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      <div className="relative z-10 space-y-5">
        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={onBack}
            className="bg-[#1C1C1C]/90 backdrop-blur-md border border-[#2D2D2D] text-[#A8A59F] px-4 py-2 rounded-[16px] text-xs font-medium hover:bg-[#252525] transition-all cursor-pointer shadow-sm"
          >
            ← Back
          </button>

          <button
            type="button"
            onClick={() => onEdit(entry)}
            className="bg-[#262626] border border-[#383838] text-[#E6C687] px-4 py-2 rounded-[16px] text-xs font-medium hover:bg-[#303030] transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <span>✏️</span> Edit
          </button>
        </div>

        <div className="bg-[#1C1C1C]/85 backdrop-blur-xl border border-[#2D2D2D] p-7 rounded-[28px] space-y-6 shadow-2xl">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-widest text-[#8A8780]">
                {meta.icon} {meta.label}
              </span>
              {entry.rating && (
                <span className="text-[#E6C687] text-sm tracking-widest font-medium">
                  {entry.rating}
                </span>
              )}
            </div>

            <h2 className="text-3xl font-serif font-normal text-[#F5F2EB]">{entry.name}</h2>

            <p className="text-xs text-[#8A8780] font-sans leading-relaxed">
              📅 {dateText}
              {subtitle ? ` • ${subtitle}` : ''}
            </p>
          </div>

          {entry.category === 'cafes' && entry.mustTry && (
            <div className="bg-[#141414]/80 border border-[#2A2A2A] rounded-[16px] px-4 py-3">
              <p className="text-[10px] text-[#8A8780] uppercase tracking-widest font-semibold">
                Must-Try / Ordered
              </p>
              <p className="text-sm font-serif text-[#E6C687] mt-0.5">{entry.mustTry}</p>
            </div>
          )}

          <div className="border-t border-[#2A2A2A]" />

          <div className="space-y-2">
            <h3 className="text-[10px] text-[#A8A59F] uppercase tracking-widest font-semibold font-sans">
              {meta.memoryLabel}
            </h3>
            <p className="text-base font-serif text-[#F5F2EB] leading-relaxed italic">
              &ldquo;{entry.memory}&rdquo;
            </p>
          </div>

          {entry.media_url && (
            <div className="mt-4 rounded-[20px] overflow-hidden border border-[#2D2D2D]/60 shadow-lg relative group">
              <img
                src={entry.media_url}
                alt={entry.name}
                className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
