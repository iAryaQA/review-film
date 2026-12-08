import { MovieStatus, CategoryRating, WatchPriority, ContentType } from "@prisma/client";
import { GENRE_OPTIONS } from "./genres";

const GENRE_SET = new Set<string>(GENRE_OPTIONS);

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

const STATUSES = new Set<string>(Object.values(MovieStatus));
const CATEGORIES = new Set<string>(Object.values(CategoryRating));
const PRIORITIES = new Set<string>(Object.values(WatchPriority));
const CONTENT_TYPES = new Set<string>(Object.values(ContentType));

export function validateMovieInput(
  body: Record<string, unknown>,
  opts: { requireTitle?: boolean } = {}
): ValidationResult {
  const { title, year, duration, status, categoryRating, starRating, genre, priority, type, totalSeasons, totalEpisodes } = body;

  if (opts.requireTitle && (!title || !String(title).trim())) {
    return { ok: false, error: "Title is required" };
  }
  if (title !== undefined && (!title || !String(title).trim())) {
    return { ok: false, error: "Title is required" };
  }

  if (year !== undefined && year !== null && year !== "") {
    const y = parseInt(String(year), 10);
    if (isNaN(y) || y < 1800 || y > 2100) {
      return { ok: false, error: "Year must be a valid year between 1800 and 2100" };
    }
  }

  if (duration !== undefined && duration !== null && duration !== "") {
    const d = parseInt(String(duration), 10);
    if (isNaN(d) || d < 0) {
      return { ok: false, error: "Duration must be a non-negative number" };
    }
  }

  if (status !== undefined && status !== null && status !== "") {
    if (!STATUSES.has(String(status))) {
      return { ok: false, error: "Status must be one of WATCHLIST, WATCHING, DONE" };
    }
  }

  if (categoryRating !== undefined && categoryRating !== null && categoryRating !== "") {
    if (!CATEGORIES.has(String(categoryRating).trim())) {
      return { ok: false, error: "Category must be one of JELEK, B_AJA, BAGUS, PEAK" };
    }
  }

  if (starRating !== undefined && starRating !== null && starRating !== "") {
    const r = parseInt(String(starRating), 10);
    if (isNaN(r) || r < 1 || r > 5) {
      return { ok: false, error: "Star rating must be between 1 and 5" };
    }
  }

  if (priority !== undefined && priority !== null && priority !== "") {
    if (!PRIORITIES.has(String(priority).trim())) {
      return { ok: false, error: "Priority must be one of HIGH, MEDIUM, LOW" };
    }
  }

  if (type !== undefined && type !== null && type !== "") {
    if (!CONTENT_TYPES.has(String(type).trim())) {
      return { ok: false, error: "Type must be one of MOVIE, SERIES" };
    }
  }

  if (totalSeasons !== undefined && totalSeasons !== null && totalSeasons !== "") {
    const s = parseInt(String(totalSeasons), 10);
    if (isNaN(s) || s < 1) {
      return { ok: false, error: "Total seasons must be a positive number" };
    }
  }

  if (totalEpisodes !== undefined && totalEpisodes !== null && totalEpisodes !== "") {
    const e = parseInt(String(totalEpisodes), 10);
    if (isNaN(e) || e < 1) {
      return { ok: false, error: "Total episodes must be a positive number" };
    }
  }

  if (genre !== undefined && genre !== null && genre !== "") {
    const list: string[] = Array.isArray(genre)
      ? (genre as unknown[]).map(String)
      : (() => {
          const s = String(genre).trim();
          if (!s) return [];
          if (s.startsWith("[")) {
            try {
              const a = JSON.parse(s);
              if (Array.isArray(a)) return a.map(String);
            } catch {}
          }
          return s.split(",").map((x) => x.trim());
        })();
    for (const g of list) {
      if (!GENRE_SET.has(g)) return { ok: false, error: `Invalid genre: ${g}` };
    }
  }

  return { ok: true };
}
