import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("food planner shows inputs and an honest empty state", async ({ page }) => {
  await page.goto("/food");
  await expect(page.getByRole("heading", { name: "Рацион питания", level: 1 })).toBeVisible();
  await expect(page.getByLabel("Людей (1–10)")).toBeVisible();
  await expect(page.getByLabel("Срок, дней (1–31)")).toBeVisible();
  await expect(page.getByRole("button", { name: "Составить меню" })).toBeVisible();
  await expect(page.getByText("Нет рецептов или цен. Загрузите данные.")).toBeVisible();
});

test("food page has no serious accessibility violations", async ({ page }) => {
  await page.goto("/food");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const serious = results.violations.filter(
    (violation) => violation.impact === "serious" || violation.impact === "critical",
  );
  expect(serious.map((item) => item.id)).toEqual([]);
});
