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
      <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <legend className="sr-only">{messages.admission.form.title}</legend>
        {keys.map((key) => {
          const subject = ENT_SUBJECTS[key];
          return (
            <div key={key} className="flex flex-col gap-2">
              <Label.Root htmlFor={key} className="text-sm font-medium">
                {subject.label} (0–{subject.max})
              </Label.Root>
              <input
                id={key}
                name={key}
                type="number"
                inputMode="numeric"
                min={0}
                max={subject.max}
                step={1}
                value={draft[key]}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, [key]: event.target.value }))
                }
                className="field num"
                aria-invalid={error ? true : undefined}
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
      </Button>
    </form>
  );
}
