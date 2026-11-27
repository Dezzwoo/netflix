"use client";
import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import { useRouter } from "next/navigation";
import { BsFillPlayFill, BsVolumeMuteFill, BsVolumeUpFill } from "react-icons/bs";
import { AiOutlineInfoCircle } from "react-icons/ai";
import fetcher from "@/lib/fetcher";
import { isYouTube } from "@/lib/media";
import { Movie } from "@/lib/types";

export default function Billboard({ onInfo }: { onInfo: (m: Movie) => void }) {
  const router = useRouter();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = useState(true);
  const { data } = useSWR<Movie | null>("/api/random", fetcher, {
    revalidateOnFocus: false,
    revalidateIfStale: false,
  });

  const send = (func: string, args: unknown[] = []) =>
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");

  const soundOn = () => {
    send("unMute");
    send("setVolume", [100]);
    setMuted(false);
  };

  // turn sound on at the first click / tap / key press
  useEffect(() => {
    if (!muted) return;
    const unlock = () => soundOn();
    const events = ["pointerdown", "keydown", "touchstart"];
    events.forEach((e) => window.addEventListener(e, unlock, { once: true }));
    return () => events.forEach((e) => window.removeEventListener(e, unlock));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [muted, data]);

  // pause while the info popup is open
  useEffect(() => {
    const onModal = (e: Event) => {
      const open = (e as CustomEvent<boolean>).detail;
      send(open ? "pauseVideo" : "playVideo");
    };
    window.addEventListener("netflix:modal", onModal);
    return () => window.removeEventListener("netflix:modal", onModal);
  }, []);

  const box =
    "relative h-[85vh] min-h-[520px] w-full overflow-hidden bg-black sm:h-[60vw] sm:max-h-[90vh]";
  if (!data) return <div className={box} />;

  const trailer = isYouTube(data.videoUrl);
  const key = data.videoUrl.split("/").pop();
  const src = `${data.videoUrl}?autoplay=1&mute=1&controls=0&loop=1&playlist=${key}&modestbranding=1&rel=0&playsinline=1&enablejsapi=1`;

  const onLoad = () => {
    const active = (navigator as any).userActivation?.hasBeenActive;
    if (active) setTimeout(soundOn, 800);
  };

  return (
    <div className={box}>
      {trailer ? (
        <iframe
          ref={frameRef}
          onLoad={onLoad}
          className="pointer-events-none absolute left-1/2 top-1/2 h-[100%] w-[300%] -translate-x-1/2 -translate-y-1/2 sm:h-[130%] sm:w-[130%]"
          src={src}
          allow="autoplay; encrypted-media"
          title={data.title}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={data.thumbnailUrl} alt={data.title} className="h-full w-full object-cover" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-zinc-900 to-transparent" />

      {trailer && (
        <button
          onClick={() => (muted ? soundOn() : (send("mute"), setMuted(true)))}
          title={muted ? "Turn sound on" : "Turn sound off"}
          className="absolute bottom-24 right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-black/60 text-xl hover:border-white sm:right-12"
        >
          {muted ? <BsVolumeMuteFill /> : <BsVolumeUpFill />}
        </button>
      )}

      <div className="absolute inset-x-0 top-[22%] z-20 px-4 sm:top-[26%] sm:px-12">
        <div className="max-w-xl">
          <h1 className="line-clamp-2 text-3xl font-bold drop-shadow-lg sm:text-5xl lg:text-6xl">
            {data.title}
          </h1>
          <p className="mt-3 line-clamp-3 max-w-md text-sm drop-shadow-lg sm:text-base">
            {data.description}
          </p>
          <div className="mt-5 flex items-center gap-3">
            <button
              onClick={() => router.push(`/watch/${data.id}`)}
              className="flex items-center gap-1 rounded bg-white px-4 py-2 font-semibold text-black transition hover:bg-neutral-300 sm:px-6"
            >
              <BsFillPlayFill className="text-2xl" />
              Play
            </button>
            <button
              onClick={() => onInfo(data)}
              className="flex items-center gap-2 rounded bg-neutral-500/70 px-4 py-2 font-semibold text-white transition hover:bg-neutral-500/50 sm:px-6"
            >
              <AiOutlineInfoCircle className="text-xl" />
              More Info
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
