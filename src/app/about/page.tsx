import type { Metadata } from "next";
import { getServerMessages } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getServerMessages();
  return pageMetadata({
    title: messages.about.title,
    description: messages.about.p1,
    path: "/about",
  });
}

export default async function AboutPage() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.about.title}</h1>
      <div className="mt-6 flex flex-col gap-4 text-sm leading-relaxed text-muted">
        {[messages.about.p1, messages.about.p2, messages.about.p3].map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </main>
  );
}
