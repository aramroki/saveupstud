"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { dictionaries, LANG_COOKIE, type Lang, type Messages } from "./i18n";

type LangContextValue = {
  lang: Lang;
  messages: Messages;
  setLang: (lang: Lang) => void;
};

const LangContext = createContext<LangContextValue>({
  lang: "ru",
  messages: dictionaries.ru,
  setLang: () => undefined,
});

export function LangProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: ReactNode;
}) {
  const router = useRouter();
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax${secure}`;
      router.refresh();
    },
    [router],
  );

  return (
    <LangContext.Provider value={{ lang, messages: dictionaries[lang], setLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useMessages(): Messages {
  return useContext(LangContext).messages;
}

export function useLang(): LangContextValue {
  return useContext(LangContext);
}
