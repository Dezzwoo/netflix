"use client";
import { useState } from "react";
import axios from "axios";
import useFavorites from "@/hooks/useFavorites";
import { Movie } from "@/lib/types";

type Props = { movie: Movie; onOpen: (m: Movie) => void; fluid?: boolean };

export default function MovieCard({ movie, onOpen, fluid = false }: Props) {
  const { favorites, mutate } = useFavorites();
  const [broken, setBroken] = useState(false);
  const isFav = favorites.some((m) => m.id === movie.id);

  const toggleFav = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isFav) {
      await axios.delete("/api/favorite", { data: { movieId: movie.id } });
    } else {
      await axios.post("/api/favorite", { movieId: movie.id });
    }
    mutate();
  };

  const size = fluid ? "w-full" : "w-36 shrink-0 sm:w-52 md:w-60";

  return (
    <div
      onClick={() => onOpen(movie)}
      className={`group relative cursor-pointer transition duration-200 md:hover:z-10 md:hover:scale-105 ${size}`}
    >
      {broken ? (
        <div className="flex aspect-video w-full items-center justify-center rounded-md bg-zinc-800 p-2 text-center text-xs text-gray-300 sm:text-sm">
          {movie.title}
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={movie.thumbnailUrl}
          alt={movie.title}
          onError={() => setBroken(true)}
          className="aspect-video w-full rounded-md object-cover"
        />
      )}
      <div className="absolute inset-0 flex flex-col justify-end rounded-md bg-gradient-to-t from-black/90 to-transparent p-2 opacity-0 transition group-hover:opacity-100 [@media(hover:none)]:opacity-100">
        <p className="line-clamp-1 text-xs font-semibold sm:text-sm">{movie.title}</p>
        <div className="mt-1 flex items-center gap-2 text-[10px] text-gray-300 sm:text-xs">
          <span className="truncate">{movie.duration}</span>
          <button
            onClick={toggleFav}
            className="ml-auto shrink-0 rounded-full border border-white/60 px-2 py-0.5 hover:border-white"
            title={isFav ? "Remove from My List" : "Add to My List"}
          >
            {isFav ? "✓" : "+"}
          </button>
        </div>
      </div>
    </div>
  );
}
