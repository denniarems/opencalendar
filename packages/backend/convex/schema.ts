import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export interface User {
  _id: string;
  authId: string;
  email: string;
  name: string;
  avatarUrl?: string;
  username?: string;
  createdAt: number;
  updatedAt: number;
  timezone: string;
  isEmailVerified: boolean;
}

export interface Calendar {
  _id: string;
  userId: string;
  provider: string;
  externalCalendarId: string;
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt: number;
  syncStatus: "active" | "inactive" | "error" | "syncing";
  lastSyncedAt?: number;
  createdAt: number;
}

export interface AvailabilityRule {
  _id: string;
  userId: string;
  dayOfWeek: number;
  startTime: number;
  endTime: number;
  isRecurring: boolean;
  startDate?: number;
  endDate?: number;
  isActive: boolean;
  createdAt: number;
}

export interface AvailabilityException {
  _id: string;
  userId: string;
  date: number;
  startTime?: number;
  endTime?: number;
  isAvailable: boolean;
  reason?: string;
  createdAt: number;
}

export interface Booking {
  _id: string;
  ownerId: string;
  bookerId?: string;
  bookerEmail: string;
  bookerName: string;
  startTime: number;
  endTime: number;
  status: "confirmed" | "cancelled" | "rescheduled" | "pending";
  externalEventId?: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface UserSettings {
  _id: string;
  userId: string;
  defaultBookingDuration: number;
  bufferTime: number;
  minimumNotice: number;
  themeColor?: string;
  bookingDescription?: string;
  customFields?: unknown;
  createdAt: number;
  updatedAt: number;
}

export default defineSchema({
  users: defineTable({
    authId: v.string(),
    email: v.string(),
    name: v.string(),
    avatarUrl: v.optional(v.string()),
    username: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    timezone: v.string(),
    isEmailVerified: v.boolean(),
  })
    .index("authId", ["authId"])
    .index("email", ["email"])
    .index("username", ["username"])
    .index("createdAt", ["createdAt"]),

  calendars: defineTable({
    userId: v.string(),
    provider: v.string(),
    externalCalendarId: v.string(),
    accessToken: v.string(),
    refreshToken: v.string(),
    tokenExpiresAt: v.number(),
    syncStatus: v.union(
      v.literal("active"),
      v.literal("inactive"),
      v.literal("error"),
      v.literal("syncing"),
    ),
    lastSyncedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("userId", ["userId"])
    .index("provider", ["provider"])
    .index("externalCalendarId", ["externalCalendarId"])
    .index("syncStatus", ["syncStatus"])
    .index("userId_provider", ["userId", "provider"]),

  availabilityRules: defineTable({
    userId: v.string(),
    dayOfWeek: v.number(),
    startTime: v.number(),
    endTime: v.number(),
    isRecurring: v.boolean(),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    isActive: v.boolean(),
    createdAt: v.number(),
  })
    .index("userId", ["userId"])
    .index("dayOfWeek", ["dayOfWeek"])
    .index("isActive", ["isActive"])
    .index("userId_dayOfWeek", ["userId", "dayOfWeek"])
    .index("userId_isActive", ["userId", "isActive"]),

  bookings: defineTable({
    ownerId: v.string(),
    bookerId: v.optional(v.string()),
    bookerEmail: v.string(),
    bookerName: v.string(),
    startTime: v.number(),
    endTime: v.number(),
    status: v.union(
      v.literal("confirmed"),
      v.literal("cancelled"),
      v.literal("rescheduled"),
      v.literal("pending"),
    ),
    externalEventId: v.optional(v.string()),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("ownerId", ["ownerId"])
    .index("bookerId", ["bookerId"])
    .index("status", ["status"])
    .index("startTime", ["startTime"])
    .index("ownerId_startTime", ["ownerId", "startTime"]),

  availabilityExceptions: defineTable({
    userId: v.string(),
    date: v.number(),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    isAvailable: v.boolean(),
    reason: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("userId", ["userId"])
    .index("date", ["date"])
    .index("userId_date", ["userId", "date"]),

  userSettings: defineTable({
    userId: v.string(),
    defaultBookingDuration: v.number(),
    bufferTime: v.number(),
    minimumNotice: v.number(),
    themeColor: v.optional(v.string()),
    bookingDescription: v.optional(v.string()),
    customFields: v.optional(v.any()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("userId", ["userId"]),

  apiQuotas: defineTable({
    userId: v.string(),
    date: v.number(),
    calendarApiCalls: v.number(),
    syncOperations: v.number(),
    lastResetAt: v.number(),
  })
    .index("userId", ["userId"])
    .index("date", ["date"])
    .index("userId_date", ["userId", "date"]),
});
