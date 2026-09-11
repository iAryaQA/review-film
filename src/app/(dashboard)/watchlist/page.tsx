"use client";

import { useEffect, useState, useCallback } from "react";
import { MovieData, SortOption } from "@/lib/types";
import { MovieCard } from "@/components/MovieCard";
import { SearchBar } from "@/components/SearchBar";
import { ListTodo } from "lucide-react";

export default function WatchlistPage() {
  const [movies, setMovies] = useState<MovieData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("newest");

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("status", "WATCHLIST");
      if (search) params.set("search", search);
      params.set("sort", sortOption);

      const res = await fetch(`/api/movies?${params.toString()}`);
      if (res.ok) {
        setMovies(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch watchlist:", err);
    } finally {
      setLoading(false);
    }
  }, [search, sortOption]);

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
      setMovies((prev) =>
        prev.map((m) => (m.id === id ? { ...m, isFavorite: updated.isFavorite } : m))
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Watchlist</h1>
        <p className="text-slate-400 text-sm mt-1">Movies you want to watch</p>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search watchlist..." />

      <div className="flex flex-wrap gap-3 items-end">
        <div className="relative">
          <label className="text-xs text-slate-400 mb-1 block">Sort By</label>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as SortOption)}
            className="appearance-none bg-slate-800 border border-slate-700 rounded-lg text-white text-sm py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-red-500/50"
          >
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
            {search
              ? "Try a different search term"
              : "Add movies to your watchlist to keep track of what you want to watch"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
