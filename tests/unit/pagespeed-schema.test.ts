import { describe, expect, it } from "vitest";
import {
  pageSpeedResponseSchema,
  auditRequestSchema,
} from "@/lib/pagespeed/schema";
import fixture from "../fixtures/psi-sample.json";

describe("pageSpeedResponseSchema", () => {
  it("accepts a real-shaped PSI payload", () => {
    const result = pageSpeedResponseSchema.safeParse(fixture);
    expect(result.success).toBe(true);
  });

  it("rejects a payload missing categories", () => {
    const malformed = { lighthouseResult: { audits: {} } };
    const result = pageSpeedResponseSchema.safeParse(malformed);
    expect(result.success).toBe(false);
  });

  it("rejects a payload with the wrong shape entirely", () => {
    const result = pageSpeedResponseSchema.safeParse({
      error: "quota exceeded",
    });
    expect(result.success).toBe(false);
  });
});

describe("auditRequestSchema", () => {
  it("accepts a valid url + device", () => {
    const result = auditRequestSchema.safeParse({
      url: "https://example.com",
      device: "mobile",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid url", () => {
    const result = auditRequestSchema.safeParse({
      url: "not-a-url",
      device: "mobile",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid device", () => {
    const result = auditRequestSchema.safeParse({
      url: "https://example.com",
      device: "tablet",
    });
    expect(result.success).toBe(false);
  });
});
