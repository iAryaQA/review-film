"use client";

import { useEffect, useState, useCallback } from "react";
import { MovieData, SortOption } from "@/lib/types";
import { CategoryRating } from "@prisma/client";
import { MovieCard } from "@/components/MovieCard";
import { SearchBar } from "@/components/SearchBar";
import { FilterBar } from "@/components/FilterBar";
import { CheckCircle2 } from "lucide-react";

export default function CompletedPage() {
  const [movies, setMovies] = useState<MovieData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryRating | "">("");
  const [starFilter, setStarFilter] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("newest");

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("status", "DONE");
      if (search) params.set("search", search);
      if (genreFilter) params.set("genre", genreFilter);
      if (yearFilter) params.set("year", yearFilter);
      if (categoryFilter) params.set("category", categoryFilter);
      if (starFilter) params.set("star", starFilter);
      params.set("sort", sortOption);

      const res = await fetch(`/api/movies?${params.toString()}`);
      if (res.ok) {
        setMovies(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch completed movies:", err);
    } finally {
      setLoading(false);
    }
  }, [search, genreFilter, yearFilter, categoryFilter, starFilter, sortOption]);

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
        <h1 className="text-2xl font-bold text-white">Completed</h1>
        <p className="text-slate-400 text-sm mt-1">Movies you&apos;ve finished watching</p>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search completed movies..." />

      <FilterBar
        genreFilter={genreFilter}
        yearFilter={yearFilter}
        categoryFilter={categoryFilter}
        starFilter={starFilter}
        sortOption={sortOption}
        onGenreChange={setGenreFilter}
        onYearChange={setYearFilter}
        onCategoryChange={setCategoryFilter}
        onStarChange={setStarFilter}
        onSortChange={setSortOption}
        showStatus={false}
      />

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-slate-400 flex items-center gap-2">
            <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
            Loading...
          </div>
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-20">
          <CheckCircle2 size={48} className="mx-auto text-slate-600 mb-4" />
          <h3 className="text-lg font-medium text-slate-400 mb-2">
            {search || genreFilter || categoryFilter || starFilter
              ? "No movies match your filters"
              : "No completed movies yet"}
          </h3>
          <p className="text-slate-500">
            {search || genreFilter || categoryFilter || starFilter
              ? "Try adjusting your filters"
              : "Movies you finish watching will appear here"}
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
