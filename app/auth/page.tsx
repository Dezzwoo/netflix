"use client";
import { useState } from "react";
import axios from "axios";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

const posters = Array.from({ length: 56 }, (_, i) => `https://picsum.photos/seed/poster${i}/300/450`);

export default function AuthPage() {
  const router = useRouter();
  const [variant, setVariant] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (variant === "register") {
        await axios.post("/api/register", { name, email, password });
      }
      const res = await signIn("credentials", { email, password, redirect: false });
      if (res?.error) {
        setError("Invalid email or password");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const input =
    "peer w-full rounded-md bg-neutral-700 px-5 pt-6 pb-2 text-white placeholder-transparent outline-none focus:ring-2 focus:ring-red-600";
  const label =
    "pointer-events-none absolute left-5 top-2 text-xs text-zinc-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:top-2 peer-focus:text-xs";

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      {/* Poster wall */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -left-1/4 -top-1/4 grid h-[150%] w-[150%] -rotate-12 grid-cols-6 gap-3 sm:grid-cols-8">
          {posters.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt="" className="aspect-[2/3] w-full rounded object-cover" />
          ))}
        </div>
      </div>

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/70" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/80" />

      {/* Content */}
      <div className="relative z-10 min-h-screen">
        <nav className="px-6 py-5 sm:px-12">
          <span className="text-3xl font-extrabold tracking-tight text-red-600 sm:text-5xl">
            NETFLIX CLONE
          </span>
        </nav>

        <div className="flex justify-center px-4">
          <form
            onSubmit={submit}
            className="mt-4 w-full max-w-md rounded-md bg-black/75 px-8 py-12 sm:px-14"
          >
            <h2 className="mb-8 text-3xl font-semibold text-white">
              {variant === "login" ? "Sign in" : "Register"}
            </h2>

            <div className="flex flex-col gap-4">
              {variant === "register" && (
                <div className="relative">
                  <input
                    id="name"
                    className={input}
                    placeholder="Username"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <label htmlFor="name" className={label}>Username</label>
                </div>
              )}
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  className={input}
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <label htmlFor="email" className={label}>Email</label>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type="password"
                  className={input}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <label htmlFor="password" className={label}>Password</label>
              </div>
            </div>

            {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="mt-8 w-full rounded-md bg-red-600 py-3 font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              {loading ? "Please wait..." : variant === "login" ? "Login" : "Sign up"}
            </button>

            <p className="mt-10 text-sm text-neutral-400">
              {variant === "login" ? "First time here?" : "Already have an account?"}
              <span
                onClick={() => {
                  setError("");
                  setVariant(variant === "login" ? "register" : "login");
                }}
                className="ml-1 cursor-pointer font-medium text-white hover:underline"
              >
                {variant === "login" ? "Create an account" : "Sign in"}
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
