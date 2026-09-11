import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [totalMovies, totalFavorites, totalWatchlist, totalWatching, totalCompleted] =
    await Promise.all([
      prisma.movie.count(),
      prisma.movie.count({ where: { isFavorite: true } }),
      prisma.movie.count({ where: { status: "WATCHLIST" } }),
      prisma.movie.count({ where: { status: "WATCHING" } }),
      prisma.movie.count({ where: { status: "DONE" } }),
    ]);

  return NextResponse.json({
    totalMovies,
    totalFavorites,
    totalWatchlist,
    totalWatching,
    totalCompleted,
  });
}
