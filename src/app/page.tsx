import Link from "next/link";
import { HeroMotif } from "@/components/hero-motif";
import { ToolMark } from "@/components/tool-mark";
import { getStats } from "@/features/admission/queries";
import { getServerMessages } from "@/lib/i18n-server";

export default async function Home() {
  const messages = await getServerMessages();
  const stats = await getStats();
  const counters =
    stats.universities !== null && stats.programmes !== null
      ? messages.home.stats
          .replace("{universities}", String(stats.universities))
          .replace("{programmes}", String(stats.programmes))
      : messages.home.statsMissing;

  const tools = [
    {
      href: "/abiturient",
      index: "01",
      mark: "admission" as const,
      title: messages.nav.admission,
      text: messages.home.toolAdmission,
      action: messages.home.start,
      primary: true,
    },
    {
      href: "/budget",
      index: "02",
      mark: "budget" as const,
      title: messages.nav.budget,
      text: messages.home.toolBudget,
      action: messages.home.openBudget,
      primary: false,
    },
    {
      href: "/food",
      index: "03",
      mark: "food" as const,
      title: messages.nav.food,
      text: messages.home.toolFood,
      action: messages.home.openFood,
      primary: false,
    },
    {
      href: "/cities",
      index: "04",
      mark: "cities" as const,
      title: messages.nav.cities,
      text: messages.home.toolCities,
      action: messages.home.openCities,
      primary: false,
    },
  ];

  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-[var(--app-content-width)] flex-col gap-12 px-6 py-10"
    >
      <section className="grid items-end gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(16rem,0.8fr)]">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
            {messages.home.kicker}
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-[1.05] sm:text-6xl">
            {messages.home.headline}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">
            {messages.home.intro}
          </p>
          <div className="hero-actions">
            <Link
              href="/abiturient"
              className="btn btn-primary btn-ink inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-5 py-2 text-sm font-medium"
            >
              {messages.home.start}
              <span className="btn-arrow" aria-hidden="true">
                →
              </span>
            </Link>
            <Link
              href="/budget"
              className="btn btn-secondary btn-ink inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-5 py-2 text-sm font-medium"
            >
              {messages.home.openBudget}
            </Link>
          </div>
        </div>
        <aside className="flex flex-col items-start gap-5">
          <HeroMotif />
          <p className="text-sm leading-relaxed text-muted" role="status">
            {counters}
          </p>
        </aside>
      </section>

      <section className="stat-strip" aria-label={messages.home.dataLabel}>
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-muted">
            {messages.home.universitiesLabel}
          </p>
          <p className="num mt-2 font-display text-3xl">
            {stats.universities ?? messages.home.statsUnavailable}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-muted">
            {messages.home.programmesLabel}
          </p>
          <p className="num mt-2 font-display text-3xl">
            {stats.programmes ?? messages.home.statsUnavailable}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-muted">
            {messages.home.yearLabel}
          </p>
          <p className="num mt-2 font-display text-3xl">{messages.home.yearValue}</p>
        </div>
      </section>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="text-2xl">
          {messages.home.toolsTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">{messages.home.phaseNote}</p>
        <ol className="rule-list mt-6">
          {tools.map((tool) => (
            <li key={tool.href}>
              <div className="tool-row">
                <span className="tool-index">
                  <ToolMark name={tool.mark} />
                  <span className="num font-display text-xl text-accent">{tool.index}</span>
                </span>
                <span>
                  <span className="block font-display text-xl">{tool.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{tool.text}</span>
                </span>
                <Link
                  href={tool.href}
                  className={`btn btn-ink tool-action inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-3 py-2 text-sm font-medium ${
                    tool.primary ? "btn-primary" : "btn-secondary"
                  }`}
                >
                  {tool.action}
                  <span className="tool-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
