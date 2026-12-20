import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";
import { Disclaimer } from "@/features/admission/components/disclaimer";
import { FiltersForm } from "@/features/admission/components/filters-form";
import { ResultList } from "@/features/admission/components/result-list";
import { totalScore } from "@/lib/config/ent";
import { admissionCountText } from "@/features/admission/count-label";
import {
  countAdmissionMatches,
  getUniversities,
  searchAdmissionPage,
} from "@/features/admission/queries";
import { parseSearchParams } from "@/features/admission/schema";
import { getServerMessages } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getServerMessages();
  return pageMetadata({
    title: messages.admission.results.title,
    description: messages.admission.results.disclaimer,
    path: "/abiturient/results",
  });
}

type SearchParamsInput = Record<string, string | string[] | undefined>;

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const messages = await getServerMessages();
  const params = parseSearchParams(await searchParams);
  if (!params) {
    return (
      <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
        <EmptyState
          title={messages.admission.results.title}
          description={messages.common.invalidParams}
        />
      </main>
    );
  }

  const total = totalScore(params);
  const [result, universities, totalCount] = await Promise.all([
    searchAdmissionPage(params, total),
    getUniversities(),
    countAdmissionMatches(params),
  ]);
  const { rows: items, nextCursor } = result;

  return (
    <main id="main" className="mx-auto w-full max-w-[var(--app-content-width)] px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.admission.results.title}</h1>
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        {admissionCountText({
          pageSize: items.length,
          totalCount,
          hasMore: nextCursor !== null,
          foundTemplate: messages.admission.results.count,
          shownTemplate: messages.admission.results.shown,
        })}
      </p>
      <div className="mt-6">
        <Disclaimer />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[20rem_1fr]">
        <aside aria-label={messages.admission.filters.title}>
          <h2 className="mb-4 text-lg font-semibold">{messages.admission.filters.title}</h2>
          <FiltersForm params={params} universities={universities} />
        </aside>

        <section>
          {result.error ? (
            <EmptyState
              title={messages.admission.results.title}
              description={result.error === "no-db" ? messages.common.noDb : messages.common.error}
            />
          ) : items.length === 0 ? (
            <EmptyState
              title={messages.admission.results.title}
              description={messages.admission.results.empty}
            />
          ) : (
            <ResultList rows={items} total={total} params={params} nextCursor={nextCursor} />
          )}
        </section>
      </div>
    </main>
  );
}
