import { describe, expect, it } from "vitest";
import type { AIProvider } from "@/lib/ai/provider";
import type { RecommendationItem } from "@/lib/ai/schema";

/**
 * Demonstrates why the AIProvider interface exists: route/UI-level code
 * (and tests) can depend on this fake instead of ever calling Gemini,
 * keeping tests fast, free, and network-independent.
 */
class MockAIProvider implements AIProvider {
  async generateRecommendations(): Promise<RecommendationItem[]> {
    return [
      {
        category: "performance",
        title: "Mock recommendation",
        cause: "Mocked cause",
        fix: "Mocked fix",
        estimatedImpact: "Mocked impact",
        priority: "medium",
      },
    ];
  }
}

describe("AIProvider interface", () => {
  it("a conforming implementation can stand in for the real provider", async () => {
    const provider: AIProvider = new MockAIProvider();
    const result = await provider.generateRecommendations({
      url: "https://example.com",
      device: "mobile",
      scores: {
        performance: 40,
        seo: 90,
        accessibility: 90,
        bestPractices: 90,
      },
      metrics: {
        lcpMs: 4000,
        clsScore: 0.3,
        inpMs: 400,
        fcpMs: 2500,
        tbtMs: 500,
      },
      opportunities: [],
    });

    expect(result).toHaveLength(1);
    expect(result[0].priority).toBe("medium");
  });
});

describe("getAIProvider factory", () => {
  it("returns a provider exposing generateRecommendations for AI_PROVIDER=gemini", async () => {
    const { getAIProvider } = await import("@/lib/ai/provider");
    const provider = getAIProvider();
    expect(typeof provider.generateRecommendations).toBe("function");
  });
});
