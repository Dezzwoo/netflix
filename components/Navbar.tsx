"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { BsSearch, BsBell, BsChevronDown } from "react-icons/bs";

export type Tab = "home" | "series" | "films" | "new";
export type Category = { type: "genre" | "year"; value: string } | null;

type Props = {
  query?: string;
  onQuery?: (q: string) => void;
  tab?: Tab;
  onTab?: (t: Tab) => void;
  genres?: string[];
  years?: string[];
  category?: Category;
  onCategory?: (c: Category) => void;
};

const TABS: { id: Tab; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "series", label: "Series" },
  { id: "films", label: "Films" },
  { id: "new", label: "New & Popular" },
];

export default function Navbar({
  query = "",
  onQuery,
  tab,
  onTab,
  genres = [],
  years = [],
  category = null,
  onCategory,
}: Props) {
  const { data } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeAll = () => {
    setMenuOpen(false);
    setCatOpen(false);
  };

  const reset = () => {
    window.dispatchEvent(new Event("netflix:reset"));
    onQuery?.("");
    onTab?.("home");
    onCategory?.(null);
    setSearchOpen(false);
    closeAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const go = (t: Tab) => {
    window.dispatchEvent(new Event("netflix:reset"));
    closeAll();
    if (t === "home") {
      reset();
      if (pathname !== "/") router.push("/");
      return;
    }
    onQuery?.("");
    onCategory?.(null);
    if (onTab) {
      onTab(t);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/");
    }
  };

  const pick = (c: Category) => {
    window.dispatchEvent(new Event("netflix:reset"));
    onQuery?.("");
    onCategory?.(c);
    closeAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const name = data?.user?.name || data?.user?.email || "?";
  const initial = name.charAt(0).toUpperCase();
  const active = (t: Tab) => pathname === "/" && !category && (tab ?? "home") === t;
  const tabClass = (on: boolean) =>
    `whitespace-nowrap hover:text-gray-400 ${on ? "font-semibold text-white" : "text-gray-300"}`;
  const canCategorize = !!onCategory;

  const catButton = canCategorize && (
    <button
      onClick={() => {
        setMenuOpen(false);
        setCatOpen(!catOpen);
      }}
      className={`flex items-center gap-1 ${tabClass(!!category || catOpen)}`}
    >
      Categories <BsChevronDown className={`text-xs transition ${catOpen ? "rotate-180" : ""}`} />
    </button>
  );

  return (
    <nav
      className={`fixed top-0 z-50 w-full transition-colors duration-300 ${
        solid || query || category || pathname !== "/" ? "bg-zinc-900" : "bg-gradient-to-b from-black/90 to-transparent"
      }`}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-12">
        <div className="flex min-w-0 items-center gap-8">
          <Link
            href="/"
            onClick={reset}
            className="shrink-0 text-xl font-extrabold tracking-tight text-red-600 sm:text-3xl"
          >
            NETFLIX<span className="hidden sm:inline"> CLONE</span>
          </Link>
          <div className="hidden items-center gap-5 text-sm lg:flex">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => go(t.id)} className={tabClass(active(t.id))}>
                {t.label}
              </button>
            ))}
            {catButton}
            <Link href="/my-list" className={tabClass(pathname === "/my-list")}>
              My List
            </Link>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-4 text-white sm:gap-5">
          {onQuery && (
            <div
              className={`flex items-center gap-2 ${
                searchOpen || query ? "border border-white bg-black/70 px-2 py-1" : ""
              }`}
            >
              <BsSearch className="cursor-pointer text-lg" onClick={() => setSearchOpen(true)} />
              {(searchOpen || query) && (
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => onQuery(e.target.value)}
                  onBlur={() => !query && setSearchOpen(false)}
                  placeholder="Titles, genres"
                  className="w-28 bg-transparent text-sm outline-none sm:w-52"
                />
              )}
            </div>
          )}
          <BsBell className="hidden text-lg sm:block" />
          <div className="relative">
            <button
              onClick={() => {
                setCatOpen(false);
                setMenuOpen(!menuOpen);
              }}
              className="flex items-center gap-1 sm:gap-2"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded bg-blue-500 text-sm font-bold">
                {initial}
              </span>
              <BsChevronDown className={`transition ${menuOpen ? "rotate-180" : ""}`} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-3 w-48 border border-white/20 bg-black/90 py-2 text-sm">
                <p className="truncate px-4 pb-2 text-gray-300">{name}</p>
                <Link href="/my-list" className="block px-4 py-2 hover:underline">My List</Link>
                <hr className="my-1 border-white/20" />
                <button
                  onClick={() => signOut({ callbackUrl: "/auth" })}
                  className="block w-full px-4 py-2 text-left hover:underline"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-5 overflow-x-auto px-4 pb-2 text-sm sm:px-12 lg:hidden [&::-webkit-scrollbar]:hidden">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => go(t.id)} className={tabClass(active(t.id))}>
            {t.label}
          </button>
        ))}
        {catButton}
        <Link href="/my-list" className={tabClass(pathname === "/my-list")}>
          My List
        </Link>
      </div>

      {catOpen && canCategorize && (
        <>
          <div className="fixed inset-0 -z-10" onClick={() => setCatOpen(false)} />
          <div className="absolute left-4 right-4 top-full max-h-[70vh] overflow-y-auto border border-white/20 bg-black/95 p-5 text-sm shadow-2xl sm:left-12 sm:right-auto sm:w-[34rem] lg:left-[22rem]">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Genres</p>
            <div className="mb-5 flex flex-wrap gap-2">
              {genres.map((g) => (
                <button
                  key={g}
                  onClick={() => pick({ type: "genre", value: g })}
                  className={`rounded-full border px-3 py-1 hover:border-white ${
                    category?.type === "genre" && category.value === g
                      ? "border-white bg-white text-black"
                      : "border-white/30 text-gray-200"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            {years.length > 0 && (
              <>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Year</p>
                <div className="flex flex-wrap gap-2">
                  {years.map((y) => (
                    <button
                      key={y}
                      onClick={() => pick({ type: "year", value: y })}
                      className={`rounded-full border px-3 py-1 hover:border-white ${
                        category?.type === "year" && category.value === y
                          ? "border-white bg-white text-black"
                          : "border-white/30 text-gray-200"
                      }`}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              </>
            )}
            {category && (
              <button
                onClick={() => pick(null)}
                className="mt-5 text-gray-400 underline hover:text-white"
              >
                Clear category
              </button>
            )}
          </div>
        </>
      )}
    </nav>
  );
}
