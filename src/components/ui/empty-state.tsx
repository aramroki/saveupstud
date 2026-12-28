type EmptyStateProps = {
  title: string;
  description?: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <section className="panel p-6" role="status">
      <h2 className="text-lg">{title}</h2>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
    </section>
  );
}
