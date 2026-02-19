export function convertToUserTimezone(timestamp: number, _userTimezone: string): Date {
  const date = new Date(timestamp);
  return date;
}

export function convertFromUserTimezone(date: Date, _userTimezone: string): number {
  return date.getTime();
}

export function getUserTimezoneOffset(timezone: string): number {
  const now = new Date();
  const utcDate = new Date(now.toLocaleString("en-US", { timeZone: "UTC" }));
  const tzDate = new Date(now.toLocaleString("en-US", { timeZone: timezone }));
  return (tzDate.getTime() - utcDate.getTime()) / 60000;
}

export function getStartOfDayInTimezone(date: Date, timezone: string): number {
  date.toLocaleString("en-US", { timeZone: timezone });
  const offset = getUserTimezoneOffset(timezone);
  const utcMidnight = new Date(date);
  utcMidnight.setUTCHours(0, 0, 0, 0);
  return utcMidnight.getTime() - offset * 60 * 1000;
}

export function getEndOfDayInTimezone(date: Date, timezone: string): number {
  date.toLocaleString("en-US", { timeZone: timezone });
  const offset = getUserTimezoneOffset(timezone);
  const utcMidnight = new Date(date);
  utcMidnight.setUTCHours(23, 59, 59, 999);
  return utcMidnight.getTime() - offset * 60 * 1000;
}

export function formatTimeInTimezone(
  timestamp: number,
  timezone: string,
  format: "short" | "long" = "short",
): string {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    ...(format === "long" && { second: "2-digit" }),
  });
}

export function getDayOfWeekInTimezone(date: Date, timezone: string): number {
  const str = date.toLocaleString("en-US", { timeZone: timezone, weekday: "short" });
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days.indexOf(str);
}

export const COMMON_TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Anchorage",
  "Pacific/Honolulu",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Asia/Singapore",
  "Australia/Sydney",
  "UTC",
];

export function isValidTimezone(timezone: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}
