import type { Metadata } from "next";
import { CitiesView } from "@/features/cities/cities-view";
import { getBudgetCatalog } from "@/features/budget/queries";
import { getServerMessages } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getServerMessages();
  return pageMetadata({
    title: messages.cities.title,
    description: messages.cities.hint,
    path: "/cities",
  });
}

export default async function CitiesPage() {
  const messages = await getServerMessages();
  const catalog = await getBudgetCatalog();
  return (
    <main id="main" className="mx-auto w-full max-w-[var(--app-content-width)] px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.cities.title}</h1>
      <div className="mt-8">
        <CitiesView catalog={catalog} />
      </div>
    </main>
  );
}
