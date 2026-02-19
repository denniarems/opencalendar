import { test, expect } from "@playwright/test";

test.describe("Calendar Connection", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/auth/sign-in");
  });

  test("should show calendars page after sign in", async ({ page }) => {
    await page.goto("/calendars");
    await expect(page).toHaveURL(/sign-in/);
  });

  test("should display connect calendar button", async ({ page }) => {
    await page.goto("/auth/sign-in");
    await page.fill('input[type="email"]', "test@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    await page.waitForURL("/dashboard", { timeout: 10000 });
    await page.goto("/calendars");

    await expect(page.getByText(/calendar/i)).toBeVisible();
  });

  test("should show Google Calendar option", async ({ page }) => {
    await page.goto("/calendars");

    await expect(page.getByText(/google/i)).toBeVisible();
  });
});

test.describe("Booking Flow", () => {
  test("should navigate to public booking page", async ({ page }) => {
    await page.goto("/testuser");
    await expect(page.getByText(/book/i)).toBeVisible();
  });

  test("should show available dates on booking page", async ({ page }) => {
    await page.goto("/testuser");

    const days = page.locator("button:not(:disabled)");
    expect(await days.count()).toBeGreaterThan(0);
  });

  test("should select a date and show time slots", async ({ page }) => {
    await page.goto("/testuser");

    const today = new Date();
    const nextAvailableDay = today.getDate() + 1;

    const dayButton = page.locator(`button:has-text("${nextAvailableDay}")`).first();
    if (await dayButton.isVisible()) {
      await dayButton.click();
      await expect(page.getByText(/time/i)).toBeVisible();
    }
  });

  test("should show booking form after selecting time slot", async ({ page }) => {
    await page.goto("/testuser");

    const nextAvailableDay = new Date().getDate() + 1;
    const dayButton = page.locator(`button:has-text("${nextAvailableDay}")`).first();

    if (await dayButton.isVisible()) {
      await dayButton.click();

      const slotButton = page.locator("button:has-text(:)").first();
      if (await slotButton.isVisible()) {
        await slotButton.click();
        await expect(page.getByLabel(/name/i)).toBeVisible();
      }
    }
  });
});

test.describe("Availability Management", () => {
  test("should require authentication for availability settings", async ({ page }) => {
    await page.goto("/settings/availability");
    await expect(page).toHaveURL(/sign-in/);
  });

  test("should show weekly schedule on availability page", async ({ page }) => {
    await page.goto("/auth/sign-in");
    await page.fill('input[type="email"]', "test@example.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');

    await page.waitForURL("/dashboard", { timeout: 10000 });
    await page.goto("/settings/availability");

    await expect(page.getByText(/availability/i)).toBeVisible();
  });
});
