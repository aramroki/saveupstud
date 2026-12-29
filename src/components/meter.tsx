type MeterProps = {
  value: number;
  max: number;
  label: string;
  size?: "sm" | "md";
};

export function Meter({ value, max, label, size = "md" }: MeterProps) {
  const safeMax = Math.max(1, max);
  const width = Math.max(0, Math.min(100, (value / safeMax) * 100));

  return (
    <div className={`meter-wrap meter-${size}`}>
      <svg
        className="meter"
        viewBox="0 0 100 10"
        preserveAspectRatio="none"
        role="img"
        aria-label={label}
      >
        <rect width="100" height="10" fill="var(--app-color-surface)" />
        <rect className="meter-fill" width={width} height="10" fill="var(--app-color-accent)" />
      </svg>
      <span className="meter-ticks" aria-hidden="true" />
    </div>
  );
}
