"use client";

import { useState, useRef, useEffect } from "react";
import { MovieStatus, CategoryRating } from "@prisma/client";
import { SortOption } from "@/lib/types";
import { GENRE_OPTIONS } from "@/lib/genres";
import { ChevronDown, Search, X } from "lucide-react";

interface FilterBarProps {
  statusFilter?: MovieStatus | "";
  genreFilter?: string;
  yearFilter?: string;
  categoryFilter?: CategoryRating | "";
  starFilter?: string;
  sortOption: SortOption;
  onStatusChange?: (v: MovieStatus | "") => void;
  onGenreChange?: (v: string) => void;
  onYearChange?: (v: string) => void;
  onCategoryChange?: (v: CategoryRating | "") => void;
  onStarChange?: (v: string) => void;
  onSortChange?: (v: SortOption) => void;
  showStatus?: boolean;
}

const STATUS_OPTIONS: { value: MovieStatus; label: string }[] = [
  { value: "WATCHLIST", label: "Watchlist" },
  { value: "WATCHING", label: "Watching" },
  { value: "DONE", label: "Done" },
];

const CATEGORY_OPTIONS: { value: CategoryRating; label: string }[] = [
  { value: "JELEK", label: "Jelek" },
  { value: "B_AJA", label: "B aja" },
  { value: "BAGUS", label: "Bagus" },
  { value: "PEAK", label: "Peak" },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest Added" },
  { value: "oldest", label: "Oldest Added" },
  { value: "highest_rating", label: "Highest Rating" },
  { value: "lowest_rating", label: "Lowest Rating" },
  { value: "alphabetical", label: "Alphabetical" },
];

function SelectFilter({
  label,
  value,
  onChange,
  options,
  includeEmpty = true,
  emptyLabel = "All",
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
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
      </div>
    </div>
  );
}

function GenreFilterDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) { setOpen(false); setQ(""); } };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const filtered = GENRE_OPTIONS.filter((g) => g.toLowerCase().includes(q.toLowerCase()));
  return (
    <div ref={ref} className="relative">
      <label className="text-xs text-slate-400 mb-1 block">Genre</label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-44 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm py-2 pl-3 pr-2 focus:outline-none focus:ring-2 focus:ring-red-500/50"
      >
        <span className="truncate">{value || "Any genre"}</span>
        <span className="flex items-center gap-1 shrink-0 ml-2">
          {value && <span onClick={(e) => { e.stopPropagation(); onChange(""); }} className="p-0.5 hover:bg-slate-700 rounded"><X size={12} className="text-slate-400" /></span>}
          <ChevronDown size={14} className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      {open && (
        <div className="absolute z-20 mt-2 w-56 bg-slate-800 border border-slate-700 rounded-lg shadow-xl overflow-hidden">
          <div className="relative border-b border-slate-700">
            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search genre..." className="w-full pl-8 pr-3 py-2 bg-slate-800 text-white text-sm placeholder-slate-400 focus:outline-none" />
          </div>
          <div className="max-h-60 overflow-auto p-1.5 space-y-0.5">
            <button type="button" onClick={() => { onChange(""); setOpen(false); }} className={`w-full text-left px-2 py-1.5 rounded text-sm ${!value ? "bg-red-600 text-white" : "text-slate-300 hover:bg-slate-700"}`}>Any genre</button>
            {filtered.length ? filtered.map((g) => (
              <button key={g} type="button" onClick={() => { onChange(g); setOpen(false); }} className={`w-full text-left px-2 py-1.5 rounded text-sm ${value === g ? "bg-red-600 text-white" : "text-slate-300 hover:bg-slate-700"}`}>{g}</button>
            )) : <p className="text-sm text-slate-500 px-2 py-3 text-center">No match</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export function FilterBar({
  statusFilter = "",
  genreFilter = "",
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
}: FilterBarProps) {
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
        <GenreFilterDropdown value={genreFilter} onChange={onGenreChange} />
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
          options={SORT_OPTIONS}
          includeEmpty={false}
        />
      )}
    </div>
  );
}
