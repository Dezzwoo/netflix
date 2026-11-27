"use client";
import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import MovieCard from "@/components/MovieCard";
import InfoModal from "@/components/InfoModal";
import useFavorites from "@/hooks/useFavorites";
import { Movie } from "@/lib/types";

export default function MyList() {
  const { favorites } = useFavorites();
  const [selected, setSelected] = useState<Movie | null>(null);

  return (
    <>
      <Navbar />
      <div className="min-h-screen px-4 pb-20 pt-24 sm:px-12">
        <h1 className="mb-6 text-2xl font-bold md:text-4xl">My List</h1>

        {favorites.length === 0 ? (
          <div className="mt-20 text-center text-gray-400">
            <p className="text-lg">Your list is empty.</p>
            <p className="mt-2 text-sm">
              Click the <span className="font-bold text-white">+</span> on any title to save it here.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded bg-white px-5 py-2 font-semibold text-black hover:bg-neutral-300"
            >
              Browse titles
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap gap-4">
            {favorites.map((m) => (
              <MovieCard key={m.id} movie={m} onOpen={setSelected} />
            ))}
          </div>
        )}
      </div>
      <InfoModal movie={selected} onClose={() => setSelected(null)} />
    </>
  );
}
