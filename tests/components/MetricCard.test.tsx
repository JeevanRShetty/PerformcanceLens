import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MetricCard } from "@/components/ui/MetricCard";

describe("MetricCard", () => {
  it("shows the status as visible text, not color alone", () => {
    render(
      <MetricCard
        label="Performance"
        fillPercent={95}
        displayValue="95"
        status="good"
      />,
    );
    expect(screen.getByText("Good")).toBeInTheDocument();
    expect(screen.getByText("95")).toBeInTheDocument();
    expect(screen.getByText("Performance")).toBeInTheDocument();
  });

  it("labels a warning-status metric distinctly from a good one", () => {
    render(
      <MetricCard
        label="SEO"
        fillPercent={60}
        displayValue="60"
        status="warning"
      />,
    );
    expect(screen.getByText("Needs improvement")).toBeInTheDocument();
  });

  it("labels a critical-status metric distinctly", () => {
    render(
      <MetricCard
        label="Accessibility"
        fillPercent={20}
        displayValue="20"
        status="critical"
      />,
    );
    expect(screen.getByText("Poor")).toBeInTheDocument();
  });

  it("renders a trend description when provided", () => {
    render(
      <MetricCard
        label="Performance"
        fillPercent={80}
        displayValue="80"
        status="warning"
        trend={{ delta: 5, description: "+5 vs. last audit" }}
      />,
    );
    expect(screen.getByText("+5 vs. last audit")).toBeInTheDocument();
  });
});
