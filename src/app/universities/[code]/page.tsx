import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { Disclaimer } from "@/features/admission/components/disclaimer";
import { getUniversityRows } from "@/features/admission/queries";
import { getServerMessages } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/page-metadata";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const messages = await getServerMessages();
  const { code } = await params;
  const { rows, error } = await getUniversityRows(code);
  if (!error && rows.length === 0) {
    return pageMetadata({
      title: messages.errors.notFoundTitle,
      description: messages.errors.notFoundText,
      path: `/universities/${code}`,
      index: false,
    });
  }
  const name = rows[0]?.university_name ?? code;
  return pageMetadata({
    title: messages.admission.university.title.replace("{name}", name),
    description: messages.admission.results.disclaimer,
    path: `/universities/${code}`,
  });
}

export default async function UniversityPage({ params }: { params: Promise<{ code: string }> }) {
  const messages = await getServerMessages();
  const { code } = await params;
  const { rows, error } = await getUniversityRows(code);
  if (!error && rows.length === 0) notFound();
  const title = rows[0]?.university_name ?? code;

  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold">
        {messages.admission.university.title.replace("{name}", title)}
      </h1>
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
        <ul className="mt-8 flex flex-col gap-3">
          {[...rows]
            .sort((a, b) => a.gop_name.localeCompare(b.gop_name, "ru"))
            .map((row) => (
              <li key={row.id} className="rounded-lg border border-line bg-surface p-4">
                <Link
                  className="font-medium underline-offset-4 hover:underline"
                  href={`/program/${row.gop_code}`}
                >
                  {row.gop_name}
                </Link>
                <p className="mt-1 text-sm text-muted">
                  {messages.admission.results.minScoreLabel}: {row.min_score} · {row.year}
                </p>
              </li>
            ))}
        </ul>
      )}
    </main>
  );
}
