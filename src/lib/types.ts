import { MovieStatus, CategoryRating } from "@prisma/client";

export type { MovieStatus, CategoryRating };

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
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardStats {
  totalMovies: number;
  totalFavorites: number;
  totalWatchlist: number;
  totalWatching: number;
  totalCompleted: number;
}

export type SortOption =
  | "newest"
  | "oldest"
  | "highest_rating"
  | "lowest_rating"
  | "alphabetical";

export interface FilterOptions {
  status?: MovieStatus;
  genre?: string;
  year?: number;
  categoryRating?: CategoryRating;
  starRating?: number;
  search?: string;
}
