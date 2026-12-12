import { EmptyState } from "@/components/ui/empty-state";
import { Disclaimer } from "@/features/admission/components/disclaimer";
import { FiltersForm } from "@/features/admission/components/filters-form";
import { ResultList } from "@/features/admission/components/result-list";
import { totalScore } from "@/lib/config/ent";
import { paginateRows } from "@/features/admission/logic";
import { getUniversities, searchAdmission } from "@/features/admission/queries";
import { parseSearchParams } from "@/features/admission/schema";
import messages from "@/messages/ru.json";

type SearchParamsInput = Record<string, string | string[] | undefined>;

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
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
  const [result, universities] = await Promise.all([searchAdmission(params), getUniversities()]);
  const { items, nextCursor } = paginateRows(result.rows, params.sort, total, params.cursor);

  return (
    <main id="main" className="mx-auto w-full max-w-[var(--app-content-width)] px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.admission.results.title}</h1>
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        {messages.admission.results.count.replace("{count}", String(items.length))}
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
