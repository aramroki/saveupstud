import { PageHeader } from "@/components/page-header";
import { CompareView } from "@/features/favorites/compare-view";
import { getServerMessages } from "@/lib/i18n-server";

export default async function ComparePage() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-[var(--app-content-width)] px-6 py-10">
      <PageHeader title={messages.compare.title} />
      <div className="mt-8">
        <CompareView />
      </div>
    </main>
  );
}
