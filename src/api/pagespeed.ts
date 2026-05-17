import axios from "axios";

const API_ENDPOINT =
  "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

export const getPageSpeedReport = async (
  url: string,
  strategy: "mobile" | "desktop"
) => {
  const response = await axios.get(API_ENDPOINT, {
    params: {
      url,
      strategy,
      key: import.meta.env.VITE_PAGESPEED_API_KEY,
    },
  });

  return response.data;
};