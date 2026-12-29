import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { getServerMessages } from "@/lib/i18n-server";

export default async function NotFound() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <PageHeader title={messages.errors.notFoundTitle} lede={messages.errors.notFoundText} />
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-sm bg-accent px-4 py-2 text-sm font-medium text-accent-contrast"
      >
        {messages.errors.home}
      </Link>
    </main>
  );
}
