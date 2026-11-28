import { test, expect } from "@playwright/test";

const PAGES = [
  "/",
  "/activities",
  "/activities/almora-phenomet-2026",
  "/publications",
  "/publications/wheat-phenology-phenocam-2026",
  "/skills",
  "/contact",
  "/privacy",
];

/**
 * The reduced-motion code paths run differently (still frames, no scroll
 * timelines, no typing), so every page is loaded once with reduced motion
 * on: nothing may throw, nothing may overflow sideways, and the focal pieces
 * must still be there.
 */
test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  for (const path of PAGES) {
    test(`${path} renders without errors or sideways scroll`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    });
  }

  test("home keeps its band stack and collage under reduced motion", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator(".band-plate img")).toHaveCount(3);
    await expect(page.locator(".band-plate img").last()).toBeVisible();
    const collage = page.locator("#season-heading");
    await collage.scrollIntoViewIfNeeded();
    await expect(
      page.locator(".collage-scene[data-state='on'] .collage-piece").first(),
    ).toBeVisible();
  });
});

test("activity photos follow the saved order, cover first", async ({
  page,
}) => {
  await page.goto("/activities/almora-phenomet-2026");
  const first = page.locator(".photo-grid img").first();
  await expect(first).toHaveAttribute("alt", /photo 1 of/);
});
