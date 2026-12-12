import messages from "@/messages/ru.json";

export function Disclaimer() {
  return (
    <p className="rounded-md border border-line bg-surface p-4 text-sm text-muted">
      {messages.admission.results.disclaimer}
    </p>
  );
}
