import type { Metadata } from "next";
import Link from "next/link";
import { getServerMessages } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getServerMessages();
  return pageMetadata({
    title: messages.errors.notFoundTitle,
    description: messages.errors.notFoundText,
    path: "/",
    index: false,
  });
}

export default async function NotFound() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.errors.notFoundTitle}</h1>
      <p className="mt-4 text-sm text-muted">{messages.errors.notFoundText}</p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-contrast"
      >
        {messages.errors.home}
      </Link>
    </main>
  );
}
