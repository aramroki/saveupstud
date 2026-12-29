"use client";

import * as Label from "@radix-ui/react-label";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useMessages } from "@/lib/i18n-client";
import { Meter } from "@/components/meter";
import { Button } from "@/components/ui/button";
import { ENT_MAX_TOTAL, ENT_SUBJECTS, entScoresSchema, type EntScores } from "@/lib/config/ent";

const keys = Object.keys(ENT_SUBJECTS) as (keyof EntScores)[];
type Draft = Record<keyof EntScores, string>;
const emptyDraft: Draft = {
  history: "",
  mathLiteracy: "",
  readingLiteracy: "",
  profileA: "",
  profileB: "",
};

export function SubmitScoresForm() {
  const messages = useMessages();
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const total = keys.reduce((sum, key) => sum + (Number(draft[key]) || 0), 0);

  function setScore(key: keyof EntScores, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function bump(key: keyof EntScores, delta: number) {
    const max = ENT_SUBJECTS[key].max;
    const current = Number(draft[key]);
    const next = Math.min(max, Math.max(0, (Number.isFinite(current) ? current : 0) + delta));
    setScore(key, String(next));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (keys.some((key) => draft[key].trim() === "")) {
      setError(messages.admission.form.invalid);
      return;
    }
    const parsed = entScoresSchema.safeParse(draft);
    if (!parsed.success) {
      setError(messages.admission.form.invalid);
      return;
    }
    setError(null);
    setPending(true);
    try {
      window.localStorage.setItem(
        "abiturient-kz:profile:v1",
        JSON.stringify({
          profileA: parsed.data.profileA,
          profileB: parsed.data.profileB,
        }),
      );
    } catch {
      // Profile storage is optional.
    }
    const query = new URLSearchParams();
    for (const key of keys) query.set(key, String(parsed.data[key]));
    router.push(`/abiturient/results?${query.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      <fieldset className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <legend className="sr-only">{messages.admission.form.title}</legend>
        {keys.map((key) => {
          const subject = ENT_SUBJECTS[key];
          const value = Number(draft[key]) || 0;
          return (
            <div key={key} className="flex flex-col gap-2">
              <Label.Root htmlFor={key} className="text-sm font-medium">
                {subject.label} (0–{subject.max})
              </Label.Root>
              <div className="score-step">
                <button
                  type="button"
                  className="step-btn"
                  aria-label={`${messages.admission.form.decrease} ${subject.label}`}
                  onClick={() => bump(key, -1)}
                >
                  −
                </button>
                <input
                  id={key}
                  name={key}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={subject.max}
                  step={1}
                  value={draft[key]}
                  onChange={(event) => setScore(key, event.target.value)}
                  className="field num"
                  aria-invalid={error ? true : undefined}
                />
                <button
                  type="button"
                  className="step-btn"
                  aria-label={`${messages.admission.form.increase} ${subject.label}`}
                  onClick={() => bump(key, 1)}
                >
                  +
                </button>
              </div>
              <Meter
                size="sm"
                value={Math.min(value, subject.max)}
                max={subject.max}
                label={messages.admission.form.fieldMeter
                  .replace("{label}", subject.label)
                  .replace("{value}", String(value))
                  .replace("{max}", String(subject.max))}
              />
            </div>
          );
        })}
      </fieldset>

      <div className="flex flex-col gap-2">
        <p className="num text-sm text-muted" aria-live="polite">
          {messages.admission.form.total
            .replace("{total}", String(total))
            .replace("{max}", String(ENT_MAX_TOTAL))}
        </p>
        <Meter
          value={Math.min(total, ENT_MAX_TOTAL)}
          max={ENT_MAX_TOTAL}
          label={messages.admission.form.scoreMeter}
        />
      </div>
      <p className="text-sm text-muted">{messages.admission.form.subjectsSaved}</p>
      <p className="panel p-3 text-sm text-muted">{messages.admission.form.subjectFilterSoon}</p>
      {error && (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending} aria-busy={pending}>
        {messages.admission.form.submit}
        <span className="btn-arrow" aria-hidden="true">
          →
        </span>
      </Button>
    </form>
  );
}
