import { NextResponse } from "next/server";

const TMDB_BASE = "https://api.themoviedb.org/3";
const POSTER_BASE = "https://image.tmdb.org/t/p/w500";

// Map TMDB genre IDs → app genre names
const MOVIE_GENRE_MAP: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  53: "Thriller",
  10752: "War",
  37: "Western",
};

const TV_GENRE_MAP: Record<number, string> = {
  10759: "Action",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  9648: "Mystery",
  10765: "Sci-Fi",
  10768: "War",
  37: "Western",
};

const APP_GENRES = new Set([
  "Action","Adventure","Animation","Comedy","Crime","Documentary","Drama",
  "Family","Fantasy","History","Horror","Music","Mystery","Romance","Sci-Fi",
  "Sport","Thriller","War","Western","Biography",
]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const type = searchParams.get("type");

  if (!id || !type || (type !== "movie" && type !== "tv")) {
    return NextResponse.json({ error: "Missing or invalid id/type params" }, { status: 400 });
  }

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "TMDB API key not configured" }, { status: 500 });
  }

  try {
    const url = new URL(`${TMDB_BASE}/${type}/${id}`);
    url.searchParams.set("api_key", apiKey);
    url.searchParams.set("append_to_response", "credits");

    const res = await fetch(url.toString(), { next: { revalidate: 300 } });
    if (!res.ok) {
      return NextResponse.json({ error: "TMDB request failed" }, { status: res.status });
    }

    const data = await res.json();

    const genreMap = type === "movie" ? MOVIE_GENRE_MAP : TV_GENRE_MAP;
    const genres = ((data.genres as { id: number }[]) || [])
      .map((g) => genreMap[g.id])
      .filter((name): name is string => !!name && APP_GENRES.has(name));

    let director: string | null = null;
    let duration: number | null = null;
    let totalSeasons: number | null = null;
    let totalEpisodes: number | null = null;
    let year: string | null = null;
    let title: string;
    let contentType: "MOVIE" | "SERIES";

    if (type === "movie") {
      title = data.title || "";
      contentType = "MOVIE";
      year = data.release_date?.slice(0, 4) || null;
      duration = data.runtime || null;

      const crew: { job: string; name: string }[] = data.credits?.crew || [];
      const directorEntry = crew.find((c) => c.job === "Director");
      director = directorEntry?.name || null;
    } else {
      title = data.name || "";
      contentType = "SERIES";
      year = data.first_air_date?.slice(0, 4) || null;
      totalSeasons = data.number_of_seasons || null;
      totalEpisodes = data.number_of_episodes || null;
      duration = data.episode_run_time?.[0] || null;

      const createdBy: { name: string }[] = data.created_by || [];
      director = createdBy[0]?.name || null;
    }

    return NextResponse.json({
      title,
      year,
      posterUrl: data.poster_path ? `${POSTER_BASE}${data.poster_path}` : null,
      description: data.overview || null,
      director,
      duration,
      genres,
      contentType,
      totalSeasons,
      totalEpisodes,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch from TMDB" }, { status: 500 });
  }
}
