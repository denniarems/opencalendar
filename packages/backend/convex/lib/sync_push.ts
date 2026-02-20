"use node";

import { action, internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";
import pkg from "googleapis";
const { google } = pkg;

export const pushBookingToGoogle = internalAction({
  args: {
    bookingId: v.id("bookings"),
  },
  returns: v.object({
    success: v.boolean(),
    googleEventId: v.optional(v.string()),
    error: v.optional(v.string()),
  }),
  handler: async (
    ctx,
    args,
  ): Promise<{ success: boolean; googleEventId?: string; error?: string }> => {
    const data = await ctx.runQuery(internal.sync_db.getBookingWithCalendar, {
      bookingId: args.bookingId,
    });

    if (!data) {
      return { success: false, error: "Booking not found" };
    }

    const { booking, calendar } = data;

    if (!booking.externalEventId) {
      return { success: false, error: "No external event ID" };
    }

    if (!calendar) {
      return { success: false, error: "No active calendar" };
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

      return { success: true, googleEventId: response.data.id ?? undefined };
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
  handler: async (
    ctx,
    args,
  ): Promise<{ success: boolean; googleEventId?: string; error?: string }> => {
    const data = await ctx.runQuery(internal.sync_db.getBookingWithCalendar, {
      bookingId: args.bookingId,
    });

    if (!data) {
      return { success: false, error: "Booking not found" };
    }

    const { booking, calendar } = data;

    if (!calendar) {
      return { success: false, error: "No active calendar" };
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

      await ctx.runMutation(internal.sync_db.updateBookingExternalId, {
        bookingId: args.bookingId,
        externalEventId: response.data.id as string,
      });

      return { success: true, googleEventId: response.data.id ?? undefined };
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
  handler: async (
    ctx,
    args,
  ): Promise<{ success: boolean; error?: string }> => {
    const data = await ctx.runQuery(internal.sync_db.getBookingWithCalendar, {
      bookingId: args.bookingId,
    });

    if (!data) {
      return { success: false, error: "Booking not found" };
    }

    const { booking, calendar } = data;

    if (!booking.externalEventId) {
      return { success: true };
    }

    if (!calendar) {
      return { success: true };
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
