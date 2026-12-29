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
import { fetchJson, fetchText, sleep } from "./lib/http";
import {
  parseCsv,
  rebuildItemsCsv,
  rebuildStoresCsv,
  replaceStoreRows,
  toPriceRow,
  writePriceCsv,
  type PriceCsvRow,
} from "./lib/price-csv";

export type GalmartCity = {
  id: string;
  name: "Алматы" | "Астана";
};

export type GalmartProduct = {
  id: number;
  title: string;
  unit: string;
  unit_price: number;
  old_unit_price: number | null;
  price: number;
  old_price: number | null;
  available: boolean;
  inventory: number;
};

type ShopsResponse = {
  data?: Array<{ id: number; title: string }>;
  status?: number;
};

type GoodsResponse = {
  data?: GalmartProduct[] | GalmartProduct | null;
  status?: number;
  message?: string | null;
};

const STORE = "Galmart";
const SOURCE_LABEL = "Galmart (galmart.kz)";
const GOODS_URL = "https://galmart.kz/api/v2/catalog/goods/";
const SHOPS_URL = "https://galmart.kz/api/v2/addits/shops/";

export function cityHeaders(cityId: string): Record<string, string> {
  return { City: cityId, Accept: "application/json" };
}

export function parseGalmartProduct(raw: unknown): GalmartProduct | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const id = Number(row.id);
  const title = String(row.title ?? "").trim();
  const unitPrice = Number(row.unit_price);
  if (!Number.isFinite(id) || !title || !Number.isFinite(unitPrice)) return null;
  return {
    id,
    title,
    unit: String(row.unit ?? "шт"),
    unit_price: unitPrice,
    old_unit_price: row.old_unit_price == null ? null : Number(row.old_unit_price),
    price: Number(row.price ?? unitPrice),
    old_price: row.old_price == null ? null : Number(row.old_price),
    available: row.available !== false,
    inventory: Number(row.inventory ?? 0),
  };
}

export function shelfPrice(product: GalmartProduct, group: GroceryGroup): number | null {
  if (!groupUnitCompatible(group, product.unit)) return null;
  const price = product.unit_price;
  return Number.isFinite(price) && price > 0 ? price : null;
}

export function isGalmartAvailable(product: GalmartProduct): boolean {
  return product.available && product.inventory > 0 && product.unit_price > 0;
}

export function resolveGalmartCities(shops: Array<{ id: number; title: string }>): GalmartCity[] {
  const almaty = shops.find((shop) => shop.title.trim() === "Алматы");
  const astana = shops.find((shop) => shop.title.trim() === "Астана");
  if (!almaty || !astana) {
    throw new Error("Galmart shops API did not return both Алматы and Астана");
  }
  return [
    { id: String(almaty.id), name: "Алматы" },
    { id: String(astana.id), name: "Астана" },
  ];
}

export function productUrl(id: number): string {
  return `https://galmart.kz/product/${id}`;
}

async function loadCities(): Promise<GalmartCity[]> {
  const body = await fetchJson<ShopsResponse>(SHOPS_URL);
  return resolveGalmartCities(body.data ?? []);
}

async function searchGoods(city: GalmartCity, term: string): Promise<GalmartProduct[]> {
  const products: GalmartProduct[] = [];
  for (let page = 1; page <= 8; page += 1) {
    const query = new URLSearchParams({
      search: term,
      page: String(page),
      limit: "50",
    });
    const result = await fetchText(`${GOODS_URL}?${query}`, { headers: cityHeaders(city.id) });
    if (result.status === 404) {
      throw new Error(`Galmart city ${city.id} rejected: HTTP 404`);
    }
    if (!result.ok) throw new Error(`Galmart search HTTP ${result.status} for ${term}`);
    const body = JSON.parse(result.body) as GoodsResponse;
    if (body.status === 404 || body.data == null) {
      throw new Error(`Galmart city ${city.id} catalog unavailable: ${body.message ?? "no data"}`);
    }
    const rows = Array.isArray(body.data) ? body.data : [];
    for (const row of rows) {
      const product = parseGalmartProduct(row);
      if (product) products.push(product);
    }
    if (rows.length < 50) break;
    await sleep(250);
  }
  return products;
}

export async function fetchGalmartProduct(
  city: GalmartCity,
  id: number,
): Promise<GalmartProduct | null> {
  const result = await fetchText(`${GOODS_URL}${id}/`, { headers: cityHeaders(city.id) });
  if (result.status === 404) return null;
  if (!result.ok) throw new Error(`Galmart product ${id} HTTP ${result.status}`);
  const body = JSON.parse(result.body) as GoodsResponse;
  if (body.status === 404 || body.data == null) return null;
  return parseGalmartProduct(body.data);
}

async function collectCityGroup(
  city: GalmartCity,
  group: GroceryGroup,
): Promise<{ product: GalmartProduct | null; price: number | null; error?: string }> {
  const byId = new Map<number, GalmartProduct>();
  for (const term of group.terms) {
    try {
      for (const product of await searchGoods(city, term)) {
        byId.set(product.id, product);
      }
      await sleep(250);
    } catch (error) {
      return { product: null, price: null, error: String(error) };
    }
  }

  const scored = [...byId.values()]
    .map((product) => {
      const price = shelfPrice(product, group);
      return {
        ...product,
        id: String(product.id),
        name: product.title,
        price: price ?? 0,
        available: isGalmartAvailable(product) && price != null,
        raw: product,
      };
    })
    .filter((product) => product.available && matchesGroup(group, product.name));

  const ranked = scored.sort((a, b) => a.price - b.price);
  for (const candidate of ranked.slice(0, 8)) {
    const verified = await fetchGalmartProduct(city, candidate.raw.id);
    await sleep(80);
    if (!verified || !isGalmartAvailable(verified)) continue;
    if (!matchesGroup(group, verified.title)) continue;
    const price = shelfPrice(verified, group);
    if (price == null) continue;
    return { product: verified, price };
  }

  const fallback = chooseCheapestMatch(
    [...byId.values()].map((product) => ({
      id: String(product.id),
      name: product.title,
      price: shelfPrice(product, group) ?? 0,
      unit: product.unit,
      available: isGalmartAvailable(product),
    })),
    group,
  );
  if (!fallback) return { product: null, price: null };
  return { product: null, price: null };
}

async function main(): Promise<void> {
  const dryRun = process.argv.includes("--dry-run");
  const doImport = process.argv.includes("--import");
  const today = new Date().toISOString().slice(0, 10);
  const dataDir = path.join(process.cwd(), "data");
  const pricesPath = path.join(dataDir, "prices.csv");
  const existing = parseCsv(readFileSync(pricesPath, "utf8")).map(toPriceRow);

  const cities = await loadCities();
  const collected: PriceCsvRow[] = [];
  const report: string[] = [];

  for (const city of cities) {
    for (const group of GROCERY_GROUPS) {
      const { product, price, error } = await collectCityGroup(city, group);
      if (error) {
        report.push(`${city.name} | ${group.item}: ОШИБКА ${error}`);
        continue;
      }
      if (!product || price == null) {
        report.push(`${city.name} | ${group.item}: НЕ НАЙДЕНО`);
        continue;
      }
      collected.push({
        city: city.name,
        store: STORE,
        store_category: "food",
        item: group.item,
        item_category: group.category,
        unit: product.unit,
        price_kzt: String(Math.round(price)),
        date: today,
        source_label: SOURCE_LABEL,
        source_url: productUrl(product.id),
      });
      const promo =
        product.old_unit_price && product.old_unit_price > product.unit_price
          ? ` (акция, было ${product.old_unit_price})`
          : "";
      report.push(
        `${city.name} | ${group.item}: ${Math.round(price)}${promo} | ${product.title.replace(/\s+/g, " ").slice(0, 80)}`,
      );
    }
  }

  for (const line of report) console.log(line);

  if (collected.length === 0) {
    console.error("ERROR: Galmart API returned no usable prices; nothing written");
    process.exit(1);
  }

  const merged = replaceStoreRows(existing, STORE, collected);
  if (dryRun) {
    console.log(`\nDry run: would write ${collected.length} Galmart rows (${merged.length} total)`);
    return;
  }

  writePriceCsv(pricesPath, merged);
  writeFileSync(path.join(dataDir, "items.csv"), rebuildItemsCsv(merged), "utf8");
  writeFileSync(path.join(dataDir, "stores.csv"), rebuildStoresCsv(merged), "utf8");
  console.log(`\nWrote ${merged.length} prices (${collected.length} Galmart fresh)`);

  if (doImport) {
    execSync("pnpm data:validate", { stdio: "inherit" });
    execSync("pnpm data:import:prices", { stdio: "inherit" });
  }
}

if (process.argv[1]?.endsWith("collect-galmart-prices.ts")) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
