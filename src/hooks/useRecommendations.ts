import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import type { Recommendation } from "@/types/report";

async function fetchRecommendations(
  reportId: string,
): Promise<Recommendation[]> {
  const { data } = await axios.get<{ recommendations: Recommendation[] }>(
    `/api/reports/${reportId}/recommendations`,
  );
  return data.recommendations;
}

async function generateRecommendations(
  reportId: string,
  force: boolean,
): Promise<Recommendation[]> {
  const { data } = await axios.post<{ recommendations: Recommendation[] }>(
    `/api/reports/${reportId}/recommendations${force ? "?force=true" : ""}`,
  );
  return data.recommendations;
}

export function useRecommendations(
  reportId: string,
  initial: Recommendation[],
) {
  const queryClient = useQueryClient();
  const queryKey = ["recommendations", reportId];

  const query = useQuery({
    queryKey,
    queryFn: () =>
      initial.length > 0
        ? Promise.resolve(initial)
        : generateRecommendations(reportId, false),
    initialData: initial.length > 0 ? initial : undefined,
    staleTime: Infinity,
  });

  const retry = useMutation({
    mutationFn: () => generateRecommendations(reportId, true),
    onSuccess: (data) => queryClient.setQueryData(queryKey, data),
  });

  return { ...query, retry };
}

export { fetchRecommendations };
