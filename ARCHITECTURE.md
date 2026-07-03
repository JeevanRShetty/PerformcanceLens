# Architecture

## Request flow

**Running a new audit**

```
Browser (UrlForm)
  -> POST /api/audit  { url, device }
       -> zod validates the request body
       -> server-side call to Google PageSpeed Insights (PAGESPEED_API_KEY,
          never sent to the browser)
       -> zod validates the (partial) PSI response shape
       -> normalizeAudit() extracts scores/Core Web Vitals/opportunities
       -> persisted as a Report row (Postgres, via Prisma)
  <- { report } (includes the new report's id)
Browser redirects to /report/[id]
```

**Viewing a report (including a shared link)**

```
GET /report/[id]
  -> Server Component queries Prisma directly (no self-fetch over HTTP)
  -> generateMetadata() sets OpenGraph tags from the report's real scores
  -> renders ScoreOverview / CoreWebVitalsChart (client components, but fed
     server-fetched data as props -- no client-side loading state for the
     numbers that are already known at request time)
  -> RecommendationsList mounts client-side and either shows cached
     recommendations (if the audit already generated them) or triggers
     POST /api/reports/[id]/recommendations to generate them on demand
```

This is why the report page is fast on first load even though AI generation
is comparatively slow: the scores and Core Web Vitals are in the initial HTML
(SSR straight from Postgres), and only the AI panel has its own loading state.

**Generating AI recommendations**

```
POST /api/reports/[id]/recommendations
  -> loads the report's stored rawResult (the full PSI JSON) from Postgres
  -> normalizeAudit() again, to get scores/metrics/opportunities
  -> getAIProvider() -> GeminiProvider.generateRecommendations(input)
       -> Gemini call uses responseSchema (structured output), constraining
          the model to JSON matching our shape
       -> response is still re-validated with recommendationListSchema
          (zod) before being trusted -- a model is an untrusted input
          source regardless of how it was prompted
  -> persisted as Recommendation rows, linked to the Report
  <- { recommendations }
```

If this call fails (bad Gemini key, quota, malformed output), the route
returns a 502 and the UI shows a retry button -- the rest of the report page
is unaffected, since recommendations are additive, not blocking.

## Directory layout

```
src/
  app/                    # Next.js App Router: pages + API routes
    api/audit/            # POST: run + persist an audit
    api/reports/          # list/detail/delete/favorite/export/recommendations
    report/[id]/          # SSR shareable report page
    history/               # saved reports list
  components/
    ui/                   # generic, reusable primitives (ScoreRing, MetricCard, Skeletons, icons)
    audit/                # the home-page URL form + device picker
    report/               # report-page-specific composition (charts, recs, share/export)
    history/               # history-page-specific composition
    layout/                # header/footer/theme
    providers/             # React Query provider
  hooks/                  # client-side data hooks (React Query wrappers)
  lib/
    env.ts                # zod-validated server env (single source of truth for secrets)
    prisma.ts             # PrismaClient singleton (hot-reload safe)
    pagespeed/             # PSI client + response schema
    ai/                    # AIProvider interface, Gemini implementation, prompt, output schema
    reports/               # PSI -> normalized-report transform, Lighthouse thresholds
    export/                # JSON/PDF rendering
  types/                  # shared TS types for the report/recommendation shape
prisma/
  schema.prisma           # Report + Recommendation models
  seed.ts                 # seeds a few real audits (used for demo data)
tests/
  unit/                   # Vitest: schemas, transforms, route handlers (mocked), AIProvider
  components/             # Vitest + Testing Library: MetricCard, RecommendationsList
  e2e/                    # Playwright: SSR report page (real DB), audit form wiring (mocked API)
```

## Why Next.js over the original Vite SPA

The original prototype called Google's PageSpeed API directly from the
browser with an inlined API key -- a real vulnerability, not a style
preference. Fixing that requires _some_ server. Next.js App Router was chosen
over "Vite SPA + a small Express server" because the report page also
benefits from SSR: a shared `/report/[id]` link should render real content
(and real OpenGraph tags) without a client-side loading waterfall, and
without needing a second deployable service.

## AI provider abstraction

`src/lib/ai/provider.ts` defines a one-method interface:

```ts
export interface AIProvider {
  generateRecommendations(
    input: RecommendationInput,
  ): Promise<RecommendationItem[]>;
}
```

`GeminiProvider` is the only implementation shipped today, chosen because
Gemini's free tier is genuinely usable for a self-hosted OSS project (no
billing setup required). The interface exists so that isn't a permanent
commitment: adding Anthropic, OpenAI, or a local model later is a new class
plus one line in `getAIProvider()`'s switch -- no changes to the API route or
any UI component, both of which depend only on the interface. See
[CONTRIBUTING.md](./CONTRIBUTING.md#adding-a-new-aiprovider).

Model output is validated against `recommendationListSchema` (zod) even
though Gemini's structured-output mode already constrains the shape --
structured output reduces malformed responses, it doesn't guarantee them
away, and a model is treated as an untrusted input source like any external
API.

## Data model rationale

- **`Report.rawResult` stores the full PSI JSON**, not just the extracted
  scores. This is what makes JSON export, PDF export, and AI recommendation
  generation all possible _after the fact_ without re-hitting the PageSpeed
  API (which is rate-limited and slow) -- a report can regenerate its AI
  recommendations or be re-exported anytime using data that's already local.
- **`Report.isFavorite` is a boolean column, not a join table.** PerfLens has
  no multi-user auth in scope -- every report belongs to a single deployed
  instance, not a specific account -- so a many-to-many favorites table would
  model a relationship that doesn't exist yet.
- **`Recommendation` is a separate table (1-to-many on `Report`)**, not a JSON
  column on `Report`, because the UI needs to query/sort/filter individual
  recommendations (by priority) and because keeping them as rows makes a
  future "regenerate just this one" or "mark as done" feature a column
  addition rather than a JSON-blob rewrite.

## Why Postgres (via Neon) instead of SQLite

SQLite was the original plan specifically for its zero-setup contributor
experience. That changed once a **live deployment** entered scope: Vercel's
serverless functions run on an ephemeral, effectively read-only filesystem,
so a SQLite file cannot persist across requests or deployments there. Neon's
free tier keeps the setup cost close to SQLite's (one signup, one connection
string, no local database process to run) while working identically in local
dev and in production -- so there's one code path, one `DATABASE_URL`, no
per-environment branching in the Prisma schema.

## What would change at real scale

This is a portfolio-scale project, not a multi-tenant SaaS, and some
shortcuts are deliberate:

- **Audits run synchronously inside the request** (`POST /api/audit` blocks
  for the full 20-40s PSI run). At real scale this would move to a queue
  (e.g. a background job that the client polls or subscribes to), so a slow
  PSI response doesn't hold open an HTTP connection or a serverless function
  invocation.
- **No per-user auth or rate limiting.** Every report is globally visible to
  anyone with its `/report/[id]` link (by design, for shareability) and
  there's no per-caller quota on `/api/audit`. A multi-tenant version would
  need accounts, ownership on `Report`, and rate limiting in front of the
  PageSpeed/Gemini calls (both of which have their own quotas that a public
  deployment could otherwise exhaust).
- **AI recommendations regenerate per report, not per unique (scores,
  metrics) combination.** Two identical audits of the same site pay for two
  Gemini calls. A cache keyed on the normalized input would cut AI costs at
  higher volume.
