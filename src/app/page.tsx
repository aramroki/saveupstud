import Link from "next/link";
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
      <section className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)] lg:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
            {messages.home.kicker}
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-tight sm:text-5xl">
            {messages.home.headline}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">
            {messages.home.intro}
          </p>
        </div>
        <aside className="panel p-5">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
            {messages.home.dataLabel}
          </p>
          <p className="num mt-3 text-sm leading-relaxed" role="status">
            {counters}
          </p>
          <p className="mt-3 text-sm text-muted">{messages.home.phaseNote}</p>
        </aside>
      </section>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="text-2xl">
          {messages.home.toolsTitle}
        </h2>
        <ol className="rule-list mt-6">
          {tools.map((tool) => (
            <li
              key={tool.href}
              className="grid gap-3 border-b border-line py-5 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:items-center"
            >
              <span className="num font-display text-2xl text-accent">{tool.index}</span>
              <span>
                <span className="block font-display text-xl">{tool.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">{tool.text}</span>
              </span>
              <Link
                href={tool.href}
                className="inline-flex min-h-11 items-center text-sm font-medium text-accent"
              >
                {tool.action}
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
