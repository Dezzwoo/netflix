import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/serverAuth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const movies = await prisma.movie.findMany({
      where: { id: { in: user.favoriteIds || [] } },
    });
    return NextResponse.json(movies);
  } catch (e: any) {
    console.error("FAVORITES ERROR:", e);
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}
