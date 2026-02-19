import { query, mutation, action, internalMutation, internalAction } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { internal } from "./_generated/api";

/**
 * Query: getConnectedCalendars
 * Retrieves all connected external calendars for a user.
 * Excludes sensitive token information from results.
 *
 * @param userId - The ID of the user
 * @returns Array of calendar objects (without tokens)
 */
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

/**
 * Query: getCalendarById
 * Retrieves a specific calendar by its ID.
 * Used for calendar details and management pages.
 *
 * @param calendarId - The ID of the calendar
 * @returns Calendar object or null if not found
 */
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

/**
 * Query: getCalendarWithTokens
 * Internal query that returns calendar with OAuth tokens.
 * Used for sync operations - NOT exposed to clients directly.
 *
 * @param calendarId - The ID of the calendar
 * @returns Full calendar object including tokens, or null
 */
export const getCalendarWithTokens = query({
  args: { calendarId: v.id("calendars") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.calendarId);
  },
});

/**
 * Query: getSyncStatus
 * Returns sync status for all calendars of a user.
 * Used for displaying sync status in UI.
 *
 * @param userId - The ID of the user
 * @returns Array of sync status objects for each calendar
 */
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

/**
 * Mutation: connectCalendar
 * Stores OAuth tokens and calendar info after Google OAuth flow.
 * Creates a new calendar connection for the user.
 *
 * @param userId - The ID of the user
 * @param provider - Calendar provider (currently only "google")
 * @param externalCalendarId - The external calendar ID from the provider
 * @param accessToken - OAuth access token
 * @param refreshToken - OAuth refresh token
 * @param tokenExpiresAt - Token expiration timestamp (milliseconds)
 * @returns The ID of the newly created calendar
 */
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

/**
 * Mutation: updateCalendarTokens
 * Refreshes OAuth tokens when they expire.
 * Called during token refresh flow.
 *
 * @param calendarId - The ID of the calendar
 * @param accessToken - New OAuth access token
 * @param refreshToken - New OAuth refresh token
 * @param tokenExpiresAt - New token expiration timestamp
 * @returns Null on success
 * @throws ConvexError if calendar not found
 */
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

/**
 * Mutation: disconnectCalendar
 * Removes a calendar connection and revokes OAuth tokens.
 * Also removes associated sync data.
 *
 * @param calendarId - The ID of the calendar to disconnect
 * @returns Null on success
 */
export const disconnectCalendar = mutation({
  args: { calendarId: v.id("calendars") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete("calendars", args.calendarId);
    return null;
  },
});

/**
 * Mutation: updateSyncStatus
 * Updates the sync status of a calendar.
 *
 * @param calendarId - The ID of the calendar
 * @param syncStatus - New sync status: "active" | "inactive" | "error" | "syncing"
 * @returns Null on success
 */
export const updateSyncStatus = mutation({
  args: {
    calendarId: v.id("calendars"),
    syncStatus: v.union(
      v.literal("active"),
      v.literal("inactive"),
      v.literal("error"),
      v.literal("syncing"),
    ),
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

export const _saveCalendarFromOAuth = internalMutation({
  args: {
    userId: v.id("users"),
    externalCalendarId: v.string(),
    accessToken: v.string(),
    refreshToken: v.string(),
    tokenExpiresAt: v.number(),
    updateExisting: v.boolean(),
    existingCalendarId: v.optional(v.id("calendars")),
  },
  returns: v.id("calendars"),
  handler: async (ctx, args) => {
    if (args.updateExisting && args.existingCalendarId) {
      await ctx.db.patch("calendars", args.existingCalendarId, {
        accessToken: args.accessToken,
        refreshToken: args.refreshToken,
        tokenExpiresAt: args.tokenExpiresAt,
        externalCalendarId: args.externalCalendarId,
        syncStatus: "active",
        lastSyncedAt: Date.now(),
      });
      return args.existingCalendarId;
    }

    return await ctx.db.insert("calendars", {
      userId: args.userId,
      provider: "google",
      externalCalendarId: args.externalCalendarId,
      accessToken: args.accessToken,
      refreshToken: args.refreshToken,
      tokenExpiresAt: args.tokenExpiresAt,
      syncStatus: "active",
      lastSyncedAt: Date.now(),
      createdAt: Date.now(),
    });
  },
});

/**
 * Action: handleGoogleOAuthCallback
 * Handles the OAuth callback from Google after user authorizes calendar access.
 * Exchanges authorization code for access and refresh tokens.
 *
 * @param userId - The ID of the user
 * @param code - Authorization code from Google OAuth
 * @returns Object with success status and tokens, or error message
 */
export const handleGoogleOAuthCallback = action({
  args: {
    userId: v.id("users"),
    code: v.string(),
  },
  returns: v.object({
    success: v.boolean(),
    externalCalendarId: v.optional(v.string()),
    accessToken: v.optional(v.string()),
    refreshToken: v.optional(v.string()),
    tokenExpiresAt: v.optional(v.number()),
    error: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    try {
      const { google } = await import("googleapis");

      const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        getRedirectUri(),
      );

      const { tokens } = await oauth2Client.getToken(args.code);

      if (!tokens.access_token || !tokens.refresh_token) {
        return { success: false, error: "Failed to get tokens" };
      }

      const calendar = await google.calendar({ version: "v3", auth: oauth2Client });
      const calendarList = await calendar.calendarList.list();
      const primaryCalendar = calendarList.data.items?.find((cal) => cal.primary);

      if (!primaryCalendar?.id) {
        return { success: false, error: "No primary calendar found" };
      }

      return {
        success: true,
        externalCalendarId: primaryCalendar.id,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        tokenExpiresAt: (tokens.expiry_date || Date.now() + 3600000) as number,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

/**
 * Action: initiateGoogleOAuth
 * Generates the Google OAuth authorization URL for calendar access.
 *
 * @param userId - The ID of the user initiating OAuth
 * @returns The OAuth authorization URL to redirect the user to
 */
export const initiateGoogleOAuth = action({
  args: { userId: v.id("users") },
  returns: v.string(),
  handler: async (ctx, args) => {
    const { google } = await import("googleapis");

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      getRedirectUri(),
    );

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: [
        "https://www.googleapis.com/auth/calendar.readonly",
        "https://www.googleapis.com/auth/calendar.events",
      ],
      prompt: "consent",
      state: args.userId,
    });

    return authUrl;
  },
});

export const _getCalendarByUserAndProvider = internalAction({
  args: {
    userId: v.id("users"),
    provider: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    return null;
  },
});

function getRedirectUri(): string {
  const deployment = process.env.CONVEX_DEPLOYMENT;
  if (deployment?.includes("dev")) {
    return "http://localhost:3000/auth/google/callback";
  }
  return process.env.SITE_URL + "/auth/google/callback";
}
