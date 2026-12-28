type EmptyStateProps = {
  title: string;
  description?: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <section className="panel enter p-6" role="status">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">SaveUpStud</p>
      <h2 className="mt-2 text-lg">{title}</h2>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
    </section>
  );
}
