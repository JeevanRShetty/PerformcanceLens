import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeReportWithRecommendations } from "@/lib/reports/transform";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;

  const row = await prisma.report.findUnique({
    where: { id },
    include: { recommendations: true },
  });

  if (!row) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  return NextResponse.json({ report: serializeReportWithRecommendations(row) });
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;

  await prisma.report.delete({ where: { id } }).catch(() => null);

  return new NextResponse(null, { status: 204 });
}
