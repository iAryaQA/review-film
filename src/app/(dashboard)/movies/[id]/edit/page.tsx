"use client";

import { useEffect, useState, use, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MovieStatus } from "@prisma/client";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { GenreMultiSelect } from "@/components/GenreMultiSelect";
import { parseGenres, serializeGenres } from "@/lib/genres";
import { useToast } from "@/components/Toast";
import { TmdbTitleInput, type TmdbAutofillData } from "@/components/TmdbTitleInput";

function EditMovieForm({ id }: { id: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const backHref = from === "library" ? "/movies" : `/movies/${id}`;
  const backLabel = from === "library" ? "Back to Library" : "Back to Movie";
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    contentType: "MOVIE" as "MOVIE" | "SERIES",
    totalSeasons: "",
    totalEpisodes: "",
  });

  useEffect(() => {
    async function fetchMovie() {
      try {
        const res = await fetch(`/api/movies/${id}`);
        if (res.ok) {
          const movie = await res.json();
          setForm({
            title: movie.title || "",
            year: movie.year?.toString() || "",
            posterUrl: movie.posterUrl || "",
            description: movie.description || "",
            genres: parseGenres(movie.genre),
            director: movie.director || "",
            duration: movie.duration?.toString() || "",
            status: movie.status,
            isFavorite: movie.isFavorite,
            priority: movie.priority || "",
            contentType: movie.type || "MOVIE",
            totalSeasons: movie.totalSeasons?.toString() || "",
            totalEpisodes: movie.totalEpisodes?.toString() || "",
          });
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

  const handleAutofill = (data: TmdbAutofillData) => {
    setForm((prev) => ({
      ...prev,
      // title always updates (user searched for it)
      title: data.title,
      year: prev.year || (data.year ?? ""),
      posterUrl: prev.posterUrl || (data.posterUrl ?? ""),
      description: prev.description || (data.description ?? ""),
      genres: prev.genres.length > 0 ? prev.genres : data.genres,
      director: prev.director || (data.director ?? ""),
      duration: prev.duration || (data.duration != null ? String(data.duration) : ""),
      contentType: data.contentType,
      totalSeasons: prev.totalSeasons || (data.totalSeasons != null ? String(data.totalSeasons) : ""),
      totalEpisodes: prev.totalEpisodes || (data.totalEpisodes != null ? String(data.totalEpisodes) : ""),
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

    setSaving(true);

    try {
      const res = await fetch(`/api/movies/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          year: form.year,
          posterUrl: form.posterUrl,
          description: form.description,
          genre: serializeGenres(form.genres),
          director: form.director,
          duration: form.duration,
          status: form.status,
          isFavorite: form.isFavorite,
          priority: form.priority || null,
          type: form.contentType,
          totalSeasons: form.totalSeasons ? parseInt(form.totalSeasons) : null,
          totalEpisodes: form.totalEpisodes ? parseInt(form.totalEpisodes) : null,
        }),
      });

      if (res.ok) {
        addToast("Movie updated successfully");
        setTimeout(() => router.push(backHref), 1200);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to update movie");
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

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

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        {backLabel}
      </Link>

      <h1 className="text-2xl font-bold text-white mb-6">
        Edit {form.contentType === "SERIES" ? "Series" : "Movie"}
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
              mode="edit"
              required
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
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">Poster URL</label>
            <input
              type="url"
              value={form.posterUrl}
              onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors resize-none"
              rows={3}
            />
          </div>
        </div>

        <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Status & Favorite</h2>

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
            disabled={saving}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 disabled:bg-red-600/50 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </button>
          <Link
            href={backHref}
            className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function EditMoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]"><div className="text-slate-400">Loading...</div></div>}>
      <EditMovieForm id={id} />
    </Suspense>
  );
}
