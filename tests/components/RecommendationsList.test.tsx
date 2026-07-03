import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RecommendationsList } from "@/components/report/RecommendationsList";
import type { Recommendation } from "@/types/report";

const recommendations: Recommendation[] = [
  {
    id: "1",
    category: "seo",
    title: "Low priority fix",
    cause: "cause",
    fix: "fix",
    estimatedImpact: "impact",
    priority: "low",
  },
  {
    id: "2",
    category: "performance",
    title: "High priority fix",
    cause: "cause",
    fix: "fix",
    estimatedImpact: "impact",
    priority: "high",
  },
];

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

describe("RecommendationsList", () => {
  it("orders recommendations by priority, high first", async () => {
    renderWithClient(
      <RecommendationsList reportId="r1" initial={recommendations} />,
    );

    const titles = await screen.findAllByRole("heading", { level: 3 });
    expect(titles[0]).toHaveTextContent("High priority fix");
    expect(titles[1]).toHaveTextContent("Low priority fix");
  });

  it("renders a visible priority label, not color alone", async () => {
    renderWithClient(
      <RecommendationsList reportId="r1" initial={recommendations} />,
    );
    expect(await screen.findByText("High priority")).toBeInTheDocument();
    expect(await screen.findByText("Low priority")).toBeInTheDocument();
  });
});
