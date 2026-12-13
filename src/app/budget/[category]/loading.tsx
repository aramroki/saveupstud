import messages from "@/messages/ru.json";

export default function Loading() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10" role="status">
      <p>{messages.common.loading}</p>
    </main>
  );
}
