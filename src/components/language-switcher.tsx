"use client";

import { useLang } from "@/lib/i18n-client";
import { cn } from "@/lib/utils";

export function LanguageSwitcher() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-switch" data-lang={lang} aria-label="Language">
      <span className="lang-pill" aria-hidden="true" />
      {(["ru", "kk"] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={lang === value}
          onClick={() => setLang(value)}
          className={cn(
            "relative z-10 min-h-11 min-w-11 px-2 text-xs font-medium uppercase tracking-wide",
            lang === value ? "text-accent-contrast" : "text-muted hover:text-text",
          )}
        >
          {value}
        </button>
      ))}
    </div>
  );
}
