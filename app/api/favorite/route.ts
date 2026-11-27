import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/serverAuth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please log in again" }, { status: 401 });
    const { movieId } = await req.json();
    if (!movieId) return NextResponse.json({ error: "Missing movieId" }, { status: 400 });

    const movie = await prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) return NextResponse.json({ error: "Movie not found" }, { status: 404 });

    const ids = Array.from(new Set([...(user.favoriteIds || []), movieId]));
    const updated = await prisma.user.update({ where: { id: user.id }, data: { favoriteIds: ids } });
    return NextResponse.json(updated.favoriteIds);
  } catch (e: any) {
    console.error("FAVORITE POST ERROR:", e);
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please log in again" }, { status: 401 });
    const { movieId } = await req.json();
    const ids = (user.favoriteIds || []).filter((id) => id !== movieId);
    const updated = await prisma.user.update({ where: { id: user.id }, data: { favoriteIds: ids } });
    return NextResponse.json(updated.favoriteIds);
  } catch (e: any) {
    console.error("FAVORITE DELETE ERROR:", e);
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}
