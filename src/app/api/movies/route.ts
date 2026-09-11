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
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "";
  const genre = searchParams.get("genre") || "";
  const year = searchParams.get("year") || "";
  const category = searchParams.get("category") || "";
  const star = searchParams.get("star") || "";
  const sort = searchParams.get("sort") || "newest";
  const favoritesOnly = searchParams.get("favorites") === "true";

  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { title: { contains: search } },
      { genre: { contains: search } },
      { director: { contains: search } },
    ];
  }

  if (status) {
    where.status = status;
  }

  if (genre) {
    where.genre = { contains: genre };
  }

  if (year) {
    where.year = parseInt(year);
  }

  if (category) {
    where.categoryRating = category;
  }

  if (star) {
    where.starRating = parseInt(star);
  }

  if (favoritesOnly) {
    where.isFavorite = true;
  }

  let orderBy: Record<string, string>;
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
    default:
      orderBy = { createdAt: "desc" };
  }

  const movies = await prisma.movie.findMany({
    where,
    orderBy,
  });

  return NextResponse.json(movies);
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, year, posterUrl, description, genre, director, duration, status, isFavorite } = body;

    const validation = validateMovieInput(body, { requireTitle: true });
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const movie = await prisma.movie.create({
      data: {
        title: title.trim(),
        year: year ? parseInt(year) : null,
        posterUrl: posterUrl || null,
        description: description || null,
        genre: Array.isArray(genre) ? JSON.stringify(genre) : genre || null,
        director: director || null,
        duration: duration ? parseInt(duration) : null,
        status: status || "WATCHLIST",
        isFavorite: isFavorite || false,
      },
    });

    return NextResponse.json(movie, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create movie" },
      { status: 500 }
    );
  }
}
