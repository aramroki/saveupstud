import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { readCsv } from "./lib/csv";

export type MagnumProduct = {
  id: number;
  name: string;
  final_price: number;
  start_price: number;
  action_start: string | null;
  action_end: string | null;
};

export type PriceGroup = {
  item: string;
  unit: string;
  category: string;
  terms: string[];
  test: (nameLower: string) => boolean;
};

const has = (pattern: RegExp, text: string) => pattern.test(text);

// NOTE (verified 2026-12-19): the Magnum Strapi API behind magnum.kz:1337 is a
// PROMO feed — even the website's own search returns no loose/staple products
// (картофель, лук, гречка, сахар, соль, подсолнечное масло, хлеб, ...). Those
// groups legitimately report "НЕ НАЙДЕНО" here and are sourced from the kept
// Kaspi Market / Arbuz rows in prices.csv. The strict predicates below also
// correctly reject promo false positives (e.g. "МУКА ХЛЕБОПЕКАРНАЯ" for хлеб,
// "КУКУРУЗА САХАРНАЯ" for сахар, фасоль for соль).
export const PRICE_GROUPS: PriceGroup[] = [
  {
    item: "Хлеб",
    unit: "шт",
    category: "food",
    terms: ["хлеб", "батон"],
    test: (n) =>
      (has(/(?<![а-я])хлеб/, n) || has(/(?<![а-я])батон(?![а-я]*чик)/, n)) &&
      !n.includes("мука") &&
      !n.includes("хлебопекар"),
  },
  {
    item: "Молоко",
    unit: "л",
    category: "food",
    terms: ["молоко"],
    test: (n) =>
      n.startsWith("молоко") && !["сгущ", "сухое", "кокосов", "шоколад"].some((x) => n.includes(x)),
  },
  {
    item: "Яйца",
    unit: "шт",
    category: "food",
    terms: ["яйца", "яйцо"],
    test: (n) =>
      has(/яйц[ао]?\s+(курин|столов|отборн)/, n) ||
      (n.startsWith("яйц") &&
        !n.includes("kinder") &&
        !n.includes("сюрприз") &&
        !n.includes("шоколад")),
  },
  {
    item: "Рис",
    unit: "кг",
    category: "food",
    terms: ["рис"],
    test: (n) => has(/(?<![а-я])рис(?![а-я])/, n) && !n.includes("рисов"),
  },
  {
    item: "Макароны",
    unit: "шт",
    category: "food",
    terms: ["макароны", "макарон"],
    test: (n) =>
      n.includes("макарон") && !["лапш", "рамён", "рамен", "доширак"].some((x) => n.includes(x)),
  },
  {
    item: "Мука",
    unit: "шт",
    category: "food",
    terms: ["мука"],
    test: (n) => has(/(?<![а-я])мука/, n),
  },
  {
    item: "Масло сливочное",
    unit: "шт",
    category: "food",
    terms: ["масло сливочное"],
    test: (n) => n.includes("масло") && n.includes("сливочн") && !n.includes("сыр"),
  },
  {
    item: "Масло подсолнечное",
    unit: "шт",
    category: "food",
    terms: ["подсолнечное масло", "масло подсолнечное"],
    test: (n) =>
      n.includes("масло подсолнечн") || (n.startsWith("масло") && n.includes("растительн")),
  },
  {
    item: "Сахар",
    unit: "шт",
    category: "food",
    terms: ["сахар"],
    test: (n) =>
      (n.startsWith("сахар") || n.includes("сахар-песок") || n.includes("сахар рафинад")) &&
      !n.includes("кукуруз"),
  },
  {
    item: "Чай",
    unit: "шт",
    category: "food",
    terms: ["чай"],
    test: (n) =>
      n.includes("чай") &&
      !n.includes("ice tea") &&
      !n.includes("холодный") &&
      !n.includes("напиток"),
  },
  {
    item: "Картофель",
    unit: "кг",
    category: "food",
    terms: ["картофель"],
    test: (n) => n.includes("картофель"),
  },
  {
    item: "Лук",
    unit: "кг",
    category: "food",
    terms: ["лук"],
    test: (n) => has(/(?<![а-я])лук(?![а-я])/, n) && !n.includes("зелён") && !n.includes("зелен"),
  },
  {
    item: "Морковь",
    unit: "кг",
    category: "food",
    terms: ["морковь"],
    test: (n) =>
      n.includes("морковь") &&
      !["морковча", "хот дог", "корейск", "салат"].some((x) => n.includes(x)),
  },
  {
    item: "Курица",
    unit: "шт",
    category: "food",
    terms: ["курица"],
    test: (n) =>
      n.includes("куриц") &&
      !["приправ", "специ", "колбас", "сосиск", "копч", "соус"].some((x) => n.includes(x)),
  },
  {
    item: "Говядина",
    unit: "кг",
    category: "food",
    terms: ["говядина"],
    test: (n) => n.includes("говядин") && !n.includes("консерв") && !n.includes("тушен"),
  },
  {
    item: "Сыр",
    unit: "шт",
    category: "food",
    terms: ["сыр"],
    test: (n) =>
      (has(/(?<![а-я])сыр(?![а-я])/, n) || has(/^сыр[\s«]/, n)) &&
      !["лапш", "рамён", "рамен", "доширак", "cheese", "соус"].some((x) => n.includes(x)),
  },
  {
    item: "Творог",
    unit: "шт",
    category: "food",
    terms: ["творог"],
    test: (n) => n.includes("творог") && !n.includes("сыр"),
  },
  {
    item: "Кефир",
    unit: "л",
    category: "food",
    terms: ["кефир"],
    test: (n) => n.includes("кефир"),
  },
  {
    item: "Сметана",
    unit: "шт",
    category: "food",
    terms: ["сметана"],
    test: (n) => n.includes("сметан"),
  },
  {
    item: "Гречка",
    unit: "шт",
    category: "food",
    terms: ["гречка", "гречневая"],
    test: (n) => n.includes("греч"),
  },
  {
    item: "Овсяные хлопья",
    unit: "шт",
    category: "food",
    terms: ["овсяные хлопья", "геркулес"],
    test: (n) => n.includes("овсян") || n.includes("геркулес"),
  },
  {
    item: "Соль",
    unit: "шт",
    category: "food",
    terms: ["соль"],
    test: (n) => has(/(?<![а-я])соль(?![а-я])/, n),
  },
  {
    item: "Кофе",
    unit: "шт",
    category: "food",
    terms: ["кофе"],
    test: (n) => n.includes("кофе") && !n.includes("3 в 1") && !n.includes("3в1"),
  },
  {
    item: "Вода",
    unit: "шт",
    category: "food",
    terms: ["вода"],
    test: (n) =>
      (n.startsWith("вода") || n.includes("вода питьевая")) &&
      !n.includes("газир") &&
      !has(/(?<![а-я])газ(?![а-я])/, n),
  },
  {
    item: "Тунец консервированный",
    unit: "шт",
    category: "food",
    terms: ["тунец"],
    test: (n) => n.includes("тунец"),
  },
  {
    item: "Печенье",
    unit: "шт",
    category: "food",
    terms: ["печенье"],
    test: (n) => n.includes("печенье"),
  },
];

const CITIES = [
  { slug: "almaty", name: "Алматы" },
  { slug: "astana", name: "Астана" },
] as const;

export function isExpiredPromo(product: MagnumProduct, today: string): boolean {
  return product.action_end !== null && product.action_end < today;
}

export function chooseCheapest(
  products: MagnumProduct[],
  test: (nameLower: string) => boolean,
  today: string,
): MagnumProduct | null {
  const candidates = products.filter(
    (product) =>
      product.final_price > 0 &&
      !isExpiredPromo(product, today) &&
      test(product.name.trim().toLowerCase()),
  );
  if (candidates.length === 0) return null;
  return candidates.reduce((best, product) =>
    product.final_price < best.final_price ? product : best,
  );
}

type StrapiResponse = {
  data: Array<{
    id: number;
    attributes: {
      name?: string;
      final_price?: number;
      start_price?: number;
      action_start?: string | null;
      action_end?: string | null;
    };
  }>;
  meta?: { pagination?: { pageCount?: number } };
};

async function fetchProducts(citySlug: string, term: string): Promise<MagnumProduct[]> {
  const products: MagnumProduct[] = [];
  for (let page = 1; page <= 3; page += 1) {
    const query = new URLSearchParams({
      "pagination[pageSize]": "25",
      "pagination[page]": String(page),
      city: citySlug,
      locale: "ru",
      "filters[name][$containsi]": term,
    });
    const response = await fetch(`https://magnum.kz:1337/api/products?${query}`, {
      headers: { "User-Agent": "SaveUpStud price collector" },
    });
    if (!response.ok) throw new Error(`Magnum API ${response.status} for ${term}`);
    const body = (await response.json()) as StrapiResponse;
    for (const row of body.data) {
      const attrs = row.attributes;
      products.push({
        id: row.id,
        name: attrs.name ?? "",
        final_price: Number(attrs.final_price ?? 0),
        start_price: Number(attrs.start_price ?? 0),
        action_start: attrs.action_start ?? null,
        action_end: attrs.action_end ?? null,
      });
    }
    const pageCount = body.meta?.pagination?.pageCount ?? 1;
    if (page >= pageCount || body.data.length === 0) break;
  }
  return products;
}

type PriceRowOut = Record<string, string>;

async function main(): Promise<void> {
  const dryRun = process.argv.includes("--dry-run");
  const doImport = process.argv.includes("--import");
  const today = new Date().toISOString().slice(0, 10);
  const dataDir = path.join(process.cwd(), "data");
  const pricesPath = path.join(dataDir, "prices.csv");

  const existing = readCsv(pricesPath);
  const kept = existing.filter((row) => row.store !== "Magnum");

  const collected: PriceRowOut[] = [];
  const report: string[] = [];
  for (const city of CITIES) {
    for (const group of PRICE_GROUPS) {
      const byId = new Map<number, MagnumProduct>();
      for (const term of group.terms) {
        try {
          for (const product of await fetchProducts(city.slug, term)) {
            byId.set(product.id, product);
          }
        } catch (error) {
          report.push(`${city.name} | ${group.item}: ОШИБКА ${String(error)}`);
        }
      }
      const best = chooseCheapest([...byId.values()], group.test, today);
      if (!best) {
        report.push(`${city.name} | ${group.item}: НЕ НАЙДЕНО`);
        continue;
      }
      collected.push({
        city: city.name,
        store: "Magnum",
        store_category: "food",
        item: group.item,
        item_category: group.category,
        unit: group.unit,
        price_kzt: String(Math.round(best.final_price)),
        date: today,
        source_label: "Magnum (magnum.kz)",
        source_url: `https://www.magnum.kz/products/${best.id}?city=${city.slug}`,
      });
      report.push(
        `${city.name} | ${group.item}: ${best.final_price} (акция ${best.action_start ?? "—"}..${best.action_end ?? "—"}) | ${best.name.replace(/\s+/g, " ").slice(0, 80)}`,
      );
    }
  }

  for (const line of report) console.log(line);

  if (collected.length === 0) {
    console.error("ERROR: Magnum API returned no usable prices; nothing written");
    process.exit(1);
  }

  const merged = [...kept, ...collected];
  const header = [
    "city",
    "store",
    "store_category",
    "item",
    "item_category",
    "unit",
    "price_kzt",
    "date",
    "source_label",
    "source_url",
  ];
  const toCsv = (rows: string[][]) =>
    [
      header.join(","),
      ...rows.map((row) => row.map((v) => `"${v.replace(/"/g, '""')}"`).join(",")),
    ].join("\n") + "\n";

  if (dryRun) {
    console.log(`\nDry run: would write ${collected.length} Magnum rows (+${kept.length} kept)`);
    return;
  }

  writeFileSync(
    pricesPath,
    toCsv(merged.map((row) => header.map((key) => row[key] ?? ""))),
    "utf8",
  );

  const items = [
    ...new Map(
      merged.map((r) => [
        `${r.item}|${r.item_category}|${r.unit}`,
        [r.item, r.item_category, r.unit],
      ]),
    ).values(),
  ];
  writeFileSync(
    path.join(dataDir, "items.csv"),
    ["item,category,unit", ...items.map((row) => row.map((v) => `"${v}"`).join(","))].join("\n") +
      "\n",
    "utf8",
  );

  const stores = [
    ...new Map(
      merged.map((r) => [
        `${r.city}|${r.store}|${r.store_category}`,
        [r.city, r.store, r.store_category],
      ]),
    ).values(),
  ];
  writeFileSync(
    path.join(dataDir, "stores.csv"),
    ["city,name,category", ...stores.map((row) => row.map((v) => `"${v}"`).join(","))].join("\n") +
      "\n",
    "utf8",
  );

  console.log(
    `\nWrote ${merged.length} prices (${collected.length} Magnum fresh, ${kept.length} kept)`,
  );

  if (doImport) {
    execSync("pnpm data:validate", { stdio: "inherit" });
    execSync("pnpm data:import:prices", { stdio: "inherit" });
  }
}

if (process.argv[1]?.endsWith("collect-magnum-prices.ts")) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
