import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/page-header";
import { Disclaimer } from "@/features/admission/components/disclaimer";
import { getUniversityRows } from "@/features/admission/queries";
import { getServerMessages } from "@/lib/i18n-server";

export default async function UniversityPage({ params }: { params: Promise<{ code: string }> }) {
  const messages = await getServerMessages();
  const { code } = await params;
  const { rows, error } = await getUniversityRows(code);
  const title = rows[0]?.university_name ?? code;

  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <PageHeader title={messages.admission.university.title.replace("{name}", title)} />
      <div className="mt-4">
        <Disclaimer />
      </div>
      {error || rows.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title={messages.admission.university.allProgrammes}
            description={
              error === "no-db" ? messages.common.noDb : messages.admission.results.empty
            }
          />
        </div>
      ) : (
        <ul className="rule-list mt-8">
          {[...rows]
            .sort((a, b) => a.gop_name.localeCompare(b.gop_name, "ru"))
            .map((row) => (
              <li key={row.id} className="border-b border-line py-4">
                <Link
                  className="font-medium underline-offset-4 hover:underline"
                  href={`/program/${row.gop_code}`}
                >
                  {row.gop_name}
                </Link>
                <p className="num mt-1 text-sm text-muted">
                  {messages.admission.results.minScoreLabel}: {row.min_score} · {row.year}
                </p>
              </li>
            ))}
        </ul>
      )}
    </main>
  );
}
