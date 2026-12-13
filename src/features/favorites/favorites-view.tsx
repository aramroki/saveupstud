"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import messages from "@/messages/ru.json";
import {
  compareKey,
  readCompare,
  readFavorites,
  removeFavorite,
  toggleCompare,
  type Favorite,
} from "./logic";

export function FavoritesView() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect -- localStorage is an external store; read it after hydration. */
  useEffect(() => {
    setFavorites(readFavorites());
    setCompare(readCompare());
    setLoaded(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!loaded) return <p>{messages.common.loading}</p>;
  if (favorites.length === 0) {
    return (
      <EmptyState
        showMascot
        title={messages.favorites.title}
        description={messages.favorites.empty}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {favorites.map((item) => {
        const key = compareKey(item);
        return (
          <article
            key={key}
            className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5"
          >
            <h2 className="text-base font-semibold">{item.gopName ?? item.gop_code}</h2>
            <p className="text-sm text-muted">{item.universityName ?? item.university_code}</p>
            {item.minScore !== undefined && (
              <p className="text-sm">
                {messages.admission.results.minScoreLabel}: {item.minScore}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setFavorites(removeFavorite(item))}>
                {messages.favorites.remove}
              </Button>
              <Button
                variant="secondary"
                aria-pressed={compare.includes(key)}
                onClick={() => setCompare(toggleCompare(key))}
              >
                {compare.includes(key)
                  ? messages.admission.actions.uncompare
                  : messages.admission.actions.compare}
              </Button>
            </div>
          </article>
        );
      })}
      <p className="text-sm text-muted">{messages.favorites.limit}</p>
      <Link
        className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-contrast"
        href="/compare"
      >
        {messages.favorites.compareSelected}
      </Link>
    </div>
  );
}
