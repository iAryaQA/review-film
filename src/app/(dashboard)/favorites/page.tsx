"use client";

import { useEffect, useState, useCallback } from "react";
import { MovieData, SortOption } from "@/lib/types";
import { CategoryRating } from "@prisma/client";
import { MovieCard } from "@/components/MovieCard";
import { SearchBar } from "@/components/SearchBar";
import { FilterBar } from "@/components/FilterBar";
import { useToast } from "@/components/Toast";
import { Heart } from "lucide-react";
import { Pagination } from "@/components/Pagination";

export default function FavoritesPage() {
  const { addToast } = useToast();
  const [movies, setMovies] = useState<MovieData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryRating | "">("");
  const [starFilter, setStarFilter] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [page, setPage]             = useState(1);
  const [limit, setLimit]           = useState(10);
  const [total, setTotal]           = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("favorites", "true");
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
      if (categoryFilter) params.set("category", categoryFilter);
      if (starFilter) params.set("star", starFilter);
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
      console.error("Failed to fetch favorites:", err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter, starFilter, sortOption, page, limit]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, categoryFilter, starFilter, sortOption]);

  useEffect(() => {
    const debounce = setTimeout(fetchMovies, 300);
    return () => clearTimeout(debounce);
  }, [fetchMovies]);

  const handleToggleFavorite = async (id: string) => {
    const movie = movies.find((m) => m.id === id);
    if (!movie) return;
    // optimistic: remove immediately, no redirect
    const prev = movies;
    setMovies((p) => p.filter((m) => m.id !== id));
    try {
      const res = await fetch(`/api/movies/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavorite: false }),
      });
      if (!res.ok) throw new Error();
      addToast("Removed from favorites");
    } catch {
      setMovies(prev);
      addToast("Failed to update favorite", "error");
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Favorites</h1>
        <p className="text-slate-400 text-sm mt-1">Your favorite movies</p>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search favorites..." />

      <FilterBar
        statusFilter={statusFilter as "" | undefined}
        categoryFilter={categoryFilter}
        starFilter={starFilter}
        sortOption={sortOption}
        onStatusChange={setStatusFilter}
        onCategoryChange={setCategoryFilter}
        onStarChange={setStarFilter}
        onSortChange={setSortOption}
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
          <Heart size={48} className="mx-auto text-slate-600 mb-4" />
          <h3 className="text-lg font-medium text-slate-400 mb-2">
            {search || statusFilter || categoryFilter || starFilter
              ? "No movies match your filters"
              : "No favorites yet"}
          </h3>
          <p className="text-slate-500">
            {search || statusFilter || categoryFilter || starFilter
              ? "Try adjusting your filters"
              : "Movies you favorite will appear here"}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onToggleFavorite={handleToggleFavorite}
              />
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