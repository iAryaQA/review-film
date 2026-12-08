"use client";

import { useEffect, useState, use, useRef } from "react";
import { useRouter } from "next/navigation";
import { MovieData, CategoryRating } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import { CategoryBadge } from "@/components/CategoryBadge";
import { StarRating, StarRatingDisplay } from "@/components/StarRating";
import { ConfirmModal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import { TypeBadge } from "@/components/TypeBadge";
import { parseGenres } from "@/lib/genres";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Heart,
  Clock,
  Calendar,
  User,
  Film,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function MovieDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { addToast } = useToast();
  const [movie, setMovie] = useState<MovieData | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [reviewDraft, setReviewDraft] = useState("");
  const [savingReview, setSavingReview] = useState(false);
  const [localStarRating, setLocalStarRating] = useState<number | null>(null);
  const [localCategoryRating, setLocalCategoryRating] =
    useState<CategoryRating | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  useEffect(() => {
    async function fetchMovie() {
      try {
        const res = await fetch(`/api/movies/${id}`);
        if (res.ok) {
          const movie = await res.json();
          setMovie(movie);
          setReviewDraft(movie.review || "");
          setLocalStarRating(movie.starRating || null);
          setLocalCategoryRating(movie.categoryRating || null);
        } else {
          addToast("Movie not found", "error");
          router.push("/movies");
        }
      } catch {
        addToast("Failed to load movie", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchMovie();
  }, [id, router, addToast]);

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/movies/${id}`, { method: "DELETE" });
      if (res.ok) {
        addToast("Movie deleted successfully");
        router.push("/movies");
      } else {
        addToast("Failed to delete movie", "error");
      }
    } catch {
      addToast("Failed to delete movie", "error");
    }
  };

  const handleToggleFavorite = async () => {
    // no redirect — stays on detail page
    if (!movie) return;
    try {
      const res = await fetch(`/api/movies/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavorite: !movie.isFavorite }),
      });
      if (res.ok) {
        const updated = await res.json();
        setMovie(updated);
        addToast(
          updated.isFavorite ? "Added to favorites" : "Removed from favorites"
        );
      }
    } catch {
      addToast("Failed to update favorite", "error");
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!movie) return;
    setStatusLoading(true);
    try {
      const res = await fetch(`/api/movies/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setMovie(updated);
        addToast(`Status changed to ${newStatus.toLowerCase()}`);
      }
    } catch {
      addToast("Failed to update status", "error");
    } finally {
      setStatusLoading(false);
    }
  };

  const handleRatingUpdate = (field: string, value: unknown) => {
    if (field === "starRating") {
      const next = value as number | null;
      setLocalStarRating((prev) => (prev === next ? null : next));
    } else if (field === "categoryRating") {
      setLocalCategoryRating(value as CategoryRating | null);
    }
  };

  const handleSaveReview = async () => {
    // sole place that redirects (Save Review only)
    if (!movie) return;
    setSavingReview(true);
    try {
      const res = await fetch(`/api/movies/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          starRating: localStarRating,
          categoryRating: localCategoryRating,
          review: reviewDraft,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setMovie(updated);
        setSavedFeedback(true);
        addToast("Review saved successfully");
        setTimeout(() => setSavedFeedback(false), 2000);
        redirectTimerRef.current = setTimeout(() => {
          if (window.history.length > 1) router.back();
          else router.push("/movies");
        }, 1200);
      } else {
        addToast("Failed to save review", "error");
      }
    } catch {
      addToast("Failed to save review", "error");
    } finally {
      setSavingReview(false);
    }
  };

  const isDirty =
    !!movie &&
    (localStarRating !== (movie!.starRating ?? null) ||
      localCategoryRating !== (movie!.categoryRating ?? null) ||
      reviewDraft !== (movie!.review ?? ""));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-slate-400 flex items-center gap-2">
          <Loader2 size={20} className="animate-spin" />
          Loading movie...
        </div>
      </div>
    );
  }

  if (!movie) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        href="/movies"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        Back to Library
      </Link>

      <div className="bg-slate-900/50 rounded-2xl border border-slate-800 overflow-hidden">
        <div className="md:flex md:items-start">
          <div className="md:w-72 shrink-0 flex flex-col">
            {movie.posterUrl ? (
              <div className="relative w-full h-96 md:h-auto md:aspect-[2/3]">
                <Image
                  src={movie.posterUrl}
                  alt={movie.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-full h-96 md:h-auto md:aspect-[2/3] bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                <Film size={64} className="text-slate-600" />
              </div>
            )}
            {movie.status === "DONE" && (
              <div className="hidden md:block border-t border-slate-800 mt-4 pt-4 mx-0 px-4 pb-4 space-y-3">
                <label className="text-xs text-slate-500 uppercase tracking-wider block">
                  Personal Review
                </label>
                <textarea
                  value={reviewDraft}
                  onChange={(e) => setReviewDraft(e.target.value)}
                  className="w-full px-3 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors resize-none min-h-[160px] h-[180px] text-sm leading-relaxed"
                  rows={6}
                  placeholder="Write your personal review..."
                />
                <button
                  onClick={handleSaveReview}
                  disabled={!isDirty || savingReview}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
                >
                  {savingReview ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : null}
                  {savedFeedback ? "Saved" : "Save Review"}
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 p-6 md:p-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                  {movie.title}
                </h1>
                <div className="flex items-center gap-3 flex-wrap">
                  {movie.type && <TypeBadge type={movie.type} />}
                  <StatusBadge status={movie.status} />
                  {movie.isFavorite && (
                    <span className="inline-flex items-center gap-1 text-sm text-pink-400">
                      <Heart size={14} className="fill-pink-400" />
                      Favorite
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-slate-400 mb-6">
              {movie.year && (
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} />
                  {movie.year}
                </span>
              )}
              {movie.director && (
                <span className="flex items-center gap-1.5">
                  <User size={14} />
                  {movie.director}
                </span>
              )}
              {movie.type === "SERIES" && (movie.totalSeasons || movie.totalEpisodes) && (
                <span className="flex items-center gap-1.5">
                  📺
                  {[
                    movie.totalSeasons ? `${movie.totalSeasons} season${movie.totalSeasons > 1 ? 's' : ''}` : null,
                    movie.totalEpisodes ? `${movie.totalEpisodes} episode${movie.totalEpisodes > 1 ? 's' : ''}` : null
                  ].filter(Boolean).join(' · ')}
                </span>
              )}
              {movie.duration && (
                <span className="flex items-center gap-1.5">
                  <Clock size={14} />
                  {movie.duration} min{movie.type === "SERIES" ? "/ep" : ""}
                </span>
              )}
            </div>

            {(() => {
              const genres = parseGenres(movie.genre);
              return genres.length ? (
                <div className="mb-4">
                  <span className="text-xs text-slate-500 uppercase tracking-wider">Genres</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {genres.map((g) => (
                      <span key={g} className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-full text-xs text-slate-300">{g}</span>
                    ))}
                  </div>
                </div>
              ) : null;
            })()}

            {movie.description && (
              <div className="mb-6">
                <span className="text-xs text-slate-500 uppercase tracking-wider">
                  Description
                </span>
                <p className="text-slate-300 mt-1 leading-relaxed">
                  {movie.description}
                </p>
              </div>
            )}

            {movie.status === "DONE" && (
              <>
                {/* Desktop: stars + category in right column */}
                <div className="hidden md:block border-t border-slate-800 pt-6 mt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-white">
                    Rating & Review
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-500 uppercase tracking-wider block mb-2">
                        Star Rating
                      </label>
                      <StarRating
                        rating={localStarRating}
                        onChange={(rating) =>
                          handleRatingUpdate("starRating", rating)
                        }
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500 uppercase tracking-wider block mb-2">
                        Category
                      </label>
                      <div className="flex gap-2 flex-wrap">
                        {(["JELEK", "B_AJA", "BAGUS", "PEAK"] as const).map(
                          (cat) => (
                            <button
                              key={cat}
                              onClick={() =>
                                handleRatingUpdate(
                                  "categoryRating",
                                  localCategoryRating === cat ? null : cat
                                )
                              }
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                localCategoryRating === cat
                                  ? "bg-red-600 text-white"
                                  : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                              }`}
                            >
                              {cat === "B_AJA" ? "B aja" : cat}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {(localStarRating || localCategoryRating) && (
                    <div className="flex items-center gap-3 pt-1">
                      {localStarRating && (
                        <StarRatingDisplay
                          rating={localStarRating}
                          size={20}
                        />
                      )}
                      {localCategoryRating && (
                        <CategoryBadge category={localCategoryRating} />
                      )}
                    </div>
                  )}
                </div>

                {/* Mobile: stacked single column */}
                <div className="md:hidden border-t border-slate-800 pt-6 mt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-white">
                    Rating & Review
                  </h3>

                  <div>
                    <label className="text-xs text-slate-500 uppercase tracking-wider block mb-2">
                      Star Rating
                    </label>
                    <StarRating
                      rating={localStarRating}
                      onChange={(rating) =>
                        handleRatingUpdate("starRating", rating)
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase tracking-wider block mb-2">
                      Category
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {(["JELEK", "B_AJA", "BAGUS", "PEAK"] as const).map(
                        (cat) => (
                          <button
                            key={cat}
                            onClick={() =>
                              handleRatingUpdate(
                                "categoryRating",
                                localCategoryRating === cat ? null : cat
                              )
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                              localCategoryRating === cat
                                ? "bg-red-600 text-white"
                                : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                            }`}
                          >
                            {cat === "B_AJA" ? "B aja" : cat}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-500 uppercase tracking-wider block mb-2">
                      Personal Review
                    </label>
                    <textarea
                      value={reviewDraft}
                      onChange={(e) => setReviewDraft(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors resize-none"
                      rows={4}
                      placeholder="Write your personal review..."
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleSaveReview}
                      disabled={!isDirty || savingReview}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
                    >
                      {savingReview ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : null}
                      {savedFeedback ? "Saved" : "Save Review"}
                    </button>

                    {(localStarRating || localCategoryRating) && (
                      <div className="flex items-center gap-3">
                        {localStarRating && (
                          <StarRatingDisplay
                            rating={localStarRating}
                            size={20}
                          />
                        )}
                        {localCategoryRating && (
                          <CategoryBadge category={localCategoryRating} />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            <div className="border-t border-slate-800 pt-6 mt-6 space-y-4">
              <h3 className="text-lg font-semibold text-white">Actions</h3>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleToggleFavorite}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    movie.isFavorite
                      ? "bg-pink-600/20 text-pink-400 border border-pink-600/30 hover:bg-pink-600/30"
                      : "bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700"
                  }`}
                >
                  <Heart
                    size={16}
                    className={movie.isFavorite ? "fill-pink-400" : ""}
                  />
                  {movie.isFavorite ? "Favorited" : "Add to Favorites"}
                </button>

                {movie.status !== "DONE" && (
                  <button
                    onClick={() =>
                      handleStatusChange(
                        movie.status === "WATCHLIST" ? "WATCHING" : "DONE"
                      )
                    }
                    disabled={statusLoading}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                  >
                    {statusLoading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : null}
                    {movie.status === "WATCHLIST"
                      ? "Start Watching"
                      : "Mark as Done"}
                  </button>
                )}

                <Link
                  href={`/movies/${id}/edit`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-lg transition-colors border border-slate-700"
                >
                  <Edit size={16} />
                  Edit
                </Link>

                <button
                  onClick={() => setDeleteModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 text-sm font-medium rounded-lg transition-colors border border-red-600/20"
                >
                  <Trash2 size={16} />
                  Delete
                </button>

                <button
                  onClick={() => router.replace("/movies")}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-lg transition-colors border border-slate-700"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Movie"
        message={`Are you sure you want to delete "${movie.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
