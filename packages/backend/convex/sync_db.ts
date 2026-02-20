import { internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const getBookingWithCalendar = internalQuery({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) return null;

    const calendar = await ctx.db
      .query("calendars")
      .withIndex("userId", (q) => q.eq("userId", booking.ownerId))
      .filter((q) => q.eq(q.field("syncStatus"), "active"))
      .first();

    return { booking, calendar };
  },
});

export const getCalendar = internalQuery({
  args: { calendarId: v.id("calendars") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.calendarId);
  },
});

export const updateBookingExternalId = internalMutation({
  args: {
    bookingId: v.id("bookings"),
    externalEventId: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.bookingId, {
      externalEventId: args.externalEventId,
    });
  },
});

export const updateCalendarStatus = internalMutation({
  args: {
    calendarId: v.id("calendars"),
    status: v.union(v.literal("active"), v.literal("error")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.calendarId, {
      syncStatus: args.status,
      lastSyncedAt: args.status === "active" ? Date.now() : undefined,
    });
  },
});

export const syncEventToBooking = internalMutation({
  args: {
    calendarId: v.id("calendars"),
    userId: v.string(),
    externalEventId: v.string(),
    startTime: v.number(),
    endTime: v.number(),
  },
  handler: async (ctx, args) => {
    const existingBookings = await ctx.db
      .query("bookings")
      .withIndex("ownerId_startTime", (q) => q.eq("ownerId", args.userId))
      .filter((q) =>
        q.and(
          q.eq(q.field("externalEventId"), args.externalEventId),
          q.eq(q.field("ownerId"), args.userId)
        )
      )
      .first();

    if (existingBookings) {
      await ctx.db.patch(existingBookings._id, {
        startTime: args.startTime,
        endTime: args.endTime,
        updatedAt: Date.now(),
      });
      return true; // updated
    }
    return false; // not updated (not found)
  },
});
