import Link from "next/link";
import { Mascot } from "@/components/mascot";
import messages from "@/messages/ru.json";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <Mascot className="w-36" />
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
