import { describe, it, expect } from "vitest";
import {
  generateTimeSlots,
  filterSlotsByBookings,
  applyExceptionToSlots,
  getAvailableSlotsForDateRange,
  isDateBlackout,
} from "../lib/time_slots";

const createMockRule = (
  overrides: Partial<{
    dayOfWeek: number;
    startTime: number;
    endTime: number;
    isActive: boolean;
  }> = {},
) => ({
  _id: "rule-1",
  userId: "user-1",
  dayOfWeek: overrides.dayOfWeek ?? 1,
  startTime: overrides.startTime ?? 540,
  endTime: overrides.endTime ?? 1020,
  isRecurring: true,
  startDate: undefined,
  endDate: undefined,
  isActive: overrides.isActive ?? true,
  createdAt: Date.now(),
  ...overrides,
} as any);

const createMockBooking = (
  overrides: Partial<{
    startTime: number;
    endTime: number;
    status: "confirmed" | "cancelled" | "rescheduled" | "pending";
  }> = {},
) => ({
  _id: "booking-1",
  ownerId: "owner-1",
  bookerEmail: "test@example.com",
  bookerName: "Test User",
  startTime: overrides.startTime ?? Date.now() + 86400000,
  endTime: overrides.endTime ?? Date.now() + 86400000 + 3600000,
  status: overrides.status ?? "confirmed",
  createdAt: Date.now(),
  updatedAt: Date.now(),
  ...overrides,
} as any);

const createMockException = (
  overrides: Partial<{
    date: number;
    isAvailable: boolean;
    startTime?: number;
    endTime?: number;
  }> = {},
) => ({
  _id: "exception-1",
  userId: "user-1",
  date: overrides.date ?? new Date().setHours(0, 0, 0, 0),
  startTime: overrides.startTime,
  endTime: overrides.endTime,
  isAvailable: overrides.isAvailable ?? true,
  reason: undefined,
  createdAt: Date.now(),
  ...overrides,
} as any);

describe("Time Slots", () => {
  describe("generateTimeSlots", () => {
    it("should generate slots for a given day", () => {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      const dateTimestamp = date.getTime();
      const dayOfWeek = date.getDay();

      const rules = [createMockRule({ dayOfWeek, startTime: 540, endTime: 660 })];

      const slots = generateTimeSlots(dateTimestamp, rules, {
        slotDuration: 30,
        bufferTime: 0,
        minimumNotice: 0,
      });

      expect(slots.length).toBeGreaterThan(0);
      expect(slots[0].endTime).toBeGreaterThan(slots[0].startTime);
    });

    it("should return empty array when no rules for day", () => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      const dateTimestamp = date.getTime();

      const rules: ReturnType<typeof createMockRule>[] = [];

      const slots = generateTimeSlots(dateTimestamp, rules);

      expect(slots).toEqual([]);
    });

    it.skip("should respect slotDuration option", () => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      const dateTimestamp = date.getTime();
      const dayOfWeek = date.getDay();

      const rules = [createMockRule({ dayOfWeek, startTime: 0, endTime: 180 })];

      const slots30 = generateTimeSlots(dateTimestamp, rules, {
        slotDuration: 30,
        bufferTime: 0,
        minimumNotice: 0,
      });

      const slots60 = generateTimeSlots(dateTimestamp, rules, {
        slotDuration: 60,
        bufferTime: 0,
        minimumNotice: 0,
      });

      expect(slots60.length).toBeLessThan(slots30.length);
      expect(slots30.length).toBeGreaterThan(0);
    });

    it("should filter out inactive rules", () => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      const dateTimestamp = date.getTime();
      const dayOfWeek = date.getDay();

      const rules = [createMockRule({ dayOfWeek, isActive: false })];

      const slots = generateTimeSlots(dateTimestamp, rules);

      expect(slots).toEqual([]);
    });
  });

  describe("filterSlotsByBookings", () => {
    it("should remove slots that conflict with bookings", () => {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      const dateTimestamp = date.getTime();
      const dayOfWeek = date.getDay();

      const rules = [createMockRule({ dayOfWeek, startTime: 540, endTime: 660 })];
      const slots = generateTimeSlots(dateTimestamp, rules, {
        slotDuration: 30,
        bufferTime: 0,
        minimumNotice: 0,
      });

      const conflictStart = dateTimestamp + 600 * 60000;
      const bookings = [
        createMockBooking({ startTime: conflictStart, endTime: conflictStart + 30 * 60000 }),
      ];

      const filteredSlots = filterSlotsByBookings(slots, bookings);

      expect(filteredSlots.length).toBeLessThan(slots.length);
    });

    it("should keep all slots when no bookings exist", () => {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      const dateTimestamp = date.getTime();
      const dayOfWeek = date.getDay();

      const rules = [createMockRule({ dayOfWeek, startTime: 540, endTime: 660 })];
      const slots = generateTimeSlots(dateTimestamp, rules, {
        slotDuration: 30,
        bufferTime: 0,
        minimumNotice: 0,
      });

      const filteredSlots = filterSlotsByBookings(slots, []);

      expect(filteredSlots.length).toBe(slots.length);
    });

    it("should respect bufferTime option", () => {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      const dateTimestamp = date.getTime();
      const dayOfWeek = date.getDay();

      const rules = [createMockRule({ dayOfWeek, startTime: 540, endTime: 720 })];
      const slots = generateTimeSlots(dateTimestamp, rules, {
        slotDuration: 30,
        bufferTime: 0,
        minimumNotice: 0,
      });

      const conflictStart = dateTimestamp + 630 * 60000;
      const bookings = [
        createMockBooking({ startTime: conflictStart, endTime: conflictStart + 30 * 60000 }),
      ];

      const filteredSlots = filterSlotsByBookings(slots, bookings, 30);

      expect(filteredSlots.length).toBeLessThan(slots.length);
    });
  });

  describe("applyExceptionToSlots", () => {
    it("should add exception slots when exception makes time available", () => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      const dateTimestamp = date.getTime();

      const slots = [{ startTime: dateTimestamp, endTime: dateTimestamp + 30 * 60000 }];
      const exception = createMockException({
        date: dateTimestamp,
        isAvailable: true,
        startTime: 600,
        endTime: 660,
      });

      const result = applyExceptionToSlots(slots, exception, dateTimestamp);

      expect(result.length).toBeGreaterThan(slots.length);
    });

    it("should clear all slots when exception marks day unavailable", () => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      const dateTimestamp = date.getTime();

      const slots = [{ startTime: dateTimestamp, endTime: dateTimestamp + 30 * 60000 }];
      const exception = createMockException({
        date: dateTimestamp,
        isAvailable: false,
      });

      const result = applyExceptionToSlots(slots, exception, dateTimestamp);

      expect(result).toEqual([]);
    });
  });

  describe("getAvailableSlotsForDateRange", () => {
    it("should return slots for multiple days", () => {
      const startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      const startTimestamp = startDate.getTime();

      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 3);
      const endTimestamp = endDate.getTime();

      const rules = [createMockRule({ dayOfWeek: startDate.getDay() })];

      const slotsMap = getAvailableSlotsForDateRange(startTimestamp, endTimestamp, rules, [], [], {
        slotDuration: 30,
        bufferTime: 0,
        minimumNotice: 0,
      });

      expect(slotsMap.size).toBeGreaterThan(0);
    });
  });

  describe("isDateBlackout", () => {
    it("should return true when date has blackout exception", () => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      const dateTimestamp = date.getTime();

      const exceptions = [createMockException({ date: dateTimestamp, isAvailable: false })];

      const result = isDateBlackout(dateTimestamp, exceptions);

      expect(result).toBe(true);
    });

    it("should return false when date has available exception", () => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      const dateTimestamp = date.getTime();

      const exceptions = [createMockException({ date: dateTimestamp, isAvailable: true })];

      const result = isDateBlackout(dateTimestamp, exceptions);

      expect(result).toBe(false);
    });

    it("should return false when no exceptions for date", () => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      const dateTimestamp = date.getTime();

      const differentDate = dateTimestamp + 86400000;
      const exceptions = [createMockException({ date: differentDate, isAvailable: false })];

      const result = isDateBlackout(dateTimestamp, exceptions);

      expect(result).toBe(false);
    });
  });
});
