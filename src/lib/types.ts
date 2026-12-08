import { MovieStatus, CategoryRating, WatchPriority, ContentType } from "@prisma/client";

export type { MovieStatus, CategoryRating, WatchPriority, ContentType };

export interface MovieData {
  id: string;
  title: string;
  year: number | null;
  posterUrl: string | null;
  description: string | null;
  genre: string | null;
  director: string | null;
  duration: number | null;
  status: MovieStatus;
  isFavorite: boolean;
  starRating: number | null;
  categoryRating: CategoryRating | null;
  review: string | null;
  type: ContentType;
  totalSeasons: number | null;
  totalEpisodes: number | null;
  priority: WatchPriority | null;
  collectionId: string | null;
  collectionOrder: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionData {
  id: string;
  name: string;
  coverMovieId: string | null;
  coverMovie?: { posterUrl: string | null; title: string } | null;
  movies?: MovieData[];
  _count?: { movies: number };
  createdAt: string;
  updatedAt: string;
}

export interface GenreCount {
  genre: string;
  count: number;
}

export interface DashboardStats {
  totalMovies: number;
  totalFavorites: number;
  totalWatchlist: number;
  totalWatching: number;
  totalCompleted: number;
  genreBreakdown: GenreCount[];
}

export type SortOption =
  | "newest"
  | "oldest"
  | "highest_rating"
  | "lowest_rating"
  | "alphabetical"
  | "priority";

export interface FilterOptions {
  status?: MovieStatus;
  genres?: string[];
  year?: number;
  categoryRating?: CategoryRating;
  starRating?: number;
  search?: string;
}
