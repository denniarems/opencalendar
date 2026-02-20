"use node";

import pkg from "googleapis";
const { google } = pkg;
import type { calendar_v3, Auth } from "googleapis";

export interface GoogleCalendarCredentials {
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt: number;
}

export class RateLimitError extends Error {
  constructor(
    message: string,
    public retryAfter?: number,
  ) {
    super(message);
    this.name = "RateLimitError";
  }
}

const MAX_RETRIES = 3;
const INITIAL_DELAY_MS = 1000;
const MAX_DELAY_MS = 30000;

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withRetry<T>(
  operation: () => Promise<T>,
  operationName: string = "operation",
): Promise<T> {
  let lastError: Error | undefined;
  let delay = INITIAL_DELAY_MS;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;

      if (error instanceof RateLimitError) {
        const waitTime = error.retryAfter ?? delay;
        console.warn(
          `[RateLimit] ${operationName} - attempt ${attempt}/${MAX_RETRIES}, waiting ${waitTime}ms`,
        );
        await sleep(waitTime);
        delay = Math.min(delay * 2, MAX_DELAY_MS);
        continue;
      }

      const status = (error as any)?.response?.status;
      if (status === 429 || status === 503) {
        console.warn(
          `[RateLimit] ${operationName} - HTTP ${status}, attempt ${attempt}/${MAX_RETRIES}, waiting ${delay}ms`,
        );
        await sleep(delay);
        delay = Math.min(delay * 2, MAX_DELAY_MS);
        continue;
      }

      throw error;
    }
  }

  throw new Error(`${operationName} failed after ${MAX_RETRIES} attempts: ${lastError?.message}`);
}

export async function createGoogleCalendarClient(
  credentials: GoogleCalendarCredentials,
): Promise<calendar_v3.Calendar> {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    getRedirectUri(),
  );

  oauth2Client.setCredentials({
    access_token: credentials.accessToken,
    refresh_token: credentials.refreshToken,
  });

  if (credentials.tokenExpiresAt < Date.now()) {
    await refreshAccessToken(oauth2Client);
  }

  return google.calendar({ version: "v3", auth: oauth2Client });
}

export async function refreshAccessToken(
  oauth2Client: Auth.OAuth2Client,
): Promise<Auth.OAuth2Client> {
  return new Promise((resolve, reject) => {
    oauth2Client.refreshAccessToken((err: Error | null, tokens?: Auth.Credentials | null) => {
      if (err) {
        reject(err);
        return;
      }
      if (tokens) {
        oauth2Client.setCredentials(tokens);
      }
      resolve(oauth2Client);
    });
  });
}

function getRedirectUri(): string {
  const deployment = process.env.CONVEX_DEPLOYMENT;
  if (deployment?.includes("dev")) {
    return "http://localhost:3000/auth/google/callback";
  }
  return process.env.SITE_URL + "/auth/google/callback";
}

export async function fetchCalendarList(
  calendar: calendar_v3.Calendar,
): Promise<calendar_v3.Schema$CalendarListEntry[]> {
  return withRetry(async () => {
    const response = await calendar.calendarList.list();
    return response.data.items || [];
  }, "fetchCalendarList");
}

export async function fetchCalendarEvents(
  calendar: calendar_v3.Calendar,
  calendarId: string,
  timeMin: string,
  timeMax: string,
  syncToken?: string,
): Promise<{
  events: calendar_v3.Schema$Event[];
  nextSyncToken?: string;
}> {
  return withRetry(async () => {
    const response = await calendar.events.list({
      calendarId,
      timeMin,
      timeMax,
      syncToken,
      singleEvents: true,
      orderBy: "startTime",
    });

    return {
      events: response.data.items || [],
      nextSyncToken: response.data.nextSyncToken || undefined,
    };
  }, "fetchCalendarEvents");
}

export async function createGoogleEvent(
  calendar: calendar_v3.Calendar,
  calendarId: string,
  event: {
    summary: string;
    description?: string;
    startTime: number;
    endTime: number;
    attendees?: { email: string }[];
  },
): Promise<calendar_v3.Schema$Event> {
  return withRetry(async () => {
    const response = await calendar.events.insert({
      calendarId,
      requestBody: {
        summary: event.summary,
        description: event.description,
        start: {
          dateTime: new Date(event.startTime).toISOString(),
          timeZone: "UTC",
        },
        end: {
          dateTime: new Date(event.endTime).toISOString(),
          timeZone: "UTC",
        },
        attendees: event.attendees,
      },
    });
    return response.data;
  }, "createGoogleEvent");
}

export async function updateGoogleEvent(
  calendar: calendar_v3.Calendar,
  calendarId: string,
  eventId: string,
  event: {
    summary?: string;
    description?: string;
    startTime?: number;
    endTime?: number;
  },
): Promise<calendar_v3.Schema$Event> {
  const requestBody: calendar_v3.Schema$Event = {};

  if (event.summary) requestBody.summary = event.summary;
  if (event.description) requestBody.description = event.description;
  if (event.startTime) {
    requestBody.start = {
      dateTime: new Date(event.startTime).toISOString(),
      timeZone: "UTC",
    };
  }
  if (event.endTime) {
    requestBody.end = {
      dateTime: new Date(event.endTime).toISOString(),
      timeZone: "UTC",
    };
  }

  return withRetry(async () => {
    const response = await calendar.events.patch({
      calendarId,
      eventId,
      requestBody,
    });
    return response.data;
  }, "updateGoogleEvent");
}

export async function deleteGoogleEvent(
  calendar: calendar_v3.Calendar,
  calendarId: string,
  eventId: string,
): Promise<void> {
  return withRetry(async () => {
    await calendar.events.delete({
      calendarId,
      eventId,
    });
  }, "deleteGoogleEvent");
}

export async function revokeToken(oauth2Client: Auth.OAuth2Client): Promise<void> {
  const credentials = oauth2Client.credentials;
  if (credentials.access_token) {
    try {
      await fetch(`https://oauth2.googleapis.com/revoke?token=${credentials.access_token}`);
    } catch {}
  }
}
