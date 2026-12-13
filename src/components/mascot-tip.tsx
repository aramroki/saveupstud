"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import messages from "@/messages/ru.json";
import { Mascot } from "./mascot";

export function MascotTip() {
  const tips = messages.mascot.tips;
  const [index, setIndex] = useState(0);
  const tip = tips[index % tips.length];

  return (
    <section
      aria-label={`${messages.mascot.name}: ${messages.mascot.title}`}
      className="flex flex-col items-center gap-4 rounded-lg border border-line bg-surface p-6 sm:flex-row"
    >
      <Mascot className="w-36 shrink-0 sm:w-44" />
      <div className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-left">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {messages.mascot.name} · {messages.mascot.title}
        </p>
        <p className="max-w-md text-base leading-relaxed" aria-live="polite">
          {tip}
        </p>
        <Button
          variant="secondary"
          onClick={() => setIndex((current) => (current + 1) % tips.length)}
        >
          {messages.mascot.next}
        </Button>
      </div>
    </section>
  );
}
