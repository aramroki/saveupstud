import { BrandMark } from "@/components/brand-mark";

type EmptyStateProps = {
  title: string;
  description?: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <section className="panel p-6" role="status">
      <div className="flex items-center gap-3">
        <BrandMark className="size-7 text-text" />
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">SaveUpStud</p>
      </div>
      <h2 className="mt-3 text-lg">{title}</h2>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
    </section>
  );
}
