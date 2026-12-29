export function HeroMotif() {
  return (
    <svg className="hero-motif" viewBox="0 0 320 240" aria-hidden="true" focusable="false">
      <rect
        x="16"
        y="18"
        width="188"
        height="196"
        fill="var(--app-color-paper)"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M204 18h36v42l-36-18V18Z"
        fill="var(--app-color-surface)"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path d="M36 52h132M36 74h132M36 96h96M36 118h118" stroke="currentColor" strokeWidth="1.15" />
      <path
        className="motif-rule"
        d="M36 146h148"
        stroke="var(--app-color-accent)"
        strokeWidth="1.4"
      />
      <path d="M36 168h84M36 188h112" stroke="currentColor" strokeWidth="1.15" />
      <g className="motif-ticks" stroke="currentColor" strokeWidth="1">
        <path d="M228 78v92" />
        <path d="M222 86h12M222 108h12M222 130h12M222 152h12" />
      </g>
      <rect
        x="176"
        y="128"
        width="92"
        height="92"
        fill="var(--app-color-paper)"
        stroke="var(--app-color-accent)"
        strokeWidth="1.6"
      />
      <circle
        cx="222"
        cy="174"
        r="28"
        fill="none"
        stroke="var(--app-color-accent)"
        strokeWidth="1.2"
      />
      <path
        d="M200 174h44M222 152v44"
        fill="none"
        stroke="var(--app-color-accent)"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      <path d="M16 214h268" stroke="currentColor" strokeWidth="1.2" />
      <path d="M48 214c22-34 58-34 80 0" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M148 214c10-16 28-16 38 0" fill="none" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}
