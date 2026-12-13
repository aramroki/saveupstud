import { Mascot } from "@/components/mascot";

type EmptyStateProps = {
  title: string;
  description?: string;
  showMascot?: boolean;
};

export function EmptyState({ title, description, showMascot = false }: EmptyStateProps) {
  return (
    <section className="rounded-lg border border-line bg-surface p-6" role="status">
      {showMascot && <Mascot className="mb-3 w-24" />}
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
    </section>
  );
}
