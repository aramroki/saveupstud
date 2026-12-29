type ToolMarkProps = {
  name: "admission" | "budget" | "food" | "cities";
};

export function ToolMark({ name }: ToolMarkProps) {
  return (
    <svg className="tool-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect
        x="3.5"
        y="3.5"
        width="25"
        height="25"
        fill="var(--app-color-paper)"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {name === "admission" ? (
        <>
          <path d="M9 11h14M9 16h14M9 21h8" stroke="currentColor" strokeWidth="1.3" />
          <path
            d="M20 20.5 22.2 23 26 18.5"
            fill="none"
            stroke="var(--app-color-accent)"
            strokeWidth="1.5"
          />
        </>
      ) : null}
      {name === "budget" ? (
        <>
          <path d="M10 22V14M16 22V10M22 22v-6" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 24h16" stroke="var(--app-color-accent)" strokeWidth="1.4" />
        </>
      ) : null}
      {name === "food" ? (
        <>
          <path
            d="M12 9v14M12 9c0 3 3 3 3 0M20 9v6c0 2-2 2-2 4v4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <path d="M9 24h14" stroke="var(--app-color-accent)" strokeWidth="1.3" />
        </>
      ) : null}
      {name === "cities" ? (
        <>
          <path
            d="M8 23V13h6v10M16 23V9h8v14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <path d="M7 23h18" stroke="var(--app-color-accent)" strokeWidth="1.3" />
        </>
      ) : null}
    </svg>
  );
}
