// Dummy values so importing server modules (env.ts et al.) doesn't throw
// during tests -- no real network/DB calls happen unless a test explicitly
// mocks past these.
process.env.PAGESPEED_API_KEY ??= "test-pagespeed-key";
process.env.GEMINI_API_KEY ??= "test-gemini-key";
process.env.AI_PROVIDER ??= "gemini";
process.env.DATABASE_URL ??= "postgresql://test:test@localhost:5432/test";

import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// The "server-only" package throws unless the bundler sets Next.js's
// "react-server" export condition, which vitest never does. Neutralize it
// here so server-only modules (env.ts, prisma.ts, etc.) are importable in
// tests -- Vitest never runs code in an actual client bundle anyway.
vi.mock("server-only", () => ({}));

// Not relying on vitest's `globals: true` (kept off so test files stay
// explicit about their imports) -- so Testing Library's auto-cleanup needs
// to be wired up by hand.
afterEach(() => {
  cleanup();
});
