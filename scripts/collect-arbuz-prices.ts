import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  chooseCheapestMatch,
  GROCERY_GROUPS,
  matchesGroup,
  groupUnitCompatible,
  type GroceryGroup,
} from "./lib/grocery-match";
import { ArbuzSession, ARBUZ_SESSION_CITIES } from "./lib/arbuz-session";
import { sleep } from "./lib/http";
import {
  parseCsv,
  rebuildItemsCsv,
  rebuildStoresCsv,
  replaceStoreRows,
  toPriceRow,
  writePriceCsv,
  type PriceCsvRow,
} from "./lib/price-csv";

export type ArbuzCity = {
  slug: "almaty" | "astana";
  name: "Алматы" | "Астана";
};

export const ARBUZ_CITIES: ArbuzCity[] = [
  { slug: "almaty", name: "Алматы" },
  { slug: "astana", name: "Астана" },
];

export type ArbuzProduct = {
  id: string;
  name: string;
  price: number;
  unit: string;
  available: boolean;
  uri: string;
  citySlug: string;
};

export type ArbuzProductPage = {
  status: number;
  finalUrl: string;
  name: string | null;
  price: number | null;
  availability: string | null;
  offerUrl: string | null;
};

const STORE = "Arbuz";
const SOURCE_LABEL = "Arbuz.kz (arbuz.kz)";

export function cityPathPrefix(citySlug: string): string {
  return `/ru/${citySlug}/`;
}

export function isCityUrl(url: string, citySlug: string): boolean {
  try {
    const parsed = new URL(url, "https://arbuz.kz");
    return parsed.pathname.startsWith(cityPathPrefix(citySlug));
  } catch {
    return url.includes(cityPathPrefix(citySlug));
  }
}

export function parseEmbeddedProducts(html: string, citySlug: string): ArbuzProduct[] {
  const products: ArbuzProduct[] = [];
  const needle = ':product="';
  let start = 0;
  while (start < html.length) {
    const index = html.indexOf(needle, start);
    if (index < 0) break;
    const jsonStart = index + needle.length;
    const jsonEnd = html.indexOf('"', jsonStart);
    if (jsonEnd < 0) break;
    start = jsonEnd + 1;
    const raw = decodeHtml(html.slice(jsonStart, jsonEnd));
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const product = normalizeListingProduct(parsed, citySlug);
      if (product) products.push(product);
    } catch {
      // Skip malformed cards; a later product-page check still guards matches.
    }
  }
  return products;
}

export function parseProductJsonLd(html: string): {
  name: string | null;
  price: number | null;
  availability: string | null;
  offerUrl: string | null;
} {
  const blocks = [
    ...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
  ];
  for (const block of blocks) {
    try {
      const parsed = JSON.parse(block[1] ?? "") as Record<string, unknown>;
      if (parsed["@type"] !== "Product") continue;
      const offers = (parsed.offers ?? {}) as Record<string, unknown>;
      const price = Number(offers.price);
      return {
        name: typeof parsed.name === "string" ? parsed.name : null,
        price: Number.isFinite(price) ? price : null,
        availability: typeof offers.availability === "string" ? offers.availability : null,
        offerUrl: typeof offers.url === "string" ? offers.url : null,
      };
    } catch {
      continue;
    }
  }
  return { name: null, price: null, availability: null, offerUrl: null };
}

export function isNotFoundStatus(status: number): boolean {
  return status === 404 || status === 410;
}

export function isOutOfStock(availability: string | null, availableFlag: boolean): boolean {
  if (!availableFlag) return true;
  if (!availability) return false;
  return /OutOfStock|SoldOut|Discontinued/i.test(availability);
}

export function verifyCityCatalogHtml(html: string, citySlug: string): boolean {
  return (
    html.includes(`/ru/${citySlug}/catalog/`) || html.includes(`\\/ru\\/${citySlug}\\/catalog\\/`)
  );
}

function decodeHtml(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'");
}

function normalizeListingProduct(
  parsed: Record<string, unknown>,
  citySlug: string,
): ArbuzProduct | null {
  const id = String(parsed.id ?? "");
  const name = String(parsed.name ?? "").trim();
  const uri = String(parsed.uri ?? "");
  const price = Number(parsed.priceActual);
  const unit = String(parsed.measure ?? parsed.weight ?? "шт");
  if (!id || !name || !Number.isFinite(price) || price <= 0) return null;
  if (uri && !isCityUrl(uri, citySlug)) return null;
  return {
    id,
    name,
    price,
    unit: unit.includes("кг") ? "кг" : unit.includes("л") && !unit.includes("мл") ? "л" : "шт",
    available: parsed.isAvailable !== false,
    uri: uri || `/ru/${citySlug}/catalog/item/${id}`,
    citySlug,
  };
}

async function fetchCityHome(session: ArbuzSession, city: ArbuzCity): Promise<string> {
  const sessionCity = ARBUZ_SESSION_CITIES.find((item) => item.slug === city.slug);
  if (!sessionCity) throw new Error(`Unknown Arbuz city ${city.slug}`);
  const body = await session.openCity(sessionCity);
  if (!verifyCityCatalogHtml(body, city.slug)) {
    throw new Error(`Arbuz city home for ${city.slug} did not contain city catalog URLs`);
  }
  if (body.includes(`/ru/${city.slug === "almaty" ? "astana" : "almaty"}/catalog/item/`)) {
    throw new Error(`Arbuz city home for ${city.slug} leaked another city's product URLs`);
  }
  return body;
}

async function fetchCategoryProducts(
  session: ArbuzSession,
  city: ArbuzCity,
  slug: string,
): Promise<ArbuzProduct[]> {
  const products: ArbuzProduct[] = [];
  for (let page = 1; page <= 20; page += 1) {
    const url =
      page === 1
        ? `https://arbuz.kz/ru/${city.slug}/catalog/cat/${slug}`
        : `https://arbuz.kz/ru/${city.slug}/catalog/cat/${slug}?page=${page}`;
    const result = await session.request(url);
    if (isNotFoundStatus(result.status)) {
      if (page === 1) return [];
      break;
    }
    if (!result.ok) throw new Error(`Arbuz category ${slug} HTTP ${result.status}`);
    if (!isCityUrl(result.url, city.slug)) {
      throw new Error(`Arbuz category ${slug} redirected away from ${city.slug}: ${result.url}`);
    }
    const pageProducts = parseEmbeddedProducts(result.body, city.slug);
    if (pageProducts.length === 0) break;
    products.push(...pageProducts);
    await sleep(150);
  }
  const byId = new Map<string, ArbuzProduct>();
  for (const product of products) byId.set(product.id, product);
  return [...byId.values()];
}

export async function fetchProductPage(
  city: ArbuzCity,
  product: ArbuzProduct,
  session?: ArbuzSession,
): Promise<ArbuzProductPage> {
  const url = product.uri.startsWith("http")
    ? product.uri
    : `https://arbuz.kz${product.uri.startsWith("/") ? "" : "/"}${product.uri}`;
  const result = session
    ? await session.request(url)
    : await fetch(url).then(async (response) => ({
        status: response.status,
        url: response.url,
        body: await response.text(),
      }));
  const jsonLd = parseProductJsonLd(result.body);
  return {
    status: result.status,
    finalUrl: result.url,
    ...jsonLd,
  };
}

export function acceptVerifiedProduct(
  city: ArbuzCity,
  listing: ArbuzProduct,
  page: ArbuzProductPage,
): ArbuzProduct | null {
  if (isNotFoundStatus(page.status) || page.status !== 200) return null;
  if (!isCityUrl(page.finalUrl, city.slug)) return null;
  if (page.offerUrl && !isCityUrl(page.offerUrl, city.slug)) return null;
  if (isOutOfStock(page.availability, listing.available)) return null;
  const price = page.price && page.price > 0 ? page.price : listing.price;
  if (!(price > 0)) return null;
  return {
    ...listing,
    name: page.name ?? listing.name,
    price,
    available: true,
  };
}

function productUrl(city: ArbuzCity, product: ArbuzProduct): string {
  if (product.uri.startsWith("http")) return product.uri.replace("http://", "https://");
  return `https://arbuz.kz${product.uri}`;
}

async function collectCityGroup(
  session: ArbuzSession,
  city: ArbuzCity,
  group: GroceryGroup,
  cache: Map<string, ArbuzProduct[]>,
): Promise<{ product: ArbuzProduct | null; error?: string }> {
  const pool: ArbuzProduct[] = [];
  for (const slug of group.catalogSlugs) {
    const key = `${city.slug}:${slug}`;
    if (!cache.has(key)) {
      cache.set(key, await fetchCategoryProducts(session, city, slug));
    }
    pool.push(...(cache.get(key) ?? []));
  }
  const ranked = pool
    .filter(
      (product) =>
        product.available &&
        product.price > 0 &&
        groupUnitCompatible(group, product.unit) &&
        matchesGroup(group, product.name) &&
        isCityUrl(product.uri, city.slug),
    )
    .sort((a, b) => a.price - b.price);

  for (const candidate of ranked.slice(0, 8)) {
    try {
      const page = await fetchProductPage(city, candidate, session);
      const verified = acceptVerifiedProduct(city, candidate, page);
      await sleep(120);
      if (verified && matchesGroup(group, verified.name)) return { product: verified };
    } catch (error) {
      return { product: null, error: String(error) };
    }
  }
  const fallback = chooseCheapestMatch(pool, group);
  if (!fallback) return { product: null };
  return { product: null };
}

async function main(): Promise<void> {
  const dryRun = process.argv.includes("--dry-run");
  const doImport = process.argv.includes("--import");
  const today = new Date().toISOString().slice(0, 10);
  const dataDir = path.join(process.cwd(), "data");
  const pricesPath = path.join(dataDir, "prices.csv");
  const existing = parseCsv(readFileSync(pricesPath, "utf8")).map(toPriceRow);

  const collected: PriceCsvRow[] = [];
  const report: string[] = [];
  const cache = new Map<string, ArbuzProduct[]>();

  for (const city of ARBUZ_CITIES) {
    const session = new ArbuzSession();
    await fetchCityHome(session, city);
    for (const group of GROCERY_GROUPS) {
      try {
        const { product, error } = await collectCityGroup(session, city, group, cache);
        if (error) {
          const line = `${city.name} | ${group.item}: ОШИБКА ${error}`;
          report.push(line);
          console.log(line);
          continue;
        }
        if (!product) {
          const line = `${city.name} | ${group.item}: НЕ НАЙДЕНО`;
          report.push(line);
          console.log(line);
          continue;
        }
        collected.push({
          city: city.name,
          store: STORE,
          store_category: "food",
          item: group.item,
          item_category: group.category,
          unit: product.unit,
          price_kzt: String(Math.round(product.price)),
          date: today,
          source_label: SOURCE_LABEL,
          source_url: productUrl(city, product),
        });
        const line = `${city.name} | ${group.item}: ${Math.round(product.price)} | ${product.name.replace(/\s+/g, " ").slice(0, 80)}`;
        report.push(line);
        console.log(line);
      } catch (error) {
        const line = `${city.name} | ${group.item}: ОШИБКА ${String(error)}`;
        report.push(line);
        console.log(line);
      }
    }
  }

  if (collected.length === 0) {
    console.error("ERROR: Arbuz catalog returned no usable prices; nothing written");
    process.exit(1);
  }

  const merged = replaceStoreRows(existing, STORE, collected);
  if (dryRun) {
    console.log(`\nDry run: would write ${collected.length} Arbuz rows (${merged.length} total)`);
    return;
  }

  writePriceCsv(pricesPath, merged);
  writeFileSync(path.join(dataDir, "items.csv"), rebuildItemsCsv(merged), "utf8");
  writeFileSync(path.join(dataDir, "stores.csv"), rebuildStoresCsv(merged), "utf8");
  console.log(`\nWrote ${merged.length} prices (${collected.length} Arbuz fresh)`);

  if (doImport) {
    execSync("pnpm data:validate", { stdio: "inherit" });
    execSync("pnpm data:import:prices", { stdio: "inherit" });
  }
}

if (process.argv[1]?.endsWith("collect-arbuz-prices.ts")) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
