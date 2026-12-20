import type { InputHTMLAttributes } from "react";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> & {
  onCheckedChange?: (checked: boolean) => void;
};

export function Checkbox({ className = "", onCheckedChange, ...props }: CheckboxProps) {
  return (
    <input
      type="checkbox"
      className={`size-6 shrink-0 rounded-sm border border-line accent-accent ${className}`}
      onChange={(event) => onCheckedChange?.(event.target.checked)}
      {...props}
    />
  );
}
