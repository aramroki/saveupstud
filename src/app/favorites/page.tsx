import { FavoritesView } from "@/features/favorites/favorites-view";
import messages from "@/messages/ru.json";

export default function FavoritesPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.favorites.title}</h1>
      <div className="mt-8">
        <FavoritesView />
      </div>
    </main>
  );
}
