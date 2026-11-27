"use client";
import { Movie } from "@/lib/types";

export type Mood = { id: string; label: string; genres: string[] };

export const MOODS: Mood[] = [
  { id: "laugh", label: "Laugh", genres: ["comedy", "family", "animation", "kids"] },
  { id: "scared", label: "Scared", genres: ["horror", "thriller", "mystery"] },
  { id: "mind", label: "Mind-bending", genres: ["sci-fi", "science fiction", "fantasy", "mystery"] },
  { id: "emotional", label: "Emotional", genres: ["drama", "romance", "music", "history"] },
  { id: "hyped", label: "Hyped", genres: ["action", "adventure", "war", "crime", "western"] },
  { id: "curious", label: "Curious", genres: ["documentary", "history", "news", "film noir"] },
];

const baseGenre = (g: string) => (g.includes(": ") ? g.split(": ").slice(1).join(": ") : g);

export const matchesMood = (m: Movie, mood: Mood) => {
  const g = baseGenre(m.genre).toLowerCase();
  return mood.genres.some((x) => g === x || g.includes(x));
};

type Props = {
  active: string | null;
  onPick: (id: string | null) => void;
  onSurprise: () => void;
};

export default function MoodPicker({ active, onPick, onSurprise }: Props) {
  return (
    <section className="px-4 pb-2 pt-2 sm:px-12">
      <div className="mb-2 flex items-baseline gap-3">
        <h2 className="text-base font-semibold sm:text-lg md:text-2xl">What&rsquo;s your mood?</h2>
        {active && (
          <button onClick={() => onPick(null)} className="text-xs text-gray-400 underline hover:text-white sm:text-sm">
            Clear
          </button>
        )}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:gap-3 [&::-webkit-scrollbar]:hidden">
        {MOODS.map((m) => (
          <button
            key={m.id}
            onClick={() => onPick(active === m.id ? null : m.id)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition hover:border-white ${
              active === m.id ? "border-white bg-white font-semibold text-black" : "border-white/30 text-gray-200"
            }`}
          >
            {m.label}
          </button>
        ))}
        <button
          onClick={onSurprise}
          className="shrink-0 whitespace-nowrap rounded-full bg-red-600 px-4 py-2 text-sm font-semibold hover:bg-red-700"
        >
          Surprise me
        </button>
      </div>
    </section>
  );
}
