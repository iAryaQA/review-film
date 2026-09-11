"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, Menu, User, LogOut } from "lucide-react";

const TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/movies": "Movie Library",
  "/movies/new": "Add Movie",
  "/watchlist": "Watchlist",
  "/watching": "Watching",
  "/completed": "Completed",
  "/favorites": "Favorites",
};

function titleForPath(pathname: string): string {
  if (pathname.startsWith("/movies/")) {
    if (pathname.endsWith("/edit")) return "Edit Movie";
    if (pathname.endsWith("/new")) return "Add Movie";
    return "Movie Details";
  }
  return TITLES[pathname] ?? "CineTrack";
}

interface TopBarProps {
  onToggleSidebar: () => void;
}

export function TopBar({ onToggleSidebar }: TopBarProps) {
  const [search, setSearch] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/movies?search=${encodeURIComponent(search.trim())}`);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden text-slate-400 hover:text-white"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
        <h1 className="text-lg sm:text-xl font-bold text-white truncate">
          {titleForPath(pathname)}
        </h1>
      </div>

      <form onSubmit={handleSearch} className="relative hidden md:block mx-4">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search movies..."
          className="w-56 lg:w-72 pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
        />
      </form>

      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700">
          <div className="w-7 h-7 rounded-full bg-red-600/20 flex items-center justify-center">
            <User size={16} className="text-red-400" />
          </div>
          <span className="text-sm font-medium text-slate-300 hidden sm:block">
            Owner
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          aria-label="Logout"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline text-sm">Logout</span>
        </button>
      </div>
    </header>
  );
}