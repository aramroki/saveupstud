type BrandMarkProps = {
  className?: string;
  title?: string;
};

export function BrandMark({ className = "size-8", title }: BrandMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      <rect x="3" y="4" width="22" height="24" rx="1.5" fill="currentColor" />
      <path d="M25 4h4v6.5L25 8.2V4Z" fill="currentColor" opacity="0.55" />
      <path
        d="M8 11.5h12M8 16h12M8 20.5h8"
        fill="none"
        stroke="var(--app-color-bg)"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <rect x="18.5" y="19" width="8.5" height="8.5" rx="1" fill="var(--app-color-accent)" />
      <path
        d="M20.4 21.3h4.7M22.75 21.3v4.4"
        fill="none"
        stroke="var(--app-color-accent-contrast)"
        strokeWidth="1.3"
        strokeLinecap="square"
      />
    </svg>
  );
}
