"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MovieData, SortOption } from "@/lib/types";
import { MovieStatus, CategoryRating } from "@prisma/client";
import { MovieCard } from "@/components/MovieCard";
import { SearchBar } from "@/components/SearchBar";
import { FilterBar } from "@/components/FilterBar";
import { Plus, Film } from "lucide-react";
import Link from "next/link";

export default function MoviesPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <MoviesContent />
    </Suspense>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="text-slate-400 flex items-center gap-2">
        <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
        Loading movies...
      </div>
    </div>
  );
}

function MoviesContent() {
  const searchParams = useSearchParams();
  const [movies, setMovies] = useState<MovieData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [statusFilter, setStatusFilter] = useState<MovieStatus | "">("");
  const [genreFilter, setGenreFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryRating | "">("");
  const [starFilter, setStarFilter] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("newest");

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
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
      console.error("Failed to fetch movies:", err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, genreFilter, yearFilter, categoryFilter, starFilter, sortOption]);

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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Movie Library</h1>
        <Link
          href="/movies/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={16} />
          Add Movie
        </Link>
      </div>

      <SearchBar value={search} onChange={setSearch} />

      <FilterBar
        statusFilter={statusFilter}
        genreFilter={genreFilter}
        yearFilter={yearFilter}
        categoryFilter={categoryFilter}
        starFilter={starFilter}
        sortOption={sortOption}
        onStatusChange={setStatusFilter}
        onGenreChange={setGenreFilter}
        onYearChange={setYearFilter}
        onCategoryChange={setCategoryFilter}
        onStarChange={setStarFilter}
        onSortChange={setSortOption}
      />

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-slate-400 flex items-center gap-2">
            <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
            Loading movies...
          </div>
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-20">
          <Film size={48} className="mx-auto text-slate-600 mb-4" />
          <h3 className="text-lg font-medium text-slate-400 mb-2">
            {search || statusFilter || genreFilter || categoryFilter || starFilter
              ? "No movies match your filters"
              : "No movies yet"}
          </h3>
          <p className="text-slate-500 mb-4">
            {search || statusFilter || genreFilter || categoryFilter || starFilter
              ? "Try adjusting your search or filters"
              : "Start adding movies to your collection"}
          </p>
          {!search && !statusFilter && !genreFilter && !categoryFilter && !starFilter && (
            <Link
              href="/movies/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
            >
              <Plus size={16} />
              Add Movie
            </Link>
          )}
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
