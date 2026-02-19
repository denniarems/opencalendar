import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";
import { sendEmail, generateBookingReminderEmail } from "./lib/email";

export const runSessionCleanup = query({
  args: {},
  returns: v.object({
    deletedCount: v.number(),
  }),
  handler: async () => {
    return { deletedCount: 0 };
  },
});

export const resetDailyQuotas = internalMutation({
  args: {},
  returns: v.object({
    resetCount: v.number(),
  }),
  handler: async (ctx) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTimestamp = today.getTime();

    const oldQuotas = await ctx.db
      .query("apiQuotas")
      .filter((q: any) => q.lt(q.field("date"), todayTimestamp))
      .collect();

    let deletedCount = 0;
    for (const quota of oldQuotas) {
      await ctx.db.delete("apiQuotas", quota._id);
      deletedCount++;
    }

    return { resetCount: deletedCount };
  },
});

export const cleanupOldExceptions = internalMutation({
  args: {},
  returns: v.object({
    deletedCount: v.number(),
  }),
  handler: async (ctx) => {
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

    const oldExceptions = await ctx.db
      .query("availabilityExceptions")
      .filter((q: any) => q.lt(q.field("date"), thirtyDaysAgo))
      .collect();

    let deletedCount = 0;
    for (const exception of oldExceptions) {
      await ctx.db.delete("availabilityExceptions", exception._id);
      deletedCount++;
    }

    return { deletedCount };
  },
});

export const sendBookingReminders = internalMutation({
  args: {},
  returns: v.object({
    sentCount: v.number(),
  }),
  handler: async (ctx) => {
    const twentyFourHoursFromNow = Date.now() + 24 * 60 * 60 * 1000;
    const twentyFiveHoursFromNow = twentyFourHoursFromNow + 60 * 60 * 1000;

    const upcomingBookings = await ctx.db
      .query("bookings")
      .filter((q: any) =>
        q.and(
          q.gte(q.field("startTime"), twentyFourHoursFromNow),
          q.lt(q.field("startTime"), twentyFiveHoursFromNow),
          q.eq(q.field("status"), "confirmed"),
        ),
      )
      .collect();

    let sentCount = 0;

    for (const booking of upcomingBookings) {
      const owner = (await ctx.db.get(booking.ownerId as any)) as any;
      if (!owner || !owner.name || !owner.timezone) continue;

      const reminderEmail = generateBookingReminderEmail({
        bookerName: booking.bookerName,
        ownerName: owner.name,
        startTime: booking.startTime,
        timezone: owner.timezone,
      });

      const sent = await sendEmail({
        to: booking.bookerEmail,
        subject: reminderEmail.subject,
        html: reminderEmail.html,
      });

      if (sent) sentCount++;
    }

    return { sentCount };
  },
});
