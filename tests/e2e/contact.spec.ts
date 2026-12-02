import { test, expect } from "@playwright/test";

test.describe("contact page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/contact");
  });

  test("submitting the empty form shows validation messages", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("Name is required.")).toBeVisible();
    await expect(page.getByText("Email is required.")).toBeVisible();
    await expect(page.getByText("Message is required.")).toBeVisible();
  });

  test("the globe draws, with a photo for the opening city", async ({
    page,
  }) => {
    const section = page.locator("#map");
    await section.evaluate((node) => node.scrollIntoView({ block: "start" }));
    await expect(section.locator("canvas")).toBeVisible({ timeout: 30_000 });
    await expect(section.locator(".globe-pin-dot:visible").nth(1)).toBeAttached({
      timeout: 15_000,
    });
    await expect(section.locator(".globe-pin-photo img")).toBeAttached();
    await expect(section.locator("[data-place-card] img")).toBeVisible();
  });

  test("choosing a city shows its photo and what happened there", async ({
    page,
  }) => {
    const section = page.locator("#map");
    await section
      .getByRole("list", { name: "Cities" })
      .getByRole("button", { name: "Srinagar" })
      .click();
    const card = section.locator("[data-place-card]");
    await expect(card.getByRole("heading")).toHaveText("Srinagar");
    await expect(card.getByRole("img", { name: "Srinagar" })).toBeVisible();
  });

  test("pressing a pin opens its city", async ({ page }) => {
    const section = page.locator("#map");
    await section.evaluate((node) => node.scrollIntoView({ block: "start" }));
    const pin = section.locator('.globe-pin[data-id="vienna"] .globe-pin-dot');
    await expect(pin).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(2500);
    await pin.click({ force: true });
    await expect(
      section.locator("[data-place-card]").getByRole("heading"),
    ).toHaveText("Vienna, Austria");
  });
});

test.describe("links to a place", () => {
  test("?city opens the globe there", async ({ page }) => {
    await page.goto("/contact?city=vienna#map");
    await expect(page.locator("[data-place-card]")).toContainText(
      "EGU General Assembly 2026",
    );
  });

  test("?place opens its city", async ({ page }) => {
    await page.goto("/contact?place=iit-roorkee#map");
    await expect(page.locator("[data-place-card]")).toContainText(
      "PhD Viva-Voce",
    );
  });
});
