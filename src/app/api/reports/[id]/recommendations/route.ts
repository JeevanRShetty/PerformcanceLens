import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAIProvider } from "@/lib/ai/provider";
import { normalizeAudit } from "@/lib/reports/transform";
import type { PageSpeedResponse } from "@/lib/pagespeed/schema";
import type { Recommendation } from "@/types/report";

// Gemini calls have run up to ~30s during real verification -- give this
// route the same headroom as the audit route rather than risking Vercel's
// default 10s (Hobby plan) function timeout killing it mid-generation.
export const maxDuration = 60;

type Params = { params: Promise<{ id: string }> };

function toRecommendation(row: {
  id: string;
  category: string;
  title: string;
  cause: string;
  fix: string;
  estimatedImpact: string;
  priority: "low" | "medium" | "high";
  exampleCode: string | null;
}): Recommendation {
  return {
    id: row.id,
    category: row.category as Recommendation["category"],
    title: row.title,
    cause: row.cause,
    fix: row.fix,
    estimatedImpact: row.estimatedImpact,
    priority: row.priority,
    exampleCode: row.exampleCode,
  };
}

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;

  const recommendations = await prisma.recommendation.findMany({
    where: { reportId: id },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    recommendations: recommendations.map(toRecommendation),
  });
}

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const force = searchParams.get("force") === "true";

  const report = await prisma.report.findUnique({ where: { id } });

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  if (!force) {
    const existing = await prisma.recommendation.findMany({
      where: { reportId: id },
      orderBy: { createdAt: "asc" },
    });

    if (existing.length > 0) {
      return NextResponse.json({
        recommendations: existing.map(toRecommendation),
      });
    }
  }

  try {
    const psi = JSON.parse(report.rawResult) as PageSpeedResponse;
    const normalized = normalizeAudit(psi);
    const provider = getAIProvider();

    const items = await provider.generateRecommendations({
      url: report.url,
      device: report.device,
      scores: normalized.scores,
      metrics: normalized.metrics,
      opportunities: normalized.opportunities,
    });

    if (force) {
      await prisma.recommendation.deleteMany({ where: { reportId: id } });
    }

    await prisma.recommendation.createMany({
      data: items.map((item) => ({
        reportId: id,
        category: item.category,
        title: item.title,
        cause: item.cause,
        fix: item.fix,
        estimatedImpact: item.estimatedImpact,
        priority: item.priority,
        exampleCode: item.exampleCode ?? null,
      })),
    });

    const saved = await prisma.recommendation.findMany({
      where: { reportId: id },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ recommendations: saved.map(toRecommendation) });
  } catch (error) {
    console.error("Failed to generate AI recommendations:", error);
    return NextResponse.json(
      {
        error:
          "AI recommendations are unavailable right now. Try again shortly.",
      },
      { status: 502 },
    );
  }
}
