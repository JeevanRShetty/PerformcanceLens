import { describe, expect, it } from "vitest";
import { recommendationListSchema } from "@/lib/ai/schema";

const validItem = {
  category: "performance" as const,
  title: "Compress the hero image",
  cause: "The hero image is a 2.1MB PNG, driving LCP to 3.1s.",
  fix: "Serve it as WebP/AVIF and add width/height to avoid layout shift.",
  estimatedImpact:
    "Could cut LCP by roughly 800ms based on the current payload size.",
  priority: "high" as const,
};

describe("recommendationListSchema", () => {
  it("accepts a well-formed list of recommendations", () => {
    const result = recommendationListSchema.safeParse([validItem]);
    expect(result.success).toBe(true);
  });

  it("rejects an empty list (must ground at least one finding)", () => {
    const result = recommendationListSchema.safeParse([]);
    expect(result.success).toBe(false);
  });

  it("rejects more than 8 recommendations", () => {
    const result = recommendationListSchema.safeParse(Array(9).fill(validItem));
    expect(result.success).toBe(false);
  });

  it("rejects an invalid priority value", () => {
    const result = recommendationListSchema.safeParse([
      { ...validItem, priority: "urgent" },
    ]);
    expect(result.success).toBe(false);
  });

  it("rejects a missing required field", () => {
    const { fix: _fix, ...withoutFix } = validItem;
    const result = recommendationListSchema.safeParse([withoutFix]);
    expect(result.success).toBe(false);
  });
});
