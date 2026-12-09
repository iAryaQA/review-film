"use client";

import { useEffect, useState, useCallback } from "react";
import { MovieData, SortOption } from "@/lib/types";
import { MovieCard } from "@/components/MovieCard";
import { SearchBar } from "@/components/SearchBar";
import { ListTodo, Shuffle } from "lucide-react";
import { useToast } from "@/components/Toast";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Pagination } from "@/components/Pagination";

export default function WatchlistPage() {
  const [movies, setMovies]         = useState<MovieData[]>([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("priority");
  const [randomPick, setRandomPick] = useState<MovieData | null>(null);
  const [typeTab, setTypeTab]       = useState<"ALL" | "MOVIE" | "SERIES">("ALL");
  const { addToast } = useToast();
  const [page, setPage]             = useState(1);
  const [limit, setLimit]           = useState(25);
  const [total, setTotal]           = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("status", "WATCHLIST");
      if (search) params.set("search", search);
      if (typeTab !== "ALL") params.set("type", typeTab);
      params.set("sort", sortOption);
      params.set("limit", limit.toString());
      params.set("page", page.toString());
      const res = await fetch(`/api/movies?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setMovies(json.data ?? json);
        setTotal(json.total ?? 0);
        setTotalPages(json.totalPages ?? 0);
      }
    } catch (err) {
      console.error("Failed to fetch watchlist:", err);
    } finally {
      setLoading(false);
    }
  }, [search, sortOption, typeTab, page, limit]);

  useEffect(() => {
    setPage(1);
  }, [search, sortOption, typeTab]);

  useEffect(() => {
    const debounce = setTimeout(fetchMovies, 300);
    return () => clearTimeout(debounce);
  }, [fetchMovies]);

  const handleToggleFavorite = async (id: string) => {
    const movie = movies.find((m) => m.id === id);
    if (!movie) return;
    const res = await fetch(`/api/movies/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFavorite: !movie.isFavorite }),
    });
    if (res.ok) {
      const updated = await res.json();
      setMovies((prev) => prev.map((m) => (m.id === id ? { ...m, isFavorite: updated.isFavorite } : m)));
    }
  };

  const handleRandomPick = () => {
    if (movies.length === 0) {
      addToast("Watchlist kosong!", "error");
      return;
    }
    const pick = movies[Math.floor(Math.random() * movies.length)];
    setRandomPick(pick);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Watchlist</h1>
          <p className="text-slate-400 text-sm mt-1">Movies you want to watch</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleRandomPick}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium rounded-lg transition-colors"
          >
            <Shuffle size={16} />
            Random Pick
          </button>
          <Link
            href={`/movies/new${typeTab === "SERIES" ? "?type=series" : ""}`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus size={16} />
            Add {typeTab === "SERIES" ? "Series" : typeTab === "MOVIE" ? "Movie" : "Movie"}
          </Link>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-700">
        {(["ALL", "MOVIE", "SERIES"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setTypeTab(tab)}
            className={`px-4 py-2 text-sm font-medium transition-colors relative ${
              typeTab === tab
                ? "text-red-400"
                : "text-slate-400 hover:text-slate-300"
            }`}
          >
            {tab === "ALL" ? "All" : tab === "MOVIE" ? "Movies" : "Series"}
            {typeTab === tab && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-500" />
            )}
          </button>
        ))}
      </div>

      {/* Random Pick result */}
      {randomPick && (
        <div className="bg-slate-800/60 border border-amber-600/30 rounded-xl p-4 flex items-center gap-4">
          <Shuffle size={20} className="text-amber-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-amber-400 font-medium mb-0.5">Random Pick</p>
            <p className="text-white font-semibold truncate">{randomPick.title}</p>
            {randomPick.year && <p className="text-slate-400 text-xs">{randomPick.year}</p>}
          </div>
          <div className="flex gap-2 shrink-0">
            <Link
              href={`/movies/${randomPick.id}`}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs rounded-lg transition-colors"
            >
              Detail
            </Link>
            <button
              onClick={() => setRandomPick(null)}
              className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs rounded-lg transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <SearchBar value={search} onChange={setSearch} placeholder="Search watchlist..." />

      <div className="flex flex-wrap gap-3 items-end">
        <div className="relative">
          <label className="text-xs text-slate-400 mb-1 block">Sort By</label>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as SortOption)}
            className="appearance-none bg-slate-800 border border-slate-700 rounded-lg text-white text-sm py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-red-500/50"
          >
            <option value="priority">Priority</option>
            <option value="newest">Newest Added</option>
            <option value="oldest">Oldest Added</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-slate-400 flex items-center gap-2">
            <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
            Loading watchlist...
          </div>
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-20">
          <ListTodo size={48} className="mx-auto text-slate-600 mb-4" />
          <h3 className="text-lg font-medium text-slate-400 mb-2">
            {search ? "No movies match your search" : "Watchlist is empty"}
          </h3>
          <p className="text-slate-500">
            {search ? "Try a different search term" : "Add movies to your watchlist to keep track of what you want to watch"}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} onToggleFavorite={handleToggleFavorite} />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(l) => { setLimit(l); setPage(1); }}
          />
        </>
      )}
    </div>
  );
}
