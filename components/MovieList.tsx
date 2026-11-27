"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { BsChevronLeft, BsChevronRight, BsX } from "react-icons/bs";
import MovieCard from "@/components/MovieCard";
import { Movie } from "@/lib/types";

type Props = { title: string; movies: Movie[]; onOpen: (m: Movie) => void };

export default function MovieList({ title, movies, onOpen }: Props) {
  const rowRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [showAll, setShowAll] = useState(false);

  // close on logo / tab click, Esc, or page change
  useEffect(() => {
    const close = () => setShowAll(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("netflix:reset", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("netflix:reset", close);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    setShowAll(false);
  }, [pathname]);

  // lock page scroll while the grid is open
  useEffect(() => {
    if (!showAll) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showAll]);

  if (!movies.length) return null;

  const scroll = (dir: 1 | -1) => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const open = (m: Movie) => {
    setShowAll(false);
    onOpen(m);
  };

  const arrow =
    "absolute top-8 bottom-6 z-20 hidden w-10 items-center justify-center bg-black/60 text-white opacity-0 transition hover:bg-black/80 group-hover/row:opacity-100 md:flex md:w-12";

  const overlay = (
    <div className="fixed inset-0 z-[45] overflow-y-auto bg-zinc-900 pt-28 lg:pt-20">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-12 sm:py-4">
        <h2 className="truncate text-lg font-bold sm:text-xl md:text-3xl">
          {title} <span className="text-sm font-normal text-gray-400">({movies.length})</span>
        </h2>
        <button
          onClick={() => setShowAll(false)}
          aria-label="Close"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/60 hover:bg-black"
        >
          <BsX className="text-3xl" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 px-4 pb-20 pt-2 sm:grid-cols-3 sm:gap-4 sm:px-12 lg:grid-cols-4 xl:grid-cols-5">
        {movies.map((m) => (
          <MovieCard key={m.id} movie={m} onOpen={open} fluid />
        ))}
      </div>
    </div>
  );

  return (
    <>
      <section className="group/row relative px-4 sm:px-12">
        <div className="mb-1 flex items-baseline gap-3">
          <h2 className="truncate text-base font-semibold sm:text-lg md:text-2xl">{title}</h2>
          <button
            onClick={() => setShowAll(true)}
            className="shrink-0 text-xs text-gray-400 transition hover:text-white sm:text-sm"
          >
            See all ›
          </button>
        </div>

        <div className="relative">
          <button aria-label="Scroll left" onClick={() => scroll(-1)} className={`${arrow} left-0`}>
            <BsChevronLeft className="text-2xl" />
          </button>
          <button aria-label="Scroll right" onClick={() => scroll(1)} className={`${arrow} right-0`}>
            <BsChevronRight className="text-2xl" />
          </button>

          <div
            ref={rowRef}
            className="flex snap-x gap-2 overflow-x-auto scroll-smooth py-4 sm:gap-3 [&::-webkit-scrollbar]:hidden"
          >
            {movies.map((m) => (
              <div key={m.id} className="snap-start">
                <MovieCard movie={m} onOpen={open} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {showAll && typeof document !== "undefined" && createPortal(overlay, document.body)}
    </>
  );
}
