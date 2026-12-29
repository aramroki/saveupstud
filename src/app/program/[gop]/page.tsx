import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/page-header";
import { Disclaimer } from "@/features/admission/components/disclaimer";
import { getProgramRows } from "@/features/admission/queries";
import { sortRows } from "@/features/admission/logic";
import { getServerMessages } from "@/lib/i18n-server";

export default async function ProgramPage({ params }: { params: Promise<{ gop: string }> }) {
  const messages = await getServerMessages();
  const { gop } = await params;
  const { rows, error } = await getProgramRows(gop);
  const sorted = sortRows(rows, "min_score", 0);
  const title = sorted[0]?.gop_name ?? gop;

  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <PageHeader title={messages.admission.program.title.replace("{name}", title)} />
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
        <ul className="rule-list mt-8">
          {sorted.map((row) => (
            <li key={row.id} className="border-b border-line py-4">
              <Link
                className="font-medium underline-offset-4 hover:underline"
                href={`/universities/${row.university_code}`}
              >
                {row.university_name}
              </Link>
              <p className="num mt-1 text-sm text-muted">
                {messages.admission.results.minScoreLabel}: {row.min_score} · {row.study_form} ·{" "}
                {row.quota}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
