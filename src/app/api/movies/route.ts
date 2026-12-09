import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { validateMovieInput } from "@/lib/validation";

export async function GET(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const search    = searchParams.get("search") || "";
  const status    = searchParams.get("status") || "";
  const genres    = searchParams.get("genres") || ""; // comma-separated multi-genre
  const genre     = searchParams.get("genre") || "";  // legacy single-genre param
  const year      = searchParams.get("year") || "";
  const category  = searchParams.get("category") || "";
  const star      = searchParams.get("star") || "";
  const sort      = searchParams.get("sort") || "newest";
  const favoritesOnly = searchParams.get("favorites") === "true";
  const collectionId  = searchParams.get("collectionId") || "";
  const type          = searchParams.get("type") || "";

  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { title:    { contains: search } },
      { genre:    { contains: search } },
      { director: { contains: search } },
    ];
  }

  if (status) where.status = status;

  // Multi-genre: each selected genre must appear in the JSON string
  const genreList = genres
    ? genres.split(",").map((g) => g.trim()).filter(Boolean)
    : genre
    ? [genre]
    : [];

  if (genreList.length > 0) {
    where.AND = genreList.map((g) => ({ genre: { contains: g } }));
  }

  if (year)     where.year = parseInt(year);
  if (category) where.categoryRating = category;
  if (star)     where.starRating = parseInt(star);
  if (favoritesOnly) where.isFavorite = true;
  if (collectionId)  where.collectionId = collectionId;
  if (type)          where.type = type;

  let orderBy: Record<string, string> | Record<string, string>[];
  switch (sort) {
    case "oldest":
      orderBy = { createdAt: "asc" };
      break;
    case "highest_rating":
      orderBy = { starRating: "desc" };
      break;
    case "lowest_rating":
      orderBy = { starRating: "asc" };
      break;
    case "alphabetical":
      orderBy = { title: "asc" };
      break;
    case "priority":
      // HIGH → MEDIUM → LOW → null: SQLite sorts nulls last with asc
      orderBy = [{ priority: "asc" }, { createdAt: "desc" }];
      break;
    default:
      orderBy = { createdAt: "desc" };
  }

  const limitNum = parseInt(searchParams.get("limit") || "0");
  const pageNum  = Math.max(1, parseInt(searchParams.get("page") || "1"));

  if (limitNum > 0) {
    const [movies, total] = await Promise.all([
      prisma.movie.findMany({ where, orderBy, skip: (pageNum - 1) * limitNum, take: limitNum }),
      prisma.movie.count({ where }),
    ]);
    return NextResponse.json({ data: movies, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
  } else {
    const movies = await prisma.movie.findMany({ where, orderBy });
    return NextResponse.json(movies);
  }
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, year, posterUrl, description, genre, director, duration, status, isFavorite, priority, type: contentType, totalSeasons, totalEpisodes } = body;

    const validation = validateMovieInput(body, { requireTitle: true });
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const movie = await prisma.movie.create({
      data: {
        title:    title.trim(),
        year:     year      ? parseInt(year)      : null,
        posterUrl: posterUrl || null,
        description: description || null,
        genre:    Array.isArray(genre) ? JSON.stringify(genre) : genre || null,
        director: director || null,
        duration: duration  ? parseInt(duration)  : null,
        status:   status    || "WATCHLIST",
        isFavorite: isFavorite || false,
        priority:   priority   || null,
        type:       contentType || "MOVIE",
        totalSeasons:  totalSeasons  ? parseInt(String(totalSeasons))  : null,
        totalEpisodes: totalEpisodes ? parseInt(String(totalEpisodes)) : null,
      },
    });

    return NextResponse.json(movie, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create movie" }, { status: 500 });
  }
}
