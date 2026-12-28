import { PageHeader } from "@/components/page-header";
import { FavoritesView } from "@/features/favorites/favorites-view";
import { getServerMessages } from "@/lib/i18n-server";

export default async function FavoritesPage() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <PageHeader title={messages.favorites.title} />
      <div className="mt-8">
        <FavoritesView />
      </div>
    </main>
  );
}
