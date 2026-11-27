"use client";
import { useEffect, useState } from "react";
import Navbar, { Tab, Category } from "@/components/Navbar";
import Billboard from "@/components/Billboard";
import MovieList from "@/components/MovieList";
import MovieCard from "@/components/MovieCard";
import InfoModal from "@/components/InfoModal";
import MoodPicker, { MOODS, matchesMood } from "@/components/MoodPicker";
import useMovies from "@/hooks/useMovies";
import useFavorites from "@/hooks/useFavorites";
import { isYouTube } from "@/lib/media";
import { Movie } from "@/lib/types";

const baseGenre = (g: string) => (g.includes(": ") ? g.split(": ").slice(1).join(": ") : g);
const decade = (y?: number | null) => (y ? `${Math.floor(y / 10) * 10}s` : null);

export default function Home() {
  const { movies } = useMovies();
  const { favorites } = useFavorites();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("home");
  const [category, setCategory] = useState<Category>(null);
  const [moodId, setMoodId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Movie | null>(null);

  useEffect(() => {
    const clear = () => setMoodId(null);
    window.addEventListener("netflix:reset", clear);
    return () => window.removeEventListener("netflix:reset", clear);
  }, []);

  const mood = MOODS.find((m) => m.id === moodId) || null;
  const moodResults = mood ? movies.filter((m) => matchesMood(m, mood)) : [];

  const surprise = () => {
    const pool = mood && moodResults.length ? moodResults : movies;
    if (!pool.length) return;
    setSelected(pool[Math.floor(Math.random() * pool.length)]);
  };

  const q = query.trim().toLowerCase();
  const results = q
    ? movies.filter((m) => m.title.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q))
    : [];

  const genreList = Array.from(new Set(movies.map((m) => baseGenre(m.genre)))).sort();
  const yearList = Array.from(
    new Set(movies.map((m) => decade(m.year)).filter((d): d is string => !!d))
  ).sort((a, b) => parseInt(b) - parseInt(a));

  const categoryResults = category
    ? movies.filter((m) =>
        category.type === "genre" ? baseGenre(m.genre) === category.value : decade(m.year) === category.value
      )
    : [];

  const pool =
    tab === "series"
      ? movies.filter((m) => m.genre.startsWith("Series:"))
      : tab === "films"
      ? movies.filter((m) => m.genre.startsWith("Movies:") || m.genre.startsWith("Full Movies"))
      : tab === "new"
      ? [...movies].reverse().slice(0, 20)
      : movies;

  const genres = Array.from(new Set(pool.map((m) => m.genre))).sort(
    (a, b) => Number(b.startsWith("Full Movies")) - Number(a.startsWith("Full Movies"))
  );

  const grid = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5";

  return (
    <>
      <Navbar
        query={query}
        onQuery={setQuery}
        tab={tab}
        onTab={setTab}
        genres={genreList}
        years={yearList}
        category={category}
        onCategory={setCategory}
      />

      {q ? (
        <div className="px-4 pb-20 pt-28 sm:px-12 lg:pt-24">
          <h2 className="mb-4 text-xl font-semibold">
            {results.length} result{results.length === 1 ? "" : "s"} for "{query}"
          </h2>
          <div className={grid}>
            {results.map((m) => (
              <MovieCard key={m.id} movie={m} onOpen={setSelected} fluid />
            ))}
          </div>
        </div>
      ) : category ? (
        <div className="min-h-screen px-4 pb-20 pt-28 sm:px-12 lg:pt-24">
          <div className="mb-4 flex items-center gap-4">
            <h2 className="text-2xl font-bold">
              {category.value}{" "}
              <span className="text-base font-normal text-gray-400">({categoryResults.length})</span>
            </h2>
            <button onClick={() => setCategory(null)} className="text-sm text-gray-400 underline hover:text-white">
              Clear
            </button>
          </div>
          {categoryResults.length === 0 ? (
            <p className="text-gray-400">Nothing here yet.</p>
          ) : (
            <div className={grid}>
              {categoryResults.map((m) => (
                <MovieCard key={m.id} movie={m} onOpen={setSelected} fluid />
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <Billboard onInfo={setSelected} />
          <div className="relative z-10 space-y-2 pb-20 pt-2">
            <MoodPicker active={moodId} onPick={setMoodId} onSurprise={surprise} />

            {mood ? (
              <div className="px-4 pt-2 sm:px-12">
                <h2 className="mb-3 text-lg font-semibold md:text-2xl">
                  {mood.label}{" "}
                  <span className="text-sm font-normal text-gray-400">({moodResults.length})</span>
                </h2>
                {moodResults.length === 0 ? (
                  <p className="text-gray-400">Nothing matches this mood yet.</p>
                ) : (
                  <div className={grid}>
                    {moodResults.map((m) => (
                      <MovieCard key={m.id} movie={m} onOpen={setSelected} fluid />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {tab === "home" && (
                  <>
                    <MovieList
                      title="Trending Now"
                      movies={movies.filter((m) => isYouTube(m.videoUrl))}
                      onOpen={setSelected}
                    />
                    <MovieList title="My List" movies={favorites} onOpen={setSelected} />
                    <MovieList
                      title="Free Full Movies"
                      movies={movies.filter((m) => !isYouTube(m.videoUrl))}
                      onOpen={setSelected}
                    />
                  </>
                )}
                {tab === "new" && <MovieList title="New & Popular" movies={pool} onOpen={setSelected} />}
                {tab !== "new" &&
                  genres.map((g) => (
                    <MovieList key={g} title={g} movies={pool.filter((m) => m.genre === g)} onOpen={setSelected} />
                  ))}
              </>
            )}
          </div>
        </>
      )}

      <InfoModal movie={selected} onClose={() => setSelected(null)} />
    </>
  );
}
