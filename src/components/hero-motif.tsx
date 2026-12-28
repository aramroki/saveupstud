export function HeroMotif() {
  return (
    <svg className="hero-motif" viewBox="0 0 280 220" aria-hidden="true" focusable="false">
      <rect
        x="18"
        y="22"
        width="168"
        height="176"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path d="M186 22h28v36l-28-16V22Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M38 58h112M38 82h112M38 106h78" stroke="currentColor" strokeWidth="1.2" />
      <path d="M38 148h148" stroke="currentColor" strokeWidth="1.2" />
      <path d="M38 168h96" stroke="currentColor" strokeWidth="1.2" />
      <rect
        x="168"
        y="132"
        width="78"
        height="78"
        fill="var(--app-color-paper)"
        stroke="var(--app-color-accent)"
        strokeWidth="1.4"
      />
      <path
        d="M186 154h42M207 154v36"
        fill="none"
        stroke="var(--app-color-accent)"
        strokeWidth="2.2"
        strokeLinecap="square"
      />
      <path d="M18 198h244" stroke="currentColor" strokeWidth="1.2" />
      <path d="M54 198c18-28 46-28 64 0" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
