import { kztToTiyn } from "./money";
import type { PriceHistoryPoint } from "./types";

export type HistoryPoint = {
  date: string;
  tiyn: number;
};

export type HistorySummary = {
  points: HistoryPoint[];
  firstTiyn: number;
  lastTiyn: number;
  changeTiyn: number;
  firstDate: string;
  lastDate: string;
};

export function buildPriceHistory(
  history: PriceHistoryPoint[],
  itemId: number,
  storeId: number,
): HistoryPoint[] {
  const byDate = new Map<string, number>();
  for (const row of history) {
    if (row.itemId !== itemId || row.storeId !== storeId) continue;
    byDate.set(row.date, kztToTiyn(row.priceKzt));
  }
  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, tiyn]) => ({ date, tiyn }));
}

export function summarizeHistory(points: HistoryPoint[]): HistorySummary | null {
  if (points.length === 0) return null;
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return null;
  return {
    points,
    firstTiyn: first.tiyn,
    lastTiyn: last.tiyn,
    changeTiyn: last.tiyn - first.tiyn,
    firstDate: first.date,
    lastDate: last.date,
  };
}

export function sparklinePoints(
  points: HistoryPoint[],
  width = 120,
  height = 28,
  padding = 3,
): string {
  if (points.length === 0) return "";
  const values = points.map((point) => point.tiyn);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const stepX = points.length > 1 ? (width - padding * 2) / (points.length - 1) : 0;
  return points
    .map((point, index) => {
      const x = padding + index * stepX;
      const y =
        span === 0
          ? height / 2
          : height - padding - ((point.tiyn - min) / span) * (height - padding * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}
