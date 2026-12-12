import { CompareView } from "@/features/favorites/compare-view";
import messages from "@/messages/ru.json";

export default function ComparePage() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.compare.title}</h1>
      <div className="mt-8">
        <CompareView />
      </div>
    </main>
  );
}
