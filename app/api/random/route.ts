import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/serverAuth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const count = await prisma.movie.count();
  if (count === 0) return NextResponse.json(null);

  const [movie] = await prisma.movie.findMany({
    take: 1,
    skip: Math.floor(Math.random() * count),
  });
  return NextResponse.json(movie);
}
