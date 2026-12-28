import { PageHeader } from "@/components/page-header";
import { CitiesView } from "@/features/cities/cities-view";
import { getBudgetCatalog } from "@/features/budget/queries";
import { getServerMessages } from "@/lib/i18n-server";

export default async function CitiesPage() {
  const messages = await getServerMessages();
  const catalog = await getBudgetCatalog();
  return (
    <main id="main" className="mx-auto w-full max-w-[var(--app-content-width)] px-6 py-10">
      <PageHeader
        kicker={messages.cities.kicker}
        title={messages.cities.title}
        lede={messages.cities.hint}
      />
      <div className="mt-8">
        <CitiesView catalog={catalog} />
      </div>
    </main>
  );
}
