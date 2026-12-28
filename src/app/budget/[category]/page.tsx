import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/features/budget/category-view";
import { getServerMessages } from "@/lib/i18n-server";
import { getDemoCatalog } from "@/features/budget/demo";
import { getBudgetCatalog } from "@/features/budget/queries";
import { BUDGET_CATEGORIES } from "@/features/budget/config";
import type { SpendingCategory } from "@/features/budget/types";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const messages = await getServerMessages();
  const { category } = await params;
  if (!BUDGET_CATEGORIES.includes(category as SpendingCategory)) {
    return pageMetadata({
      title: messages.errors.notFoundTitle,
      path: `/budget/${category}`,
      index: false,
    });
  }
  return pageMetadata({
    title: messages.budget.categories.labels[category as SpendingCategory],
    description: messages.budget.title,
    path: `/budget/${category}`,
  });
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const messages = await getServerMessages();
  const { category } = await params;
  if (!BUDGET_CATEGORIES.includes(category as SpendingCategory)) notFound();

  let catalog = await getBudgetCatalog();
  if (catalog.cities.length === 0 && process.env.NEXT_PUBLIC_SHOW_DEMO === "true") {
    catalog = getDemoCatalog();
  }

  return (
    <main id="main" className="mx-auto w-full max-w-[var(--app-content-width)] px-6 py-10">
      <h1 className="text-2xl font-semibold">
        {messages.budget.categories.labels[category as SpendingCategory]}
      </h1>
      <div className="mt-8">
        <CategoryView category={category as SpendingCategory} catalog={catalog} />
      </div>
    </main>
  );
}
