import { describe, expect, it } from "vitest";
import {
  chooseCheapest,
  isExpiredPromo,
  PRICE_GROUPS,
  type MagnumProduct,
} from "../../scripts/collect-magnum-prices";

const product = (overrides: Partial<MagnumProduct> = {}): MagnumProduct => ({
  id: 1,
  name: "МОЛОКО «X» 1 Л",
  final_price: 600,
  start_price: 800,
  action_start: "2026-12-10",
  action_end: "2026-12-16",
  ...overrides,
});

describe("Magnum collector selection", () => {
  const milk = PRICE_GROUPS.find((group) => group.item === "Молоко");

  it("finds every group definition", () => {
    expect(PRICE_GROUPS.length).toBeGreaterThan(20);
    expect(milk).toBeDefined();
  });

  it("rejects false positives like curd snacks sold as milk", () => {
    const group = milk!;
    const wrong = product({ name: "СЫРОК «ВОСТОК МОЛОКО» ТВОРОЖНЫЙ 40ГР", final_price: 249 });
    const right = product({ name: "МОЛОКО «FOODMASTER» 2,5% 1 Л", final_price: 605 });
    expect(chooseCheapest([wrong, right], group.test, "2026-12-13")?.id).toBe(right.id);
  });

  it("does not match curd snack as cheese", () => {
    const cheese = PRICE_GROUPS.find((group) => group.item === "Сыр")!;
    const snack = product({ name: "СЫРОК «ВОСТОК МОЛОКО» ТВОРОЖНЫЙ 40ГР", final_price: 249 });
    const real = product({ id: 5, name: "СЫР «PRETTO» РИКОТТА 200 Г", final_price: 699 });
    expect(chooseCheapest([snack, real], cheese.test, "2026-12-13")?.id).toBe(5);
  });

  it("does not match cheese-flavoured instant noodles as cheese", () => {
    const cheese = PRICE_GROUPS.find((group) => group.item === "Сыр")!;
    const noodles = product({
      name: "ЛАПША «ДОШИРАК» CHEESE РАМЁН СЫР 110 Г",
      final_price: 449,
      action_end: "2026-12-31",
    });
    const real = product({
      id: 7,
      name: "СЫР «PRETTO» ГАУДА 200 Г",
      final_price: 699,
      action_end: "2026-12-31",
    });
    expect(chooseCheapest([noodles], cheese.test, "2026-12-18")).toBeNull();
    expect(chooseCheapest([noodles, real], cheese.test, "2026-12-18")?.id).toBe(7);
  });

  it("does not match instant noodles as макароны", () => {
    const pasta = PRICE_GROUPS.find((group) => group.item === "Макароны")!;
    const noodles = product({
      name: "ЛАПША СО ВКУСОМ МАКАРОН «ДОШИРАК» 90 Г",
      action_end: "2026-12-31",
    });
    expect(chooseCheapest([noodles], pasta.test, "2026-12-18")).toBeNull();
  });

  it("does not match фасоль as соль", () => {
    const salt = PRICE_GROUPS.find((group) => group.item === "Соль")!;
    const beans = product({ name: "ФАСОЛЬ «BONDUELLE» 425 МЛ" });
    expect(chooseCheapest([beans], salt.test, "2026-12-13")).toBeNull();
  });

  it("skips expired promos", () => {
    const expired = product({ action_end: "2026-12-01" });
    expect(isExpiredPromo(expired, "2026-12-13")).toBe(true);
    const fresh = product({ action_end: "2026-12-20" });
    expect(isExpiredPromo(fresh, "2026-12-13")).toBe(false);
    expect(chooseCheapest([expired], milk!.test, "2026-12-13")).toBeNull();
  });

  it("picks the cheapest valid candidate", () => {
    const cheap = product({ id: 2, final_price: 500 });
    const pricey = product({ id: 3, final_price: 900 });
    expect(chooseCheapest([pricey, cheap], milk!.test, "2026-12-13")?.id).toBe(2);
  });
});
