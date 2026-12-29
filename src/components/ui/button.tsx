import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const base =
    "btn btn-ink inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-4 py-2 text-sm font-medium disabled:cursor-not-allowed";
  const styles =
    variant === "primary" ? "btn-primary" : variant === "ghost" ? "btn-ghost" : "btn-secondary";
  return <button type={type} className={`${base} ${styles} ${className}`} {...props} />;
}
