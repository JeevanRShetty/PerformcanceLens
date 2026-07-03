import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeReport } from "@/lib/reports/transform";

const PAGE_SIZE = 20;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const favoriteOnly = searchParams.get("favorite") === "true";
  const cursor = searchParams.get("cursor");

  const rows = await prisma.report.findMany({
    where: favoriteOnly ? { isFavorite: true } : undefined,
    orderBy: { createdAt: "desc" },
    take: PAGE_SIZE + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasMore = rows.length > PAGE_SIZE;
  const page = hasMore ? rows.slice(0, PAGE_SIZE) : rows;

  return NextResponse.json({
    reports: page.map(serializeReport),
    nextCursor: hasMore ? page[page.length - 1].id : null,
  });
}
