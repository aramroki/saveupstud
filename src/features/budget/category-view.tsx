"use client";

import { useEffect, useState } from "react";
import { useMessages } from "@/lib/i18n-client";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { isOutdatedPrice } from "./freshness";
import { buildPriceHistory, sparklinePoints, summarizeHistory } from "./history";
import { isComparableMinimum } from "./min-price";
import { formatKzt, kztToTiyn } from "./money";
import { addToBasket, readCityId } from "./storage";
import type { BasketPeriod, BudgetCatalog, SpendingCategory } from "./types";

type Row = {
  key: string;
  itemId: number;
  itemName: string;
  unit: string;
  storeId: number;
  storeName: string;
  priceKzt: string;
  priceDate: string;
  sourceLabel: string;
  sourceUrl: string | null;
  isDemo: boolean;
  isBenchmark: boolean;
};

export function CategoryView({
  category,
  catalog,
}: {
  category: SpendingCategory;
  catalog: BudgetCatalog;
}) {
  const messages = useMessages();
  const m = messages.budget;
  const [cityId, setCityId] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [quantity, setQuantity] = useState<Record<string, string>>({});
  const [period, setPeriod] = useState<Record<string, BasketPeriod>>({});
  const [added, setAdded] = useState<string | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect -- URL and localStorage are external stores; hydrate after mount. */
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("city");
    const parsed = fromUrl === null ? readCityId() : Number(fromUrl);
    setCityId(Number.isFinite(parsed) ? parsed : null);
    setLoaded(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!loaded) return <p>{messages.common.loading}</p>;

  const rows: Row[] = [
    ...catalog.prices
      .filter((price) => price.storeCityId === cityId && price.category === category)
      .map((price) => ({
        key: `${price.itemId}-${price.storeId}`,
        itemId: price.itemId,
        itemName: price.itemName,
        unit: price.unit,
        storeId: price.storeId,
        storeName: price.storeName,
        priceKzt: price.priceKzt,
        priceDate: price.priceDate,
        sourceLabel: price.sourceLabel,
        sourceUrl: price.sourceUrl,
        isDemo: price.isDemo,
        isBenchmark: false,
      })),
    ...catalog.benchmarks
      .filter((row) => row.cityId === cityId && row.category === category)
      .map((row) => ({
        key: `benchmark-${row.id}`,
        itemId: -row.id,
        itemName: row.name,
        unit: row.unit,
        storeId: -row.id,
        storeName: row.sourceLabel,
        priceKzt: row.valueKzt,
        priceDate: row.priceDate,
        sourceLabel: row.sourceLabel,
        sourceUrl: row.sourceUrl,
        isDemo: row.isDemo,
        isBenchmark: true,
      })),
  ];

  const pricesByItem = new Map<number, number[]>();
  for (const row of rows) {
    const price = kztToTiyn(row.priceKzt);
    const current = pricesByItem.get(row.itemId) ?? [];
    current.push(price);
    pricesByItem.set(row.itemId, current);
  }

  const latestDate = rows
    .map((row) => row.priceDate)
    .sort()
    .at(-1);

  if (rows.length === 0) {
    return <EmptyState title={m.categories.labels[category]} description={m.city.missing} />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className="overflow-x-auto rounded-lg border border-line"
        tabIndex={0}
        role="region"
        aria-label={m.table.scrollRegion}
      >
        <table className="w-full min-w-[42rem] border-collapse text-sm">
          <caption className="sr-only">{m.categories.labels[category]}</caption>
          <thead>
            <tr className="bg-surface text-left">
              <th scope="col" className="p-3">
                {m.table.item}
              </th>
              <th scope="col" className="p-3">
                {m.table.store}
              </th>
              <th scope="col" className="p-3">
                {m.table.price}
              </th>
              <th scope="col" className="p-3">
                {m.table.date}
              </th>
              <th scope="col" className="p-3">
                {m.table.source}
              </th>
              <th scope="col" className="p-3">
                {m.basket.add}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isMin = isComparableMinimum(
                pricesByItem.get(row.itemId) ?? [],
                kztToTiyn(row.priceKzt),
              );
              const rowPeriod = period[row.key] ?? "monthly";
              const historySummary = row.isBenchmark
                ? null
                : summarizeHistory(buildPriceHistory(catalog.history, row.itemId, row.storeId));
              return (
                <tr key={row.key} className="border-t border-line">
                  <th scope="row" className="p-3 text-left font-medium">
                    {row.itemName} ({row.unit})
                  </th>
                  <td className="p-3">{row.storeName}</td>
                  <td className="p-3">
                    <span className="flex flex-wrap items-center gap-2">
                      <strong>{formatKzt(kztToTiyn(row.priceKzt))}</strong>
                      {isMin && <Badge tone="success">{m.table.min}</Badge>}
                      {row.isDemo && <Badge tone="warning">{m.city.demo}</Badge>}
                    </span>
                    {historySummary && historySummary.points.length > 1 && (
                      <span className="mt-1 flex flex-col gap-0.5">
                        <svg
                          viewBox="0 0 120 28"
                          className="h-7 w-30"
                          role="img"
                          aria-label={`${m.table.history}: ${formatKzt(historySummary.firstTiyn)} (${historySummary.firstDate}) → ${formatKzt(historySummary.lastTiyn)} (${historySummary.lastDate})`}
                        >
                          <polyline
                            points={sparklinePoints(historySummary.points)}
                            fill="none"
                            stroke="var(--app-color-accent)"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="text-xs text-muted">
                          {m.table.historyChange}: {formatKzt(historySummary.changeTiyn)}
                        </span>
                      </span>
                    )}
                  </td>
                  <td className="p-3">
                    <span className="flex flex-wrap items-center gap-2">
                      {row.priceDate}
                      {isOutdatedPrice(row.priceDate) && (
                        <Badge tone="warning">{m.table.stale}</Badge>
                      )}
                    </span>
                  </td>
                  <td className="p-3">
                    {row.sourceUrl ? (
                      <a
                        href={row.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                      >
                        {row.sourceLabel}
                      </a>
                    ) : (
                      row.sourceLabel
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        aria-label={`${row.itemName} — ${m.basket.quantity}`}
                        type="number"
                        min={1}
                        value={quantity[row.key] ?? "1"}
                        onChange={(event) =>
                          setQuantity((current) => ({ ...current, [row.key]: event.target.value }))
                        }
                        className="min-h-11 w-20 rounded-md border border-line bg-bg px-2"
                      />
                      <select
                        aria-label={`${row.itemName} — ${m.basket.period}`}
                        value={rowPeriod}
                        onChange={(event) =>
                          setPeriod((current) => ({
                            ...current,
                            [row.key]: event.target.value as BasketPeriod,
                          }))
                        }
                        className="min-h-11 rounded-md border border-line bg-bg px-2"
                      >
                        <option value="once">{m.basket.once}</option>
                        <option value="weekly">{m.basket.weekly}</option>
                        <option value="monthly">{m.basket.monthly}</option>
                      </select>
                      <button
                        type="button"
                        className="min-h-11 rounded-md bg-accent px-3 py-2 text-sm text-accent-contrast"
                        onClick={() => {
                          addToBasket({
                            key: `${row.key}-${rowPeriod}`,
                            itemId: row.itemId,
                            itemName: row.itemName,
                            category,
                            unit: row.unit,
                            storeId: row.storeId,
                            storeName: row.storeName,
                            unitPriceKzt: row.priceKzt,
                            quantity: Math.max(1, Number(quantity[row.key] ?? "1") || 1),
                            period: rowPeriod,
                            isDemo: row.isDemo,
                          });
                          setAdded(row.itemName);
                        }}
                      >
                        {m.basket.add}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {added && (
        <p className="text-sm text-muted" role="status">
          {added}: {m.basket.add}
        </p>
      )}
      <p className="text-sm text-muted">{m.table.note.replace("{date}", latestDate ?? "—")}</p>
    </div>
  );
}
