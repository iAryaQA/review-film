import * as XLSX from "xlsx";
import { GENRE_OPTIONS, serializeGenres } from "./genres";

export interface ParsedMovie {
  title: string;
  year: number | null;
  director: string | null;
  duration: number | null;
  genre: string | null; // serialized JSON array via serializeGenres()
  description: string | null;
  posterUrl: string | null;
  status: "WATCHLIST" | "WATCHING" | "DONE";
  isFavorite: boolean;
  type: "MOVIE" | "SERIES";
  totalSeasons: number | null;
  totalEpisodes: number | null;
}

export interface ImportRow extends ParsedMovie {
  action: "import" | "skip";
}

export class ImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImportError";
  }
}

const VALID_EXTENSIONS = new Set([".xlsx", ".xls", ".csv"]);

/** Finds the value in a row for a given field name, case-insensitively. */
function getField(row: Record<string, unknown>, field: string): string {
  const lowerField = field.toLowerCase();
  for (const key of Object.keys(row)) {
    if (key.toLowerCase() === lowerField) {
      const val = row[key];
      return val == null ? "" : String(val);
    }
  }
  return "";
}

const GENRE_SET = new Set<string>(GENRE_OPTIONS);

function normalizeRow(row: Record<string, unknown>): ParsedMovie | null {
  // title — skip row if empty
  const title = getField(row, "title").trim();
  if (!title) return null;

  // status
  const rawStatus = getField(row, "status").trim().toUpperCase();
  const status: ParsedMovie["status"] =
    rawStatus === "WATCHLIST" || rawStatus === "WATCHING" || rawStatus === "DONE"
      ? (rawStatus as ParsedMovie["status"])
      : "WATCHLIST";

  // isFavorite
  const rawFav = getField(row, "isFavorite").trim().toLowerCase();
  const isFavorite = rawFav === "true" || rawFav === "1" || rawFav === "yes";

  // type
  const rawType = getField(row, "type").trim().toUpperCase();
  const type: "MOVIE" | "SERIES" = rawType === "SERIES" ? "SERIES" : "MOVIE";

  // year
  const rawYear = getField(row, "year").trim();
  let year: number | null = null;
  if (rawYear) {
    const parsed = parseInt(rawYear, 10);
    if (!isNaN(parsed) && parsed >= 1800 && parsed <= 2100) {
      year = parsed;
    }
  }

  // duration
  const rawDuration = getField(row, "duration").trim();
  let duration: number | null = null;
  if (rawDuration) {
    const parsed = parseInt(rawDuration, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      duration = parsed;
    }
  }

  // totalSeasons
  const rawSeasons = getField(row, "totalSeasons").trim();
  let totalSeasons: number | null = null;
  if (rawSeasons) {
    const parsed = parseInt(rawSeasons, 10);
    if (!isNaN(parsed) && parsed >= 1) {
      totalSeasons = parsed;
    }
  }

  // totalEpisodes
  const rawEpisodes = getField(row, "totalEpisodes").trim();
  let totalEpisodes: number | null = null;
  if (rawEpisodes) {
    const parsed = parseInt(rawEpisodes, 10);
    if (!isNaN(parsed) && parsed >= 1) {
      totalEpisodes = parsed;
    }
  }

  // genre
  const rawGenre = getField(row, "genre").trim();
  let genre: string | null = null;
  if (rawGenre) {
    const parts = rawGenre.split(",").map((s) => s.trim()).filter((s) => GENRE_SET.has(s));
    genre = serializeGenres(parts);
  }

  // director
  const directorRaw = getField(row, "director").trim();
  const director = directorRaw || null;

  // description
  const descriptionRaw = getField(row, "description").trim();
  const description = descriptionRaw || null;

  // posterUrl
  const posterUrlRaw = getField(row, "posterUrl").trim();
  const posterUrl = posterUrlRaw || null;

  return {
    title,
    year,
    director,
    duration,
    genre,
    description,
    posterUrl,
    status,
    isFavorite,
    type,
    totalSeasons,
    totalEpisodes,
  };
}

export async function parseImportFile(file: File): Promise<ParsedMovie[]> {
  const name = file.name;
  const dotIndex = name.lastIndexOf(".");
  const ext = dotIndex >= 0 ? name.slice(dotIndex).toLowerCase() : "";

  if (!VALID_EXTENSIONS.has(ext)) {
    throw new ImportError(
      `Unsupported file type "${ext || "(none)"}". Please upload a .xlsx, .xls, or .csv file.`
    );
  }

  const buffer = await file.arrayBuffer();

  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
  });

  const results: ParsedMovie[] = [];
  for (const row of rows) {
    const parsed = normalizeRow(row);
    if (parsed !== null) {
      results.push(parsed);
    }
  }

  return results;
}
