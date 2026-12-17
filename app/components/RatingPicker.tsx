'use client';

import { useId } from 'react';
import { formatRatingValue, hasNumericRating, parseRatingValue } from '../types/journal';

interface RatingPickerProps {
  value: string;
  onChange: (nextRating: string) => void;
  allowUnrated?: boolean;
}

export function RatingPicker({ value, onChange, allowUnrated = false }: RatingPickerProps) {
  const uid = useId();
  const isRated = hasNumericRating(value);
  const numericValue = isRated ? parseRatingValue(value) : 0;

  const handleSelectNumber = (num: number) => {
    onChange(formatRatingValue(num));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <label className="block text-xs text-[#8A8780]">Rating (0 to 5)</label>
        <div className="flex items-center gap-2">
          {allowUnrated && isRated && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-[11px] text-[#8A8780] hover:text-[#F5F2EB] underline cursor-pointer"
            >
              Clear
            </button>
          )}
          <span className="text-sm font-serif font-medium text-[#E6C687]">
            {isRated ? formatRatingValue(numericValue) : 'Not rated yet'}
          </span>
        </div>
      </div>

      <div className="bg-[#141414] border border-[#2D2D2D] p-3.5 rounded-[16px] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleSelectNumber(0)}
            aria-label="Set rating to 0 stars"
            className={`px-2.5 py-1 rounded-[10px] text-xs font-medium border transition-all cursor-pointer ${
              isRated && numericValue === 0
                ? 'bg-[#E6C687]/15 border-[#E6C687] text-[#E6C687]'
                : 'bg-[#1C1C1C] border-[#2D2D2D] text-[#8A8780] hover:text-[#F5F2EB] hover:border-[#383838]'
            }`}
          >
            0 ⭐
          </button>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const fillPercent = Math.min(1, Math.max(0, numericValue - (star - 1))) * 100;
              const gradientId = `${uid}-star-${star}`;

              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleSelectNumber(star)}
                  aria-label={`Set rating to ${star} star${star > 1 ? 's' : ''}`}
                  className="p-1 rounded-lg hover:scale-110 active:scale-95 transition-transform cursor-pointer focus:outline-none"
                >
                  <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden="true">
                    <defs>
                      <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset={`${fillPercent}%`} stopColor="#E6C687" />
                        <stop offset={`${fillPercent}%`} stopColor="#2D2D2D" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z"
                      fill={`url(#${gradientId})`}
                      stroke={fillPercent > 0 ? '#E6C687' : '#3E3E3E'}
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1">
          <input
            type="range"
            min="0"
            max="5"
            step="0.1"
            value={numericValue}
            onChange={(e) => handleSelectNumber(parseFloat(e.target.value))}
            aria-label="Fine rating slider from 0 to 5"
            className="w-full h-1.5 bg-[#282828] rounded-lg appearance-none cursor-pointer accent-[#E6C687]"
          />
          <div className="flex justify-between text-[10px] text-[#706D66] px-0.5">
            <span>0.0</span>
            <span>2.5</span>
            <span>5.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
