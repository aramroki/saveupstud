import { test, expect } from "@playwright/test";

test("pages expose unique titles and production canonical URLs", async ({ page }) => {
  const cases = [
    { path: "/", title: "SaveUpStud — подбор по баллам ЕНТ и бюджет студента" },
    { path: "/abiturient", title: "Подбор по баллам ЕНТ — SaveUpStud" },
    { path: "/budget", title: "Бюджет студента — SaveUpStud" },
    { path: "/food", title: "Рацион питания — SaveUpStud" },
    { path: "/about", title: "О проекте — SaveUpStud" },
  ];

  for (const item of cases) {
    await page.goto(item.path);
    await expect(page).toHaveTitle(item.title);
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute(
      "href",
      item.path === "/"
        ? "https://saveupstud.vercel.app"
        : `https://saveupstud.vercel.app${item.path}`,
    );
    await expect(canonical).not.toHaveAttribute("href", /localhost/);
  }
});
