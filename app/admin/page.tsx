"use client";
import { useState } from "react";
import axios from "axios";
import Navbar from "@/components/Navbar";

const empty = { title: "", description: "", videoUrl: "", thumbnailUrl: "", genre: "", duration: "" };

export default function Admin() {
  const [f, setF] = useState(empty);
  const [msg, setMsg] = useState("");

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      await axios.post("/api/movies", f);
      setMsg("Added! Refresh the home page.");
      setF(empty);
    } catch (err: any) {
      setMsg(err?.response?.data?.error || "Failed");
    }
  };

  const input = "w-full rounded bg-neutral-700 px-4 py-3 text-white outline-none focus:ring-2 focus:ring-red-600";

  return (
    <>
      <Navbar />
      <form onSubmit={submit} className="mx-auto max-w-xl space-y-4 px-4 pb-20 pt-28">
        <h1 className="text-3xl font-bold">Add a movie</h1>
        <input className={input} placeholder="Title" value={f.title} onChange={set("title")} required />
        <textarea className={input} placeholder="Description" value={f.description} onChange={set("description")} />
        <input className={input} placeholder="Video URL (direct .mp4 link)" value={f.videoUrl} onChange={set("videoUrl")} required />
        <input className={input} placeholder="Poster image URL" value={f.thumbnailUrl} onChange={set("thumbnailUrl")} required />
        <input className={input} placeholder='Row name, e.g. "Full Movies: Horror"' value={f.genre} onChange={set("genre")} required />
        <input className={input} placeholder="Duration, e.g. 1h 30m" value={f.duration} onChange={set("duration")} />
        <button className="w-full rounded bg-red-600 py-3 font-medium hover:bg-red-700">Add movie</button>
        {msg && <p className="text-sm text-gray-300">{msg}</p>}
      </form>
    </>
  );
}
