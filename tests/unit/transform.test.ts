import { describe, expect, it } from "vitest";
import { normalizeAudit, serializeReport } from "@/lib/reports/transform";
import { pageSpeedResponseSchema } from "@/lib/pagespeed/schema";
import fixture from "../fixtures/psi-sample.json";

const psi = pageSpeedResponseSchema.parse(fixture);

describe("normalizeAudit", () => {
  it("converts 0-1 category scores into 0-100 integers", () => {
    const result = normalizeAudit(psi);
    expect(result.scores).toEqual({
      performance: 62,
      seo: 92,
      accessibility: 88,
      bestPractices: 79,
    });
  });

  it("extracts Core Web Vitals from the matching audits", () => {
    const result = normalizeAudit(psi);
    expect(result.metrics.lcpMs).toBe(3120);
    expect(result.metrics.clsScore).toBe(0.18);
    expect(result.metrics.inpMs).toBe(340);
    expect(result.metrics.fcpMs).toBe(1650);
    expect(result.metrics.tbtMs).toBe(420);
  });

  it("only surfaces opportunities that scored below the passing threshold", () => {
    const result = normalizeAudit(psi);
    const ids = result.opportunities.map((o) => o.id);
    expect(ids).toContain("render-blocking-resources");
    expect(ids).toContain("unused-javascript");
    expect(ids).not.toContain("modern-image-formats");
  });
});

describe("serializeReport", () => {
  it("maps a Prisma row into the API/UI report shape", () => {
    const row = {
      id: "abc123",
      url: "https://example.com",
      device: "mobile" as const,
      performanceScore: 62,
      seoScore: 92,
      accessibilityScore: 88,
      bestPracticesScore: 79,
      lcpMs: 3120,
      clsScore: 0.18,
      inpMs: 340,
      fcpMs: 1650,
      tbtMs: 420,
      rawResult: "{}",
      isFavorite: false,
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    };

    const report = serializeReport(row);
    expect(report.id).toBe("abc123");
    expect(report.scores.performance).toBe(62);
    expect(report.metrics.lcpMs).toBe(3120);
    expect(report.createdAt).toBe("2026-01-01T00:00:00.000Z");
  });
});
