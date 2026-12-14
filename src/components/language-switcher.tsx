"use client";

import { useLang } from "@/lib/i18n-client";
import { cn } from "@/lib/utils";

export function LanguageSwitcher() {
  const { lang, setLang } = useLang();
  return (
    <div className="flex items-center gap-1 text-sm" aria-label="Language">
      {(["ru", "kk"] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={lang === value}
          onClick={() => setLang(value)}
          className={cn(
            "min-h-11 rounded-md px-2 uppercase",
            lang === value ? "font-bold text-accent" : "text-muted hover:text-text",
          )}
        >
          {value}
        </button>
      ))}
    </div>
  );
}
