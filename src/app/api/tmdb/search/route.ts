import { NextResponse } from "next/server";

const TMDB_BASE = "https://api.themoviedb.org/3";
const POSTER_BASE = "https://image.tmdb.org/t/p/w92";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const type = searchParams.get("type") || "multi";

  if (!q || q.length < 2) {
    return NextResponse.json([]);
  }

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "TMDB API key not configured" }, { status: 500 });
  }

  try {
    // Always use multi so we can search both movies and TV in one shot
    const url = new URL(`${TMDB_BASE}/search/multi`);
    url.searchParams.set("api_key", apiKey);
    url.searchParams.set("query", q);
    url.searchParams.set("page", "1");
    url.searchParams.set("include_adult", "false");

    const res = await fetch(url.toString(), { next: { revalidate: 60 } });
    if (!res.ok) {
      return NextResponse.json({ error: "TMDB request failed" }, { status: res.status });
    }

    const data = await res.json();

    // Filter to movie/tv only, skip persons
    const filtered = (data.results as TMDBMultiResult[])
      .filter((item) => {
        if (type === "movie") return item.media_type === "movie";
        if (type === "tv") return item.media_type === "tv";
        return item.media_type === "movie" || item.media_type === "tv";
      })
      .slice(0, 6)
      .map((item) => ({
        id: item.id,
        mediaType: item.media_type as "movie" | "tv",
        title: item.media_type === "movie" ? item.title : item.name,
        year:
          item.media_type === "movie"
            ? item.release_date?.slice(0, 4) || null
            : item.first_air_date?.slice(0, 4) || null,
        posterUrl: item.poster_path ? `${POSTER_BASE}${item.poster_path}` : null,
        overview: item.overview || null,
      }));

    return NextResponse.json(filtered);
  } catch {
    return NextResponse.json({ error: "Failed to fetch from TMDB" }, { status: 500 });
  }
}

interface TMDBMultiResult {
  id: number;
  media_type: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  overview?: string;
}
