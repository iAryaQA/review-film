import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { validateMovieInput } from "@/lib/validation";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const movie = await prisma.movie.findUnique({
    where: { id },
  });

  if (!movie) {
    return NextResponse.json({ error: "Movie not found" }, { status: 404 });
  }

  return NextResponse.json(movie);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const validation = validateMovieInput(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const existingMovie = await prisma.movie.findUnique({
      where: { id },
    });

    if (!existingMovie) {
      return NextResponse.json({ error: "Movie not found" }, { status: 404 });
    }

    const data: Record<string, unknown> = {};

    if (body.title !== undefined) data.title = body.title.trim();
    if (body.year !== undefined) data.year = body.year ? parseInt(body.year) : null;
    if (body.posterUrl !== undefined) data.posterUrl = body.posterUrl || null;
    if (body.description !== undefined) data.description = body.description || null;
    if (body.genre !== undefined) data.genre = Array.isArray(body.genre) ? JSON.stringify(body.genre) : body.genre || null;
    if (body.director !== undefined) data.director = body.director || null;
    if (body.duration !== undefined) data.duration = body.duration ? parseInt(body.duration) : null;
    if (body.status !== undefined) data.status = body.status;
    if (body.isFavorite !== undefined) data.isFavorite = body.isFavorite;
    if (body.priority !== undefined) data.priority = body.priority || null;
    if (body.type !== undefined) data.type = body.type || "MOVIE";
    if (body.totalSeasons !== undefined) data.totalSeasons = body.totalSeasons ? parseInt(body.totalSeasons) : null;
    if (body.totalEpisodes !== undefined) data.totalEpisodes = body.totalEpisodes ? parseInt(body.totalEpisodes) : null;

    const newStatus = body.status || existingMovie.status;
    if (newStatus === "DONE") {
      if (body.starRating !== undefined) data.starRating = body.starRating ? parseInt(body.starRating) : null;
      if (body.categoryRating !== undefined) data.categoryRating = body.categoryRating || null;
      if (body.review !== undefined) data.review = body.review || null;
    } else {
      data.starRating = null;
      data.categoryRating = null;
      data.review = null;
    }

    const movie = await prisma.movie.update({
      where: { id },
      data,
    });

    return NextResponse.json(movie);
  } catch {
    return NextResponse.json(
      { error: "Failed to update movie" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const movie = await prisma.movie.findUnique({
      where: { id },
    });

    if (!movie) {
      return NextResponse.json({ error: "Movie not found" }, { status: 404 });
    }

    await prisma.movie.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete movie" },
      { status: 500 }
    );
  }
}
