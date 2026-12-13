import { CitiesView } from "@/features/cities/cities-view";
import { getBudgetCatalog } from "@/features/budget/queries";
import messages from "@/messages/ru.json";

export default async function CitiesPage() {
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
