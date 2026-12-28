import type { Metadata } from "next";
import { getServerMessages } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getServerMessages();
  return pageMetadata({
    title: messages.disclaimer.title,
    description: messages.disclaimer.p1,
    path: "/disclaimer",
  });
}

export default async function DisclaimerPage() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.disclaimer.title}</h1>
      <div className="mt-6 flex flex-col gap-4 text-sm leading-relaxed text-muted">
        <p>{messages.disclaimer.p1}</p>
        <p>{messages.disclaimer.p2}</p>
        <p>{messages.disclaimer.contact.replace("{contact}", messages.common.contact)}</p>
        <p>{messages.disclaimer.draft}</p>
      </div>
    </main>
  );
}
