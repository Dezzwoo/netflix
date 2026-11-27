require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const KEY = process.env.TMDB_API_KEY;

async function tmdbYear(title) {
  const qs = new URLSearchParams({ api_key: KEY, query: title });
  const r = await fetch("https://api.themoviedb.org/3/search/multi?" + qs);
  const j = await r.json();
  const hit = (j.results || []).find((x) => x.media_type === "movie" || x.media_type === "tv");
  const d = hit && (hit.release_date || hit.first_air_date);
  return d ? parseInt(d.slice(0, 4)) : null;
}

async function archiveYear(thumb) {
  const id = thumb.split("/").pop();
  const r = await fetch(`https://archive.org/metadata/${id}`);
  const j = await r.json();
  const raw = j.metadata?.year || j.metadata?.date || "";
  const y = parseInt(String(raw).slice(0, 4));
  return Number.isFinite(y) ? y : null;
}

async function main() {
  const movies = await prisma.movie.findMany();
  let done = 0;
  for (const m of movies) {
    if (m.year) continue;
    try {
      const year = m.videoUrl.includes("youtube.com")
        ? await tmdbYear(m.title)
        : await archiveYear(m.thumbnailUrl);
      if (year) {
        await prisma.movie.update({ where: { id: m.id }, data: { year } });
        done++;
      }
    } catch (e) {
      console.log("skip", m.title);
    }
  }
  console.log("Updated years for", done, "of", movies.length, "titles");
}

main().finally(() => prisma.$disconnect());
