import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeReportWithRecommendations } from "@/lib/reports/transform";
import { toJsonExport } from "@/lib/export/toJson";
import { renderReportPdf } from "@/lib/export/toPdf";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  const format =
    new URL(request.url).searchParams.get("format") === "pdf" ? "pdf" : "json";

  const row = await prisma.report.findUnique({
    where: { id },
    include: { recommendations: true },
  });

  if (!row) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  const report = serializeReportWithRecommendations(row);
  const filenameBase = report.url
    .replace(/^https?:\/\//, "")
    .replace(/[^a-z0-9.-]/gi, "_");

  if (format === "pdf") {
    const buffer = await renderReportPdf(report);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="perflens-${filenameBase}.pdf"`,
      },
    });
  }

  const json = JSON.stringify(toJsonExport(report), null, 2);
  return new NextResponse(json, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="perflens-${filenameBase}.json"`,
    },
  });
}
