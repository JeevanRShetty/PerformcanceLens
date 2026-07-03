import { test, expect } from "@playwright/test";

test("submitting a URL redirects to the returned report id", async ({
  page,
}) => {
  // Mocked at the browser network boundary so this smoke test never calls the
  // real PageSpeed/Gemini APIs -- it only verifies the client-side wiring
  // (form -> mutation -> redirect), not the audit pipeline itself.
  await page.route("**/api/audit", async (route) => {
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        report: {
          id: "e2e-mock-report",
          url: "https://example.com",
          device: "mobile",
          scores: {
            performance: 80,
            seo: 90,
            accessibility: 95,
            bestPractices: 85,
          },
          metrics: {
            lcpMs: 2000,
            clsScore: 0.05,
            inpMs: 150,
            fcpMs: 1200,
            tbtMs: 100,
          },
          isFavorite: false,
          createdAt: new Date().toISOString(),
        },
      }),
    });
  });

  await page.goto("/");
  await page
    .getByPlaceholder("https://example.com")
    .fill("https://example.com");
  await page.getByRole("button", { name: /analyze/i }).click();

  await page.waitForURL("**/report/e2e-mock-report");
  expect(page.url()).toContain("/report/e2e-mock-report");
});
