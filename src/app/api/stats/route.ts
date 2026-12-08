import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { parseGenres } from "@/lib/genres";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [totalMovies, totalFavorites, totalWatchlist, totalWatching, totalCompleted, allMovies] =
    await Promise.all([
      prisma.movie.count(),
      prisma.movie.count({ where: { isFavorite: true } }),
      prisma.movie.count({ where: { status: "WATCHLIST" } }),
      prisma.movie.count({ where: { status: "WATCHING" } }),
      prisma.movie.count({ where: { status: "DONE" } }),
      prisma.movie.findMany({ select: { genre: true } }),
    ]);

  // Build genre breakdown from all movies
  const genreMap = new Map<string, number>();
  for (const movie of allMovies) {
    const genres = parseGenres(movie.genre);
    for (const g of genres) {
      genreMap.set(g, (genreMap.get(g) ?? 0) + 1);
    }
  }

  const genreBreakdown = Array.from(genreMap.entries())
    .map(([genre, count]) => ({ genre, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return NextResponse.json({
    totalMovies,
    totalFavorites,
    totalWatchlist,
    totalWatching,
    totalCompleted,
    genreBreakdown,
  });
}
