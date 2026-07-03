import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { serializeReportWithRecommendations } from "@/lib/reports/transform";
import { ScoreOverview } from "@/components/report/ScoreOverview";
import { CoreWebVitalsChart } from "@/components/report/CoreWebVitalsChart";
import { RecommendationsList } from "@/components/report/RecommendationsList";
import { ShareButton } from "@/components/report/ShareButton";
import { ExportMenu } from "@/components/report/ExportMenu";
import { FavoriteButton } from "@/components/report/FavoriteButton";
import type { Scores } from "@/types/report";

type Params = { params: Promise<{ id: string }> };

async function getReport(id: string) {
  const row = await prisma.report.findUnique({
    where: { id },
    include: { recommendations: { orderBy: { createdAt: "asc" } } },
  });
  return row ? serializeReportWithRecommendations(row) : null;
}

async function getScoreTrends(
  url: string,
  device: string,
  createdAt: string,
  current: Scores,
) {
  const previous = await prisma.report.findFirst({
    where: {
      url,
      device: device as "mobile" | "desktop",
      createdAt: { lt: new Date(createdAt) },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!previous) return undefined;

  return {
    performance: current.performance - previous.performanceScore,
    seo: current.seo - previous.seoScore,
    accessibility: current.accessibility - previous.accessibilityScore,
    bestPractices: current.bestPractices - previous.bestPracticesScore,
  };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) return { title: "Report not found" };

  return {
    title: `${report.url} — Performance ${report.scores.performance}/100`,
    description: `PerfLens report for ${report.url}: Performance ${report.scores.performance}, SEO ${report.scores.seo}, Accessibility ${report.scores.accessibility}, Best Practices ${report.scores.bestPractices}.`,
    openGraph: {
      title: `PerfLens report for ${report.url}`,
      description: `Performance score: ${report.scores.performance}/100`,
    },
  };
}

export default async function ReportPage({ params }: Params) {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) notFound();

  const trends = await getScoreTrends(
    report.url,
    report.device,
    report.createdAt,
    report.scores,
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="break-all text-3xl font-bold text-fg sm:text-4xl">
            {report.url}
          </h1>
          <p className="mt-2 text-sm text-fg-muted">
            {report.device === "mobile" ? "Mobile" : "Desktop"} · Analyzed{" "}
            {new Date(report.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <FavoriteButton
            reportId={report.id}
            initialFavorite={report.isFavorite}
          />
          <ShareButton reportId={report.id} />
          <ExportMenu reportId={report.id} />
        </div>
      </div>

      <section className="mt-10">
        <ScoreOverview scores={report.scores} trends={trends} />
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold text-fg">Core Web Vitals</h2>
        <div className="mt-6">
          <CoreWebVitalsChart metrics={report.metrics} />
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold text-fg">AI Recommendations</h2>
        <p className="mt-2 text-sm text-fg-muted">
          Grounded in this audit&rsquo;s actual data -- ranked by priority.
        </p>
        <div className="mt-6">
          <RecommendationsList
            reportId={report.id}
            initial={report.recommendations}
          />
        </div>
      </section>
    </div>
  );
}
