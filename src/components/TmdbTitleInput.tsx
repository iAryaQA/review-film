"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Loader2 } from "lucide-react";
import Image from "next/image";

export interface TmdbAutofillData {
  title: string;
  year: string | null;
  posterUrl: string | null;
  description: string | null;
  director: string | null;
  duration: number | null;
  genres: string[];
  contentType: "MOVIE" | "SERIES";
  totalSeasons: number | null;
  totalEpisodes: number | null;
}

interface SearchResult {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  year: string | null;
  posterUrl: string | null;
  overview: string | null;
}

interface TmdbTitleInputProps {
  value: string;
  contentType: "MOVIE" | "SERIES";
  onChange: (value: string) => void;
  onAutofill: (data: TmdbAutofillData) => void;
  mode: "new" | "edit";
  placeholder?: string;
  required?: boolean;
  autoFocus?: boolean;
}

export function TmdbTitleInput({
  value,
  contentType,
  onChange,
  onAutofill,
  mode,
  placeholder,
  required,
  autoFocus,
}: TmdbTitleInputProps) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [fetchingDetail, setFetchingDetail] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [noResults, setNoResults] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced search
  const search = useCallback(
    (q: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (q.length < 2) {
        setResults([]);
        setOpen(false);
        setNoResults(false);
        return;
      }
      debounceRef.current = setTimeout(async () => {
        setSearching(true);
        setNoResults(false);
        try {
          const tmdbType = contentType === "SERIES" ? "tv" : "movie";
          const res = await fetch(
            `/api/tmdb/search?q=${encodeURIComponent(q)}&type=${tmdbType}`
          );
          if (res.ok) {
            const data: SearchResult[] = await res.json();
            setResults(data);
            setNoResults(data.length === 0);
            setOpen(true);
            setActiveIndex(-1);
          }
        } catch {
          // silently ignore search errors
        } finally {
          setSearching(false);
        }
      }, 500);
    },
    [contentType]
  );

  // Re-search when contentType changes and there's already a value
  useEffect(() => {
    if (value.length >= 2) {
      search(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentType]);

  // Click outside to close
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    onChange(v);
    search(v);
  };

  const handleSelect = async (result: SearchResult) => {
    setOpen(false);
    setResults([]);
    onChange(result.title);
    setFetchingDetail(true);
    try {
      const res = await fetch(
        `/api/tmdb/detail?id=${result.id}&type=${result.mediaType}`
      );
      if (res.ok) {
        const data: TmdbAutofillData = await res.json();
        onAutofill(data);
      }
    } catch {
      // silently ignore detail fetch errors
    } finally {
      setFetchingDetail(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const isLoading = searching || fetchingDetail;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors pr-10"
          placeholder={
            placeholder ??
            (contentType === "SERIES" ? "Series title" : "Movie title")
          }
          required={required}
          autoFocus={autoFocus}
          autoComplete="off"
        />
        {isLoading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
            <Loader2 size={16} className="animate-spin" />
          </span>
        )}
      </div>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full bg-slate-900 border border-slate-700 rounded-xl shadow-xl overflow-hidden">
          {results.length > 0 ? (
            <>
              <ul role="listbox">
                {results.map((r, idx) => (
                  <li
                    key={`${r.id}-${r.mediaType}`}
                    role="option"
                    aria-selected={idx === activeIndex}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault(); // prevent input blur before click fires
                      handleSelect(r);
                    }}
                    className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${
                      idx === activeIndex
                        ? "bg-slate-700"
                        : "hover:bg-slate-800"
                    }`}
                  >
                    {/* Poster thumbnail */}
                    <div className="flex-shrink-0 w-9 h-14 rounded overflow-hidden bg-slate-800 border border-slate-700">
                      {r.posterUrl ? (
                        <Image
                          src={r.posterUrl}
                          alt={r.title}
                          width={36}
                          height={56}
                          className="object-cover w-full h-full"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">
                          ?
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-white text-sm font-medium truncate">
                          {r.title}
                        </span>
                        <span
                          className={`flex-shrink-0 text-xs px-1.5 py-0.5 rounded font-medium ${
                            r.mediaType === "tv"
                              ? "bg-violet-600/20 text-violet-300 border border-violet-700"
                              : "bg-red-600/20 text-red-300 border border-red-700"
                          }`}
                        >
                          {r.mediaType === "tv" ? "Series" : "Movie"}
                        </span>
                      </div>
                      {r.year && (
                        <span className="text-slate-400 text-xs">{r.year}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <div className="px-3 py-1.5 border-t border-slate-800 text-xs text-slate-500 text-right">
                Data from TMDB
              </div>
            </>
          ) : noResults ? (
            <div className="px-4 py-4 text-sm text-slate-400 text-center">
              No results found
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
