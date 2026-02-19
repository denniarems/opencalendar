import { describe, it, expect } from "vitest";

interface MockBookingInput {
  ownerId: string;
  bookerEmail: string;
  bookerName: string;
  startTime: number;
  endTime: number;
  notes?: string;
}

function validateBookingInput(input: MockBookingInput): { valid: boolean; error?: string } {
  if (!input.ownerId) {
    return { valid: false, error: "ownerId is required" };
  }

  if (!input.bookerEmail || !input.bookerEmail.includes("@")) {
    return { valid: false, error: "Valid bookerEmail is required" };
  }

  if (!input.bookerName || input.bookerName.trim().length === 0) {
    return { valid: false, error: "bookerName is required" };
  }

  if (input.startTime >= input.endTime) {
    return { valid: false, error: "startTime must be before endTime" };
  }

  const minDuration = 15 * 60 * 1000;
  if (input.endTime - input.startTime < minDuration) {
    return { valid: false, error: "Booking must be at least 15 minutes" };
  }

  const maxDuration = 8 * 60 * 60 * 1000;
  if (input.endTime - input.startTime > maxDuration) {
    return { valid: false, error: "Booking cannot exceed 8 hours" };
  }

  if (input.startTime < Date.now()) {
    return { valid: false, error: "Cannot book in the past" };
  }

  return { valid: true };
}

function checkBookingConflict(
  newStart: number,
  newEnd: number,
  existingBookings: Array<{ startTime: number; endTime: number; status: string }>,
): boolean {
  return existingBookings.some(
    (booking) =>
      booking.status === "confirmed" && newStart < booking.endTime && newEnd > booking.startTime,
  );
}

describe("Booking Mutations", () => {
  describe("validateBookingInput", () => {
    it("should accept valid booking input", () => {
      const input: MockBookingInput = {
        ownerId: "user-123",
        bookerEmail: "test@example.com",
        bookerName: "Test User",
        startTime: Date.now() + 86400000,
        endTime: Date.now() + 86400000 + 3600000,
      };

      const result = validateBookingInput(input);

      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it("should reject missing ownerId", () => {
      const input: MockBookingInput = {
        ownerId: "",
        bookerEmail: "test@example.com",
        bookerName: "Test User",
        startTime: Date.now() + 86400000,
        endTime: Date.now() + 86400000 + 3600000,
      };

      const result = validateBookingInput(input);

      expect(result.valid).toBe(false);
      expect(result.error).toBe("ownerId is required");
    });

    it("should reject invalid email", () => {
      const input: MockBookingInput = {
        ownerId: "user-123",
        bookerEmail: "invalid-email",
        bookerName: "Test User",
        startTime: Date.now() + 86400000,
        endTime: Date.now() + 86400000 + 3600000,
      };

      const result = validateBookingInput(input);

      expect(result.valid).toBe(false);
      expect(result.error).toBe("Valid bookerEmail is required");
    });

    it("should reject missing bookerName", () => {
      const input: MockBookingInput = {
        ownerId: "user-123",
        bookerEmail: "test@example.com",
        bookerName: "",
        startTime: Date.now() + 86400000,
        endTime: Date.now() + 86400000 + 3600000,
      };

      const result = validateBookingInput(input);

      expect(result.valid).toBe(false);
      expect(result.error).toBe("bookerName is required");
    });

    it("should reject startTime after endTime", () => {
      const input: MockBookingInput = {
        ownerId: "user-123",
        bookerEmail: "test@example.com",
        bookerName: "Test User",
        startTime: Date.now() + 86400000 + 3600000,
        endTime: Date.now() + 86400000,
      };

      const result = validateBookingInput(input);

      expect(result.valid).toBe(false);
      expect(result.error).toBe("startTime must be before endTime");
    });

    it("should reject booking shorter than 15 minutes", () => {
      const input: MockBookingInput = {
        ownerId: "user-123",
        bookerEmail: "test@example.com",
        bookerName: "Test User",
        startTime: Date.now() + 86400000,
        endTime: Date.now() + 86400000 + 600000,
      };

      const result = validateBookingInput(input);

      expect(result.valid).toBe(false);
      expect(result.error).toBe("Booking must be at least 15 minutes");
    });

    it("should reject booking longer than 8 hours", () => {
      const input: MockBookingInput = {
        ownerId: "user-123",
        bookerEmail: "test@example.com",
        bookerName: "Test User",
        startTime: Date.now() + 86400000,
        endTime: Date.now() + 86400000 + 10 * 3600000,
      };

      const result = validateBookingInput(input);

      expect(result.valid).toBe(false);
      expect(result.error).toBe("Booking cannot exceed 8 hours");
    });

    it("should reject booking in the past", () => {
      const input: MockBookingInput = {
        ownerId: "user-123",
        bookerEmail: "test@example.com",
        bookerName: "Test User",
        startTime: Date.now() - 3600000,
        endTime: Date.now(),
      };

      const result = validateBookingInput(input);

      expect(result.valid).toBe(false);
      expect(result.error).toBe("Cannot book in the past");
    });

    it("should accept optional notes", () => {
      const input: MockBookingInput = {
        ownerId: "user-123",
        bookerEmail: "test@example.com",
        bookerName: "Test User",
        startTime: Date.now() + 86400000,
        endTime: Date.now() + 86400000 + 3600000,
        notes: "This is a test booking",
      };

      const result = validateBookingInput(input);

      expect(result.valid).toBe(true);
    });
  });

  describe("checkBookingConflict", () => {
    it("should detect conflict with confirmed booking", () => {
      const newStart = Date.now() + 86400000 + 30 * 60000;
      const newEnd = Date.now() + 86400000 + 60 * 60000;

      const existingBookings = [
        {
          startTime: Date.now() + 86400000,
          endTime: Date.now() + 86400000 + 45 * 60000,
          status: "confirmed",
        },
      ];

      const hasConflict = checkBookingConflict(newStart, newEnd, existingBookings);

      expect(hasConflict).toBe(true);
    });

    it("should not conflict with cancelled booking", () => {
      const newStart = Date.now() + 86400000 + 30 * 60000;
      const newEnd = Date.now() + 86400000 + 60 * 60000;

      const existingBookings = [
        {
          startTime: Date.now() + 86400000,
          endTime: Date.now() + 86400000 + 45 * 60000,
          status: "cancelled",
        },
      ];

      const hasConflict = checkBookingConflict(newStart, newEnd, existingBookings);

      expect(hasConflict).toBe(false);
    });

    it("should not conflict with non-overlapping booking", () => {
      const newStart = Date.now() + 86400000 + 120 * 60000;
      const newEnd = Date.now() + 86400000 + 150 * 60000;

      const existingBookings = [
        {
          startTime: Date.now() + 86400000,
          endTime: Date.now() + 86400000 + 60 * 60000,
          status: "confirmed",
        },
      ];

      const hasConflict = checkBookingConflict(newStart, newEnd, existingBookings);

      expect(hasConflict).toBe(false);
    });

    it("should detect conflict at exact boundary", () => {
      const existingEnd = Date.now() + 86400000 + 60 * 60000;
      const newStart = existingEnd - 1;
      const newEnd = existingEnd + 30 * 60000;

      const existingBookings = [
        {
          startTime: Date.now() + 86400000 + 30 * 60000,
          endTime: existingEnd,
          status: "confirmed",
        },
      ];

      const hasConflict = checkBookingConflict(newStart, newEnd, existingBookings);

      expect(hasConflict).toBe(true);
    });

    it("should handle empty bookings array", () => {
      const newStart = Date.now() + 86400000 + 30 * 60000;
      const newEnd = Date.now() + 86400000 + 60 * 60000;

      const hasConflict = checkBookingConflict(newStart, newEnd, []);

      expect(hasConflict).toBe(false);
    });
  });
});
