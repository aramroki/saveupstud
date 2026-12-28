import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("food planner shows inputs and an honest empty state", async ({ page }) => {
  await page.goto("/food");
  await expect(page.getByRole("heading", { name: "Рацион питания", level: 1 })).toBeVisible();
  await expect(page.getByLabel("Людей (1–10)")).toBeVisible();
  await expect(page.getByLabel("Срок, дней (1–31)")).toBeVisible();
  await expect(page.getByRole("button", { name: "Составить меню" })).toBeVisible();
  await expect(
    page.getByText(
      "Для выбранного города пока нет рецептов или цен. Выберите другой город или зайдите позже.",
    ),
  ).toBeVisible();
});

test("food assistant answers honestly without invented recipes", async ({ page }) => {
  await page.goto("/food");
  await page
    .getByRole("textbox", { name: "Помощник по рациону" })
    .fill("ужин без мяса на троих на 3 дня, бюджет 15000, один магазин");
  await page.getByRole("button", { name: "Спросить" }).click();
  await expect(page.getByText("Пока не могу составить план")).toBeVisible();
  await expect(page.getByLabel("Людей (1–10)")).toHaveValue("3");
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
