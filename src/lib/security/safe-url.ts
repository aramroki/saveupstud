/** Allow only absolute http(s) URLs in href attributes. */
export function safeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function isHttpUrlOrEmpty(value: string): boolean {
  return value.trim() === "" || safeHttpUrl(value) !== null;
}
