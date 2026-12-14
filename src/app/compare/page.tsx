import { CompareView } from "@/features/favorites/compare-view";
import { getServerMessages } from "@/lib/i18n-server";

export default async function ComparePage() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.compare.title}</h1>
      <div className="mt-8">
        <CompareView />
      </div>
    </main>
  );
}
