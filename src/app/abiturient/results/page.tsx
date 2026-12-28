import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/page-header";
import { Disclaimer } from "@/features/admission/components/disclaimer";
import { FiltersForm } from "@/features/admission/components/filters-form";
import { ResultList } from "@/features/admission/components/result-list";
import { ENT_MAX_TOTAL, totalScore } from "@/lib/config/ent";
import { getUniversities, searchAdmissionPage } from "@/features/admission/queries";
import { parseSearchParams } from "@/features/admission/schema";
import { getServerMessages } from "@/lib/i18n-server";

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
  const [result, universities] = await Promise.all([
    searchAdmissionPage(params, total),
    getUniversities(),
  ]);
  const { rows: items, nextCursor } = result;

  return (
    <main id="main" className="mx-auto w-full max-w-[var(--app-content-width)] px-6 py-10">
      <PageHeader title={messages.admission.results.title} />
      <p className="num mt-3 text-sm text-muted" aria-live="polite">
        {messages.admission.results.count.replace("{count}", String(items.length))}
        {" · "}
        <span className="text-text">
          {messages.admission.form.total
            .replace("{total}", String(total))
            .replace("{max}", String(ENT_MAX_TOTAL))}
        </span>
      </p>
      <div className="mt-6">
        <Disclaimer />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[20rem_1fr]">
        <aside
          aria-label={messages.admission.filters.title}
          className="panel h-fit p-5 lg:sticky lg:top-28"
        >
          <h2 className="mb-4 text-lg">{messages.admission.filters.title}</h2>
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
