"use node";

import { internalAction } from "../_generated/server";
import { v } from "convex/values";

export const pushBookingToGoogle = internalAction({
  args: {
    bookingId: v.id("bookings"),
  },
  returns: v.object({
    success: v.boolean(),
    googleEventId: v.optional(v.string()),
    error: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);

    if (!booking) {
      return { success: false, error: "Booking not found" };
    }

    if (!booking.externalEventId) {
      return { success: false, error: "No external event ID" };
    }

    const calendar = await ctx.db
      .query("calendars")
      .withIndex("userId", (q: any) => q.eq("userId", booking.ownerId))
      .filter((q: any) => q.eq(q.field("syncStatus"), "active"))
      .first();

    if (!calendar) {
      return { success: false, error: "No active calendar" };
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

      if (booking.status === "cancelled") {
        await calendarApi.events.delete({
          calendarId: calendar.externalCalendarId,
          eventId: booking.externalEventId,
        });
        return { success: true, googleEventId: booking.externalEventId };
      }

      const response = await calendarApi.events.patch({
        calendarId: calendar.externalCalendarId,
        eventId: booking.externalEventId,
        requestBody: {
          summary: `Booking: ${booking.bookerName}`,
          description: booking.notes || "",
          start: {
            dateTime: new Date(booking.startTime).toISOString(),
          },
          end: {
            dateTime: new Date(booking.endTime).toISOString(),
          },
        },
      });

      return { success: true, googleEventId: response.data.id };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

export const createBookingInGoogle = internalAction({
  args: {
    bookingId: v.id("bookings"),
  },
  returns: v.object({
    success: v.boolean(),
    googleEventId: v.optional(v.string()),
    error: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);

    if (!booking) {
      return { success: false, error: "Booking not found" };
    }

    const calendar = await ctx.db
      .query("calendars")
      .withIndex("userId", (q: any) => q.eq("userId", booking.ownerId))
      .filter((q: any) => q.eq(q.field("syncStatus"), "active"))
      .first();

    if (!calendar) {
      return { success: false, error: "No active calendar" };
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

      const response = await calendarApi.events.insert({
        calendarId: calendar.externalCalendarId,
        requestBody: {
          summary: `Booking: ${booking.bookerName}`,
          description: booking.notes || `Booked by: ${booking.bookerEmail}`,
          start: {
            dateTime: new Date(booking.startTime).toISOString(),
          },
          end: {
            dateTime: new Date(booking.endTime).toISOString(),
          },
        },
      });

      await ctx.db.patch("bookings", args.bookingId, {
        externalEventId: response.data.id,
      });

      return { success: true, googleEventId: response.data.id };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

export const deleteBookingFromGoogle = internalAction({
  args: {
    bookingId: v.id("bookings"),
  },
  returns: v.object({
    success: v.boolean(),
    error: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);

    if (!booking) {
      return { success: false, error: "Booking not found" };
    }

    if (!booking.externalEventId) {
      return { success: true };
    }

    const calendar = await ctx.db
      .query("calendars")
      .withIndex("userId", (q: any) => q.eq("userId", booking.ownerId))
      .filter((q: any) => q.eq(q.field("syncStatus"), "active"))
      .first();

    if (!calendar) {
      return { success: true };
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

      await calendarApi.events.delete({
        calendarId: calendar.externalCalendarId,
        eventId: booking.externalEventId,
      });

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});
