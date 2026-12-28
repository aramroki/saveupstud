type PageHeaderProps = {
  kicker?: string;
  title: string;
  lede?: string;
};

export function PageHeader({ kicker, title, lede }: PageHeaderProps) {
  return (
    <header className="enter max-w-3xl">
      {kicker ? (
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">{kicker}</p>
      ) : null}
      <h1 className="mt-2 text-3xl sm:text-4xl">{title}</h1>
      {lede ? <p className="mt-3 text-base leading-relaxed text-muted">{lede}</p> : null}
    </header>
  );
}
