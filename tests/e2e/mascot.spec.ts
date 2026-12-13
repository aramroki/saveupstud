import { test, expect } from "@playwright/test";

test("home shows SaveUpStud branding and mascot tips", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "SaveUpStud", level: 1 })).toBeVisible();
  await expect(page.getByText("Всё про")).toBeVisible();
  await expect(page.getByText("баллы ЕНТ")).toBeVisible();
  await expect(page.getByRole("link", { name: "Начать подбор" })).toHaveClass(/shiny-cta-link/);
  await expect(page.getByRole("img", { name: "Барик" }).first()).toBeVisible();
  await expect(page.locator(".mascot-pose-wave").first()).toBeVisible();

  const tip = page.locator("[aria-live='polite']").first();
  const first = await tip.textContent();
  await page.getByRole("button", { name: "Ещё совет" }).click();
  expect(await tip.textContent()).not.toBe(first);
});
