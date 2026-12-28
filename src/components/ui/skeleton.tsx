export function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`skeleton ${className}`} aria-hidden="true" />;
}

export function PageSkeleton({ label }: { label: string }) {
  return (
    <main
      id="main"
      className="mx-auto w-full max-w-[var(--app-content-width)] px-6 py-10"
      role="status"
      aria-live="polite"
    >
      <p className="sr-only">{label}</p>
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-10 w-72 max-w-full" />
      <Skeleton className="mt-3 h-4 w-full max-w-xl" />
      <div className="mt-10 grid gap-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </main>
  );
}
