# Contributing to PerfLens

Thanks for considering a contribution. This is a small project, so the
process is intentionally lightweight.

## Local setup

```bash
git clone https://github.com/JeevanRShetty/PerformcanceLens.git
cd PerformcanceLens
pnpm install
cp .env.example .env   # fill in PAGESPEED_API_KEY, GEMINI_API_KEY, DATABASE_URL
pnpm prisma:migrate    # applies migrations to your DATABASE_URL
pnpm dev
```

See [README.md](./README.md#environment-variables) for where to get each key
for free.

## Branch naming

`type/short-description`, e.g. `fix/audit-timeout`, `feat/compare-view`,
`docs/readme-screenshots`. Matches the Conventional Commits types below.

## Commit conventions

This repo loosely follows [Conventional Commits](https://www.conventionalcommits.org/):
`feat: add favorite toggle to history`, `fix: handle PSI 429 responses`,
`docs: clarify Gemini setup`, `test: cover metric threshold edge cases`.

## Adding a new AIProvider

The AI layer is deliberately pluggable (see [ARCHITECTURE.md](./ARCHITECTURE.md#ai-provider-abstraction)).
To add a new backend (Anthropic, OpenAI, Groq, a local model, etc.):

1. Create `src/lib/ai/<provider>.ts` exporting a class that implements the
   `AIProvider` interface from `src/lib/ai/provider.ts`
   (`generateRecommendations(input): Promise<RecommendationItem[]>`).
2. Add a case for it in `getAIProvider()` in `src/lib/ai/provider.ts`, keyed
   off the `AI_PROVIDER` env var.
3. Add the new value to the `AI_PROVIDER` enum in `src/lib/env.ts`.
4. Re-validate the model's output against `recommendationListSchema`
   (`src/lib/ai/schema.ts`) before returning it -- never trust raw model
   output, even with structured-output modes.

No route or UI code should need to change.

## Database changes

Edit `prisma/schema.prisma`, then run:

```bash
pnpm exec prisma migrate dev --name <describe-the-change>
```

Commit the generated migration folder under `prisma/migrations/`.

## Before opening a PR

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

All four must pass -- CI will enforce this either way, but it's faster to
catch locally. If your change affects setup or behavior, update the relevant
doc (README/ARCHITECTURE/ROADMAP) in the same PR.

## Pull request guidelines

- Keep PRs focused -- one feature/fix per PR.
- Fill in the PR template's test plan checklist.
- If you're picking up a v2 item from [ROADMAP.md](./ROADMAP.md), open an
  issue describing your approach before investing in a large PR.

## Coding standards

- TypeScript strict mode; avoid `any`.
- Server-only code (API keys, Prisma, third-party API calls) must live behind
  the `server-only` package guard and never be imported from a `"use client"`
  component.
- Prefer editing existing components/hooks over introducing new abstractions
  -- see the project's general engineering conventions in this file and in
  [ARCHITECTURE.md](./ARCHITECTURE.md).
