"use node";

import pkg from "googleapis";
const { google } = pkg;

export function generateOAuthUrl(state: string): string {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    getRedirectUri(),
  );

  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: [
      "https://www.googleapis.com/auth/calendar.readonly",
      "https://www.googleapis.com/auth/calendar.events",
    ],
    prompt: "consent",
    state,
  });
}

export async function exchangeCodeForTokens(code: string): Promise<{
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}> {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    getRedirectUri(),
  );

  const { tokens } = await oauth2Client.getToken(code);

  if (!tokens.access_token || !tokens.refresh_token) {
    throw new Error("Failed to get access token");
  }

  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: (tokens.expiry_date || Date.now() + 3600000) as number,
  };
}

export function isTokenValid(tokenExpiresAt: number): boolean {
  const bufferTime = 5 * 60 * 1000;
  return tokenExpiresAt > Date.now() + bufferTime;
}

function getRedirectUri(): string {
  const deployment = process.env.CONVEX_DEPLOYMENT;
  if (deployment?.includes("dev")) {
    return "http://localhost:3000/auth/google/callback";
  }
  return process.env.SITE_URL + "/auth/google/callback";
}
