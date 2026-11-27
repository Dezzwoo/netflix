import useSWR from "swr";
import axios from "axios";
import fetcher from "@/lib/fetcher";
import { Movie } from "@/lib/types";

export default function useFavorites() {
  const { data, error, mutate } = useSWR<Movie[]>("/api/favorites", fetcher, {
    revalidateOnFocus: false,
  });
  const favorites = data ?? [];
  const isFav = (id: string) => favorites.some((m) => m.id === id);

  const toggle = async (movie: Movie) => {
    const has = isFav(movie.id);
    try {
      await mutate(
        async () => {
          if (has) await axios.delete("/api/favorite", { data: { movieId: movie.id } });
          else await axios.post("/api/favorite", { movieId: movie.id });
          return fetcher("/api/favorites");
        },
        {
          optimisticData: has ? favorites.filter((m) => m.id !== movie.id) : [...favorites, movie],
          rollbackOnError: true,
          revalidate: false,
        }
      );
    } catch (e: any) {
      alert(e?.response?.data?.error || "Could not update My List");
    }
  };

  return { favorites, error, mutate, isFav, toggle };
}
