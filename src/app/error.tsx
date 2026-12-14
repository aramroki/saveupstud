"use client";

import { useMessages } from "@/lib/i18n-client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const messages = useMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10" role="alert">
      <h1 className="text-2xl font-semibold">{messages.errors.serverTitle}</h1>
      <p className="mt-4 text-sm text-muted">{messages.errors.serverText}</p>
      <div className="mt-6">
        <Button onClick={reset}>{messages.errors.retry}</Button>
      </div>
    </main>
  );
}
