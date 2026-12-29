import { test, expect } from "@playwright/test";

test("language switcher changes UI to Kazakh", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Бюджет студента", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "kk" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "kk");
  await expect(page.getByRole("link", { name: "Студент бюджеті", exact: true })).toBeVisible();
});
