import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

// POST: add or remove a movie from the collection
export async function POST(req: NextRequest, { params }: Ctx) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { movieId, action } = body;

  if (!movieId || !["add", "remove"].includes(action)) {
    return NextResponse.json({ error: "movieId and action (add|remove) required" }, { status: 400 });
  }

  const collection = await prisma.collection.findUnique({ where: { id } });
  if (!collection) return NextResponse.json({ error: "Collection not found" }, { status: 404 });

  const movie = await prisma.movie.findUnique({ where: { id: movieId } });
  if (!movie) return NextResponse.json({ error: "Movie not found" }, { status: 404 });

  if (action === "add") {
    // Get max order in this collection
    const maxOrder = await prisma.movie.aggregate({
      where: { collectionId: id },
      _max: { collectionOrder: true },
    });
    const nextOrder = (maxOrder._max.collectionOrder ?? -1) + 1;

    await prisma.movie.update({
      where: { id: movieId },
      data: { collectionId: id, collectionOrder: nextOrder },
    });
  } else {
    await prisma.movie.update({
      where: { id: movieId },
      data: { collectionId: null, collectionOrder: null },
    });
  }

  return NextResponse.json({ success: true });
}

// PUT: reorder movies in the collection
export async function PUT(req: NextRequest, { params }: Ctx) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { orderedIds } = body;

  if (!Array.isArray(orderedIds)) {
    return NextResponse.json({ error: "orderedIds array required" }, { status: 400 });
  }

  await Promise.all(
    (orderedIds as string[]).map((movieId, index) =>
      prisma.movie.updateMany({
        where: { id: movieId, collectionId: id },
        data: { collectionOrder: index },
      })
    )
  );

  return NextResponse.json({ success: true });
}
