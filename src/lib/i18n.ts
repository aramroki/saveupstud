import kkJson from "@/messages/kk.json";
import ruJson from "@/messages/ru.json";

export type Lang = "ru" | "kk";
export type Messages = typeof ruJson;

export const LANG_COOKIE = "saveupstud-lang";

export const dictionaries: Record<Lang, Messages> = {
  ru: ruJson,
  kk: kkJson as unknown as Messages,
};

export function resolveLang(value: string | null | undefined): Lang {
  return value === "kk" ? "kk" : "ru";
}
