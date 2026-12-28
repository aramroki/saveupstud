import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("budget shows an honest empty state without price data", async ({ page }) => {
  await page.goto("/budget");
  await expect(page.getByRole("heading", { name: "Бюджет студента" })).toBeVisible();
  await expect(
    page.getByText("Для этого города цены ещё не загружены", { exact: false }),
  ).toBeVisible();

  await page.goto("/budget/food");
  await expect(
    page.getByText("Для этого города цены ещё не загружены", { exact: false }),
  ).toBeVisible();
});

test("budget pages have no serious accessibility violations", async ({ page }) => {
  for (const path of ["/budget", "/budget/food"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === "serious" || violation.impact === "critical",
    );
    expect(serious, `${path}: ${serious.map((item) => item.id).join(", ")}`).toEqual([]);
  }
});

test("budget pages with a selected city have no serious accessibility violations", async ({
  page,
}) => {
  test.setTimeout(120_000);
  for (const path of ["/budget?city=2", "/budget/food?city=2", "/budget/housing?city=2"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === "serious" || violation.impact === "critical",
    );
    expect(serious, `${path}: ${serious.map((item) => item.id).join(", ")}`).toEqual([]);
  }
});

test("price table scroll container is keyboard reachable", async ({ page }) => {
  await page.goto("/budget/food?city=2");
  const missing = page.getByText("Для этого города цены ещё не загружены", { exact: false });
  const table = page.getByRole("region", { name: "Таблица цен, прокрутка по горизонтали" });
  await expect(missing.or(table)).toBeVisible();
  if (await missing.isVisible()) {
    test.skip(true, "No city price data in this environment");
  }
  await expect(table).toBeVisible();
  await table.focus();
  await expect(table).toBeFocused();
});
