import { test as base, type Page } from "@playwright/test";

export interface TestUser {
  id: string;
  authId: string;
  email: string;
  name: string;
  username?: string;
  timezone: string;
}

export interface TestBooking {
  id: string;
  ownerId: string;
  bookerEmail: string;
  bookerName: string;
  startTime: number;
  endTime: number;
  status: "confirmed" | "cancelled" | "rescheduled" | "pending";
}

export interface TestAvailabilityRule {
  id: string;
  userId: string;
  dayOfWeek: number;
  startTime: number;
  endTime: number;
  isActive: boolean;
}

export interface TestCalendar {
  id: string;
  userId: string;
  provider: string;
  externalCalendarId: string;
  syncStatus: "active" | "inactive" | "error" | "syncing";
}

interface TestFixtures {
  testUser: TestUser;
  testBooking: TestBooking;
  testAvailabilityRule: TestAvailabilityRule;
  testCalendar: TestCalendar;
}

export const createTestUser = (overrides?: Partial<TestUser>): TestUser => ({
  id: `test-user-${Date.now()}`,
  authId: `auth-${Date.now()}`,
  email: `test-${Date.now()}@example.com`,
  name: "Test User",
  timezone: "America/New_York",
  ...overrides,
});

export const createTestBooking = (
  ownerId: string,
  overrides?: Partial<TestBooking>,
): TestBooking => ({
  id: `test-booking-${Date.now()}`,
  ownerId,
  bookerEmail: "booker@example.com",
  bookerName: "Booker Name",
  startTime: Date.now() + 86400000,
  endTime: Date.now() + 86400000 + 3600000,
  status: "confirmed",
  ...overrides,
});

export const createTestAvailabilityRule = (
  userId: string,
  overrides?: Partial<TestAvailabilityRule>,
): TestAvailabilityRule => ({
  id: `test-rule-${Date.now()}`,
  userId,
  dayOfWeek: new Date().getDay(),
  startTime: 540,
  endTime: 1020,
  isActive: true,
  ...overrides,
});

export const createTestCalendar = (
  userId: string,
  overrides?: Partial<TestCalendar>,
): TestCalendar => ({
  id: `test-calendar-${Date.now()}`,
  userId,
  provider: "google",
  externalCalendarId: "ext-cal-123",
  syncStatus: "active",
  ...overrides,
});

export const fillSignInForm = async (page: Page, email: string, password: string) => {
  await page.fill('input[type="email"], input[id="email"]', email);
  await page.fill('input[type="password"], input[id="password"]', password);
};

export const fillSignUpForm = async (page: Page, name: string, email: string, password: string) => {
  await page.fill('input[id="name"], input[name="name"]', name);
  await page.fill('input[type="email"], input[id="email"]', email);
  await page.fill('input[type="password"], input[id="password"]', password);
  await page.fill(
    'input[type="password"][id="confirmPassword"], input[name="confirmPassword"]',
    password,
  );
};

export const fillBookingForm = async (page: Page, name: string, email: string, notes?: string) => {
  await page.fill('input[id="bookerName"], input[name="bookerName"]', name);
  await page.fill('input[id="bookerEmail"], input[name="bookerEmail"]', email);
  if (notes) {
    await page.fill('textarea[id="notes"], textarea[name="notes"]', notes);
  }
};

export const selectTimeSlot = async (page: Page, slotIndex: number = 0) => {
  const slots = page.locator("button:has-text(:)");
  await slots.nth(slotIndex).click();
};

export const waitForToast = async (page: Page, text: string, timeout: number = 5000) => {
  await page.waitForSelector(`text=${text}`, { timeout });
};

export const getRandomTimezone = (): string => {
  const timezones = [
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "Europe/London",
    "Europe/Paris",
    "Asia/Tokyo",
    "Australia/Sydney",
  ];
  return timezones[Math.floor(Math.random() * timezones.length)];
};

export const getDayOfWeek = (daysFromNow: number = 0): number => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.getDay();
};

export const createTimeSlot = (
  date: Date,
  hour: number,
  minute: number = 0,
): { startTime: number; endTime: number } => {
  const startTime = new Date(date);
  startTime.setHours(hour, minute, 0, 0);
  const endTime = new Date(startTime);
  endTime.setHours(endTime.getHours() + 1);
  return { startTime: startTime.getTime(), endTime: endTime.getTime() };
};

export const test = base.extend<TestFixtures>({
  testUser: async ({}, use) => {
    await use(createTestUser());
  },
  testBooking: async ({ testUser }, use) => {
    await use(createTestBooking(testUser.id));
  },
  testAvailabilityRule: async ({ testUser }, use) => {
    await use(createTestAvailabilityRule(testUser.id));
  },
  testCalendar: async ({ testUser }, use) => {
    await use(createTestCalendar(testUser.id));
  },
});

export { expect } from "@playwright/test";
