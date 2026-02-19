import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";

/**
 * Query: getUserByAuthId
 * Retrieves a user document by their Better Auth authentication ID.
 *
 * @param authId - The Better Auth authentication ID
 * @returns The user document if found, null otherwise
 */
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

/**
 * Query: getUserByUsername
 * Retrieves a user document by their unique username.
 * Used for public booking pages and profile lookups.
 *
 * @param username - The unique username to search for
 * @returns The user document if found, null otherwise
 */
export const getUserByUsername = query({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("username", (q) => q.eq("username", args.username))
      .first();
    return user;
  },
});

/**
 * Query: isUsernameAvailable
 * Checks if a username is available for registration.
 *
 * @param username - The username to check
 * @returns True if username is available, false if already taken
 */
export const isUsernameAvailable = query({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("username", (q) => q.eq("username", args.username))
      .first();
    return !user;
  },
});

/**
 * Query: getUserByEmail
 * Retrieves a user document by their email address.
 * Used for admin operations and email-based lookups.
 *
 * @param email - The email address to search for
 * @returns The user document if found, null otherwise
 */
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

/**
 * Query: getUserProfile
 * Retrieves a user's public profile information.
 * Excludes sensitive fields like email and authId.
 *
 * @param userId - The ID of the user
 * @returns Public profile object or null if not found
 */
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

/**
 * Mutation: createUser
 * Creates a new user document in the database.
 * Called automatically after Better Auth registration.
 *
 * @param authId - The Better Auth authentication ID
 * @param email - User's email address
 * @param name - User's display name
 * @param avatarUrl - Optional URL to user's avatar
 * @param timezone - User's timezone (IANA format, e.g., "America/New_York")
 * @returns The ID of the newly created user document
 * @throws ConvexError if user already exists
 */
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

/**
 * Mutation: updateUser
 * Updates a user's profile information.
 * Validates that username is not already taken by another user.
 *
 * @param userId - The ID of the user to update
 * @param name - Optional new display name
 * @param avatarUrl - Optional new avatar URL
 * @param username - Optional new username
 * @param timezone - Optional new timezone
 * @returns Null on success
 * @throws ConvexError if user not found or username taken
 */
export const updateUser = mutation({
  args: {
    userId: v.id("users"),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    username: v.optional(v.string()),
    timezone: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new ConvexError("User not found");
    }
    if (args.username) {
      const existing = await ctx.db
        .query("users")
        .withIndex("username", (q) => q.eq("username", args.username!))
        .first();
      if (existing && existing._id !== args.userId) {
        throw new ConvexError("Username already taken");
      }
    }
    await ctx.db.patch("users", args.userId, {
      ...(args.name && { name: args.name }),
      ...(args.avatarUrl !== undefined && { avatarUrl: args.avatarUrl }),
      ...(args.username && { username: args.username }),
      ...(args.timezone && { timezone: args.timezone }),
      updatedAt: Date.now(),
    });
    return null;
  },
});

/**
 * Mutation: updateUserTimezone
 * Updates a user's timezone preference.
 * Used for timezone-aware booking calculations.
 *
 * @param userId - The ID of the user
 * @param timezone - User's timezone in IANA format (e.g., "America/New_York")
 * @returns Null on success
 */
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

/**
 * Mutation: deleteUser
 * Permanently deletes a user and all associated data.
 * Cascades deletion to bookings, calendars, and availability rules.
 *
 * @param userId - The ID of the user to delete
 * @returns Null on success
 * @throws ConvexError if user not found
 */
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

/**
 * Query: exportUserData
 * Exports all user data for GDPR compliance (data portability).
 * Returns user profile, bookings, calendars, availability rules, and settings.
 *
 * @param userId - The ID of the user
 * @returns Object containing all user data with export timestamp
 * @throws ConvexError if user not found
 */
export const exportUserData = query({
  args: { userId: v.id("users") },
  returns: v.object({
    user: v.object({
      _id: v.id("users"),
      email: v.string(),
      name: v.string(),
      avatarUrl: v.optional(v.string()),
      username: v.optional(v.string()),
      timezone: v.string(),
      isEmailVerified: v.boolean(),
      createdAt: v.number(),
      updatedAt: v.number(),
    }),
    bookings: v.array(
      v.object({
        _id: v.id("bookings"),
        bookerEmail: v.string(),
        bookerName: v.string(),
        startTime: v.number(),
        endTime: v.number(),
        status: v.string(),
        notes: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
      }),
    ),
    calendars: v.array(
      v.object({
        _id: v.id("calendars"),
        provider: v.string(),
        externalCalendarId: v.string(),
        syncStatus: v.string(),
        lastSyncedAt: v.optional(v.number()),
        createdAt: v.number(),
      }),
    ),
    availabilityRules: v.array(
      v.object({
        _id: v.id("availabilityRules"),
        dayOfWeek: v.number(),
        startTime: v.number(),
        endTime: v.number(),
        isRecurring: v.boolean(),
        startDate: v.optional(v.number()),
        endDate: v.optional(v.number()),
        isActive: v.boolean(),
        createdAt: v.number(),
      }),
    ),
    availabilityExceptions: v.array(
      v.object({
        _id: v.id("availabilityExceptions"),
        date: v.number(),
        startTime: v.optional(v.number()),
        endTime: v.optional(v.number()),
        isAvailable: v.boolean(),
        reason: v.optional(v.string()),
        createdAt: v.number(),
      }),
    ),
    settings: v.optional(
      v.object({
        _id: v.id("userSettings"),
        defaultBookingDuration: v.number(),
        bufferTime: v.number(),
        minimumNotice: v.number(),
        themeColor: v.optional(v.string()),
        bookingDescription: v.optional(v.string()),
        customFields: v.optional(v.any()),
        createdAt: v.number(),
        updatedAt: v.number(),
      }),
    ),
    exportedAt: v.number(),
  }),
  handler: async (ctx, args) => {
    const user = await ctx.db.get("users", args.userId);
    if (!user) {
      throw new ConvexError("User not found");
    }

    const bookings = await ctx.db
      .query("bookings")
      .withIndex("ownerId", (q) => q.eq("ownerId", args.userId))
      .collect();

    const calendars = await ctx.db
      .query("calendars")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .collect();

    const availabilityRules = await ctx.db
      .query("availabilityRules")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .collect();

    const availabilityExceptions = await ctx.db
      .query("availabilityExceptions")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .collect();

    const settings = await ctx.db
      .query("userSettings")
      .withIndex("userId", (q) => q.eq("userId", args.userId))
      .first();

    return {
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        username: user.username,
        timezone: user.timezone,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      bookings: bookings.map((b) => ({
        _id: b._id,
        bookerEmail: b.bookerEmail,
        bookerName: b.bookerName,
        startTime: b.startTime,
        endTime: b.endTime,
        status: b.status,
        notes: b.notes,
        createdAt: b.createdAt,
        updatedAt: b.updatedAt,
      })),
      calendars: calendars.map((c) => ({
        _id: c._id,
        provider: c.provider,
        externalCalendarId: c.externalCalendarId,
        syncStatus: c.syncStatus,
        lastSyncedAt: c.lastSyncedAt,
        createdAt: c.createdAt,
      })),
      availabilityRules: availabilityRules.map((r) => ({
        _id: r._id,
        dayOfWeek: r.dayOfWeek,
        startTime: r.startTime,
        endTime: r.endTime,
        isRecurring: r.isRecurring,
        startDate: r.startDate,
        endDate: r.endDate,
        isActive: r.isActive,
        createdAt: r.createdAt,
      })),
      availabilityExceptions: availabilityExceptions.map((e) => ({
        _id: e._id,
        date: e.date,
        startTime: e.startTime,
        endTime: e.endTime,
        isAvailable: e.isAvailable,
        reason: e.reason,
        createdAt: e.createdAt,
      })),
      settings: settings
        ? {
            _id: settings._id,
            defaultBookingDuration: settings.defaultBookingDuration,
            bufferTime: settings.bufferTime,
            minimumNotice: settings.minimumNotice,
            themeColor: settings.themeColor,
            bookingDescription: settings.bookingDescription,
            customFields: settings.customFields,
            createdAt: settings.createdAt,
            updatedAt: settings.updatedAt,
          }
        : undefined,
      exportedAt: Date.now(),
    };
  },
});
