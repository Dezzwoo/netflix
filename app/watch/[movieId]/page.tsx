"use client";
import { Suspense } from "react";
import useSWR from "swr";
import { useParams, useRouter } from "next/navigation";
import fetcher from "@/lib/fetcher";
import { isYouTube } from "@/lib/media";
import { Movie } from "@/lib/types";

function Player() {
  const router = useRouter();
  const { movieId } = useParams<{ movieId: string }>();
  const { data } = useSWR<Movie>(movieId ? `/api/movies/${movieId}` : null, fetcher);
  const trailer = data ? isYouTube(data.videoUrl) : false;

  return (
    <div className="h-screen w-screen bg-black">
      <div className="fixed z-10 flex w-full items-center gap-6 bg-black/70 p-4">
        <button onClick={() => router.push("/")} className="text-2xl hover:text-gray-300">←</button>
        <p className="text-xl font-light md:text-3xl">
          <span className="font-bold">{trailer ? "Trailer:" : "Watching:"}</span> {data?.title}
        </p>
      </div>
      {data &&
        (trailer ? (
          <iframe
            className="h-full w-full"
            src={`${data.videoUrl}?autoplay=1&rel=0`}
            allow="autoplay; encrypted-media; fullscreen"
            allowFullScreen
            title={data.title}
          />
        ) : (
          <video className="h-full w-full" src={data.videoUrl} poster={data.thumbnailUrl} autoPlay controls />
        ))}
    </div>
  );
}

export default function Watch() {
  return (
    <Suspense fallback={<div className="h-screen w-screen bg-black" />}>
      <Player />
    </Suspense>
  );
}
