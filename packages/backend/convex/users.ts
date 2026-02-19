import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

export const getUserByAuthId = query({
  args: { authId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("authId", (q) => q.eq("authId", args.authId))
      .first();
    return user;
  },
});

export const getUserByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .first();
    return user;
  },
});

export const getUserProfile = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) return null;
    return {
      _id: user._id,
      name: user.name,
      avatarUrl: user.avatarUrl,
      timezone: user.timezone,
    };
  },
});

export const createUser = mutation({
  args: {
    authId: v.string(),
    email: v.string(),
    name: v.string(),
    avatarUrl: v.optional(v.string()),
    timezone: v.string(),
  },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("authId", (q) => q.eq("authId", args.authId))
      .first();
    if (existing) {
      throw new ConvexError("User already exists");
    }
    return await ctx.db.insert("users", {
      authId: args.authId,
      email: args.email,
      name: args.name,
      avatarUrl: args.avatarUrl,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      timezone: args.timezone,
      isEmailVerified: false,
    });
  },
});

export const updateUser = mutation({
  args: {
    userId: v.id("users"),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    timezone: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new ConvexError("User not found");
    }
    await ctx.db.patch("users", args.userId, {
      ...(args.name && { name: args.name }),
      ...(args.avatarUrl !== undefined && { avatarUrl: args.avatarUrl }),
      ...(args.timezone && { timezone: args.timezone }),
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const updateUserTimezone = mutation({
  args: {
    userId: v.id("users"),
    timezone: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch("users", args.userId, {
      timezone: args.timezone,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const deleteUser = mutation({
  args: { userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("ownerId", (q) => q.eq("ownerId", args.userId))
      .collect();
    for (const booking of bookings) {
      await ctx.db.delete("bookings", booking._id);
    }
    const calendars = await ctx.db
      .query("calendars")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .collect();
    for (const cal of calendars) {
      await ctx.db.delete("calendars", cal._id);
    }
    const rules = await ctx.db
      .query("availabilityRules")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .collect();
    for (const rule of rules) {
      await ctx.db.delete("availabilityRules", rule._id);
    }
    await ctx.db.delete("users", args.userId);
    return null;
  },
});
