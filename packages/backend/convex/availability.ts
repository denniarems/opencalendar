import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

/**
 * Query: getAvailabilityRules
 * Retrieves all active availability rules for a user.
 *
 * @param userId - The ID of the user
 * @returns Array of active availability rules
 */
export const getAvailabilityRules = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const rules = await ctx.db
      .query("availabilityRules")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
    return rules;
  },
});

/**
 * Query: getAvailabilityByDay
 * Retrieves availability rules for a specific day of the week.
 *
 * @param userId - The ID of the user
 * @param dayOfWeek - Day of week (0 = Sunday, 6 = Saturday)
 * @returns Array of active rules for the specified day
 */
export const getAvailabilityByDay = query({
  args: { userId: v.id("users"), dayOfWeek: v.number() },
  handler: async (ctx, args) => {
    const rules = await ctx.db
      .query("availabilityRules")
      .withIndex("userId_dayOfWeek", (q) =>
        q.eq("userId", args.userId).eq("dayOfWeek", args.dayOfWeek),
      )
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
    return rules;
  },
});

/**
 * Query: getAvailableSlots
 * Calculates available time slots for a specific date.
 * Considers availability rules, existing bookings, and user settings.
 *
 * @param userId - The ID of the user
 * @param date - The date to get slots for (milliseconds epoch)
 * @returns Array of available time slots with start and end times
 */
export const getAvailableSlots = query({
  args: {
    userId: v.id("users"),
    date: v.number(),
  },
  handler: async (ctx, args) => {
    const dayOfWeek = new Date(args.date).getDay();
    const rules = await ctx.db
      .query("availabilityRules")
      .withIndex("userId_dayOfWeek", (q) => q.eq("userId", args.userId).eq("dayOfWeek", dayOfWeek))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    const bookings = await ctx.db
      .query("bookings")
      .withIndex("ownerId_startTime", (q) => q.eq("ownerId", args.userId))
      .filter((q) =>
        q.and(
          q.gte(q.field("startTime"), args.date),
          q.lt(q.field("startTime"), args.date + 86400000),
          q.eq(q.field("status"), "confirmed"),
        ),
      )
      .collect();

    const settings = await ctx.db
      .query("userSettings")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .first();

    const slotDuration = settings?.defaultBookingDuration || 30;
    const bufferTime = settings?.bufferTime || 0;

    const slots: { startTime: number; endTime: number }[] = [];
    for (const rule of rules) {
      let currentTime = rule.startTime;
      while (currentTime < rule.endTime) {
        const slotStart = args.date + currentTime * 60000;
        const slotEnd = slotStart + slotDuration * 60000;

        const isBooked = bookings.some((b) => b.startTime < slotEnd && b.endTime > slotStart);
        if (!isBooked) {
          slots.push({ startTime: slotStart, endTime: slotEnd });
        }
        currentTime += slotDuration + bufferTime;
      }
    }
    return slots;
  },
});

/**
 * Query: getAvailableSlotsForRange
 * Calculates available time slots for a date range.
 * More efficient than calling getAvailableSlots multiple times.
 *
 * @param userId - The ID of the user
 * @param startDate - Start of date range (milliseconds epoch)
 * @param endDate - End of date range (milliseconds epoch)
 * @returns Object with dates as keys and arrays of available slots
 */
export const getAvailableSlotsForRange = query({
  args: {
    userId: v.id("users"),
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    const slotsByDate: Record<string, { startTime: number; endTime: number }[]> = {};

    const currentDate = new Date(args.startDate);
    while (currentDate.getTime() < args.endDate) {
      const dayStart = new Date(currentDate);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(currentDate);
      dayEnd.setHours(23, 59, 59, 999);

      const dayOfWeek = dayStart.getDay();
      const rules = await ctx.db
        .query("availabilityRules")
        .withIndex("userId_dayOfWeek", (q) =>
          q.eq("userId", args.userId).eq("dayOfWeek", dayOfWeek),
        )
        .filter((q) => q.eq(q.field("isActive"), true))
        .collect();

      const bookings = await ctx.db
        .query("bookings")
        .withIndex("ownerId_startTime", (q) => q.eq("ownerId", args.userId))
        .filter((q) =>
          q.and(
            q.gte(q.field("startTime"), dayStart.getTime()),
            q.lt(q.field("startTime"), dayEnd.getTime()),
            q.eq(q.field("status"), "confirmed"),
          ),
        )
        .collect();

      const settings = await ctx.db
        .query("userSettings")
        .withIndex("userId", (q) => q.eq("userId", args.userId))
        .first();

      const slotDuration = settings?.defaultBookingDuration || 30;
      const bufferTime = settings?.bufferTime || 0;

      const dateKey = dayStart.toISOString().split("T")[0];
      slotsByDate[dateKey] = [];

      for (const rule of rules) {
        let currentTime = rule.startTime;
        while (currentTime < rule.endTime) {
          const slotStart = dayStart.getTime() + currentTime * 60000;
          const slotEnd = slotStart + slotDuration * 60000;

          const isBooked = bookings.some((b) => b.startTime < slotEnd && b.endTime > slotStart);
          if (!isBooked) {
            slotsByDate[dateKey].push({ startTime: slotStart, endTime: slotEnd });
          }
          currentTime += slotDuration + bufferTime;
        }
      }

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return slotsByDate;
  },
});

/**
 * Query: isSlotAvailable
 * Checks if a specific time slot is available for booking.
 *
 * @param userId - The ID of the user
 * @param startTime - Start time to check (milliseconds epoch)
 * @param endTime - End time to check (milliseconds epoch)
 * @returns True if slot is available, false if booked or conflicts
 */
export const isSlotAvailable = query({
  args: {
    userId: v.id("users"),
    startTime: v.number(),
    endTime: v.number(),
  },
  handler: async (ctx, args) => {
    const conflictingBookings = await ctx.db
      .query("bookings")
      .withIndex("ownerId_startTime", (q) => q.eq("ownerId", args.userId))
      .filter((q) =>
        q.and(
          q.lt(q.field("startTime"), args.endTime),
          q.gt(q.field("endTime"), args.startTime),
          q.eq(q.field("status"), "confirmed"),
        ),
      )
      .first();
    return !conflictingBookings;
  },
});

/**
 * Mutation: createAvailabilityRule
 * Creates a new availability rule for a user.
 * Validates that start time is before end time and day is valid.
 *
 * @param userId - The ID of the user
 * @param dayOfWeek - Day of week (0-6)
 * @param startTime - Start time in minutes from midnight
 * @param endTime - End time in minutes from midnight
 * @param isRecurring - Whether rule repeats weekly
 * @param startDate - Optional specific start date for non-recurring rules
 * @param endDate - Optional specific end date for non-recurring rules
 * @returns The ID of the newly created rule
 * @throws ConvexError if validation fails
 */
export const createAvailabilityRule = mutation({
  args: {
    userId: v.id("users"),
    dayOfWeek: v.number(),
    startTime: v.number(),
    endTime: v.number(),
    isRecurring: v.boolean(),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
  },
  returns: v.id("availabilityRules"),
  handler: async (ctx, args) => {
    if (args.startTime >= args.endTime) {
      throw new ConvexError("Start time must be before end time");
    }
    if (args.dayOfWeek < 0 || args.dayOfWeek > 6) {
      throw new ConvexError("Day of week must be between 0 and 6");
    }
    return await ctx.db.insert("availabilityRules", {
      userId: args.userId,
      dayOfWeek: args.dayOfWeek,
      startTime: args.startTime,
      endTime: args.endTime,
      isRecurring: args.isRecurring,
      startDate: args.startDate,
      endDate: args.endDate,
      isActive: true,
      createdAt: Date.now(),
    });
  },
});

/**
 * Mutation: updateAvailabilityRule
 * Updates an existing availability rule.
 *
 * @param ruleId - The ID of the rule to update
 * @param dayOfWeek - Optional new day of week
 * @param startTime - Optional new start time
 * @param endTime - Optional new end time
 * @param isActive - Optional active status
 * @param startDate - Optional new start date
 * @param endDate - Optional new end date
 * @returns Null on success
 * @throws ConvexError if rule not found
 */
export const updateAvailabilityRule = mutation({
  args: {
    ruleId: v.id("availabilityRules"),
    dayOfWeek: v.optional(v.number()),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    isActive: v.optional(v.boolean()),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const rule = await ctx.db.get(args.ruleId);
    if (!rule) {
      throw new ConvexError("Availability rule not found");
    }
    await ctx.db.patch("availabilityRules", args.ruleId, {
      ...(args.dayOfWeek !== undefined && { dayOfWeek: args.dayOfWeek }),
      ...(args.startTime !== undefined && { startTime: args.startTime }),
      ...(args.endTime !== undefined && { endTime: args.endTime }),
      ...(args.isActive !== undefined && { isActive: args.isActive }),
      ...(args.startDate !== undefined && { startDate: args.startDate }),
      ...(args.endDate !== undefined && { endDate: args.endDate }),
    });
    return null;
  },
});

/**
 * Mutation: deleteAvailabilityRule
 * Permanently deletes an availability rule.
 *
 * @param ruleId - The ID of the rule to delete
 * @returns Null on success
 */
export const deleteAvailabilityRule = mutation({
  args: { ruleId: v.id("availabilityRules") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete("availabilityRules", args.ruleId);
    return null;
  },
});

/**
 * Mutation: bulkUpdateAvailability
 * Replaces all availability rules for a user in a single transaction.
 * First deletes existing rules, then inserts new ones.
 *
 * @param userId - The ID of the user
 * @param rules - Array of new availability rules
 * @returns Null on success
 */
export const bulkUpdateAvailability = mutation({
  args: {
    userId: v.id("users"),
    rules: v.array(
      v.object({
        dayOfWeek: v.number(),
        startTime: v.number(),
        endTime: v.number(),
        isActive: v.boolean(),
      }),
    ),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("availabilityRules")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .collect();
    for (const rule of existing) {
      await ctx.db.delete("availabilityRules", rule._id);
    }
    for (const rule of args.rules) {
      await ctx.db.insert("availabilityRules", {
        userId: args.userId,
        dayOfWeek: rule.dayOfWeek,
        startTime: rule.startTime,
        endTime: rule.endTime,
        isRecurring: true,
        isActive: rule.isActive,
        createdAt: Date.now(),
      });
    }
    return null;
  },
});

/**
 * Query: getAvailabilityExceptions
 * Retrieves all availability exceptions (date-specific overrides) for a user.
 *
 * @param userId - The ID of the user
 * @returns Array of availability exceptions
 */
export const getAvailabilityExceptions = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("availabilityExceptions")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

/**
 * Query: getExceptionByDate
 * Retrieves availability exceptions for a specific date.
 *
 * @param userId - The ID of the user
 * @param date - The date to check (milliseconds epoch)
 * @returns Array of exceptions for the specified date
 */
export const getExceptionByDate = query({
  args: { userId: v.id("users"), date: v.number() },
  handler: async (ctx, args) => {
    const startOfDay = new Date(args.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(args.date);
    endOfDay.setHours(23, 59, 59, 999);

    return await ctx.db
      .query("availabilityExceptions")
      .withIndex("userId_date", (q) =>
        q
          .eq("userId", args.userId)
          .gte("date", startOfDay.getTime())
          .lt("date", endOfDay.getTime()),
      )
      .collect();
  },
});

/**
 * Mutation: addException
 * Creates a date-specific availability exception.
 * Used for holidays, meetings, or custom availability overrides.
 *
 * @param userId - The ID of the user
 * @param date - The date of the exception (milliseconds epoch)
 * @param startTime - Optional specific start time
 * @param endTime - Optional specific end time
 * @param isAvailable - Whether time is available on this date
 * @param reason - Optional reason for the exception
 * @returns The ID of the newly created exception
 */
export const addException = mutation({
  args: {
    userId: v.id("users"),
    date: v.number(),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    isAvailable: v.boolean(),
    reason: v.optional(v.string()),
  },
  returns: v.id("availabilityExceptions"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("availabilityExceptions", {
      userId: args.userId,
      date: args.date,
      startTime: args.startTime,
      endTime: args.endTime,
      isAvailable: args.isAvailable,
      reason: args.reason,
      createdAt: Date.now(),
    });
  },
});

/**
 * Mutation: updateException
 * Updates an existing availability exception.
 *
 * @param exceptionId - The ID of the exception to update
 * @param startTime - Optional new start time
 * @param endTime - Optional new end time
 * @param isAvailable - Optional new availability status
 * @param reason - Optional new reason
 * @returns Null on success
 * @throws ConvexError if exception not found
 */
export const updateException = mutation({
  args: {
    exceptionId: v.id("availabilityExceptions"),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    isAvailable: v.optional(v.boolean()),
    reason: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const exception = await ctx.db.get(args.exceptionId);
    if (!exception) {
      throw new ConvexError("Exception not found");
    }
    await ctx.db.patch("availabilityExceptions", args.exceptionId, {
      ...(args.startTime !== undefined && { startTime: args.startTime }),
      ...(args.endTime !== undefined && { endTime: args.endTime }),
      ...(args.isAvailable !== undefined && { isAvailable: args.isAvailable }),
      ...(args.reason !== undefined && { reason: args.reason }),
    });
    return null;
  },
});

/**
 * Mutation: deleteException
 * Deletes an availability exception.
 *
 * @param exceptionId - The ID of the exception to delete
 * @returns Null on success
 */
export const deleteException = mutation({
  args: { exceptionId: v.id("availabilityExceptions") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete("availabilityExceptions", args.exceptionId);
    return null;
  },
});

/**
 * Mutation: addBlackoutDate
 * Marks a specific date as unavailable (blackout date).
 * Convenience mutation for adding full-day unavailability.
 *
 * @param userId - The ID of the user
 * @param date - The blackout date (milliseconds epoch)
 * @param reason - Optional reason for the blackout
 * @returns The ID of the newly created exception
 */
export const addBlackoutDate = mutation({
  args: {
    userId: v.id("users"),
    date: v.number(),
    reason: v.optional(v.string()),
  },
  returns: v.id("availabilityExceptions"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("availabilityExceptions", {
      userId: args.userId,
      date: args.date,
      isAvailable: false,
      reason: args.reason,
      createdAt: Date.now(),
    });
  },
});

/**
 * Query: getUserSettings
 * Retrieves user booking settings and preferences.
 *
 * @param userId - The ID of the user
 * @returns User settings object or null if not set
 */
export const getUserSettings = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const settings = await ctx.db
      .query("userSettings")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .first();
    return settings;
  },
});

/**
 * Mutation: createOrUpdateUserSettings
 * Creates or updates user booking settings.
 * Settings control default booking duration, buffer times, and appearance.
 *
 * @param userId - The ID of the user
 * @param defaultBookingDuration - Default meeting duration in minutes
 * @param bufferTime - Buffer time between meetings in minutes
 * @param minimumNotice - Minimum notice before booking in minutes
 * @param themeColor - Optional theme color for booking page
 * @param bookingDescription - Optional description shown on booking page
 * @param customFields - Optional custom fields for booking form
 * @returns The ID of the settings document
 */
export const createOrUpdateUserSettings = mutation({
  args: {
    userId: v.id("users"),
    defaultBookingDuration: v.number(),
    bufferTime: v.number(),
    minimumNotice: v.number(),
    themeColor: v.optional(v.string()),
    bookingDescription: v.optional(v.string()),
    customFields: v.optional(v.any()),
  },
  returns: v.id("userSettings"),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("userSettings")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .first();

    if (existing) {
      await ctx.db.patch("userSettings", existing._id, {
        defaultBookingDuration: args.defaultBookingDuration,
        bufferTime: args.bufferTime,
        minimumNotice: args.minimumNotice,
        ...(args.themeColor !== undefined && { themeColor: args.themeColor }),
        ...(args.bookingDescription !== undefined && {
          bookingDescription: args.bookingDescription,
        }),
        ...(args.customFields !== undefined && { customFields: args.customFields }),
        updatedAt: Date.now(),
      });
      return existing._id;
    }

    return await ctx.db.insert("userSettings", {
      userId: args.userId,
      defaultBookingDuration: args.defaultBookingDuration,
      bufferTime: args.bufferTime,
      minimumNotice: args.minimumNotice,
      themeColor: args.themeColor,
      bookingDescription: args.bookingDescription,
      customFields: args.customFields,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});
