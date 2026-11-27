import useSWR from "swr";
import fetcher from "@/lib/fetcher";
import { Movie } from "@/lib/types";

export default function useMovies() {
  const { data, error, isLoading } = useSWR<Movie[]>("/api/movies", fetcher, {
    revalidateOnFocus: false,
  });
  return { movies: data ?? [], error, isLoading };
}
