export type Device = "mobile" | "desktop";
export type Priority = "low" | "medium" | "high";

export type CoreWebVitals = {
  lcpMs: number | null;
  clsScore: number | null;
  inpMs: number | null;
  fcpMs: number | null;
  tbtMs: number | null;
};

export type Scores = {
  performance: number;
  seo: number;
  accessibility: number;
  bestPractices: number;
};

export type Opportunity = {
  id: string;
  title: string;
  description?: string;
  displayValue?: string;
};

export type NormalizedAudit = {
  scores: Scores;
  metrics: CoreWebVitals;
  opportunities: Opportunity[];
};

export type Recommendation = {
  id: string;
  category: "performance" | "seo" | "accessibility" | "best-practices";
  title: string;
  cause: string;
  fix: string;
  estimatedImpact: string;
  priority: Priority;
  exampleCode?: string | null;
};

export type Report = {
  id: string;
  url: string;
  device: Device;
  scores: Scores;
  metrics: CoreWebVitals;
  isFavorite: boolean;
  createdAt: string;
};

export type ReportWithRecommendations = Report & {
  recommendations: Recommendation[];
};
