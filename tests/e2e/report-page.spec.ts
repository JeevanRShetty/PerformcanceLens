import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
let reportId: string;

test.beforeAll(async () => {
  const report = await prisma.report.create({
    data: {
      url: "https://e2e-fixture.example.com",
      device: "mobile",
      performanceScore: 73,
      seoScore: 88,
      accessibilityScore: 91,
      bestPracticesScore: 82,
      lcpMs: 2800,
      clsScore: 0.12,
      inpMs: 210,
      fcpMs: 1500,
      tbtMs: 260,
      rawResult: "{}",
    },
  });
  reportId = report.id;
});

test.afterAll(async () => {
  await prisma.report.delete({ where: { id: reportId } }).catch(() => null);
  await prisma.$disconnect();
});

test("a shared report link renders via SSR without re-running the audit", async ({
  page,
}) => {
  await page.goto(`/report/${reportId}`);

  await expect(
    page.getByRole("heading", { name: "https://e2e-fixture.example.com" }),
  ).toBeVisible();
  await expect(page.getByText("73", { exact: true }).first()).toBeVisible();
});

test("an unknown report id shows the not-found state", async ({ page }) => {
  await page.goto("/report/does-not-exist");
  await expect(page.getByText(/couldn't find that report/i)).toBeVisible();
});
