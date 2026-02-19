import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import type { Id } from "./_generated/dataModel";
import {
  sendEmail,
  generateBookingConfirmationEmail,
  generateBookingNotificationToOwner,
  generateBookingCancellationEmail,
} from "./lib/email";

/**
 * Query: getBookings
 * Retrieves all bookings for a user, sorted by most recent first.
 *
 * @param userId - The ID of the user (booking owner)
 * @returns Array of all bookings for the user
 */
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

/**
 * Query: getUpcomingBookings
 * Retrieves all confirmed bookings that start in the future.
 * Sorted by start time (ascending).
 *
 * @param userId - The ID of the user (booking owner)
 * @returns Array of upcoming confirmed bookings
 */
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

/**
 * Query: getBookingById
 * Retrieves a single booking by its ID.
 *
 * @param bookingId - The ID of the booking
 * @returns The booking document or null if not found
 */
export const getBookingById = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.bookingId);
  },
});

/**
 * Query: getPublicBookingPage
 * Retrieves public booking page data for a user by username or email.
 * Used when visitors access a user's public booking page.
 *
 * @param usernameOrEmail - The username or email of the booking page owner
 * @returns Public profile data or null if user not found
 */
export const getPublicBookingPage = query({
  args: { usernameOrEmail: v.string() },
  handler: async (ctx, args) => {
    const userByUsername = await ctx.db
      .query("users")
      .withIndex("username", (q) => q.eq("username", args.usernameOrEmail))
      .first();

    if (userByUsername) {
      return {
        userId: userByUsername._id,
        name: userByUsername.name,
        avatarUrl: userByUsername.avatarUrl,
        timezone: userByUsername.timezone,
        username: userByUsername.username,
      };
    }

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
      username: userByEmail.username,
    };
  },
});

/**
 * Mutation: createBooking
 * Creates a new booking after verifying slot availability.
 * Performs conflict detection and sends confirmation emails.
 *
 * @param ownerId - The ID of the booking owner
 * @param bookerEmail - Email of the person booking
 * @param bookerName - Name of the person booking
 * @param startTime - Booking start time (milliseconds epoch)
 * @param endTime - Booking end time (milliseconds epoch)
 * @param notes - Optional notes from the booker
 * @returns The ID of the newly created booking
 * @throws ConvexError if time slot is not available
 */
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
          q.eq(q.field("status"), "confirmed"),
        ),
      )
      .first();
    if (conflicting) {
      throw new ConvexError("Time slot is not available");
    }

    const owner = await ctx.db.get(args.ownerId);
    if (!owner) {
      throw new ConvexError("Owner not found");
    }

    const bookingId = await ctx.db.insert("bookings", {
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

    const confirmationEmail = generateBookingConfirmationEmail({
      bookerName: args.bookerName,
      bookerEmail: args.bookerEmail,
      ownerName: owner.name,
      startTime: args.startTime,
      endTime: args.endTime,
      timezone: owner.timezone,
    });
    sendEmail({
      to: args.bookerEmail,
      subject: confirmationEmail.subject,
      html: confirmationEmail.html,
    });

    const ownerNotification = generateBookingNotificationToOwner({
      ownerName: owner.name,
      ownerEmail: owner.email,
      bookerName: args.bookerName,
      bookerEmail: args.bookerEmail,
      startTime: args.startTime,
      endTime: args.endTime,
      timezone: owner.timezone,
      notes: args.notes,
    });
    sendEmail({
      to: owner.email,
      subject: ownerNotification.subject,
      html: ownerNotification.html,
    });

    return bookingId;
  },
});

/**
 * Mutation: cancelBooking
 * Cancels an existing booking and sends cancellation email.
 *
 * @param bookingId - The ID of the booking to cancel
 * @returns Null on success
 * @throws ConvexError if booking not found
 */
export const cancelBooking = mutation({
  args: { bookingId: v.id("bookings") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new ConvexError("Booking not found");
    }

    const owner = await ctx.db.get(booking.ownerId as Id<"users">);
    if (!owner) {
      throw new ConvexError("Owner not found");
    }

    await ctx.db.patch("bookings", args.bookingId, {
      status: "cancelled",
      updatedAt: Date.now(),
    });

    const cancellationEmail = generateBookingCancellationEmail({
      bookerName: booking.bookerName,
      ownerName: owner.name,
      startTime: booking.startTime,
      timezone: owner.timezone,
    });
    sendEmail({
      to: booking.bookerEmail,
      subject: cancellationEmail.subject,
      html: cancellationEmail.html,
    });

    return null;
  },
});

/**
 * Mutation: rescheduleBooking
 * Updates booking times after verifying new slot availability.
 *
 * @param bookingId - The ID of the booking to reschedule
 * @param startTime - New start time (milliseconds epoch)
 * @param endTime - New end time (milliseconds epoch)
 * @returns Null on success
 * @throws ConvexError if booking not found or new slot unavailable
 */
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
          q.neq(q.field("_id"), args.bookingId),
        ),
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

/**
 * Mutation: updateBookingStatus
 * Updates the status of a booking (confirmed, cancelled, rescheduled, pending).
 *
 * @param bookingId - The ID of the booking
 * @param status - New booking status
 * @returns Null on success
 * @throws ConvexError if booking not found
 */
export const updateBookingStatus = mutation({
  args: {
    bookingId: v.id("bookings"),
    status: v.union(
      v.literal("confirmed"),
      v.literal("cancelled"),
      v.literal("rescheduled"),
      v.literal("pending"),
    ),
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

/**
 * Mutation: updateBookingNotes
 * Updates the notes field of a booking.
 *
 * @param bookingId - The ID of the booking
 * @param notes - New notes content
 * @returns Null on success
 * @throws ConvexError if booking not found
 */
export const updateBookingNotes = mutation({
  args: {
    bookingId: v.id("bookings"),
    notes: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new ConvexError("Booking not found");
    }
    await ctx.db.patch("bookings", args.bookingId, {
      notes: args.notes,
      updatedAt: Date.now(),
    });
    return null;
  },
});
