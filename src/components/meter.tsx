type MeterProps = {
  value: number;
  max: number;
  label: string;
};

export function Meter({ value, max, label }: MeterProps) {
  const safeMax = Math.max(1, max);
  const width = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));

  return (
    <svg className="meter" viewBox="0 0 100 6" role="img" aria-label={label}>
      <rect width="100" height="6" fill="var(--app-color-surface)" />
      <rect className="meter-fill" width={width} height="6" fill="var(--app-color-accent)" />
    </svg>
  );
}
