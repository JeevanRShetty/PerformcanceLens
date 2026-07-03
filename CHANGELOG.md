# Changelog

All notable changes to this project are documented here. Format loosely
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.0.0] - 2026-07-03

Complete rebuild of the original Vite prototype into a production-oriented
Next.js application.

### Added

- Next.js App Router migration (from a Vite + React Router SPA)
- Server-side PageSpeed Insights proxy (`POST /api/audit`), fixing the
  original prototype's client-exposed API key vulnerability
- Zod validation for outgoing requests and incoming PageSpeed responses
- Prisma + Postgres persistence for audit history
- Shareable, SSR'd report pages at `/report/[id]` with OpenGraph metadata
- `/history` page with favorites, delete, and pagination
- AI-generated recommendations via a pluggable `AIProvider` interface, backed
  by Google Gemini's structured-output mode
- Core Web Vitals visualization against real Lighthouse thresholds
  (replacing raw text metric values)
- PDF and JSON export per report
- Light/dark theme with a flash-free initial paint
- Vitest unit/component tests and a Playwright E2E smoke suite
- GitHub Actions CI (lint, typecheck, format check, unit tests, build, E2E)
- Full documentation set (README, ARCHITECTURE, CONTRIBUTING, ROADMAP,
  SECURITY, CODE_OF_CONDUCT) and GitHub issue/PR templates + Dependabot

### Changed

- `MetricCard` redesigned around a Recharts-based `ScoreRing` with
  threshold-based coloring, replacing plain label/value text
- `useAudit` now performs a mutation against the app's own API instead of
  calling Google directly from the browser

### Removed

- Client-side PageSpeed Insights call (`src/api/pagespeed.ts`) and the
  `VITE_PAGESPEED_API_KEY` environment variable
- `react-router-dom` (superseded by Next.js file-based routing)

## [0.0.0] - prototype

Initial Vite + React scaffold: a URL form, a client-side PageSpeed Insights
call, and four raw category scores. No history, AI, tests, or docs.
