"use node";

import { internalAction } from "../_generated/server";
import { v } from "convex/values";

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
    const calendar = await ctx.db.get(args.calendarId);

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
      const { google } = await import("googleapis");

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

          const existingBookings = await ctx.db
            .query("bookings")
            .withIndex("ownerId_startTime", (q: any) => q.eq("ownerId", calendar.userId))
            .filter((q: any) =>
              q.and(
                q.eq(q.field("externalEventId"), event.id),
                q.eq(q.field("ownerId"), calendar.userId),
              ),
            )
            .first();

          if (existingBookings) {
            await ctx.db.patch("bookings", existingBookings._id, {
              startTime,
              endTime,
              updatedAt: Date.now(),
            });
            eventsUpdated++;
          }
        } catch (eventError) {
          errors.push(
            `Event ${event.id}: ${eventError instanceof Error ? eventError.message : "Unknown error"}`,
          );
        }
      }

      await ctx.db.patch("calendars", args.calendarId, {
        lastSyncedAt: Date.now(),
        syncStatus: "active",
      });

      return { success: true, eventsAdded, eventsUpdated, errors };
    } catch (error) {
      await ctx.db.patch("calendars", args.calendarId, {
        syncStatus: "error",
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
  handler: async (ctx, args) => {
    return await syncCalendar({ calendarId: args.calendarId });
  },
});
