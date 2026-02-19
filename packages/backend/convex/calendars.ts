import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

export const getConnectedCalendars = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const calendars = await ctx.db
      .query("calendars")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .collect();
    return calendars.map((cal) => ({
      _id: cal._id,
      userId: cal.userId,
      provider: cal.provider,
      externalCalendarId: cal.externalCalendarId,
      syncStatus: cal.syncStatus,
      lastSyncedAt: cal.lastSyncedAt,
      createdAt: cal.createdAt,
    }));
  },
});

export const getCalendarById = query({
  args: { calendarId: v.id("calendars") },
  handler: async (ctx, args) => {
    const calendar = await ctx.db.get(args.calendarId);
    if (!calendar) return null;
    return {
      _id: calendar._id,
      userId: calendar.userId,
      provider: calendar.provider,
      externalCalendarId: calendar.externalCalendarId,
      syncStatus: calendar.syncStatus,
      lastSyncedAt: calendar.lastSyncedAt,
      createdAt: calendar.createdAt,
    };
  },
});

export const getCalendarWithTokens = query({
  args: { calendarId: v.id("calendars") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.calendarId);
  },
});

export const getSyncStatus = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const calendars = await ctx.db
      .query("calendars")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .collect();
    return calendars.map((cal) => ({
      _id: cal._id,
      provider: cal.provider,
      syncStatus: cal.syncStatus,
      lastSyncedAt: cal.lastSyncedAt,
    }));
  },
});

export const connectCalendar = mutation({
  args: {
    userId: v.id("users"),
    provider: v.string(),
    externalCalendarId: v.string(),
    accessToken: v.string(),
    refreshToken: v.string(),
    tokenExpiresAt: v.number(),
  },
  returns: v.id("calendars"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("calendars", {
      userId: args.userId,
      provider: args.provider,
      externalCalendarId: args.externalCalendarId,
      accessToken: args.accessToken,
      refreshToken: args.refreshToken,
      tokenExpiresAt: args.tokenExpiresAt,
      syncStatus: "active",
      createdAt: Date.now(),
    });
  },
});

export const updateCalendarTokens = mutation({
  args: {
    calendarId: v.id("calendars"),
    accessToken: v.string(),
    refreshToken: v.string(),
    tokenExpiresAt: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const calendar = await ctx.db.get(args.calendarId);
    if (!calendar) {
      throw new ConvexError("Calendar not found");
    }
    await ctx.db.patch("calendars", args.calendarId, {
      accessToken: args.accessToken,
      refreshToken: args.refreshToken,
      tokenExpiresAt: args.tokenExpiresAt,
    });
    return null;
  },
});

export const disconnectCalendar = mutation({
  args: { calendarId: v.id("calendars") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete("calendars", args.calendarId);
    return null;
  },
});

export const updateSyncStatus = mutation({
  args: {
    calendarId: v.id("calendars"),
    syncStatus: v.union(v.literal("active"), v.literal("inactive"), v.literal("error"), v.literal("syncing")),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch("calendars", args.calendarId, {
      syncStatus: args.syncStatus,
      lastSyncedAt: args.syncStatus === "syncing" ? undefined : Date.now(),
    });
    return null;
  },
});
