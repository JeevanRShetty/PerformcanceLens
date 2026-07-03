import { UrlForm } from "@/components/audit/UrlForm";

const FEATURES = [
  {
    title: "Real Lighthouse data",
    description:
      "Every report is a real PageSpeed Insights audit, run server-side against the live URL you give it.",
  },
  {
    title: "AI recommendations",
    description:
      "A senior-consultant-style breakdown of why each score is low, how to fix it, and roughly how much it'll help.",
  },
  {
    title: "Shareable history",
    description:
      "Every audit is saved with its own link, so you can revisit, compare over time, or send a report to a teammate.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <div className="max-w-3xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">
          AI-powered performance analysis
        </p>
        <h1 className="text-5xl font-bold tracking-tight text-fg sm:text-7xl">
          PerfLens
        </h1>
        <p className="mt-6 text-lg text-fg-muted sm:text-xl">
          Analyze any website like Lighthouse and PageSpeed Insights, then get
          senior-engineer-quality AI recommendations on exactly what to fix and
          why.
        </p>
      </div>

      <div className="mt-14">
        <UrlForm />
      </div>

      <div className="mt-24 grid grid-cols-1 gap-8 sm:grid-cols-3">
        {FEATURES.map((feature) => (
          <div key={feature.title}>
            <h2 className="text-base font-semibold text-fg">{feature.title}</h2>
            <p className="mt-2 text-sm text-fg-muted">{feature.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
