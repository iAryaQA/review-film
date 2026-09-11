"use client";
import { useState, useRef, useEffect } from "react";
import { GENRE_OPTIONS } from "@/lib/genres";
import { ChevronDown, X, Search } from "lucide-react";

export function GenreMultiSelect({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const toggle = (g: string) => {
    if (value.includes(g)) onChange(value.filter((x) => x !== g));
    else onChange([...value, g]);
  };

  const filtered = GENRE_OPTIONS.filter((g) => g.toLowerCase().includes(query.toLowerCase()));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500/50"
      >
        <span className="truncate text-left flex-1">
          {value.length ? `${value.length} selected — ${value.join(", ")}` : "Select genres"}
        </span>
        <ChevronDown size={16} className={`shrink-0 ml-2 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {value.map((g) => (
            <span key={g} className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-600/20 border border-red-600/30 text-red-300 rounded-full text-xs">
              {g}
              <button type="button" onClick={() => toggle(g)} className="hover:text-white">
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      {open && (
        <div className="absolute z-20 mt-2 w-full bg-slate-800 border border-slate-700 rounded-lg shadow-xl overflow-hidden">
          <div className="relative border-b border-slate-700">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search genres..."
              className="w-full pl-9 pr-3 py-2.5 bg-slate-800 text-white text-sm placeholder-slate-400 focus:outline-none"
            />
          </div>
          <div className="max-h-60 overflow-auto p-2 space-y-1">
            {filtered.length ? (
              filtered.map((g) => (
                <label key={g} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={value.includes(g)}
                    onChange={() => toggle(g)}
                    className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-red-600 focus:ring-red-500/50"
                  />
                  <span className="text-sm text-slate-200">{g}</span>
                </label>
              ))
            ) : (
              <p className="text-sm text-slate-500 px-2 py-3 text-center">No match</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
