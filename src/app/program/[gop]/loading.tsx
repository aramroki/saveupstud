import { PageSkeleton } from "@/components/ui/skeleton";
import { getServerMessages } from "@/lib/i18n-server";

export default async function Loading() {
  const messages = await getServerMessages();
  return <PageSkeleton label={messages.common.loading} />;
}
