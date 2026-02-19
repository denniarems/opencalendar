import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

export const getBookings = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("ownerId", (q) => q.eq("ownerId", args.userId))
      .order("desc")
      .collect();
    return bookings;
  },
});

export const getUpcomingBookings = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const now = Date.now();
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("ownerId_startTime", (q) => q.eq("ownerId", args.userId))
      .filter((q) => q.gte(q.field("startTime"), now))
      .order("asc")
      .collect();
    return bookings;
  },
});

export const getBookingById = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.bookingId);
  },
});

export const getPublicBookingPage = query({
  args: { usernameOrEmail: v.string() },
  handler: async (ctx, args) => {
    const userByEmail = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.usernameOrEmail))
      .first();

    if (!userByEmail) return null;

    return {
      userId: userByEmail._id,
      name: userByEmail.name,
      avatarUrl: userByEmail.avatarUrl,
      timezone: userByEmail.timezone,
    };
  },
});

export const createBooking = mutation({
  args: {
    ownerId: v.id("users"),
    bookerEmail: v.string(),
    bookerName: v.string(),
    startTime: v.number(),
    endTime: v.number(),
    notes: v.optional(v.string()),
  },
  returns: v.id("bookings"),
  handler: async (ctx, args) => {
    const conflicting = await ctx.db
      .query("bookings")
      .withIndex("ownerId_startTime", (q) => q.eq("ownerId", args.ownerId))
      .filter((q) =>
        q.and(
          q.lt(q.field("startTime"), args.endTime),
          q.gt(q.field("endTime"), args.startTime),
          q.eq(q.field("status"), "confirmed")
        )
      )
      .first();
    if (conflicting) {
      throw new ConvexError("Time slot is not available");
    }
    return await ctx.db.insert("bookings", {
      ownerId: args.ownerId,
      bookerEmail: args.bookerEmail,
      bookerName: args.bookerName,
      startTime: args.startTime,
      endTime: args.endTime,
      status: "confirmed",
      notes: args.notes,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const cancelBooking = mutation({
  args: { bookingId: v.id("bookings") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new ConvexError("Booking not found");
    }
    await ctx.db.patch("bookings", args.bookingId, {
      status: "cancelled",
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const rescheduleBooking = mutation({
  args: {
    bookingId: v.id("bookings"),
    startTime: v.number(),
    endTime: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new ConvexError("Booking not found");
    }
    const conflicting = await ctx.db
      .query("bookings")
      .withIndex("ownerId_startTime", (q) => q.eq("ownerId", booking.ownerId))
      .filter((q) =>
        q.and(
          q.lt(q.field("startTime"), args.endTime),
          q.gt(q.field("endTime"), args.startTime),
          q.eq(q.field("status"), "confirmed"),
          q.neq(q.field("_id"), args.bookingId)
        )
      )
      .first();
    if (conflicting) {
      throw new ConvexError("New time slot is not available");
    }
    await ctx.db.patch("bookings", args.bookingId, {
      startTime: args.startTime,
      endTime: args.endTime,
      status: "rescheduled",
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const updateBookingStatus = mutation({
  args: {
    bookingId: v.id("bookings"),
    status: v.union(v.literal("confirmed"), v.literal("cancelled"), v.literal("rescheduled"), v.literal("pending")),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new ConvexError("Booking not found");
    }
    await ctx.db.patch("bookings", args.bookingId, {
      status: args.status,
      updatedAt: Date.now(),
    });
    return null;
  },
});
