"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MovieStatus } from "@prisma/client";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { GenreMultiSelect } from "@/components/GenreMultiSelect";
import { serializeGenres } from "@/lib/genres";

export default function NewMoviePage() {
  const router = useRouter();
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
  });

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
      const { genres, ...rest } = form;
      const res = await fetch("/api/movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...rest, genre: serializeGenres(genres) }),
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

      <h1 className="text-2xl font-bold text-white mb-6">Add New Movie</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Movie Information</h2>

          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
              placeholder="Movie title"
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">
                Year
              </label>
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
                Duration (minutes)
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

          <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">
                Genres <span className="text-red-400">*</span>
              </label>
              <GenreMultiSelect value={form.genres} onChange={(v) => setForm({ ...form, genres: v })} />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">
                Director
              </label>
              <input
                type="text"
                value={form.director}
                onChange={(e) => setForm({ ...form, director: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                placeholder="e.g. Christopher Nolan"
              />
            </div>

          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">
              Poster URL
            </label>
            <input
              type="url"
              value={form.posterUrl}
              onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
              placeholder="https://example.com/poster.jpg"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors resize-none"
              rows={3}
              placeholder="Brief description of the movie"
            />
          </div>
        </div>

        <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Status</h2>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as MovieStatus })
                }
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
                  onChange={(e) =>
                    setForm({ ...form, isFavorite: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-red-500 focus:ring-red-500/50"
                />
                <span className="text-sm text-slate-300">Favorite</span>
              </label>
            </div>
          </div>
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
              "Add Movie"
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
