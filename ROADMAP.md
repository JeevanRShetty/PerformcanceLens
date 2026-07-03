# Roadmap

## Shipped in v1

- Secure, server-side PageSpeed Insights proxy (no client-exposed API keys)
- AI-generated recommendations (Gemini), grounded in the actual audit data
- Saved history with favorites and delete
- Shareable, SSR'd report pages (`/report/[id]`)
- Core Web Vitals visualization with real Lighthouse thresholds
- PDF and JSON export
- Light/dark theme
- Test suite (Vitest + Playwright) and CI
- Live deployment with seeded example reports

## Planned for v2 (not built yet)

These are intentionally out of scope for v1 -- tracked here so issues/PRs
don't duplicate design work that hasn't happened yet.

- **Compare two sites** -- side-by-side report comparison for two URLs (or two
  points in time for the same URL).
- **Waterfall / network timeline** -- a request-level waterfall chart, which
  needs raw network timing data PageSpeed Insights' API doesn't expose today
  (would likely require running Lighthouse directly rather than via the PSI
  API).
- **Bundle analysis** -- static JS bundle breakdown for the analyzed site,
  which is a meaningfully different data source (source maps / build output)
  than a Lighthouse audit provides.
- **Third-party script deep analysis** -- attributing blocking time to
  specific third-party scripts beyond what PSI's `third-party-summary` audit
  already surfaces.
- **Keyboard shortcuts** -- a command-palette-style shortcut layer across the
  app.
- **Public analytics dashboard** -- aggregate stats across all audits ever
  run on a given deployment.

## Contributing to the roadmap

If you want to pick up one of the above, open an issue first describing your
approach -- see [CONTRIBUTING.md](./CONTRIBUTING.md).
