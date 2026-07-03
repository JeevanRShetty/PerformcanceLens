import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  PageSpeedShapeError,
  PageSpeedTimeoutError,
  PageSpeedUpstreamError,
  runPageSpeedAudit,
} from "@/lib/pagespeed/client";
import { auditRequestSchema } from "@/lib/pagespeed/schema";
import { normalizeAudit, serializeReport } from "@/lib/reports/transform";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = auditRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { url, device } = parsed.data;

  try {
    const psi = await runPageSpeedAudit(url, device);
    const normalized = normalizeAudit(psi);

    const row = await prisma.report.create({
      data: {
        url,
        device,
        performanceScore: normalized.scores.performance,
        seoScore: normalized.scores.seo,
        accessibilityScore: normalized.scores.accessibility,
        bestPracticesScore: normalized.scores.bestPractices,
        lcpMs: normalized.metrics.lcpMs,
        clsScore: normalized.metrics.clsScore,
        inpMs: normalized.metrics.inpMs,
        fcpMs: normalized.metrics.fcpMs,
        tbtMs: normalized.metrics.tbtMs,
        rawResult: JSON.stringify(psi),
      },
    });

    return NextResponse.json({ report: serializeReport(row) }, { status: 201 });
  } catch (error) {
    if (error instanceof PageSpeedTimeoutError) {
      return NextResponse.json({ error: error.message }, { status: 504 });
    }

    if (error instanceof PageSpeedShapeError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }

    if (error instanceof PageSpeedUpstreamError) {
      const status = error.status === 429 ? 429 : 424;
      return NextResponse.json({ error: error.message }, { status });
    }

    console.error("Unexpected error running audit:", error);
    return NextResponse.json(
      { error: "Something went wrong while running the audit." },
      { status: 500 },
    );
  }
}
