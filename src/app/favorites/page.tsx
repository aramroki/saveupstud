import type { Metadata } from "next";
import { FavoritesView } from "@/features/favorites/favorites-view";
import { getServerMessages } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const messages = await getServerMessages();
  return pageMetadata({
    title: messages.favorites.title,
    description: messages.favorites.empty,
    path: "/favorites",
  });
}

export default async function FavoritesPage() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.favorites.title}</h1>
      <div className="mt-8">
        <FavoritesView />
      </div>
    </main>
  );
}
