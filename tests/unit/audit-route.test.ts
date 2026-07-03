import { describe, expect, it, vi, beforeEach } from "vitest";

const mockCreate = vi.fn();
vi.mock("@/lib/prisma", () => ({
  prisma: { report: { create: (...args: unknown[]) => mockCreate(...args) } },
}));

const mockRunPageSpeedAudit = vi.fn();
vi.mock("@/lib/pagespeed/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/pagespeed/client")>(
    "@/lib/pagespeed/client",
  );
  return {
    ...actual,
    runPageSpeedAudit: (...args: unknown[]) => mockRunPageSpeedAudit(...args),
  };
});

import fixture from "../fixtures/psi-sample.json";
import { pageSpeedResponseSchema } from "@/lib/pagespeed/schema";
import { PageSpeedTimeoutError } from "@/lib/pagespeed/client";
import { POST } from "@/app/api/audit/route";

const psi = pageSpeedResponseSchema.parse(fixture);

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/audit", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
}

beforeEach(() => {
  mockCreate.mockReset();
  mockRunPageSpeedAudit.mockReset();
});

describe("POST /api/audit", () => {
  it("returns 400 for an invalid URL", async () => {
    const response = await POST(
      jsonRequest({ url: "not-a-url", device: "mobile" }),
    );
    expect(response.status).toBe(400);
    expect(mockRunPageSpeedAudit).not.toHaveBeenCalled();
  });

  it("persists a normalized report and returns 201 on success", async () => {
    mockRunPageSpeedAudit.mockResolvedValue(psi);
    mockCreate.mockResolvedValue({
      id: "report_1",
      url: "https://example.com",
      device: "mobile",
      performanceScore: 62,
      seoScore: 92,
      accessibilityScore: 88,
      bestPracticesScore: 79,
      lcpMs: 3120,
      clsScore: 0.18,
      inpMs: 340,
      fcpMs: 1650,
      tbtMs: 420,
      rawResult: JSON.stringify(psi),
      isFavorite: false,
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });

    const response = await POST(
      jsonRequest({ url: "https://example.com", device: "mobile" }),
    );
    expect(response.status).toBe(201);

    const body = await response.json();
    expect(body.report.id).toBe("report_1");
    expect(body.report.scores.performance).toBe(62);
    expect(mockCreate).toHaveBeenCalledOnce();
  });

  it("returns 504 when the PageSpeed audit times out", async () => {
    mockRunPageSpeedAudit.mockRejectedValue(
      new PageSpeedTimeoutError("timed out"),
    );

    const response = await POST(
      jsonRequest({ url: "https://example.com", device: "mobile" }),
    );
    expect(response.status).toBe(504);
    expect(mockCreate).not.toHaveBeenCalled();
  });
});
