"use node";

import { action, internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";
import pkg from "googleapis";
const { google } = pkg;

export const syncCalendar = internalAction({
  args: {
    calendarId: v.id("calendars"),
  },
  returns: v.object({
    success: v.boolean(),
    eventsAdded: v.number(),
    eventsUpdated: v.number(),
    errors: v.array(v.string()),
  }),
  handler: async (ctx, args) => {
    const calendar = await ctx.runQuery(internal.sync_db.getCalendar, {
      calendarId: args.calendarId,
    });

    if (!calendar) {
      return { success: false, eventsAdded: 0, eventsUpdated: 0, errors: ["Calendar not found"] };
    }

    if (calendar.syncStatus === "inactive") {
      return {
        success: false,
        eventsAdded: 0,
        eventsUpdated: 0,
        errors: ["Calendar sync is inactive"],
      };
    }

    try {
      const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
      );

      oauth2Client.setCredentials({
        access_token: calendar.accessToken,
        refresh_token: calendar.refreshToken,
      });

      const calendarApi = google.calendar({ version: "v3", auth: oauth2Client });

      const now = new Date();
      const threeMonthsLater = new Date();
      threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);

      const response = await calendarApi.events.list({
        calendarId: calendar.externalCalendarId,
        timeMin: now.toISOString(),
        timeMax: threeMonthsLater.toISOString(),
        singleEvents: true,
        orderBy: "startTime",
      });

      const events = response.data.items || [];

      let eventsAdded = 0;
      let eventsUpdated = 0;
      const errors: string[] = [];

      for (const event of events) {
        if (!event.id || !event.start?.dateTime) continue;

        try {
          const startTime = new Date(event.start.dateTime).getTime();
          const endTime = event.end?.dateTime
            ? new Date(event.end.dateTime).getTime()
            : startTime + 30 * 60 * 1000;

          const updated = await ctx.runMutation(internal.sync_db.syncEventToBooking, {
            calendarId: args.calendarId,
            userId: calendar.userId,
            externalEventId: event.id,
            startTime,
            endTime,
          });

          if (updated) {
            eventsUpdated++;
          }
        } catch (eventError) {
          errors.push(
            `Event ${event.id}: ${eventError instanceof Error ? eventError.message : "Unknown error"}`,
          );
        }
      }

      await ctx.runMutation(internal.sync_db.updateCalendarStatus, {
        calendarId: args.calendarId,
        status: "active",
      });

      return { success: true, eventsAdded, eventsUpdated, errors };
    } catch (error) {
      await ctx.runMutation(internal.sync_db.updateCalendarStatus, {
        calendarId: args.calendarId,
        status: "error",
      });

      return {
        success: false,
        eventsAdded: 0,
        eventsUpdated: 0,
        errors: [error instanceof Error ? error.message : "Unknown error"],
      };
    }
  },
});

export const pullSyncCalendar = internalAction({
  args: {
    calendarId: v.id("calendars"),
  },
  returns: v.object({
    success: v.boolean(),
    eventsProcessed: v.number(),
    error: v.optional(v.string()),
  }),
  handler: async (
    ctx,
    args,
  ): Promise<{ success: boolean; eventsProcessed: number; error?: string }> => {
    const result = await ctx.runAction(internal.lib.sync_pull.syncCalendar, {
      calendarId: args.calendarId,
    });
    return {
      success: result.success,
      eventsProcessed: (result.eventsAdded || 0) + (result.eventsUpdated || 0),
      error: result.errors && result.errors.length > 0 ? result.errors.join(", ") : undefined,
    };
  },
});
