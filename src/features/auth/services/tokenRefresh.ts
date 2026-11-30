import axios from "axios";
import { env } from "@/core/config/env";
import { CLIENT_HEADERS } from "@/core/api/client-headers";
import type { SessionResponse } from "@/features/auth/models/auth.types";
import { getAccessToken, getRefreshToken, saveSession } from "@/features/auth/services/authStorage";

import { isTokenExpired } from "@/features/auth/services/jwt";

export { isTokenExpired };

/**
 * Silent renewal of the session (mobile): the short access token is replaced with the long
 * refresh token (POST /auth/refresh). The API gives a NEW refresh token each time (the old
 * one stops working), so two renewals must never run at the same time: one shared promise.
 *
 * - "ok"      : new tokens saved
 * - "expired" : no refresh token, or refused (expired after 60 days, account deactivated,
 *               password reset, logout elsewhere) -> back to the login screen
 * - "offline" : no answer / server error -> keep the session, try again later
 */
export type RefreshResult = "ok" | "expired" | "offline";

let enCours: Promise<RefreshResult> | null = null;

/** Raw axios (not apiClient): its interceptors would call this function again. */
const http = axios.create({
  baseURL: env.apiUrl,
  timeout: 15000,
  headers: { Accept: "application/json", "Content-Type": "application/json", ...CLIENT_HEADERS },
});

async function renouveler(): Promise<RefreshResult> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return "expired";
  try {
    const { data } = await http.post<SessionResponse>("/auth/refresh", { refreshToken });
    await saveSession(data);
    return "ok";
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const status = error.response.status;
      // 400 / 401 / 403: the refresh token is no longer valid
      if (status >= 400 && status < 500 && status !== 408 && status !== 429) return "expired";
    }
    return "offline";
  }
}

export function refreshSession(): Promise<RefreshResult> {
  if (!enCours) {
    enCours = renouveler().finally(() => {
      enCours = null;
    });
  }
  return enCours;
}

/**
 * Access token for a download done outside apiClient (File.downloadFileAsync, PDF…):
 * renewed first when it is about to expire, so the download is not refused with a 401.
 */
export async function getValidAccessToken(): Promise<string | null> {
  const token = await getAccessToken();
  if (token && isTokenExpired(token, 60) && (await getRefreshToken())) {
    if ((await refreshSession()) === "ok") return getAccessToken();
  }
  return token;
}
