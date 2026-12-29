"use client";

import * as Checkbox from "@radix-ui/react-checkbox";
import * as Label from "@radix-ui/react-label";
import { useEffect, useState } from "react";
import { useMessages } from "@/lib/i18n-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatKzt } from "@/features/budget/money";
import type { BudgetCatalog } from "@/features/budget/types";
import { MAX_COMPARE_CITIES, MIN_COMPARE_CITIES } from "./config";
import { compareCities, type CompareResult } from "./logic";

function formatOptionalKzt(tiyn: number | null, missingLabel: string): string {
  return tiyn === null ? missingLabel : formatKzt(tiyn);
}

export function CitiesView({ catalog }: { catalog: BudgetCatalog }) {
  const messages = useMessages();
  const m = messages.cities;
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<CompareResult | null>(null);
  const [loaded, setLoaded] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect -- URL is an external store; hydrate after mount. */
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("cities");
    const ids = (fromUrl ?? "")
      .split(",")
      .map((value) => Number(value.trim()))
      .filter((value) => Number.isFinite(value));
    setSelected(ids.slice(0, MAX_COMPARE_CITIES));
    setLoaded(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!loaded) return <p>{messages.common.loading}</p>;

  function toggle(id: number) {
    setSelected((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id);
      if (current.length >= MAX_COMPARE_CITIES) return current;
      return [...current, id];
    });
    setResult(null);
  }

  function run() {
    const url = new URL(window.location.href);
    url.searchParams.set("cities", selected.join(","));
    window.history.replaceState({}, "", url.toString());
    setResult(compareCities(selected, catalog));
  }

  return (
    <div className="flex flex-col gap-6">
      {catalog.cities.length === 0 ? (
        <EmptyState title={m.title} description={m.empty} />
      ) : (
        <>
          <fieldset className="rounded-lg border border-line bg-surface p-5">
            <legend className="text-sm font-medium">{m.select}</legend>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
              {catalog.cities.map((city) => {
                const id = `city-compare-${city.id}`;
                return (
                  <span key={city.id} className="flex items-center gap-2">
                    <Checkbox.Root
                      id={id}
                      checked={selected.includes(city.id)}
                      onCheckedChange={() => toggle(city.id)}
                      className="flex size-6 items-center justify-center rounded-sm border border-line data-[state=checked]:bg-accent"
                    >
                      <Checkbox.Indicator aria-hidden="true" className="text-accent-contrast">
                        ✓
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <Label.Root htmlFor={id} className="text-sm">
                      {city.name}
                    </Label.Root>
                  </span>
                );
              })}
            </div>
            <div className="mt-4">
              <Button
                onClick={run}
                disabled={
                  selected.length < MIN_COMPARE_CITIES || selected.length > MAX_COMPARE_CITIES
                }
              >
                {m.compare}
              </Button>
            </div>
          </fieldset>

          <p className="text-sm text-muted">{m.hint}</p>

          {result && (
            <>
              {result.rows.length > 0 && (
                <div className="overflow-x-auto rounded-lg border border-line">
                  <table className="w-full min-w-[36rem] border-collapse text-sm">
                    <caption className="sr-only">{m.title}</caption>
                    <thead>
                      <tr className="bg-surface text-left">
                        <th scope="col" className="p-3">
                          —
                        </th>
                        {result.rows.map((row) => (
                          <th key={row.cityId} scope="col" className="p-3">
                            <span className="flex flex-wrap items-center gap-2">
                              {row.cityName}
                              {row.cityId === result.cheapestCityId && (
                                <Badge tone="success">{m.cheapest}</Badge>
                              )}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <th scope="row" className="p-3 text-left font-medium">
                          {m.benchmarks}
                        </th>
                        {result.rows.map((row) => (
                          <td key={row.cityId} className="p-3">
                            {formatKzt(row.benchmarkTiyn)}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th scope="row" className="p-3 text-left font-medium">
                          {m.basket}
                        </th>
                        {result.rows.map((row) => (
                          <td key={row.cityId} className="p-3">
                            {formatOptionalKzt(row.basketTiyn, m.missingValue)}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-t border-line font-semibold">
                        <th scope="row" className="p-3 text-left">
                          {m.total}
                        </th>
                        {result.rows.map((row) => (
                          <td key={row.cityId} className="p-3">
                            {formatOptionalKzt(row.totalTiyn, m.missingValue)}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              <ul className="flex flex-col gap-3">
                {result.rows.map((row) => (
                  <li key={row.cityId} className="rounded-md border border-line bg-surface p-4">
                    <h3 className="text-sm font-semibold">{row.cityName}</h3>
                    <ul className="mt-2 flex flex-col gap-1 text-xs text-muted">
                      {row.lines.map((line, index) => (
                        <li key={`${line.label}-${index}`}>
                          {line.label}: {formatKzt(line.tiyn)} ·{" "}
                          {m.source.replace("{source}", line.source).replace("{date}", line.date)}
                        </li>
                      ))}
                    </ul>
                    {!row.basketComplete && (
                      <p className="mt-2 text-xs text-muted">
                        {m.basketMissing.replace("{items}", row.missing.join(", "))}
                      </p>
                    )}
                    {row.dormLines.length > 0 && (
                      <div className="mt-3">
                        <h4 className="text-xs font-semibold">{m.dorms}</h4>
                        <ul className="mt-1 flex flex-col gap-1 text-xs text-muted">
                          {row.dormLines.map((line, index) => (
                            <li key={`${line.label}-${index}`}>
                              {line.label}: {formatKzt(line.tiyn)}
                              {line.unit ? ` / ${line.unit}` : ""} ·{" "}
                              {m.source
                                .replace("{source}", line.source)
                                .replace("{date}", line.date)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              {result.excluded.length > 0 && (
                <section className="rounded-md border border-line bg-surface p-4">
                  <h3 className="text-sm font-semibold">{m.excluded}</h3>
                  <ul className="mt-2 flex flex-col gap-1 text-sm text-muted">
                    {result.excluded.map((city) => (
                      <li key={city.cityId}>
                        {city.cityName}: {city.missing.join(", ")}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
