"use client";

import dynamic from "next/dynamic";

const SubmitScoresForm = dynamic(
  () => import("./submit-scores-form").then((module) => module.SubmitScoresForm),
  {
    ssr: false,
    loading: () => (
      <div className="grid gap-3" aria-busy="true">
        <span className="skeleton h-11 w-full" />
        <span className="skeleton h-11 w-full" />
        <span className="skeleton h-11 w-full" />
      </div>
    ),
  },
);

export function SubmitScoresLazy() {
  return <SubmitScoresForm />;
}
