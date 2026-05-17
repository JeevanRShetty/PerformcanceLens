import { useSearchParams } from "react-router-dom";
import { useAudit } from "../hooks/useAudit";
import MetricCard from "../components/ui/MetricCard";

const ReportPage = () => {
  const [searchParams] = useSearchParams();

  const url = searchParams.get("url") || "";

  const device =
    (searchParams.get("device") as "mobile" | "desktop") ||
    "mobile";

  const { data, isLoading, error } = useAudit(url, device);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1020] text-white">
        Running Lighthouse audit...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1020] text-red-400">
        Failed to fetch audit
      </div>
    );
  }

  const lighthouse =
    data?.lighthouseResult?.categories;

  return (
    <main className="min-h-screen bg-[#0b1020] text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-4xl font-bold">
          Audit Report
        </h1>

        <p className="mt-3 text-gray-400">
          {url}
        </p>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="rounded-3xl bg-white/5 p-6">
            <p className="text-gray-400">
              Performance
            </p>

            <h2 className="mt-4 text-5xl font-bold">
              {Math.round(
                (lighthouse?.performance?.score || 0) * 100
              )}
            </h2>
          </div>

          <div className="rounded-3xl bg-white/5 p-6">
            <p className="text-gray-400">
              SEO
            </p>

            <h2 className="mt-4 text-5xl font-bold">
              {Math.round(
                (lighthouse?.seo?.score || 0) * 100
              )}
            </h2>
          </div>

          <div className="rounded-3xl bg-white/5 p-6">
            <p className="text-gray-400">
              Accessibility
            </p>

            <h2 className="mt-4 text-5xl font-bold">
              {Math.round(
                (lighthouse?.accessibility?.score || 0) * 100
              )}
            </h2>
          </div>

          <div className="rounded-3xl bg-white/5 p-6">
            <p className="text-gray-400">
              Best Practices
            </p>

            <h2 className="mt-4 text-5xl font-bold">
              {Math.round(
                (lighthouse?.["best-practices"]?.score || 0) * 100
              )}
            </h2>
          </div>
        </div>
      </div>

      <div className="mt-14">
  <h2 className="text-2xl font-bold">
    Core Web Vitals
  </h2>

  <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-5">
    <MetricCard
      label="LCP"
      value={
        data?.lighthouseResult?.audits?.[
          "largest-contentful-paint"
        ]?.displayValue
      }
    />

    <MetricCard
      label="CLS"
      value={
        data?.lighthouseResult?.audits?.[
          "cumulative-layout-shift"
        ]?.displayValue
      }
    />

    <MetricCard
      label="INP"
      value={
        data?.lighthouseResult?.audits?.[
          "interactive"
        ]?.displayValue
      }
    />

    <MetricCard
      label="FCP"
      value={
        data?.lighthouseResult?.audits?.[
          "first-contentful-paint"
        ]?.displayValue
      }
    />

    <MetricCard
      label="TBT"
      value={
        data?.lighthouseResult?.audits?.[
          "total-blocking-time"
        ]?.displayValue
      }
    />
  </div>
</div>
    </main>
  );
};

export default ReportPage;