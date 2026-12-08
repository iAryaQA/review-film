"use client";

import { useState, useRef, useEffect } from "react";
import { MovieStatus, CategoryRating } from "@prisma/client";
import { SortOption } from "@/lib/types";
import { GENRE_OPTIONS } from "@/lib/genres";
import { ChevronDown, X } from "lucide-react";

interface FilterBarProps {
  statusFilter?: MovieStatus | "";
  genreFilter?: string[];          // multi-select array
  yearFilter?: string;
  categoryFilter?: CategoryRating | "";
  starFilter?: string;
  sortOption: SortOption;
  onStatusChange?: (v: MovieStatus | "") => void;
  onGenreChange?: (v: string[]) => void;
  onYearChange?: (v: string) => void;
  onCategoryChange?: (v: CategoryRating | "") => void;
  onStarChange?: (v: string) => void;
  onSortChange?: (v: SortOption) => void;
  showStatus?: boolean;
  showPrioritySort?: boolean;
}

const STATUS_OPTIONS: { value: MovieStatus; label: string }[] = [
  { value: "WATCHLIST", label: "Watchlist" },
  { value: "WATCHING",  label: "Watching" },
  { value: "DONE",      label: "Done" },
];

const CATEGORY_OPTIONS: { value: CategoryRating; label: string }[] = [
  { value: "JELEK", label: "Jelek" },
  { value: "B_AJA", label: "B aja" },
  { value: "BAGUS", label: "Bagus" },
  { value: "PEAK",  label: "Peak" },
];

const SORT_OPTIONS_BASE: { value: SortOption; label: string }[] = [
  { value: "newest",         label: "Newest Added" },
  { value: "oldest",         label: "Oldest Added" },
  { value: "highest_rating", label: "Highest Rating" },
  { value: "lowest_rating",  label: "Lowest Rating" },
  { value: "alphabetical",   label: "Alphabetical" },
];

const SORT_OPTION_PRIORITY: { value: SortOption; label: string } =
  { value: "priority", label: "Priority" };

function SelectFilter({
  label, value, onChange, options, includeEmpty = true, emptyLabel = "All",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  includeEmpty?: boolean;
  emptyLabel?: string;
}) {
  return (
    <div className="relative">
      <label className="text-xs text-slate-400 mb-1 block">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none w-full bg-slate-800 border border-slate-700 rounded-lg text-white text-sm py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-red-500/50"
        >
          {includeEmpty && <option value="">{emptyLabel}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      </div>
    </div>
  );
}

function GenreMultiFilterPills({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setExpanded(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const toggle = (genre: string) => {
    onChange(
      value.includes(genre) ? value.filter((g) => g !== genre) : [...value, genre]
    );
  };

  const activeLabel =
    value.length === 0
      ? "Any genre"
      : value.length === 1
      ? value[0]
      : `${value.length} genres`;

  return (
    <div ref={ref} className="relative">
      <label className="text-xs text-slate-400 mb-1 block">Genre</label>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex items-center justify-between min-w-[160px] bg-slate-800 border border-slate-700 rounded-lg text-white text-sm py-2 pl-3 pr-2 focus:outline-none focus:ring-2 focus:ring-red-500/50"
      >
        <span className="truncate">{activeLabel}</span>
        <span className="flex items-center gap-1 shrink-0 ml-2">
          {value.length > 0 && (
            <span
              onClick={(e) => { e.stopPropagation(); onChange([]); }}
              className="p-0.5 hover:bg-slate-700 rounded"
            >
              <X size={12} className="text-slate-400" />
            </span>
          )}
          <ChevronDown size={14} className={`text-slate-400 transition-transform ${expanded ? "rotate-180" : ""}`} />
        </span>
      </button>

      {expanded && (
        <div className="absolute z-30 top-full mt-1 left-0 w-72 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-3">
          <p className="text-xs text-slate-400 mb-2">Pilih satu atau lebih genre</p>
          <div className="flex flex-wrap gap-1.5 max-h-52 overflow-y-auto">
            {GENRE_OPTIONS.map((genre) => {
              const active = value.includes(genre);
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => toggle(genre)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? "bg-red-600 border-red-500 text-white"
                      : "bg-slate-700 border-slate-600 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
          {value.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="mt-2 text-xs text-slate-400 hover:text-white transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function FilterBar({
  statusFilter = "",
  genreFilter = [],
  yearFilter = "",
  categoryFilter = "",
  starFilter = "",
  sortOption,
  onStatusChange,
  onGenreChange,
  onYearChange,
  onCategoryChange,
  onStarChange,
  onSortChange,
  showStatus = true,
  showPrioritySort = false,
}: FilterBarProps) {
  const sortOptions = showPrioritySort
    ? [...SORT_OPTIONS_BASE, SORT_OPTION_PRIORITY]
    : SORT_OPTIONS_BASE;

  return (
    <div className="flex flex-wrap gap-3 items-end">
      {showStatus && onStatusChange && (
        <SelectFilter
          label="Status"
          value={statusFilter}
          onChange={(v) => onStatusChange(v as MovieStatus | "")}
          options={STATUS_OPTIONS}
          emptyLabel="All Status"
        />
      )}
      {onGenreChange && (
        <GenreMultiFilterPills value={genreFilter} onChange={onGenreChange} />
      )}
      {onYearChange && (
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Year</label>
          <input
            type="number"
            value={yearFilter}
            onChange={(e) => onYearChange(e.target.value)}
            placeholder="Any year"
            className="w-32 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm py-2 px-3 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50"
          />
        </div>
      )}
      {onCategoryChange && (
        <SelectFilter
          label="Category"
          value={categoryFilter}
          onChange={(v) => onCategoryChange(v as CategoryRating | "")}
          options={CATEGORY_OPTIONS}
          emptyLabel="All Categories"
        />
      )}
      {onStarChange && (
        <SelectFilter
          label="Star Rating"
          value={starFilter}
          onChange={onStarChange}
          options={[
            { value: "1", label: "1 Star" },
            { value: "2", label: "2 Stars" },
            { value: "3", label: "3 Stars" },
            { value: "4", label: "4 Stars" },
            { value: "5", label: "5 Stars" },
          ]}
          emptyLabel="All Ratings"
        />
      )}
      {onSortChange && (
        <SelectFilter
          label="Sort By"
          value={sortOption}
          onChange={(v) => onSortChange(v as SortOption)}
          options={sortOptions}
          includeEmpty={false}
        />
      )}
    </div>
  );
}
