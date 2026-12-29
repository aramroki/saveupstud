import { sleep } from "./http";

export type ArbuzSessionCity = {
  slug: "almaty" | "astana";
  name: "Алматы" | "Астана";
  cityId: string;
  addressQuery: string;
};

export const ARBUZ_SESSION_CITIES: ArbuzSessionCity[] = [
  { slug: "almaty", name: "Алматы", cityId: "21", addressQuery: "Сейфуллина 617" },
  { slug: "astana", name: "Астана", cityId: "10432", addressQuery: "Достык 9" },
];

type CookieJar = Map<string, string>;

export type ArbuzHttpResult = {
  ok: boolean;
  status: number;
  url: string;
  body: string;
};

export type AddressSuggestion = {
  name: string;
  description: string;
  geopoint: [number, number] | number[];
  cityId: string;
  postCode: string;
  locality: string;
  storeId: number | string;
};

const CONSUMER_NAME = "arbuz-kz.web.desktop";

export function extractDesktopConsumerKey(html: string): string | null {
  const match = html.match(
    /"desktop"\s*:\s*\{\s*"name"\s*:\s*"arbuz-kz\.web\.desktop"\s*,\s*"key"\s*:\s*"([^"]+)"/,
  );
  return match?.[1] ?? null;
}

export function parseCitiesPayload(payload: unknown): Array<{ id: string; name: string }> {
  if (!payload || typeof payload !== "object") return [];
  const data = (payload as { data?: unknown }).data;
  if (!Array.isArray(data)) return [];
  return data.flatMap((row) => {
    if (!row || typeof row !== "object") return [];
    const id = String((row as { id?: unknown }).id ?? "");
    const name = String((row as { name?: unknown }).name ?? "");
    return id && name ? [{ id, name }] : [];
  });
}

export function pickCityAddress(
  suggestions: AddressSuggestion[],
  city: ArbuzSessionCity,
): AddressSuggestion | null {
  return (
    suggestions.find((item) => {
      const haystack = `${item.description} ${item.locality} ${item.name}`.toLowerCase();
      return (
        String(item.cityId) === city.cityId &&
        haystack.includes(city.name.toLowerCase()) &&
        Array.isArray(item.geopoint) &&
        item.geopoint.length >= 2
      );
    }) ?? null
  );
}

function storeCookies(jar: CookieJar, response: Response): void {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  const lines = headers.getSetCookie?.() ?? [];
  for (const line of lines) {
    const pair = line.split(";")[0] ?? "";
    const eq = pair.indexOf("=");
    if (eq <= 0) continue;
    jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
  }
}

function cookieHeader(jar: CookieJar): string {
  return [...jar.entries()].map(([key, value]) => `${key}=${value}`).join("; ");
}

export class ArbuzSession {
  private readonly jar: CookieJar = new Map();
  private consumerKey = "";
  private token = "";

  async request(url: string, init: RequestInit = {}): Promise<ArbuzHttpResult> {
    const headers = new Headers(init.headers);
    headers.set("User-Agent", "SaveUpStud price collector");
    if (!headers.has("Accept")) headers.set("Accept", "text/html,application/json;q=0.9,*/*;q=0.8");
    const cookie = cookieHeader(this.jar);
    if (cookie) headers.set("Cookie", cookie);
    if (this.consumerKey) {
      headers.set("X-Consumer-Name", CONSUMER_NAME);
      headers.set("X-Consumer-Key", this.consumerKey);
    }
    if (this.token) headers.set("Authorization", `Bearer ${this.token}`);

    let lastError: unknown;
    for (let attempt = 0; attempt <= 4; attempt += 1) {
      try {
        const response = await fetch(url, { ...init, headers, redirect: "follow" });
        storeCookies(this.jar, response);
        const body = await response.text();
        if ((response.status === 429 || response.status >= 500) && attempt < 4) {
          await sleep(1200 * (attempt + 1));
          continue;
        }
        return { ok: response.ok, status: response.status, url: response.url, body };
      } catch (error) {
        lastError = error;
        if (attempt < 4) await sleep(800 * (attempt + 1));
      }
    }
    throw lastError instanceof Error ? lastError : new Error(String(lastError));
  }

  async openCity(city: ArbuzSessionCity): Promise<string> {
    const home = await this.request(`https://arbuz.kz/ru/${city.slug}/`);
    if (!home.ok) throw new Error(`Arbuz city home ${city.slug} HTTP ${home.status}`);
    const key = extractDesktopConsumerKey(home.body);
    if (!key) throw new Error("Arbuz homepage did not expose the public desktop consumer key");
    this.consumerKey = key;

    const citiesResponse = await this.request("https://arbuz.kz/api/v1/cities", {
      headers: { Accept: "application/json" },
    });
    if (!citiesResponse.ok) throw new Error(`Arbuz cities HTTP ${citiesResponse.status}`);
    const cities = parseCitiesPayload(JSON.parse(citiesResponse.body) as unknown);
    const live = cities.find((item) => item.name === city.name);
    if (!live || live.id !== city.cityId) {
      throw new Error(`Arbuz city id mismatch for ${city.name}: ${live?.id ?? "missing"}`);
    }

    const tokenStart = await this.request("https://arbuz.kz/api/auth/v2/token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Origin: "https://arbuz.kz",
        Referer: `https://arbuz.kz/ru/${city.slug}/`,
      },
      body: "{}",
    });
    if (!tokenStart.ok) throw new Error(`Arbuz guest token HTTP ${tokenStart.status}`);
    const tokenId = (JSON.parse(tokenStart.body) as { auth_token_id?: string }).auth_token_id;
    if (!tokenId) throw new Error("Arbuz guest token id missing");

    const tokenExchange = await this.request(
      `https://arbuz.kz/api/v1/auth/token?id=${encodeURIComponent(tokenId)}`,
      { headers: { Accept: "application/json" } },
    );
    if (!tokenExchange.ok) throw new Error(`Arbuz token exchange HTTP ${tokenExchange.status}`);
    const tokenBody = JSON.parse(tokenExchange.body) as { data?: { token?: string } };
    if (!tokenBody.data?.token) throw new Error("Arbuz guest access token missing");
    this.token = tokenBody.data.token;

    const suggest = await this.request(
      `https://arbuz.kz/api/v1/geo/suggest?q=${encodeURIComponent(city.addressQuery)}&cityId=${city.cityId}`,
      { headers: { Accept: "application/json" } },
    );
    if (!suggest.ok) throw new Error(`Arbuz address suggest HTTP ${suggest.status}`);
    const suggestions = ((JSON.parse(suggest.body) as { data?: AddressSuggestion[] }).data ??
      []) as AddressSuggestion[];
    const address = pickCityAddress(suggestions, city);
    if (!address) {
      throw new Error(
        `Arbuz did not return a ${city.name} delivery address for ${city.addressQuery}`,
      );
    }

    const geopoint = `${address.geopoint[0]},${address.geopoint[1]}`;
    const saved = await this.request("https://arbuz.kz/api/v1/auth/meta/address", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Referer: `https://arbuz.kz/ru/${city.slug}/`,
      },
      body: JSON.stringify({
        postCode: address.postCode || "",
        street: address.name,
        geopoint,
        name: address.name,
        comment: "",
        cityId: city.cityId,
        apartment: "",
        entrance: "",
        floor: "",
        change: false,
      }),
    });
    if (!saved.ok) throw new Error(`Arbuz save address HTTP ${saved.status}`);

    const store = await this.request("https://arbuz.kz/api/v1/shop/store", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Referer: `https://arbuz.kz/ru/${city.slug}/`,
      },
      body: JSON.stringify({ id: String(address.storeId) }),
    });
    if (!store.ok) throw new Error(`Arbuz set store HTTP ${store.status}`);
    return home.body;
  }
}
