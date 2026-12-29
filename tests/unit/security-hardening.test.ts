import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { logRateLimitedRequest } from "../../src/lib/security/abuse-log";
import { assertNoPublicSecrets, publicSecretEnvNames } from "../../src/lib/security/env";
import {
  API_RATE_LIMIT,
  PAGE_RATE_LIMIT,
  createRateLimiter,
} from "../../src/lib/security/rate-limit";
import { isHttpUrlOrEmpty, safeHttpUrl } from "../../src/lib/security/safe-url";
import { repriceBasket } from "../../src/features/budget/reprice";
import type { BasketItem, BudgetCatalog } from "../../src/features/budget/types";
import { benchmarkRowSchema } from "../../src/lib/validation/benchmarks";
import { priceRowSchema } from "../../src/lib/validation/prices";

const srcRoot = path.join(process.cwd(), "src");

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

describe("safe HTTP URLs", () => {
  it("keeps http(s) links and drops script URLs", () => {
    expect(safeHttpUrl("https://kaspi.kz/item")).toBe("https://kaspi.kz/item");
    expect(safeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpUrl("data:text/html,hi")).toBeNull();
    expect(isHttpUrlOrEmpty("")).toBe(true);
    expect(isHttpUrlOrEmpty("https://arbuz.kz")).toBe(true);
    expect(isHttpUrlOrEmpty("javascript:alert(1)")).toBe(false);
  });
});

describe("environment checks", () => {
  it("rejects secret-like NEXT_PUBLIC_ variables", () => {
    expect(() => assertNoPublicSecrets({ NEXT_PUBLIC_SUPABASE_SECRET_KEY: "placeholder" })).toThrow(
      /NEXT_PUBLIC_SUPABASE_SECRET_KEY/,
    );
    expect(
      publicSecretEnvNames({ NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co" }),
    ).toEqual([]);
  });
});

describe("rate limiting", () => {
  it("allows traffic under the limit and returns 429 metadata afterwards", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 2 });
    expect(limiter.take("client").allowed).toBe(true);
    expect(limiter.take("client").allowed).toBe(true);
    const blocked = limiter.take("client");
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });

  it("documents process-local limits used by the app", () => {
    expect(PAGE_RATE_LIMIT.max).toBe(2000);
    expect(API_RATE_LIMIT.max).toBe(120);
  });
});

describe("abuse logging", () => {
  it("logs method and path without personal data", () => {
    const lines: string[] = [];
    const original = console.warn;
    console.warn = (message?: unknown) => {
      lines.push(String(message));
    };
    try {
      logRateLimitedRequest("GET", "/api/health");
    } finally {
      console.warn = original;
    }
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("rate_limited");
    expect(lines[0]).toContain("/api/health");
    expect(lines[0]).not.toMatch(/\d+\.\d+\.\d+\.\d+/);
    expect(lines[0]).not.toContain("cookie");
  });
});

describe("server-side basket prices", () => {
  const catalog: BudgetCatalog = {
    cities: [{ id: 1, name: "Алматы", region: null }],
    prices: [
      {
        itemId: 10,
        itemName: "Хлеб",
        category: "food",
        unit: "шт",
        storeId: 3,
        storeName: "Magnum",
        storeCityId: 1,
        priceKzt: "250",
        priceDate: "2026-12-01",
        sourceLabel: "Magnum",
        sourceUrl: "https://www.magnum.kz",
        isDemo: false,
      },
    ],
    benchmarks: [
      {
        id: 7,
        cityId: 1,
        category: "housing",
        name: "Аренда",
        unit: "мес",
        valueKzt: "180000",
        priceDate: "2026-12-01",
        sourceLabel: "Numbeo",
        sourceUrl: "https://www.numbeo.com",
        isDemo: false,
      },
    ],
    history: [],
  };

  const tampered: BasketItem = {
    key: "10-3-monthly",
    itemId: 10,
    itemName: "Хлеб",
    category: "food",
    unit: "шт",
    storeId: 3,
    storeName: "Magnum",
    unitPriceKzt: "1",
    quantity: 1,
    period: "monthly",
    isDemo: false,
  };

  it("replaces a tampered local price with the catalog price", () => {
    expect(repriceBasket([tampered], catalog)[0]?.unitPriceKzt).toBe("250");
  });

  it("reprices benchmark rows and drops unknown items", () => {
    const benchmarkItem: BasketItem = {
      ...tampered,
      key: "bench",
      itemId: -7,
      storeId: -7,
      unitPriceKzt: "1",
    };
    const unknown: BasketItem = { ...tampered, key: "gone", itemId: 999, storeId: 999 };
    const next = repriceBasket([benchmarkItem, unknown], catalog);
    expect(next).toHaveLength(1);
    expect(next[0]?.unitPriceKzt).toBe("180000");
  });
});

describe("import URL validation", () => {
  it("rejects non-http source URLs in prices and benchmarks", () => {
    const price = {
      city: "Алматы",
      store: "Store",
      store_category: "food",
      item: "Хлеб",
      item_category: "food",
      unit: "шт",
      price_kzt: "250",
      date: "2026-12-01",
      source_label: "site",
      source_url: "javascript:alert(1)",
    };
    expect(priceRowSchema(new Date("2026-12-12T00:00:00Z")).safeParse(price).success).toBe(false);
    expect(
      benchmarkRowSchema.safeParse({
        city: "Алматы",
        category: "housing",
        name: "Аренда",
        unit: "мес",
        value_kzt: "1000",
        price_date: "2026-12-01",
        source_label: "site",
        source_url: "javascript:alert(1)",
      }).success,
    ).toBe(false);
  });
});

describe("admin client isolation", () => {
  it("is not imported from application routes or UI", () => {
    const files = walk(srcRoot).filter((file) => /\.(ts|tsx)$/.test(file));
    for (const file of files) {
      const content = readFileSync(file, "utf8");
      expect(content, file).not.toMatch(/from ["']@\/lib\/db\/admin["']/);
      expect(content, file).not.toMatch(/from ["']\.\.\/.*db\/admin["']/);
    }
  });
});

describe("Android shell hardening", () => {
  it("disables backup and cleartext traffic", () => {
    const manifest = readFileSync(
      path.join(process.cwd(), "android/app/src/main/AndroidManifest.xml"),
      "utf8",
    );
    expect(manifest).toContain('android:allowBackup="false"');
    expect(manifest).toContain('android:usesCleartextTraffic="false"');
    expect(manifest).toContain("android:networkSecurityConfig");
    const network = readFileSync(
      path.join(process.cwd(), "android/app/src/main/res/xml/network_security_config.xml"),
      "utf8",
    );
    expect(network).toContain('cleartextTrafficPermitted="false"');
    const paths = readFileSync(
      path.join(process.cwd(), "android/app/src/main/res/xml/file_paths.xml"),
      "utf8",
    );
    expect(paths).not.toContain('path="."');
  });
});
