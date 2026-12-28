import Link from "next/link";
import { HeroMotif } from "@/components/hero-motif";
import { Reveal } from "@/components/reveal";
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
      title: messages.nav.admission,
      text: messages.home.toolAdmission,
      action: messages.home.start,
    },
    {
      href: "/budget",
      index: "02",
      title: messages.nav.budget,
      text: messages.home.toolBudget,
      action: messages.home.openBudget,
    },
    {
      href: "/food",
      index: "03",
      title: messages.nav.food,
      text: messages.home.toolFood,
      action: messages.home.openFood,
    },
    {
      href: "/cities",
      index: "04",
      title: messages.nav.cities,
      text: messages.home.toolCities,
      action: messages.home.openCities,
    },
  ];

  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-[var(--app-content-width)] flex-col gap-12 px-6 py-12"
    >
      <section className="grid items-end gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(15rem,0.75fr)]">
        <div>
          <p className="enter text-xs font-medium uppercase tracking-[0.16em] text-accent">
            {messages.home.kicker}
          </p>
          <h1 className="enter enter-2 mt-3 max-w-3xl text-4xl leading-[1.05] sm:text-6xl">
            {messages.home.headline}
          </h1>
          <p className="enter enter-3 mt-5 max-w-2xl text-base leading-relaxed text-muted">
            {messages.home.intro}
          </p>
        </div>
        <aside className="enter enter-4 flex flex-col items-start gap-5">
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
          {tools.map((tool, index) => (
            <li key={tool.href}>
              <Reveal delay={(index + 1) as 1 | 2 | 3 | 4}>
                <div className="tool-row">
                  <span className="num font-display text-2xl text-accent">{tool.index}</span>
                  <span>
                    <span className="block font-display text-xl">{tool.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted">
                      {tool.text}
                    </span>
                  </span>
                  <Link
                    href={tool.href}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent"
                  >
                    {tool.action}
                    <span className="tool-arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
