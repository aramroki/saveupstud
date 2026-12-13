import type { HTMLAttributes } from "react";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "above" | "near" | "below" | "neutral" | "success" | "warning";
};

const tones = {
  above: "bg-success/15 text-success",
  near: "bg-warning/15 text-warning",
  below: "bg-danger/15 text-danger",
  neutral: "bg-surface text-muted",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
};

export function Badge({ tone = "neutral", className = "", ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-sm px-2 py-1 text-xs font-medium ${tones[tone]} ${className}`}
      {...props}
    />
  );
}
