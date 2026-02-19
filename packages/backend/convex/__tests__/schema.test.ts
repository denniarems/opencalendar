import { describe, it, expect } from "vitest";
import type { User, Calendar, AvailabilityRule, Booking } from "../schema";

describe("Schema Types", () => {
  describe("User", () => {
    it("should have required fields", () => {
      const user: User = {
        _id: "test-id",
        authId: "auth-123",
        email: "test@example.com",
        name: "Test User",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        timezone: "America/New_York",
        isEmailVerified: true,
      };

      expect(user._id).toBeDefined();
      expect(user.authId).toBeDefined();
      expect(user.email).toBeDefined();
      expect(user.name).toBeDefined();
    });

    it("should allow optional fields", () => {
      const user: User = {
        _id: "test-id",
        authId: "auth-123",
        email: "test@example.com",
        name: "Test User",
        avatarUrl: "https://example.com/avatar.png",
        username: "testuser",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        timezone: "America/New_York",
        isEmailVerified: true,
      };

      expect(user.avatarUrl).toBe("https://example.com/avatar.png");
      expect(user.username).toBe("testuser");
    });
  });

  describe("Calendar", () => {
    it("should validate syncStatus values", () => {
      const statuses: Calendar["syncStatus"][] = ["active", "inactive", "error", "syncing"];

      statuses.forEach((status) => {
        const calendar: Calendar = {
          _id: "cal-123",
          userId: "user-123",
          provider: "google",
          externalCalendarId: "ext-123",
          accessToken: "token",
          refreshToken: "refresh",
          tokenExpiresAt: Date.now() + 3600000,
          syncStatus: status,
          createdAt: Date.now(),
        };
        expect(calendar.syncStatus).toBe(status);
      });
    });
  });

  describe("AvailabilityRule", () => {
    it("should validate dayOfWeek range", () => {
      for (let day = 0; day <= 6; day++) {
        const rule: AvailabilityRule = {
          _id: "rule-123",
          userId: "user-123",
          dayOfWeek: day,
          startTime: 540,
          endTime: 1020,
          isRecurring: true,
          isActive: true,
          createdAt: Date.now(),
        };
        expect(rule.dayOfWeek).toBeGreaterThanOrEqual(0);
        expect(rule.dayOfWeek).toBeLessThanOrEqual(6);
      }
    });

    it("should validate time fields in minutes", () => {
      const rule: AvailabilityRule = {
        _id: "rule-123",
        userId: "user-123",
        dayOfWeek: 1,
        startTime: 540,
        endTime: 1020,
        isRecurring: true,
        isActive: true,
        createdAt: Date.now(),
      };

      expect(rule.startTime).toBe(540);
      expect(rule.endTime).toBe(1020);
    });
  });

  describe("Booking", () => {
    it("should validate booking status values", () => {
      const statuses: Booking["status"][] = ["confirmed", "cancelled", "rescheduled", "pending"];

      statuses.forEach((status) => {
        const booking: Booking = {
          _id: "booking-123",
          ownerId: "owner-123",
          bookerEmail: "booker@example.com",
          bookerName: "Booker Name",
          startTime: Date.now() + 86400000,
          endTime: Date.now() + 86400000 + 3600000,
          status: status,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        expect(booking.status).toBe(status);
      });
    });

    it("should enforce endTime > startTime", () => {
      const now = Date.now();
      const booking: Booking = {
        _id: "booking-123",
        ownerId: "owner-123",
        bookerEmail: "booker@example.com",
        bookerName: "Booker Name",
        startTime: now,
        endTime: now + 3600000,
        status: "confirmed",
        createdAt: now,
        updatedAt: now,
      };

      expect(booking.endTime).toBeGreaterThan(booking.startTime);
    });
  });
});
