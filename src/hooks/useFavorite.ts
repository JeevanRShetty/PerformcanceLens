import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

async function setFavorite(reportId: string, favorite: boolean) {
  const { data } = await axios.patch(`/api/reports/${reportId}/favorite`, {
    favorite,
  });
  return data.report;
}

export function useFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      reportId,
      favorite,
    }: {
      reportId: string;
      favorite: boolean;
    }) => setFavorite(reportId, favorite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
}
