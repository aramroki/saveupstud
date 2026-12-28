import type { HTMLAttributes } from "react";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "above" | "near" | "below" | "neutral" | "success" | "warning";
};

const tones = {
  above: "border-success text-success",
  near: "border-warning text-warning",
  below: "border-danger text-danger",
  neutral: "border-line text-muted",
  success: "border-success text-success",
  warning: "border-warning text-warning",
};

export function Badge({ tone = "neutral", className = "", ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-sm border bg-paper px-2 py-0.5 text-xs font-medium ${tones[tone]} ${className}`}
      {...props}
    />
  );
}
