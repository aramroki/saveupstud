import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";

type AnimatedShinyButtonProps = {
  children: ReactNode;
  className?: string;
  url?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit";
};

function Content({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-center justify-center">
      {children}
      <ChevronRight
        className="ml-1 size-4 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1"
        aria-hidden="true"
      />
    </span>
  );
}

export function AnimatedShinyButton({
  children,
  className = "",
  url,
  onClick,
  type = "button",
}: AnimatedShinyButtonProps) {
  if (url) {
    const external = /^https?:\/\//.test(url) || url.startsWith("mailto:");
    if (external) {
      return (
        <a href={url} className={`shiny-cta-link group ${className}`}>
          <Content>{children}</Content>
        </a>
      );
    }
    return (
      <Link href={url} className={`shiny-cta-link group ${className}`}>
        <Content>{children}</Content>
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={`shiny-cta group ${className}`}>
      <Content>{children}</Content>
    </button>
  );
}
