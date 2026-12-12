"use client";

import { Button } from "@/components/ui/button";
import messages from "@/messages/ru.json";

export default function ResultsError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10" role="alert">
      <h1 className="text-2xl font-semibold">{messages.admission.results.title}</h1>
      <p className="mt-4 text-sm text-muted">{messages.common.error}</p>
      <div className="mt-6">
        <Button onClick={reset}>{messages.common.reset}</Button>
      </div>
    </main>
  );
}
