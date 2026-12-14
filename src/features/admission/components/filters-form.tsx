"use client";

import * as Checkbox from "@radix-ui/react-checkbox";
import * as Label from "@radix-ui/react-label";
import { useState } from "react";
import { useMessages } from "@/lib/i18n-client";
import { Button } from "@/components/ui/button";
import { quotas, studyForms } from "@/lib/validation/grants";
import { type SearchParams, universityCodes } from "../schema";

type UniversityOption = { code: string; name: string };

export function FiltersForm({
  params,
  universities,
}: {
  params: SearchParams;
  universities: UniversityOption[];
}) {
  const messages = useMessages();
  const [selected, setSelected] = useState<string[]>(universityCodes(params));
  const m = messages.admission.filters;

  function toggle(code: string, checked: boolean) {
    setSelected((current) =>
      checked ? [...current, code] : current.filter((item) => item !== code),
    );
  }

  return (
    <form action="/abiturient/results" method="get" className="flex flex-col gap-4">
      <input type="hidden" name="history" value={params.history} />
      <input type="hidden" name="mathLiteracy" value={params.mathLiteracy} />
      <input type="hidden" name="readingLiteracy" value={params.readingLiteracy} />
      <input type="hidden" name="profileA" value={params.profileA} />
      <input type="hidden" name="profileB" value={params.profileB} />

      <div className="flex flex-col gap-2">
        <Label.Root htmlFor="q" className="text-sm font-medium">
          {m.query}
        </Label.Root>
        <input
          id="q"
          name="q"
          defaultValue={params.q}
          className="min-h-11 rounded-md border border-line bg-bg px-3 py-2 text-base"
        />
      </div>

      {universities.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium">{m.universities}</legend>
          <div className="max-h-56 overflow-y-auto rounded-md border border-line p-3">
            {universities.map((university) => {
              const id = `university-${university.code}`;
              return (
                <div key={university.code} className="flex items-center gap-3 py-1">
                  <Checkbox.Root
                    id={id}
                    checked={selected.includes(university.code)}
                    onCheckedChange={(checked) => toggle(university.code, checked === true)}
                    className="flex size-6 shrink-0 items-center justify-center rounded-sm border border-line bg-bg data-[state=checked]:bg-accent"
                  >
                    <Checkbox.Indicator aria-hidden="true" className="text-accent-contrast">
                      ✓
                    </Checkbox.Indicator>
                  </Checkbox.Root>
                  <Label.Root htmlFor={id} className="text-sm">
                    {university.name}
                  </Label.Root>
                </div>
              );
            })}
          </div>
          {selected.map((code) => (
            <input key={code} type="hidden" name="universities" value={code} />
          ))}
        </fieldset>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label.Root htmlFor="study_form" className="text-sm font-medium">
            {m.studyForm}
          </Label.Root>
          <select
            id="study_form"
            name="study_form"
            defaultValue={params.study_form ?? ""}
            className="min-h-11 rounded-md border border-line bg-bg px-3 py-2 text-base"
          >
            <option value="">—</option>
            {studyForms.map((form) => (
              <option key={form} value={form}>
                {form}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <Label.Root htmlFor="quota" className="text-sm font-medium">
            {m.quota}
          </Label.Root>
          <select
            id="quota"
            name="quota"
            defaultValue={params.quota ?? ""}
            className="min-h-11 rounded-md border border-line bg-bg px-3 py-2 text-base"
          >
            <option value="">—</option>
            {quotas.map((quota) => (
              <option key={quota} value={quota}>
                {quota}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <Label.Root htmlFor="year" className="text-sm font-medium">
            {m.year}
          </Label.Root>
          <input
            id="year"
            name="year"
            type="number"
            min={2020}
            max={2100}
            defaultValue={params.year}
            className="min-h-11 rounded-md border border-line bg-bg px-3 py-2 text-base"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label.Root htmlFor="sort" className="text-sm font-medium">
            {m.sort}
          </Label.Root>
          <select
            id="sort"
            name="sort"
            defaultValue={params.sort}
            className="min-h-11 rounded-md border border-line bg-bg px-3 py-2 text-base"
          >
            <option value="delta">{m.sortDelta}</option>
            <option value="min_score">{m.sortMinScore}</option>
            <option value="university">{m.sortUniversity}</option>
          </select>
        </div>
      </div>

      <Button type="submit">{m.apply}</Button>
    </form>
  );
}
