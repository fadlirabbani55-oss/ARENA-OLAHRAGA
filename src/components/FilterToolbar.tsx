import { Bookmark, Moon, Search, X } from 'lucide-react';
import { SPORT_CATEGORIES } from '../data/sportsSpots';
import { PricingFilter, SportCategory } from '../types/sports';

interface FilterToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: SportCategory;
  onCategoryChange: (category: SportCategory) => void;
  pricingFilter: PricingFilter;
  onPricingChange: (pricing: PricingFilter) => void;
  nightOnly: boolean;
  onToggleNightOnly: () => void;
  savedOnly: boolean;
  onToggleSavedOnly: () => void;
  savedCount: number;
  resultCount: number;
  onResetAll: () => void;
  hasActiveFilters: boolean;
}

export function FilterToolbar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  pricingFilter,
  onPricingChange,
  nightOnly,
  onToggleNightOnly,
  savedOnly,
  onToggleSavedOnly,
  savedCount,
  resultCount,
  onResetAll,
  hasActiveFilters,
}: FilterToolbarProps) {
  const pricingOptions: PricingFilter[] = ['Semua', 'Gratis', 'Berbayar'];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama lapangan, lokasi jalan, atau fasilitas..."
            aria-label="Cari tempat olahraga"
            className="w-full pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Hapus kata kunci"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter biaya"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
          >
            {pricingOptions.map((option) => {
              const active = pricingFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onPricingChange(option)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleNightOnly}
            aria-pressed={nightOnly}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              nightOnly
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lampu Malam</span>
          </button>

          <button
            type="button"
            onClick={onToggleSavedOnly}
            aria-pressed={savedOnly}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              savedOnly
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">Tersimpan ({savedCount})</span>
          </button>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div
          role="group"
          aria-label="Filter kategori olahraga"
          className="flex flex-wrap items-center gap-1.5"
        >
          {SPORT_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500 shrink-0">
          <span className="tabular-nums">Menampilkan {resultCount} lokasi</span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetAll}
              className="font-semibold text-blue-700 hover:text-blue-800 hover:underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
