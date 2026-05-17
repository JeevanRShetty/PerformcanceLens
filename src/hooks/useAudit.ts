import { useQuery } from "@tanstack/react-query";
import { getPageSpeedReport } from "../api/pagespeed";

export const useAudit = (
  url: string,
  strategy: "mobile" | "desktop"
) => {
  return useQuery({
    queryKey: ["audit", url, strategy],

    queryFn: () =>
      getPageSpeedReport(url, strategy),

    enabled: !!url,

    staleTime: 1000 * 60 * 5,
  });
};