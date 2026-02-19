import { describe, it, expect } from "vitest";

describe("BookingForm Validation", () => {
  it("should validate email format", () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    expect(emailRegex.test("test@example.com")).toBe(true);
    expect(emailRegex.test("invalid-email")).toBe(false);
    expect(emailRegex.test("@example.com")).toBe(false);
    expect(emailRegex.test("test@")).toBe(false);
    expect(emailRegex.test("")).toBe(false);
  });

  it("should validate required fields", () => {
    const validateRequired = (value: string) => value.trim().length > 0;

    expect(validateRequired("John Doe")).toBe(true);
    expect(validateRequired("")).toBe(false);
    expect(validateRequired("   ")).toBe(false);
  });

  it("should validate booking form data", () => {
    const validateBookingForm = (data: {
      bookerName: string;
      bookerEmail: string;
      notes?: string;
    }) => {
      const errors: string[] = [];

      if (!data.bookerName.trim()) {
        errors.push("Name is required");
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.bookerEmail)) {
        errors.push("Valid email is required");
      }

      return {
        valid: errors.length === 0,
        errors,
      };
    };

    const validData = {
      bookerName: "John Doe",
      bookerEmail: "john@example.com",
      notes: "Test booking",
    };
    expect(validateBookingForm(validData).valid).toBe(true);

    const invalidName = {
      bookerName: "",
      bookerEmail: "john@example.com",
    };
    expect(validateBookingForm(invalidName).valid).toBe(false);
    expect(validateBookingForm(invalidName).errors).toContain("Name is required");

    const invalidEmail = {
      bookerName: "John Doe",
      bookerEmail: "invalid",
    };
    expect(validateBookingForm(invalidEmail).valid).toBe(false);
    expect(validateBookingForm(invalidEmail).errors).toContain("Valid email is required");
  });

  it("should format datetime correctly", () => {
    const formatDateTime = (timestamp: number, timezone: string) => {
      return new Date(timestamp).toLocaleString([], {
        dateStyle: "full",
        timeStyle: "short",
        timeZone: timezone,
      });
    };

    const timestamp = new Date("2024-01-15T10:00:00Z").getTime();
    const formatted = formatDateTime(timestamp, "America/New_York");

    expect(formatted).toContain("2024");
    expect(formatted).toContain("January");
  });

  it("should handle timezone conversion", () => {
    const timestamp = new Date("2024-01-15T12:00:00Z").getTime();

    const formatTimeOnly = (ts: number, tz: string) => {
      return new Date(ts).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: tz,
      });
    };

    const estTime = formatTimeOnly(timestamp, "America/New_York");
    const pstTime = formatTimeOnly(timestamp, "America/Los_Angeles");

    expect(estTime).not.toBe(pstTime);
  });
});

describe("TimeSlotPicker Logic", () => {
  it("should generate time slots correctly", () => {
    const generateSlots = (
      startHour: number,
      endHour: number,
      durationMinutes: number,
    ): { startTime: number; endTime: number }[] => {
      const slots: { startTime: number; endTime: number }[] = [];
      const baseDate = new Date();
      baseDate.setHours(0, 0, 0, 0);

      for (let hour = startHour; hour < endHour; hour++) {
        for (let minute = 0; minute < 60; minute += durationMinutes) {
          const startTime = new Date(baseDate);
          startTime.setHours(hour, minute);
          const endTime = new Date(startTime);
          endTime.setMinutes(endTime.getMinutes() + durationMinutes);

          slots.push({
            startTime: startTime.getTime(),
            endTime: endTime.getTime(),
          });
        }
      }

      return slots;
    };

    const slots = generateSlots(9, 17, 30);
    expect(slots.length).toBe(16);
    expect(slots[0].endTime - slots[0].startTime).toBe(30 * 60 * 1000);
  });

  it("should filter out past time slots", () => {
    const now = Date.now();
    const futureSlot = now + 24 * 60 * 60 * 1000;
    const pastSlot = now - 24 * 60 * 60 * 1000;

    const slots = [
      { startTime: futureSlot, endTime: futureSlot + 30 * 60 * 1000 },
      { startTime: pastSlot, endTime: pastSlot + 30 * 60 * 1000 },
    ];

    const validSlots = slots.filter((slot) => slot.startTime > now);
    expect(validSlots.length).toBe(1);
    expect(validSlots[0].startTime).toBe(futureSlot);
  });

  it("should detect conflicting bookings", () => {
    const hasConflict = (
      newSlot: { startTime: number; endTime: number },
      existingBookings: { startTime: number; endTime: number }[],
    ) => {
      return existingBookings.some(
        (booking) => newSlot.startTime < booking.endTime && newSlot.endTime > booking.startTime,
      );
    };

    const newSlot = { startTime: 1000, endTime: 2000 };
    const existingBookings = [{ startTime: 1500, endTime: 2500 }];

    expect(hasConflict(newSlot, existingBookings)).toBe(true);

    const noConflict = { startTime: 3000, endTime: 4000 };
    expect(hasConflict(noConflict, existingBookings)).toBe(false);
  });
});

describe("Calendar Navigation", () => {
  it("should navigate months correctly", () => {
    const currentMonth = new Date(2024, 0, 15);

    const goToPreviousMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() - 1, 1);

    const goToNextMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 1);

    expect(goToPreviousMonth(currentMonth).getMonth()).toBe(11);
    expect(goToPreviousMonth(currentMonth).getFullYear()).toBe(2023);

    expect(goToNextMonth(currentMonth).getMonth()).toBe(1);
    expect(goToNextMonth(currentMonth).getFullYear()).toBe(2024);
  });

  it("should determine days in month", () => {
    const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();

    expect(getDaysInMonth(2024, 0)).toBe(31);
    expect(getDaysInMonth(2024, 1)).toBe(29);
    expect(getDaysInMonth(2024, 3)).toBe(30);
  });

  it("should disable past dates", () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isDateDisabled = (date: Date) => date < today;

    expect(isDateDisabled(new Date(today.getTime() - 86400000))).toBe(true);
    expect(isDateDisabled(today)).toBe(false);
    expect(isDateDisabled(new Date(today.getTime() + 86400000))).toBe(false);
  });
});
