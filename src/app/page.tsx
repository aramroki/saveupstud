import { AnimatedShinyButton } from "@/components/animated-shiny-button";
import { Mascot } from "@/components/mascot";
import { MascotTip } from "@/components/mascot-tip";
import { WordRotate } from "@/components/word-rotate";
import { getStats } from "@/features/admission/queries";
import messages from "@/messages/ru.json";

export default async function Home() {
  const stats = await getStats();
  const counters =
    stats.universities !== null && stats.programmes !== null
      ? messages.home.stats
          .replace("{universities}", String(stats.universities))
          .replace("{programmes}", String(stats.programmes))
      : messages.home.statsMissing;

  return (
    <main
      id="main"
      className="mx-auto flex min-h-[70vh] w-full max-w-[var(--app-content-width)] flex-col justify-center gap-6 px-6 py-12"
    >
      <section className="card-brutal -rotate-1 rounded-lg bg-pastel-green p-6 text-text sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-xl flex-col gap-4">
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
              {messages.home.title}
            </h1>
            <p className="text-xl font-bold">
              {messages.home.heroPrefix}{" "}
              <WordRotate
                words={messages.home.heroWords}
                className="text-accent underline decoration-wavy underline-offset-4"
              />
            </p>
            <p className="text-base leading-relaxed">{messages.home.intro}</p>
            <AnimatedShinyButton url="/abiturient" className="w-fit rounded-full">
              {messages.home.start}
            </AnimatedShinyButton>
          </div>
          <Mascot className="w-40 shrink-0 sm:w-52" />
        </div>
      </section>

      <p className="text-sm text-muted" role="status">
        {counters}
      </p>
      <p className="text-sm text-muted">{messages.home.phaseNote}</p>
      <MascotTip />
    </main>
  );
}
