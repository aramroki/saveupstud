import "server-only";
import { cookies } from "next/headers";
import { dictionaries, resolveLang, LANG_COOKIE, type Lang, type Messages } from "./i18n";

export async function getServerLang(): Promise<Lang> {
  const store = await cookies();
  return resolveLang(store.get(LANG_COOKIE)?.value);
}

export async function getServerMessages(): Promise<Messages> {
  const lang = await getServerLang();
  return dictionaries[lang];
}
