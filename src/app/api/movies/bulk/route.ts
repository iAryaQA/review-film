import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

interface ParsedMovie {
  title: string;
  year: number | null;
  director: string | null;
  duration: number | null;
  genre: string | null;
  description: string | null;
  posterUrl: string | null;
  status: "WATCHLIST" | "WATCHING" | "DONE";
  isFavorite: boolean;
  type: "MOVIE" | "SERIES";
  totalSeasons: number | null;
  totalEpisodes: number | null;
}

interface BulkImportRequestBody {
  movies: ParsedMovie[];
  skipped: number;
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: BulkImportRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!Array.isArray(body.movies) || body.movies.length === 0) {
    return NextResponse.json(
      { error: "movies must be a non-empty array" },
      { status: 400 }
    );
  }

  try {
    const result = await prisma.movie.createMany({
      data: body.movies,
    });

    return NextResponse.json(
      { imported: result.count, skipped: body.skipped },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to import movies" },
      { status: 500 }
    );
  }
}
