"use client";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { BsVolumeMuteFill, BsVolumeUpFill } from "react-icons/bs";
import useFavorites from "@/hooks/useFavorites";
import { isYouTube } from "@/lib/media";
import { Movie } from "@/lib/types";

type Props = { movie: Movie | null; onClose: () => void };

export default function InfoModal({ movie, onClose }: Props) {
  const router = useRouter();
  const { isFav, toggle } = useFavorites();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = useState(true);
  const id = movie?.id;

  useEffect(() => {
    if (!id) return;
    window.dispatchEvent(new CustomEvent("netflix:modal", { detail: true }));
    setMuted(true);
    return () => {
      window.dispatchEvent(new CustomEvent("netflix:modal", { detail: false }));
    };
  }, [id]);

  if (!movie) return null;

  const fav = isFav(movie.id);
  const trailer = isYouTube(movie.videoUrl);
  const key = movie.videoUrl.split("/").pop();
  const src = `${movie.videoUrl}?autoplay=1&mute=1&controls=0&loop=1&playlist=${key}&rel=0&playsinline=1&enablejsapi=1`;
  const netflixUrl = `https://www.netflix.com/search?q=${encodeURIComponent(movie.title)}`;

  const send = (func: string, args: unknown[] = []) =>
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");

  const soundOn = () => {
    send("unMute");
    send("setVolume", [100]);
    setMuted(false);
  };

  const onLoad = () => setTimeout(soundOn, 800);

  const play = () => {
    onClose();
    router.push(`/watch/${movie.id}`);
  };

  const startParty = async () => {
    try {
      const { data } = await axios.post("/api/party", { movieId: movie.id });
      onClose();
      router.push(`/party/${data.id}`);
    } catch (e: any) {
      alert(e?.response?.data?.error || "Could not start the party");
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/70 p-4 sm:items-center"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl overflow-hidden rounded-md bg-zinc-900 shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-xl hover:bg-black"
        >
          ✕
        </button>

        <div className="relative aspect-video w-full overflow-hidden bg-black">
          {trailer ? (
            <iframe
              key={movie.id}
              ref={frameRef}
              onLoad={onLoad}
              className="pointer-events-none absolute left-1/2 top-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2"
              src={src}
              allow="autoplay; encrypted-media"
              title={movie.title}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={movie.thumbnailUrl} alt={movie.title} className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent" />

          {trailer && (
            <button
              onClick={() => (muted ? soundOn() : (send("mute"), setMuted(true)))}
              title={muted ? "Turn sound on" : "Turn sound off"}
              className="absolute bottom-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-black/60 text-xl hover:border-white sm:bottom-6"
            >
              {muted ? <BsVolumeMuteFill /> : <BsVolumeUpFill />}
            </button>
          )}

          <div className="absolute bottom-4 left-4 right-16 z-10 sm:bottom-6 sm:left-10">
            <h2 className="mb-3 line-clamp-2 text-2xl font-bold sm:text-4xl">{movie.title}</h2>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {trailer ? (
                <>
                  <button
                    onClick={play}
                    className="rounded bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-neutral-300 sm:px-5 sm:text-base"
                  >
                    ▶ Play trailer
                  </button>
                  <a
                    href={netflixUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 sm:px-5 sm:text-base"
                  >
                    Watch on Netflix
                  </a>
                </>
              ) : (
                <>
                  <button
                    onClick={play}
                    className="rounded bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-neutral-300 sm:px-5 sm:text-base"
                  >
                    ▶ Watch movie
                  </button>
                  <button
                    onClick={startParty}
                    className="rounded bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 sm:px-5 sm:text-base"
                  >
                    Watch Party
                  </button>
                </>
              )}
              <button
                onClick={() => toggle(movie)}
                className="rounded-full border-2 border-white/70 px-3 py-1.5 hover:border-white"
                title={fav ? "Remove from My List" : "Add to My List"}
              >
                {fav ? "✓" : "+"}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-3 px-6 py-6 sm:px-10">
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-300">
            <span className="font-semibold text-green-500">New</span>
            <span>{movie.duration}</span>
            <span className="rounded border border-white/40 px-1.5 text-xs">HD</span>
          </div>
          <p className="text-base leading-relaxed">{movie.description}</p>
          <p className="text-sm text-gray-400">
            <span className="text-gray-500">Genre: </span>
            {movie.genre}
          </p>
        </div>
      </div>
    </div>
  );
}
