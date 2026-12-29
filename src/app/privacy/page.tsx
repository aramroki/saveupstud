import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getServerMessages } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getServerMessages();
  return {
    title: messages.privacy.title,
    description: messages.privacy.localStorage,
  };
}

export default async function PrivacyPage() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <PageHeader title={messages.privacy.title} />
      <div className="mt-6 flex flex-col gap-4 text-sm leading-relaxed text-muted">
        <p>{messages.privacy.localStorage}</p>
        <p>{messages.privacy.data}</p>
        <p>{messages.privacy.contact.replace("{contact}", messages.common.contact)}</p>
        <p>{messages.privacy.draft}</p>
      </div>
    </main>
  );
}
