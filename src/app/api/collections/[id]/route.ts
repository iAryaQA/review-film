import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const collection = await prisma.collection.findUnique({
    where: { id },
    include: {
      movies: { orderBy: [{ collectionOrder: "asc" }, { createdAt: "asc" }] },
      _count: { select: { movies: true } },
    },
  });

  if (!collection) return NextResponse.json({ error: "Collection not found" }, { status: 404 });

  let coverMovie = null;
  if (collection.coverMovieId) {
    coverMovie = await prisma.movie.findUnique({
      where: { id: collection.coverMovieId },
      select: { posterUrl: true, title: true },
    });
  }

  return NextResponse.json({ ...collection, coverMovie });
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const collection = await prisma.collection.findUnique({ where: { id } });
  if (!collection) return NextResponse.json({ error: "Collection not found" }, { status: 404 });

  const data: { name?: string; coverMovieId?: string | null } = {};

  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    // Check uniqueness (excluding self)
    const existing = await prisma.collection.findFirst({
      where: { name, NOT: { id } },
    });
    if (existing) return NextResponse.json({ error: "Collection name already exists" }, { status: 409 });
    data.name = name;
  }

  if (body.coverMovieId !== undefined) {
    data.coverMovieId = body.coverMovieId || null;
  }

  const updated = await prisma.collection.update({
    where: { id },
    data,
    include: { _count: { select: { movies: true } } },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const collection = await prisma.collection.findUnique({ where: { id } });
  if (!collection) return NextResponse.json({ error: "Collection not found" }, { status: 404 });

  // Detach movies first (onDelete: SetNull handles this via FK, but be explicit)
  await prisma.movie.updateMany({
    where: { collectionId: id },
    data: { collectionId: null, collectionOrder: null },
  });

  await prisma.collection.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
