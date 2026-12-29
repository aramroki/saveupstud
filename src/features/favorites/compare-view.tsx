"use client";

import { useEffect, useState } from "react";
import { useMessages } from "@/lib/i18n-client";
import { Meter } from "@/components/meter";
import { EmptyState } from "@/components/ui/empty-state";
import { compareKey, readCompare, readFavorites, type Favorite } from "./logic";

export function CompareView() {
  const messages = useMessages();
  const [items, setItems] = useState<Favorite[]>([]);
  const [loaded, setLoaded] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect -- localStorage is an external store; read it after hydration. */
  useEffect(() => {
    const keys = new Set(readCompare());
    setItems(readFavorites().filter((item) => keys.has(compareKey(item))));
    setLoaded(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!loaded) {
    return (
      <p className="text-sm text-muted" role="status">
        {messages.common.loading}
      </p>
    );
  }
  if (items.length < 2) {
    return (
      <EmptyState
        title={messages.compare.title}
        description={items.length === 0 ? messages.compare.empty : messages.compare.hint}
      />
    );
  }

  return (
    <div className="panel overflow-x-auto">
      <table className="num w-full min-w-[36rem] border-collapse text-sm">
        <caption className="sr-only">{messages.compare.title}</caption>
        <thead>
          <tr className="bg-surface text-left">
            <th scope="col" className="p-3">
              {messages.compare.column}
            </th>
            {items.map((item) => (
              <th key={compareKey(item)} scope="col" className="p-3">
                {item.gopName ?? item.gop_code}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="p-3 text-left font-medium">
              {messages.favorites.title}
            </th>
            {items.map((item) => (
              <td key={compareKey(item)} className="p-3">
                {item.universityName ?? item.university_code}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="p-3 text-left font-medium">
              {messages.admission.results.minScoreLabel}
            </th>
            {items.map((item) => (
              <td key={compareKey(item)} className="p-3">
                <span className="flex flex-col gap-2">
                  {item.minScore ?? "—"}
                  {item.minScore !== undefined && (
                    <Meter
                      value={item.minScore}
                      max={140}
                      label={`${messages.admission.results.minScoreLabel}: ${item.minScore}`}
                    />
                  )}
                </span>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
