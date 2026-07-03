/**
 * Seeds the database with a handful of real audits so a fresh deployment
 * (or a new contributor's local DB) isn't an empty history page on first
 * visit. Run with `pnpm seed` -- requires real PAGESPEED_API_KEY and
 * GEMINI_API_KEY values in .env, since it performs genuine audits.
 *
 * The `pnpm seed` script sets NODE_OPTIONS=--conditions=react-server: this
 * file imports server-only modules (lib/pagespeed/client, lib/ai/provider),
 * and the `server-only` package only resolves to its no-op export under that
 * condition -- which Next.js sets automatically but a plain tsx/node
 * invocation does not.
 */
import { PrismaClient } from "@prisma/client";
import { runPageSpeedAudit } from "../src/lib/pagespeed/client";
import { normalizeAudit } from "../src/lib/reports/transform";
import { getAIProvider } from "../src/lib/ai/provider";

const prisma = new PrismaClient();

const SEED_TARGETS: { url: string; device: "mobile" | "desktop" }[] = [
  { url: "https://vercel.com", device: "mobile" },
  { url: "https://nextjs.org", device: "desktop" },
  { url: "https://react.dev", device: "mobile" },
  { url: "https://stripe.com", device: "desktop" },
];

async function seedOne(url: string, device: "mobile" | "desktop") {
  console.log(`Auditing ${url} (${device})...`);
  const psi = await runPageSpeedAudit(url, device);
  const normalized = normalizeAudit(psi);

  const report = await prisma.report.create({
    data: {
      url,
      device,
      performanceScore: normalized.scores.performance,
      seoScore: normalized.scores.seo,
      accessibilityScore: normalized.scores.accessibility,
      bestPracticesScore: normalized.scores.bestPractices,
      lcpMs: normalized.metrics.lcpMs,
      clsScore: normalized.metrics.clsScore,
      inpMs: normalized.metrics.inpMs,
      fcpMs: normalized.metrics.fcpMs,
      tbtMs: normalized.metrics.tbtMs,
      rawResult: JSON.stringify(psi),
    },
  });

  try {
    const provider = getAIProvider();
    const items = await provider.generateRecommendations({
      url,
      device,
      scores: normalized.scores,
      metrics: normalized.metrics,
      opportunities: normalized.opportunities,
    });

    await prisma.recommendation.createMany({
      data: items.map((item) => ({
        reportId: report.id,
        category: item.category,
        title: item.title,
        cause: item.cause,
        fix: item.fix,
        estimatedImpact: item.estimatedImpact,
        priority: item.priority,
        exampleCode: item.exampleCode ?? null,
      })),
    });
  } catch (error) {
    console.warn(
      `  (skipping AI recommendations for ${url}: ${(error as Error).message})`,
    );
  }

  console.log(
    `  -> saved report ${report.id} (performance ${normalized.scores.performance})`,
  );
}

async function main() {
  for (const target of SEED_TARGETS) {
    await seedOne(target.url, target.device).catch((error) => {
      console.error(`Failed to seed ${target.url}:`, error.message);
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
