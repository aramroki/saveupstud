import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { Disclaimer } from "@/features/admission/components/disclaimer";
import { getProgramRows } from "@/features/admission/queries";
import { sortRows } from "@/features/admission/logic";
import { getServerMessages } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/page-metadata";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ gop: string }>;
}): Promise<Metadata> {
  const messages = await getServerMessages();
  const { gop } = await params;
  const { rows, error } = await getProgramRows(gop);
  if (!error && rows.length === 0) {
    return pageMetadata({
      title: messages.errors.notFoundTitle,
      description: messages.errors.notFoundText,
      path: `/program/${gop}`,
      index: false,
    });
  }
  const name = rows[0]?.gop_name ?? gop;
  return pageMetadata({
    title: messages.admission.program.title.replace("{name}", name),
    description: messages.admission.results.disclaimer,
    path: `/program/${gop}`,
  });
}

export default async function ProgramPage({ params }: { params: Promise<{ gop: string }> }) {
  const messages = await getServerMessages();
  const { gop } = await params;
  const { rows, error } = await getProgramRows(gop);
  if (!error && rows.length === 0) notFound();
  const sorted = sortRows(rows, "min_score", 0);
  const title = sorted[0]?.gop_name ?? gop;

  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold">
        {messages.admission.program.title.replace("{name}", title)}
      </h1>
      <div className="mt-4">
        <Disclaimer />
      </div>
      {error || sorted.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title={messages.admission.program.allUniversities}
            description={
              error === "no-db" ? messages.common.noDb : messages.admission.results.empty
            }
          />
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {sorted.map((row) => (
            <li key={row.id} className="rounded-lg border border-line bg-surface p-4">
              <Link
                className="font-medium underline-offset-4 hover:underline"
                href={`/universities/${row.university_code}`}
              >
                {row.university_name}
              </Link>
              <p className="mt-1 text-sm text-muted">
                {messages.admission.results.minScoreLabel}: {row.min_score} ·{" "}
                {messages.admission.studyForms[row.study_form]} ·{" "}
                {messages.admission.quotas[row.quota]}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
