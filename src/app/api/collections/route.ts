import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const collections = await prisma.collection.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { movies: true } },
    },
  });

  // Attach cover movie poster for each collection
  const result = await Promise.all(
    collections.map(async (col) => {
      let coverMovie = null;
      if (col.coverMovieId) {
        coverMovie = await prisma.movie.findUnique({
          where: { id: col.coverMovieId },
          select: { posterUrl: true, title: true },
        });
      } else {
        // Auto-pick first movie with a poster
        const first = await prisma.movie.findFirst({
          where: { collectionId: col.id, posterUrl: { not: null } },
          select: { posterUrl: true, title: true },
          orderBy: { collectionOrder: "asc" },
        });
        coverMovie = first;
      }
      return { ...col, coverMovie };
    })
  );

  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const name = String(body.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  const existing = await prisma.collection.findUnique({ where: { name } });
  if (existing) return NextResponse.json({ error: "Collection name already exists" }, { status: 409 });

  const collection = await prisma.collection.create({
    data: { name },
    include: { _count: { select: { movies: true } } },
  });

  return NextResponse.json(collection, { status: 201 });
}
