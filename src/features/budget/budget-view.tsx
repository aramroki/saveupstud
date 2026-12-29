"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLang, useMessages } from "@/lib/i18n-client";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { BUDGET_CATEGORIES, DEFAULT_RESERVE_PERCENT } from "./config";
import { basketTotals, calculateBudget, topCategories } from "./logic";
import { formatKzt, formatPercent } from "./money";
import {
  readBasket,
  readCityId,
  readIncome,
  readManual,
  removeFromBasket,
  writeBasket,
  writeCityId,
  writeIncome,
  writeManual,
} from "./storage";
import { repriceBasket } from "./reprice";
import { generateTips } from "./tips";
import type { BudgetCatalog, SpendingCategory } from "./types";

export function BudgetView({ catalog }: { catalog: BudgetCatalog }) {
  const messages = useMessages();
  const { lang } = useLang();
  const m = messages.budget;
  const [cityId, setCityId] = useState<number | null>(null);
  const [basket, setBasket] = useState(() => [] as ReturnType<typeof readBasket>);
  const [income, setIncome] = useState("");
  const [manual, setManual] = useState<Partial<Record<SpendingCategory, string>>>({});
  const [loaded, setLoaded] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect -- localStorage and URL are external stores; hydrate after mount. */
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("city");
    const parsed = fromUrl === null ? readCityId() : Number(fromUrl);
    setCityId(Number.isFinite(parsed) ? parsed : null);
    const priced = repriceBasket(readBasket(), catalog);
    writeBasket(priced);
    setBasket(priced);
    setIncome(readIncome());
    setManual(readManual());
    setLoaded(true);
  }, [catalog]);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!loaded) return <p>{messages.common.loading}</p>;

  const city = catalog.cities.find((item) => item.id === cityId) ?? null;
  const cityPrices = catalog.prices.filter((price) => price.storeCityId === cityId);
  const cityBenchmarks = catalog.benchmarks.filter((row) => row.cityId === cityId);
  const hasData = cityPrices.length > 0 || cityBenchmarks.length > 0;

  function changeCity(id: number) {
    setCityId(id);
    writeCityId(id);
    const url = new URL(window.location.href);
    url.searchParams.set("city", String(id));
    window.history.replaceState({}, "", url.toString());
  }

  const totals = basketTotals(basket);
  const budget = calculateBudget({
    incomeKzt: income,
    categoryTotals: totals.byCategory,
    manualKzt: manual,
    reservePercent: DEFAULT_RESERVE_PERCENT,
  });
  const tips = generateTips({
    lang,
    incomeTiyn: budget.incomeTiyn,
    budget,
    basket,
    prices: cityPrices,
    benchmarks: cityBenchmarks,
    cityId,
  });
  const top = topCategories(budget.byCategory);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <label htmlFor="city" className="text-sm font-medium">
          {m.city.label}
        </label>
        <select
          id="city"
          value={cityId ?? ""}
          onChange={(event) => changeCity(Number(event.target.value))}
          className="min-h-11 rounded-md border border-line bg-bg px-3 py-2 text-base"
        >
          <option value="">—</option>
          {catalog.cities.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        {city?.id === -1 && <Badge tone="warning">{m.city.demo}</Badge>}
      </div>

      {!city || !hasData ? (
        <EmptyState
          title={m.city.missing}
          description={catalog.cities.length === 0 ? m.city.empty : m.city.chooseOther}
        />
      ) : (
        <>
          <section>
            <h2 className="text-lg font-semibold">{m.categories.title}</h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {BUDGET_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    className="flex min-h-11 items-center justify-between rounded-md border border-line bg-surface px-4 py-3 text-sm"
                    href={`/budget/${category}?city=${city.id}`}
                  >
                    <span>{m.categories.labels[category]}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-line bg-surface p-5">
            <h2 className="text-lg font-semibold">{m.calculator.title}</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="income" className="text-sm font-medium">
                  {m.calculator.income}
                </label>
                <input
                  id="income"
                  type="number"
                  min={0}
                  value={income}
                  onChange={(event) => {
                    setIncome(event.target.value);
                    writeIncome(event.target.value);
                  }}
                  className="min-h-11 rounded-md border border-line bg-bg px-3 py-2 text-base"
                />
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">{m.calculator.reservePercent}</span>
                <span className="min-h-11 px-3 py-2 text-base">{DEFAULT_RESERVE_PERCENT}%</span>
              </div>
            </div>

            <table className="mt-6 w-full border-collapse text-sm">
              <caption className="sr-only">{m.calculator.title}</caption>
              <thead>
                <tr className="text-left">
                  <th scope="col" className="p-2">
                    {m.categories.title}
                  </th>
                  <th scope="col" className="p-2">
                    {m.calculator.total}
                  </th>
                  <th scope="col" className="p-2">
                    {m.calculator.manual}
                  </th>
                  <th scope="col" className="p-2">
                    {m.calculator.share}
                  </th>
                </tr>
              </thead>
              <tbody>
                {BUDGET_CATEGORIES.map((category) => (
                  <tr key={category}>
                    <th scope="row" className="p-2 text-left font-medium">
                      {m.categories.labels[category]}
                    </th>
                    <td className="p-2">{formatKzt(totals.byCategory[category])}</td>
                    <td className="p-2">
                      <input
                        aria-label={`${m.categories.labels[category]} — ${m.calculator.manual}`}
                        type="number"
                        min={0}
                        value={manual[category] ?? ""}
                        placeholder="—"
                        onChange={(event) => {
                          const next = { ...manual, [category]: event.target.value };
                          setManual(next);
                          writeManual(next);
                        }}
                        className="min-h-11 w-32 rounded-md border border-line bg-bg px-2 py-1 text-base"
                      />
                    </td>
                    <td className="p-2">{formatPercent(budget.sharesBp[category])}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-muted">{m.calculator.total}</dt>
                <dd className="text-lg font-semibold">{formatKzt(budget.spentTiyn)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">{m.calculator.remaining}</dt>
                <dd className="text-lg font-semibold">{formatKzt(budget.remainingTiyn)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">{m.calculator.reserve}</dt>
                <dd className="text-lg font-semibold">{formatKzt(budget.reserveTiyn)}</dd>
              </div>
            </dl>
          </section>

          <section>
            <h2 className="text-lg font-semibold">{m.basket.title}</h2>
            {basket.length === 0 ? (
              <p className="mt-3 text-sm text-muted">{m.basket.empty}</p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2">
                {basket.map((item) => (
                  <li
                    key={item.key}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-surface p-3 text-sm"
                  >
                    <span>
                      {item.itemName} · {item.storeName} · {item.quantity} × {item.period}
                    </span>
                    <span className="flex items-center gap-3">
                      <span>{formatKzt(totals.byCategory[item.category])}</span>
                      <button
                        type="button"
                        className="min-h-11 rounded-md border border-line px-3"
                        onClick={() => setBasket(removeFromBasket(item.key))}
                      >
                        {m.basket.remove}
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {top.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold">{m.top.title}</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {top.map((entry) => (
                  <li key={entry.category} className="flex flex-col gap-1">
                    <span className="text-sm">
                      {m.categories.labels[entry.category]} — {formatKzt(entry.tiyn)}
                    </span>
                    <span
                      className="h-3 rounded-sm bg-accent"
                      style={{
                        width: `${Math.max(4, Math.round((entry.tiyn / top[0].tiyn) * 100))}%`,
                      }}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="text-lg font-semibold">{m.tips.title}</h2>
            {tips.length === 0 ? (
              <p className="mt-3 text-sm text-muted">{m.basket.empty}</p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2">
                {tips.map((tip) => (
                  <li key={tip.id} className="rounded-md border border-line bg-surface p-3 text-sm">
                    <p>{tip.text}</p>
                    {tip.heuristic && <p className="mt-1 text-xs text-muted">{m.tips.note}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
