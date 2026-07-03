import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { serializeReport } from "@/lib/reports/transform";

const bodySchema = z.object({ favorite: z.boolean() });

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const row = await prisma.report
    .update({
      where: { id },
      data: { isFavorite: parsed.data.favorite },
    })
    .catch(() => null);

  if (!row) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  return NextResponse.json({ report: serializeReport(row) });
}
