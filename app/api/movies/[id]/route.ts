import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/serverAuth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const movie = await prisma.movie.findUnique({ where: { id } });
    if (!movie) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(movie);
  } catch {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
}
