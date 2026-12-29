const DEFAULT_UA = "SaveUpStud price collector";

export type FetchResult = {
  ok: boolean;
  status: number;
  url: string;
  body: string;
};

export async function fetchText(
  url: string,
  init: RequestInit = {},
  retries = 5,
): Promise<FetchResult> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...init,
        redirect: "follow",
        headers: {
          "User-Agent": DEFAULT_UA,
          Accept: "text/html,application/json;q=0.9,*/*;q=0.8",
          ...(init.headers ?? {}),
        },
      });
      const body = await response.text();
      if ((response.status === 429 || response.status >= 500) && attempt < retries) {
        const retryAfter = Number(response.headers.get("retry-after"));
        const waitMs =
          Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 1500 * (attempt + 1);
        await sleep(waitMs);
        continue;
      }
      return { ok: response.ok, status: response.status, url: response.url, body };
    } catch (error) {
      lastError = error;
      if (attempt < retries) await sleep(800 * (attempt + 1));
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

export async function fetchJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const result = await fetchText(url, {
    ...init,
    headers: { Accept: "application/json", ...(init.headers ?? {}) },
  });
  if (!result.ok) {
    throw new Error(`HTTP ${result.status} for ${url}`);
  }
  return JSON.parse(result.body) as T;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
