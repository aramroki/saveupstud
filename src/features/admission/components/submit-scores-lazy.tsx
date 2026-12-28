"use client";

import dynamic from "next/dynamic";

const SubmitScoresForm = dynamic(
  () => import("./submit-scores-form").then((module) => module.SubmitScoresForm),
  {
    ssr: false,
    loading: () => (
      <p className="text-sm text-muted" aria-busy="true">
        …
      </p>
    ),
  },
);

export function SubmitScoresLazy() {
  return <SubmitScoresForm />;
}
