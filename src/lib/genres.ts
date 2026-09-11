export const GENRE_OPTIONS = [
  "Action","Adventure","Animation","Comedy","Crime","Documentary","Drama","Family","Fantasy","History","Horror","Music","Mystery","Romance","Sci-Fi","Sport","Thriller","War","Western","Biography",
] as const;
export type GenreOption = (typeof GENRE_OPTIONS)[number];
const GENRE_SET = new Set<string>(GENRE_OPTIONS);
export function parseGenres(v: unknown): string[] {
  if (Array.isArray(v)) return (v as unknown[]).map(String).filter((s) => GENRE_SET.has(s));
  if (typeof v === "string") {
    const s = v.trim();
    if (!s) return [];
    if (s.startsWith("[")) {
      try {
        const a = JSON.parse(s);
        if (Array.isArray(a)) return a.map(String).filter((x: unknown) => GENRE_SET.has(String(x)));
      } catch {}
    }
    return s.split(",").map((x) => x.trim()).filter((x) => GENRE_SET.has(x));
  }
  return [];
}
export function serializeGenres(a: string[]): string | null {
  const f = a.filter((x) => GENRE_SET.has(x));
  return f.length ? JSON.stringify(f) : null;
}
