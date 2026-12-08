"use client";

import { useCallback, useEffect, useState, use } from "react";
import { CollectionData, MovieData } from "@/lib/types";
import { MovieCard } from "@/components/MovieCard";
import { ConfirmModal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Plus, Trash2, Film, ArrowUp, ArrowDown,
  X, Search, Image as ImageIcon
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function CollectionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { addToast } = useToast();

  const [collection, setCollection]   = useState<CollectionData | null>(null);
  const [loading, setLoading]         = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [addMovieOpen, setAddMovieOpen] = useState(false);
  const [allMovies, setAllMovies]     = useState<MovieData[]>([]);
  const [movieSearch, setMovieSearch] = useState("");
  const [adding, setAdding]           = useState<string | null>(null);

  const fetchCollection = useCallback(async () => {
    try {
      const res = await fetch(`/api/collections/${id}`);
      if (res.ok) setCollection(await res.json());
      else { addToast("Collection not found", "error"); router.push("/collections"); }
    } catch {
      addToast("Failed to load collection", "error");
    } finally {
      setLoading(false);
    }
  }, [id, router, addToast]);

  useEffect(() => { fetchCollection(); }, [fetchCollection]);

  const fetchAllMovies = useCallback(async () => {
    const res = await fetch("/api/movies?sort=alphabetical");
    if (res.ok) setAllMovies(await res.json());
  }, []);

  useEffect(() => {
    if (addMovieOpen) fetchAllMovies();
  }, [addMovieOpen, fetchAllMovies]);

  const handleAddMovie = async (movieId: string) => {
    setAdding(movieId);
    try {
      const res = await fetch(`/api/collections/${id}/movies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId, action: "add" }),
      });
      if (res.ok) {
        addToast("Film ditambahkan ke collection");
        fetchCollection();
      } else {
        const data = await res.json();
        addToast(data.error || "Gagal menambahkan film", "error");
      }
    } catch {
      addToast("Gagal menambahkan film", "error");
    } finally {
      setAdding(null);
    }
  };

  const handleRemoveMovie = async (movieId: string) => {
    try {
      const res = await fetch(`/api/collections/${id}/movies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId, action: "remove" }),
      });
      if (res.ok) {
        addToast("Film dihapus dari collection");
        fetchCollection();
      }
    } catch {
      addToast("Gagal menghapus film", "error");
    }
  };

  const handleReorder = async (movieId: string, direction: "up" | "down") => {
    if (!collection?.movies) return;
    const movies = [...collection.movies];
    const idx = movies.findIndex((m) => m.id === movieId);
    if (direction === "up" && idx === 0) return;
    if (direction === "down" && idx === movies.length - 1) return;

    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    [movies[idx], movies[swapIdx]] = [movies[swapIdx], movies[idx]];

    // Optimistic update
    setCollection((prev) => prev ? { ...prev, movies } : prev);

    await fetch(`/api/collections/${id}/movies`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: movies.map((m) => m.id) }),
    });
  };

  const handleSetCover = async (movieId: string) => {
    const res = await fetch(`/api/collections/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coverMovieId: movieId }),
    });
    if (res.ok) {
      addToast("Cover diperbarui");
      fetchCollection();
    }
  };

  const handleDelete = async () => {
    const res = await fetch(`/api/collections/${id}`, { method: "DELETE" });
    if (res.ok) {
      addToast("Collection dihapus");
      router.push("/collections");
    } else {
      addToast("Gagal menghapus collection", "error");
    }
  };

  const handleToggleFavorite = async (movieId: string) => {
    const movie = collection?.movies?.find((m) => m.id === movieId);
    if (!movie) return;
    const res = await fetch(`/api/movies/${movieId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFavorite: !movie.isFavorite }),
    });
    if (res.ok) {
      const updated = await res.json();
      setCollection((prev) =>
        prev ? {
          ...prev,
          movies: prev.movies?.map((m) => m.id === movieId ? { ...m, isFavorite: updated.isFavorite } : m),
        } : prev
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-slate-400 flex items-center gap-2">
          <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          Loading...
        </div>
      </div>
    );
  }

  if (!collection) return null;

  const movies = collection.movies ?? [];
  const inCollectionIds = new Set(movies.map((m) => m.id));
  const filteredAll = allMovies.filter(
    (m) =>
      !inCollectionIds.has(m.id) &&
      m.title.toLowerCase().includes(movieSearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-3"
          >
            <ArrowLeft size={16} />
            Back to Collections
          </Link>
          <h1 className="text-2xl font-bold text-white">{collection.name}</h1>
          <p className="text-slate-400 text-sm mt-1">{movies.length} film</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setAddMovieOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus size={16} />
            Add Film
          </button>
          <button
            onClick={() => setDeleteModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-red-400 text-sm font-medium rounded-lg transition-colors"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>

      {/* Movies grid */}
      {movies.length === 0 ? (
        <div className="text-center py-20">
          <Film size={48} className="mx-auto text-slate-600 mb-4" />
          <h3 className="text-lg font-medium text-slate-400 mb-2">Collection masih kosong</h3>
          <p className="text-slate-500 mb-4">Tambahkan film ke collection ini</p>
          <button
            onClick={() => setAddMovieOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
          >
            <Plus size={16} /> Add Film
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {movies.map((movie, idx) => (
            <div
              key={movie.id}
              className="flex items-center gap-3 bg-slate-800/50 border border-slate-700/50 rounded-xl p-3 hover:border-slate-600 transition-colors"
            >
              {/* Reorder */}
              <div className="flex flex-col gap-1 shrink-0">
                <button
                  onClick={() => handleReorder(movie.id, "up")}
                  disabled={idx === 0}
                  className="p-1 rounded hover:bg-slate-700 disabled:opacity-30 transition-colors"
                >
                  <ArrowUp size={14} className="text-slate-400" />
                </button>
                <button
                  onClick={() => handleReorder(movie.id, "down")}
                  disabled={idx === movies.length - 1}
                  className="p-1 rounded hover:bg-slate-700 disabled:opacity-30 transition-colors"
                >
                  <ArrowDown size={14} className="text-slate-400" />
                </button>
              </div>

              {/* Poster thumbnail */}
              <div className="w-10 h-14 relative shrink-0 rounded overflow-hidden bg-slate-900">
                {movie.posterUrl ? (
                  <Image src={movie.posterUrl} alt={movie.title} fill unoptimized className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Film size={16} className="text-slate-600" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <Link href={`/movies/${movie.id}`} className="text-white font-medium text-sm hover:text-red-400 transition-colors line-clamp-1">
                  {movie.title}
                </Link>
                {movie.year && <p className="text-slate-400 text-xs">{movie.year}</p>}
              </div>

              {/* Set cover + remove */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleSetCover(movie.id)}
                  title="Set as cover"
                  className={`p-1.5 rounded-lg transition-colors ${
                    collection.coverMovieId === movie.id
                      ? "bg-amber-600/20 text-amber-400"
                      : "hover:bg-slate-700 text-slate-500 hover:text-slate-300"
                  }`}
                >
                  <ImageIcon size={14} />
                </button>
                <button
                  onClick={() => handleRemoveMovie(movie.id)}
                  className="p-1.5 rounded-lg hover:bg-red-600/20 text-slate-500 hover:text-red-400 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Film Modal */}
      {addMovieOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setAddMovieOpen(false)} />
          <div className="relative bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-6 w-full max-w-lg mx-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <h3 className="text-lg font-semibold text-white">Tambah Film</h3>
              <button onClick={() => setAddMovieOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="relative shrink-0 mb-3">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                autoFocus
                type="text"
                value={movieSearch}
                onChange={(e) => setMovieSearch(e.target.value)}
                placeholder="Cari film..."
                className="w-full pl-9 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 text-sm"
              />
            </div>
            <div className="overflow-y-auto flex-1 space-y-1">
              {filteredAll.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-8">
                  {movieSearch ? "Tidak ada film yang cocok" : "Semua film sudah masuk collection"}
                </p>
              ) : (
                filteredAll.map((movie) => (
                  <div key={movie.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-700/50 transition-colors">
                    <div className="w-8 h-11 relative shrink-0 rounded overflow-hidden bg-slate-900">
                      {movie.posterUrl ? (
                        <Image src={movie.posterUrl} alt={movie.title} fill unoptimized className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Film size={12} className="text-slate-600" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium line-clamp-1">{movie.title}</p>
                      {movie.year && <p className="text-slate-400 text-xs">{movie.year}</p>}
                    </div>
                    <button
                      onClick={() => handleAddMovie(movie.id)}
                      disabled={adding === movie.id}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs rounded-lg transition-colors shrink-0"
                    >
                      {adding === movie.id ? "Adding..." : "Add"}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Hapus Collection"
        message={`Hapus "${collection.name}"? Film-film di dalamnya tidak akan ikut terhapus.`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
