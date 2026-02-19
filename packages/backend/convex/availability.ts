import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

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

export const getAvailabilityByDay = query({
  args: { userId: v.id("users"), dayOfWeek: v.number() },
  handler: async (ctx, args) => {
    const rules = await ctx.db
      .query("availabilityRules")
      .withIndex("userId_dayOfWeek", (q) =>
        q.eq("userId", args.userId).eq("dayOfWeek", args.dayOfWeek)
      )
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
    return rules;
  },
});

export const getAvailableSlots = query({
  args: {
    userId: v.id("users"),
    date: v.number(),
  },
  handler: async (ctx, args) => {
    const dayOfWeek = new Date(args.date).getDay();
    const rules = await ctx.db
      .query("availabilityRules")
      .withIndex("userId_dayOfWeek", (q) =>
        q.eq("userId", args.userId).eq("dayOfWeek", dayOfWeek)
      )
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    const bookings = await ctx.db
      .query("bookings")
      .withIndex("ownerId_startTime", (q) => q.eq("ownerId", args.userId))
      .filter((q) =>
        q.and(
          q.gte(q.field("startTime"), args.date),
          q.lt(q.field("startTime"), args.date + 86400000),
          q.eq(q.field("status"), "confirmed")
        )
      )
      .collect();

    const slots: { startTime: number; endTime: number }[] = [];
    for (const rule of rules) {
      let currentTime = rule.startTime;
      while (currentTime < rule.endTime) {
        const slotStart = args.date + currentTime * 60000;
        const slotEnd = slotStart + 30 * 60000;
        const isBooked = bookings.some(
          (b) => b.startTime < slotEnd && b.endTime > slotStart
        );
        if (!isBooked) {
          slots.push({ startTime: slotStart, endTime: slotEnd });
        }
        currentTime += 30;
      }
    }
    return slots;
  },
});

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
          q.eq(q.field("status"), "confirmed")
        )
      )
      .first();
    return !conflictingBookings;
  },
});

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

export const deleteAvailabilityRule = mutation({
  args: { ruleId: v.id("availabilityRules") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete("availabilityRules", args.ruleId);
    return null;
  },
});

export const bulkUpdateAvailability = mutation({
  args: {
    userId: v.id("users"),
    rules: v.array(v.object({
      dayOfWeek: v.number(),
      startTime: v.number(),
      endTime: v.number(),
      isActive: v.boolean(),
    })),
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
