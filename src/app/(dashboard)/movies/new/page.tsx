"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MovieStatus } from "@prisma/client";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { GenreMultiSelect } from "@/components/GenreMultiSelect";
import { serializeGenres } from "@/lib/genres";
import { TmdbTitleInput, type TmdbAutofillData } from "@/components/TmdbTitleInput";

function NewMovieForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    year: "",
    posterUrl: "",
    description: "",
    genres: [] as string[],
    director: "",
    duration: "",
    status: "WATCHLIST" as MovieStatus,
    isFavorite: false,
    priority: "" as string,
    contentType: (searchParams.get("type") === "series" ? "SERIES" : "MOVIE") as "MOVIE" | "SERIES",
    totalSeasons: "",
    totalEpisodes: "",
  });

  const handleAutofill = (data: TmdbAutofillData) => {
    setForm((prev) => ({
      ...prev,
      title: data.title,
      year: data.year ?? prev.year,
      posterUrl: data.posterUrl ?? prev.posterUrl,
      description: data.description ?? prev.description,
      genres: data.genres.length > 0 ? data.genres : prev.genres,
      director: data.director ?? prev.director,
      duration: data.duration != null ? String(data.duration) : prev.duration,
      contentType: data.contentType,
      totalSeasons: data.totalSeasons != null ? String(data.totalSeasons) : prev.totalSeasons,
      totalEpisodes: data.totalEpisodes != null ? String(data.totalEpisodes) : prev.totalEpisodes,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }

    if (!form.genres.length) {
      setError("Select at least 1 genre");
      return;
    }

    if (form.year && (parseInt(form.year) < 1800 || parseInt(form.year) > 2100)) {
      setError("Please enter a valid year");
      return;
    }

    if (form.duration && parseInt(form.duration) < 0) {
      setError("Duration must be a positive number");
      return;
    }

    setLoading(true);

    try {
      const { genres, contentType, totalSeasons, totalEpisodes, ...rest } = form;
      const res = await fetch("/api/movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...rest,
          genre: serializeGenres(genres),
          priority: rest.priority || null,
          type: contentType,
          totalSeasons: totalSeasons ? parseInt(totalSeasons) : null,
          totalEpisodes: totalEpisodes ? parseInt(totalEpisodes) : null,
        }),
      });

      if (res.ok) {
        const movie = await res.json();
        router.push(`/movies/${movie.id}`);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to create movie");
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href="/movies"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        Back to Library
      </Link>

      <h1 className="text-2xl font-bold text-white mb-6">
        Add New {form.contentType === "SERIES" ? "Series" : "Movie"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">
            {form.contentType === "SERIES" ? "Series" : "Movie"} Information
          </h2>

          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">Type</label>
            <div className="grid grid-cols-2 gap-3">
              {(["MOVIE", "SERIES"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm({ ...form, contentType: t, totalSeasons: "", totalEpisodes: "" })}
                  className={`py-2.5 rounded-lg text-sm font-medium border transition-colors ${
                    form.contentType === t
                      ? t === "SERIES"
                        ? "bg-violet-600/20 border-violet-500 text-violet-300"
                        : "bg-red-600/20 border-red-500 text-red-300"
                      : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
                  }`}
                >
                  {t === "MOVIE" ? "🎬 Movie" : "📺 Series"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">
              Title <span className="text-red-400">*</span>
            </label>
            <TmdbTitleInput
              value={form.title}
              contentType={form.contentType}
              onChange={(v) => setForm({ ...form, title: v })}
              onAutofill={handleAutofill}
              mode="new"
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">Year</label>
              <input
                type="number"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                placeholder="e.g. 2024"
                min="1800"
                max="2100"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">
                {form.contentType === "SERIES" ? "Ep. Duration (min)" : "Duration (min)"}
              </label>
              <input
                type="number"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                placeholder="e.g. 120"
                min="0"
              />
            </div>
          </div>

          {form.contentType === "SERIES" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-300 mb-1.5 block">Total Seasons</label>
                <input
                  type="number"
                  value={form.totalSeasons}
                  onChange={(e) => setForm({ ...form, totalSeasons: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                  placeholder="e.g. 3"
                  min="1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300 mb-1.5 block">Total Episodes</label>
                <input
                  type="number"
                  value={form.totalEpisodes}
                  onChange={(e) => setForm({ ...form, totalEpisodes: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                  placeholder="e.g. 24"
                  min="1"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">
              Genres <span className="text-red-400">*</span>
            </label>
            <GenreMultiSelect value={form.genres} onChange={(v) => setForm({ ...form, genres: v })} />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">Director</label>
            <input
              type="text"
              value={form.director}
              onChange={(e) => setForm({ ...form, director: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
              placeholder="e.g. Christopher Nolan"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">Poster URL</label>
            <input
              type="url"
              value={form.posterUrl}
              onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
              placeholder="https://example.com/poster.jpg"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors resize-none"
              rows={3}
              placeholder={`Brief description of the ${form.contentType === "SERIES" ? "series" : "movie"}`}
            />
          </div>
        </div>

        <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Status</h2>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as MovieStatus })}
                className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-colors"
              >
                <option value="WATCHLIST">Watchlist</option>
                <option value="WATCHING">Watching</option>
                <option value="DONE">Done</option>
              </select>
            </div>
            <div className="pt-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFavorite}
                  onChange={(e) => setForm({ ...form, isFavorite: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-red-500 focus:ring-red-500/50"
                />
                <span className="text-sm text-slate-300">Favorite</span>
              </label>
            </div>
          </div>

          {form.status === "WATCHLIST" && (
            <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-colors"
              >
                <option value="">None</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-600/10 border border-red-600/20 rounded-lg px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 disabled:bg-red-600/50 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Adding...
              </>
            ) : (
              `Add ${form.contentType === "SERIES" ? "Series" : "Movie"}`
            )}
          </button>
          <Link
            href="/movies"
            className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function NewMoviePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]"><div className="text-slate-400">Loading...</div></div>}>
      <NewMovieForm />
    </Suspense>
  );
}
