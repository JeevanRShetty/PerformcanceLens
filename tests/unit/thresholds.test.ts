import { describe, expect, it } from "vitest";
import {
  getMetricGoodness,
  getMetricStatus,
  getScoreStatus,
} from "@/lib/reports/thresholds";

describe("getScoreStatus", () => {
  it("classifies >=90 as good", () => {
    expect(getScoreStatus(90)).toBe("good");
    expect(getScoreStatus(100)).toBe("good");
  });

  it("classifies 50-89 as warning", () => {
    expect(getScoreStatus(50)).toBe("warning");
    expect(getScoreStatus(89)).toBe("warning");
  });

  it("classifies <50 as critical", () => {
    expect(getScoreStatus(0)).toBe("critical");
    expect(getScoreStatus(49)).toBe("critical");
  });
});

describe("getMetricStatus / getMetricGoodness for LCP", () => {
  it("is good at/below 2500ms with full goodness", () => {
    expect(getMetricStatus("lcpMs", 2000)).toBe("good");
    expect(getMetricGoodness("lcpMs", 2000)).toBe(100);
  });

  it("is critical at/above the poor threshold with zero goodness", () => {
    expect(getMetricStatus("lcpMs", 5000)).toBe("critical");
    expect(getMetricGoodness("lcpMs", 5000)).toBe(0);
  });

  it("interpolates goodness in the warning band", () => {
    // Midpoint of 2500-4000 => ~50
    expect(getMetricStatus("lcpMs", 3250)).toBe("warning");
    expect(getMetricGoodness("lcpMs", 3250)).toBe(50);
  });
});

describe("getMetricStatus for CLS (a unitless, low-magnitude metric)", () => {
  it("respects the 0.1 / 0.25 thresholds", () => {
    expect(getMetricStatus("clsScore", 0.05)).toBe("good");
    expect(getMetricStatus("clsScore", 0.18)).toBe("warning");
    expect(getMetricStatus("clsScore", 0.3)).toBe("critical");
  });
});
