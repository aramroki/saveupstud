import { describe, expect, it } from "vitest";
import { admissionRows } from "../fixtures/admission-rows";
import { decodeCursor, paginateRows, sortRows } from "../../src/features/admission/logic";

describe("admission sorting and keyset pagination", () => {
  const rows = admissionRows(30);

  it("sorts by closeness to the score", () => {
    const sorted = sortRows(rows, "delta", 50);
    const deltas = sorted.map((row) => Math.abs(50 - row.min_score));
    expect(deltas).toEqual([...deltas].sort((a, b) => a - b));
  });

  it("sorts by university name and by minimum score", () => {
    const byUniversity = sortRows(rows, "university", 100);
    expect(byUniversity[0]?.university_name).toBe("Алматы");
    const byMin = sortRows(rows, "min_score", 100);
    expect(byMin[0]?.min_score).toBe(40);
  });

  it("returns 24 rows and a working cursor", () => {
    const first = paginateRows(rows, "min_score", 100, undefined);
    expect(first.items).toHaveLength(24);
    expect(first.nextCursor).not.toBeNull();
    expect(decodeCursor(first.nextCursor ?? undefined)).not.toBeNull();

    const second = paginateRows(rows, "min_score", 100, first.nextCursor);
    expect(second.items).toHaveLength(6);
    expect(second.nextCursor).toBeNull();
    expect(second.items[0]?.id).toBe(25);
  });

  it("ignores a corrupt cursor", () => {
    const result = paginateRows(rows, "delta", 100, "not-a-cursor");
    expect(result.items).toHaveLength(24);
  });
});
