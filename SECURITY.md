# Security Policy

## Reporting a vulnerability

If you find a security issue in PerfLens, please open a [GitHub Security
Advisory](https://github.com/JeevanRShetty/PerformcanceLens/security/advisories/new)
rather than a public issue. You should get a response within a few days.

## Supported versions

Only the latest commit on `main` is supported. This is a small open-source
project, not a versioned product with an LTS branch.

## Handling of secrets

`PAGESPEED_API_KEY` and `GEMINI_API_KEY` are read exclusively in server-only
modules (guarded by the `server-only` package) and are never sent to the
browser. If you're auditing a fork or a PR, the thing to check is that no new
code imports `@/lib/env` or the PageSpeed/Gemini clients from a `"use client"`
component.

## Fixed history

The original prototype called the PageSpeed Insights API directly from the
browser with the API key inlined via a `VITE_`-prefixed environment variable,
which Vite embeds into the client bundle -- meaning the key was extractable
from any deployed build. The Next.js rebuild moved every third-party API call
(PageSpeed, Gemini) behind server-side route handlers specifically to close
this. See [ARCHITECTURE.md](./ARCHITECTURE.md) for the current request flow.
