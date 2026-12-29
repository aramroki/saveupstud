import { PageHeader } from "@/components/page-header";
import { BudgetView } from "@/features/budget/budget-view";
import { getDemoCatalog } from "@/features/budget/demo";
import { getBudgetCatalog } from "@/features/budget/queries";
import { getServerMessages } from "@/lib/i18n-server";

export default async function BudgetPage() {
  const messages = await getServerMessages();
  let catalog = await getBudgetCatalog();
  if (catalog.cities.length === 0 && process.env.NEXT_PUBLIC_SHOW_DEMO === "true") {
    catalog = getDemoCatalog();
  }

  return (
    <main id="main" className="mx-auto w-full max-w-[var(--app-content-width)] px-6 py-10">
      <PageHeader kicker={messages.budget.kicker} title={messages.budget.title} />
      <div className="mt-8">
        <BudgetView catalog={catalog} />
      </div>
    </main>
  );
}
