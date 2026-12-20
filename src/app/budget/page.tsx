import type { Metadata } from "next";
import { BudgetView } from "@/features/budget/budget-view";
import { getDemoCatalog } from "@/features/budget/demo";
import { getBudgetCatalog } from "@/features/budget/queries";
import { getServerMessages } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getServerMessages();
  return pageMetadata({
    title: messages.budget.title,
    description: messages.meta.description,
    path: "/budget",
  });
}

export default async function BudgetPage() {
  const messages = await getServerMessages();
  let catalog = await getBudgetCatalog();
  if (catalog.cities.length === 0 && process.env.NEXT_PUBLIC_SHOW_DEMO === "true") {
    catalog = getDemoCatalog();
  }

  return (
    <main id="main" className="mx-auto w-full max-w-[var(--app-content-width)] px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.budget.title}</h1>
      <div className="mt-8">
        <BudgetView catalog={catalog} />
      </div>
    </main>
  );
}
