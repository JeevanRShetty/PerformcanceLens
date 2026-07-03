import { useInfiniteQuery } from "@tanstack/react-query";
import axios from "axios";
import type { Report } from "@/types/report";

type ReportsPage = { reports: Report[]; nextCursor: string | null };

async function fetchReports(
  cursor: string | null,
  favoriteOnly: boolean,
): Promise<ReportsPage> {
  const { data } = await axios.get<ReportsPage>("/api/reports", {
    params: {
      ...(cursor ? { cursor } : {}),
      ...(favoriteOnly ? { favorite: "true" } : {}),
    },
  });
  return data;
}

export function useReports(favoriteOnly: boolean) {
  return useInfiniteQuery({
    queryKey: ["reports", { favoriteOnly }],
    queryFn: ({ pageParam }) => fetchReports(pageParam, favoriteOnly),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
