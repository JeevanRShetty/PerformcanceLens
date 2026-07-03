import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight text-fg"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-fg"
          >
            P
          </span>
          PerfLens
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1">
          <Link
            href="/history"
            className="rounded-full px-4 py-2 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
          >
            History
          </Link>
          <a
            href="https://github.com/JeevanRShetty/PerformcanceLens"
            target="_blank"
            rel="noreferrer"
            className="rounded-full px-4 py-2 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
          >
            GitHub
          </a>
          <div className="ml-2">
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  );
}
