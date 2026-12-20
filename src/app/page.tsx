import type { Metadata } from "next";
import Link from "next/link";
import { getStats } from "@/features/admission/queries";
import { getServerMessages } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getServerMessages();
  return {
    ...pageMetadata({
      title: messages.meta.title,
      description: messages.meta.description,
      path: "/",
    }),
    title: { absolute: messages.meta.title },
  };
}

export default async function Home() {
  const messages = await getServerMessages();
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
      <p className="max-w-2xl text-base leading-relaxed text-muted">{messages.home.intro}</p>
      <p className="text-sm text-muted" role="status">
        {counters}
      </p>
      <p className="text-sm text-muted">{messages.home.phaseNote}</p>
      <Link
        href="/abiturient"
        className="inline-flex min-h-11 w-fit items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-contrast"
      >
        {messages.home.start}
      </Link>
    </main>
  );
}
