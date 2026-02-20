"use node";

import { action, internalAction } from "./_generated/server";
import { v } from "convex/values";

function getRedirectUri(): string {
  const deployment = process.env.CONVEX_DEPLOYMENT;
  if (deployment?.includes("dev")) {
    return "http://localhost:3000/auth/google/callback";
  }
  return process.env.SITE_URL + "/auth/google/callback";
}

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

      const calendar = google.calendar({ version: "v3", auth: oauth2Client });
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
