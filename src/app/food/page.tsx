import { PageHeader } from "@/components/page-header";
import { FoodPlannerView } from "@/features/food/food-planner-view";
import { getFoodDemo } from "@/features/food/demo";
import { getFoodCatalog } from "@/features/food/queries";
import { getServerMessages } from "@/lib/i18n-server";

export default async function FoodPage() {
  const messages = await getServerMessages();
  let catalog = await getFoodCatalog();
  if (catalog.recipes.length === 0 && process.env.NEXT_PUBLIC_SHOW_DEMO === "true") {
    catalog = getFoodDemo();
  }

  return (
    <main id="main" className="mx-auto w-full max-w-[var(--app-content-width)] px-6 py-10">
      <PageHeader kicker={messages.food.kicker} title={messages.food.title} />
      <div className="mt-8">
        <FoodPlannerView {...catalog} />
      </div>
    </main>
  );
}
