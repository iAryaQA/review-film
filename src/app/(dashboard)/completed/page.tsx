"use client";

import { useEffect, useState, useCallback } from "react";
import { MovieData, SortOption } from "@/lib/types";
import { CategoryRating } from "@prisma/client";
import { MovieCard } from "@/components/MovieCard";
import { SearchBar } from "@/components/SearchBar";
import { FilterBar } from "@/components/FilterBar";
import { CheckCircle2 } from "lucide-react";
import { Pagination } from "@/components/Pagination";

export default function CompletedPage() {
  const [movies, setMovies] = useState<MovieData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState<string[]>([]);
  const [yearFilter, setYearFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryRating | "">("");
  const [starFilter, setStarFilter] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [typeTab, setTypeTab] = useState<"ALL" | "MOVIE" | "SERIES">("ALL");
  const [page, setPage]             = useState(1);
  const [limit, setLimit]           = useState(25);
  const [total, setTotal]           = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("status", "DONE");
      if (search) params.set("search", search);
      if (genreFilter.length) params.set("genres", genreFilter.join(","));
      if (yearFilter) params.set("year", yearFilter);
      if (categoryFilter) params.set("category", categoryFilter);
      if (starFilter) params.set("star", starFilter);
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
      console.error("Failed to fetch completed movies:", err);
    } finally {
      setLoading(false);
    }
  }, [search, genreFilter, yearFilter, categoryFilter, starFilter, sortOption, typeTab, page, limit]);

  useEffect(() => {
    setPage(1);
  }, [search, genreFilter, yearFilter, categoryFilter, starFilter, sortOption, typeTab]);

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
