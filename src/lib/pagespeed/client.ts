import "server-only";
import axios from "axios";
import { env } from "@/lib/env";
import { pageSpeedResponseSchema, type PageSpeedResponse } from "./schema";

const API_ENDPOINT =
  "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

// PSI audits routinely take 20-40s for a full Lighthouse run; give it real
// headroom before giving up, but don't hang a request forever.
const REQUEST_TIMEOUT_MS = 45_000;

export class PageSpeedTimeoutError extends Error {}
export class PageSpeedUpstreamError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
  }
}
export class PageSpeedShapeError extends Error {}

export async function runPageSpeedAudit(
  url: string,
  device: "mobile" | "desktop",
): Promise<PageSpeedResponse> {
  let response;

  try {
    response = await axios.get(API_ENDPOINT, {
      params: {
        url,
        strategy: device,
        category: ["performance", "seo", "accessibility", "best-practices"],
        key: env.PAGESPEED_API_KEY,
      },
      // Axios defaults to `category[]=performance&...` for array params,
      // which the PageSpeed API silently ignores (it wants a repeated
      // `category=` key with no brackets) -- `indexes: null` produces that.
      paramsSerializer: { indexes: null },
      timeout: REQUEST_TIMEOUT_MS,
    });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNABORTED") {
        throw new PageSpeedTimeoutError(
          "The PageSpeed audit took too long to complete. Try again.",
        );
      }

      throw new PageSpeedUpstreamError(
        error.response?.data?.error?.message ??
          "PageSpeed Insights could not analyze this URL. Is it publicly reachable?",
        error.response?.status,
      );
    }

    throw error;
  }

  const parsed = pageSpeedResponseSchema.safeParse(response.data);

  if (!parsed.success) {
    throw new PageSpeedShapeError(
      "PageSpeed Insights returned an unexpected response shape.",
    );
  }

  return parsed.data;
}
