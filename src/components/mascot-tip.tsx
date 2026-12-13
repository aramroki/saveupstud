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
      className="card-brutal flex flex-col items-center gap-4 rounded-lg bg-pastel-pink p-6 text-text sm:flex-row"
    >
      <Mascot className="w-36 shrink-0 sm:w-44" />
      <div className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-left">
        <p className="text-xs font-bold uppercase tracking-wide">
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
