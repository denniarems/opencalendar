import type { TestUser, TestBooking, TestAvailabilityRule, TestCalendar } from "./fixtures";

export interface SeedData {
  users: TestUser[];
  bookings: TestBooking[];
  availabilityRules: TestAvailabilityRule[];
  calendars: TestCalendar[];
}

export const defaultSeedData: SeedData = {
  users: [],
  bookings: [],
  availabilityRules: [],
  calendars: [],
};

export const createSeedDataForUser = (user: TestUser): SeedData => {
  const now = Date.now();
  const tomorrow = now + 86400000;
  const nextWeek = now + 7 * 86400000;

  return {
    users: [user],
    bookings: [
      {
        id: `booking-past-${now}`,
        ownerId: user.id,
        bookerEmail: "past@example.com",
        bookerName: "Past Booker",
        startTime: now - 86400000,
        endTime: now - 86400000 + 3600000,
        status: "confirmed",
      },
      {
        id: `booking-future-${now}`,
        ownerId: user.id,
        bookerEmail: "future@example.com",
        bookerName: "Future Booker",
        startTime: tomorrow,
        endTime: tomorrow + 3600000,
        status: "confirmed",
      },
      {
        id: `booking-nextweek-${now}`,
        ownerId: user.id,
        bookerEmail: "nextweek@example.com",
        bookerName: "Next Week Booker",
        startTime: nextWeek,
        endTime: nextWeek + 3600000,
        status: "pending",
      },
    ],
    availabilityRules: [
      {
        id: `rule-mon-${now}`,
        userId: user.id,
        dayOfWeek: 1,
        startTime: 540,
        endTime: 1020,
        isActive: true,
      },
      {
        id: `rule-tue-${now}`,
        userId: user.id,
        dayOfWeek: 2,
        startTime: 540,
        endTime: 1020,
        isActive: true,
      },
      {
        id: `rule-wed-${now}`,
        userId: user.id,
        dayOfWeek: 3,
        startTime: 540,
        endTime: 1020,
        isActive: true,
      },
      {
        id: `rule-thu-${now}`,
        userId: user.id,
        dayOfWeek: 4,
        startTime: 540,
        endTime: 1020,
        isActive: true,
      },
      {
        id: `rule-fri-${now}`,
        userId: user.id,
        dayOfWeek: 5,
        startTime: 540,
        endTime: 1020,
        isActive: true,
      },
    ],
    calendars: [],
  };
};

export const createEmptySeedData = (): SeedData => ({
  users: [],
  bookings: [],
  availabilityRules: [],
  calendars: [],
});

export const createSeedDataWithBookings = (user: TestUser, bookingCount: number = 5): SeedData => {
  const bookings: TestBooking[] = [];
  const now = Date.now();

  for (let i = 0; i < bookingCount; i++) {
    const dayOffset = Math.floor(i / 2);
    const hour = 9 + i;

    bookings.push({
      id: `booking-${i}-${now}`,
      ownerId: user.id,
      bookerEmail: `booker${i}@example.com`,
      bookerName: `Booker ${i}`,
      startTime: now + dayOffset * 86400000 + hour * 3600000,
      endTime: now + dayOffset * 86400000 + hour * 3600000 + 3600000,
      status: i % 3 === 0 ? "confirmed" : i % 3 === 1 ? "pending" : "cancelled",
    });
  }

  return {
    users: [user],
    bookings,
    availabilityRules: createSeedDataForUser(user).availabilityRules,
    calendars: [],
  };
};

export const printSeedDataSummary = (data: SeedData): void => {
  console.log("\n=== Seed Data Summary ===");
  console.log(`Users: ${data.users.length}`);
  console.log(`Bookings: ${data.bookings.length}`);
  console.log(`  - Confirmed: ${data.bookings.filter((b) => b.status === "confirmed").length}`);
  console.log(`  - Pending: ${data.bookings.filter((b) => b.status === "pending").length}`);
  console.log(`  - Cancelled: ${data.bookings.filter((b) => b.status === "cancelled").length}`);
  console.log(`Availability Rules: ${data.availabilityRules.length}`);
  console.log(`Calendars: ${data.calendars.length}`);
  console.log("========================\n");
};
