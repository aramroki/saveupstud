import { AnimatedShinyButton } from "@/components/animated-shiny-button";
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
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{messages.home.title}</h1>
      <p className="text-xl font-semibold">
        {messages.home.heroPrefix}{" "}
        <WordRotate words={messages.home.heroWords} className="text-accent" />
      </p>
      <p className="max-w-2xl text-base leading-relaxed text-muted">{messages.home.intro}</p>
      <p className="text-sm text-muted" role="status">
        {counters}
      </p>
      <p className="text-sm text-muted">{messages.home.phaseNote}</p>
      <MascotTip />
      <AnimatedShinyButton url="/abiturient" className="w-fit">
        {messages.home.start}
      </AnimatedShinyButton>
    </main>
  );
}
