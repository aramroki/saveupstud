import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const base =
    "btn btn-ink inline-flex min-h-11 items-center justify-center rounded-sm px-4 py-2 text-sm font-medium disabled:cursor-not-allowed";
  const styles = variant === "primary" ? "btn-primary" : "btn-secondary";
  return <button type={type} className={`${base} ${styles} ${className}`} {...props} />;
}
