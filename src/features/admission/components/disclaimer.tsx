import { getServerMessages } from "@/lib/i18n-server";

export async function Disclaimer() {
  const messages = await getServerMessages();
  return (
    <p className="rounded-md border border-line bg-surface p-4 text-sm text-muted">
      {messages.admission.results.disclaimer}
    </p>
  );
}
