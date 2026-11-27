import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/serverAuth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await prisma.movie.findMany());
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const { title, description, videoUrl, thumbnailUrl, genre, duration } = await req.json();
  if (!title || !videoUrl || !thumbnailUrl || !genre) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  const movie = await prisma.movie.create({
    data: {
      title,
      description: description || "No description.",
      videoUrl,
      thumbnailUrl,
      genre,
      duration: duration || "Movie",
    },
  });
  return NextResponse.json(movie);
}
