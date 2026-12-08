"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ActionLink as Link } from "@/components/ActionLink";
import { ImportModal } from "@/components/ImportModal";
import { useToast } from "@/components/Toast";
import { GenrePieChart } from "@/components/GenrePieChart";

import { MovieData, DashboardStats } from "@/lib/types";
import { MovieCard } from "@/components/MovieCard";
import {
  Film,
  Heart,
  ListTodo,
  CheckCircle2,
  Plus,
  ArrowRight,
  Upload,
} from "lucide-react";


function MovieSection({
  title,
  movies,
  viewAllHref,
  onToggle,
}: {
  title: string;
  movies: MovieData[];
  viewAllHref: string;
  onToggle: (id: string) => void;
}) {
  const section = useRef<HTMLElement>(null);
  const movieKey = JSON.stringify(movies.map((movie) => movie.id));
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(gsap.utils.toArray("[data-movie-enter]", section.current), {
      opacity: 0, y: 24, duration: 0.5, stagger: 0.065,
      ease: "power2.out", clearProps: "opacity,transform",
    });
  }, { scope: section, dependencies: [movieKey] });
  return (
    <section ref={section} hidden={movies.length === 0}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <Link
          href={viewAllHref}
          className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
        >
          View All <ArrowRight size={14} />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {movies.map((movie) => (
          <div key={movie.id} data-movie-enter>
            <MovieCard movie={movie} onToggleFavorite={onToggle} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentMovies, setRecentMovies] = useState<MovieData[]>([]);
  const [favoriteMovies, setFavoriteMovies] = useState<MovieData[]>([]);
  const [watchlistMovies, setWatchlistMovies] = useState<MovieData[]>([]);
  const [completedMovies, setCompletedMovies] = useState<MovieData[]>([]);
  const [loading, setLoading] = useState(true);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { addToast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, recentRes, favRes, watchRes, doneRes] =
        await Promise.all([
          fetch("/api/stats"),
          fetch("/api/movies?sort=newest"),
          fetch("/api/movies?favorites=true"),
          fetch("/api/movies?status=WATCHLIST&sort=newest"),
          fetch("/api/movies?status=DONE&sort=newest"),
        ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (recentRes.ok) setRecentMovies((await recentRes.json()).slice(0, 5));
      if (favRes.ok) setFavoriteMovies((await favRes.json()).slice(0, 5));
      if (watchRes.ok) setWatchlistMovies((await watchRes.json()).slice(0, 5));
      if (doneRes.ok) setCompletedMovies((await doneRes.json()).slice(0, 5));
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [fetchData]);

  const handleImportSuccess = useCallback(
    (imported: number, skipped: number) => {
      addToast(`${imported} film berhasil ditambahkan, ${skipped} di-skip`, "success");
      fetchData();
    },
    [addToast, fetchData]
  );

  useGSAP(() => {
    if (loading) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(gsap.utils.toArray("[data-stat-card]", root.current), {
      opacity: 0, y: 20, duration: 0.5, stagger: 0.07,
      ease: "power2.out", clearProps: "opacity,transform",
    });
    const numbers = gsap.utils.toArray("[data-stat-value]", root.current) as HTMLElement[];
    numbers.forEach((element: HTMLElement, index: number) => {
      const value = Number(element.dataset.statValue);
      const counter = { value: 0 };
      element.innerText = "0";
      gsap.to(counter, {
        value, duration: 1, delay: index * 0.07, ease: "power2.out",
        onUpdate: () => { element.innerText = String(Math.round(counter.value)); },
        onComplete: () => { element.innerText = String(value); },
      });
    });
  }, { scope: root, dependencies: [loading] });

  const handleToggleFavorite = async (id: string) => {
    const movie = [...recentMovies, ...favoriteMovies, ...watchlistMovies, ...completedMovies].find(
      (m) => m.id === id
    );
    if (!movie) return;

    const res = await fetch(`/api/movies/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFavorite: !movie.isFavorite }),
    });

    if (res.ok) {
      const updated = await res.json();
      const updateList = (list: MovieData[]) =>
        list.map((m) => (m.id === id ? { ...m, isFavorite: updated.isFavorite } : m));
      setRecentMovies(updateList);
      setFavoriteMovies(updateList);
      setWatchlistMovies(updateList);
      setCompletedMovies(updateList);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-slate-400 flex items-center gap-2">
          <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          Loading dashboard...
        </div>
      </div>
    );
  }

  const statCards = [
    { label: "Total Movies", value: stats?.totalMovies ?? 0, icon: Film, color: "text-red-400", bg: "bg-red-600/10 border-red-600/20" },
    { label: "Favorites",    value: stats?.totalFavorites ?? 0, icon: Heart, color: "text-pink-400", bg: "bg-pink-600/10 border-pink-600/20" },
    { label: "Watchlist",    value: stats?.totalWatchlist ?? 0, icon: ListTodo, color: "text-blue-400", bg: "bg-blue-600/10 border-blue-600/20" },
    { label: "Completed",    value: stats?.totalCompleted ?? 0, icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-600/10 border-emerald-600/20" },
  ];

  type QuickAction =
    | { label: string; href: string; icon: React.ElementType; color: string; onClick?: never }
    | { label: string; onClick: () => void; icon: React.ElementType; color: string; href?: never };

  const quickActions: QuickAction[] = [
    { label: "Add Movie", href: "/movies/new", icon: Plus, color: "bg-red-600 hover:bg-red-500" },
    { label: "View Library", href: "/movies", icon: Film, color: "bg-slate-700 hover:bg-slate-600" },
    { label: "Favorites", href: "/favorites", icon: Heart, color: "bg-slate-700 hover:bg-slate-600" },
    { label: "Watchlist", href: "/watchlist", icon: ListTodo, color: "bg-slate-700 hover:bg-slate-600" },
    { label: "Import", icon: Upload, color: "bg-slate-700 hover:bg-slate-600", onClick: () => setImportModalOpen(true) },
  ];

  return (
    <div ref={root} className="max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Welcome back</h1>
        <p className="text-slate-400">Here&apos;s your movie collection overview</p>
      </div>

      <GenrePieChart
        data={stats?.genreBreakdown ?? []}
        totalMovies={stats?.totalMovies ?? 0}
        totalWatchlist={stats?.totalWatchlist ?? 0}
        totalWatching={stats?.totalWatching ?? 0}
        totalCompleted={stats?.totalCompleted ?? 0}
        totalFavorites={stats?.totalFavorites ?? 0}
      />

      <div className="flex flex-wrap gap-3">
        {quickActions.map((action) =>
          action.href ? (
            <Link
              key={action.label}
              href={action.href}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors ${action.color}`}
            >
              <action.icon size={16} />
              {action.label}
            </Link>
          ) : (
            <button
              key={action.label}
              onClick={action.onClick}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors ${action.color}`}
            >
              <action.icon size={16} />
              {action.label}
            </button>
          )
        )}
      </div>

      <MovieSection
        title="Recently Added"
        movies={recentMovies}
        viewAllHref="/movies"
        onToggle={handleToggleFavorite}
      />

      <MovieSection
        title="My Favorites"
        movies={favoriteMovies}
        viewAllHref="/favorites"
        onToggle={handleToggleFavorite}
      />

      <MovieSection
        title="Watchlist"
        movies={watchlistMovies}
        viewAllHref="/watchlist"
        onToggle={handleToggleFavorite}
      />

      {recentMovies.length === 0 &&
        favoriteMovies.length === 0 &&
        watchlistMovies.length === 0 && (
          <div className="text-center py-16">
            <Film size={48} className="mx-auto text-slate-600 mb-4" />
            <h3 className="text-lg font-medium text-slate-400 mb-2">
              No movies yet
            </h3>
            <p className="text-slate-500 mb-4">
              Start building your movie collection
            </p>
            <Link
              href="/movies/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
            >
              <Plus size={16} />
              Add Your First Movie
            </Link>
          </div>
        )}

      <ImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImportSuccess={handleImportSuccess}
      />
    </div>
  );
}
