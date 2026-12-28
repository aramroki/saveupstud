"use client";

import { useLang } from "@/lib/i18n-client";
import { cn } from "@/lib/utils";

export function LanguageSwitcher() {
  const { lang, setLang } = useLang();
  return (
    <div className="flex items-center border border-line bg-paper" aria-label="Language">
      {(["ru", "kk"] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={lang === value}
          onClick={() => setLang(value)}
          className={cn(
            "min-h-11 min-w-11 px-2 text-xs font-medium uppercase tracking-wide",
            lang === value ? "bg-accent text-accent-contrast" : "text-muted hover:text-text",
          )}
        >
          {value}
        </button>
      ))}
    </div>
  );
}
