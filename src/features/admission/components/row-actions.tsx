"use client";

import { useEffect, useState } from "react";
import { useMessages } from "@/lib/i18n-client";
import { Button } from "@/components/ui/button";
import {
  addFavorite,
  compareKey,
  readCompare,
  readFavorites,
  removeFavorite,
  toggleCompare,
  type Favorite,
} from "@/features/favorites/logic";

export function RowActions({
  item,
}: {
  item: Favorite & { universityName: string; gopName: string; minScore: number };
}) {
  const messages = useMessages();
  const key = compareKey(item);
  const [favorite, setFavorite] = useState(false);
  const [compared, setCompared] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect -- localStorage is an external store; read it after hydration. */
  useEffect(() => {
    setFavorite(readFavorites().some((saved) => compareKey(saved) === key));
    setCompared(readCompare().includes(key));
  }, [key]);
  /* eslint-enable react-hooks/set-state-in-effect */

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="secondary"
        aria-pressed={favorite}
        onClick={() => {
          const next = favorite ? removeFavorite(item) : addFavorite(item);
          setFavorite(next.some((saved) => compareKey(saved) === key));
        }}
      >
        {favorite ? messages.admission.actions.unfavorite : messages.admission.actions.favorite}
      </Button>
      <Button
        variant="secondary"
        aria-pressed={compared}
        onClick={() => setCompared(toggleCompare(key).includes(key))}
      >
        {compared ? messages.admission.actions.uncompare : messages.admission.actions.compare}
      </Button>
    </div>
  );
}
