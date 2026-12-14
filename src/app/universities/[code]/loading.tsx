import { getServerMessages } from "@/lib/i18n-server";

export default async function Loading() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10" role="status">
      <p>{messages.common.loading}</p>
    </main>
  );
}
