import { ApiError, SESSION_EXPIRED_MESSAGE } from "@/core/api/api-client";
import type { SessionUser } from "@/features/auth/models/auth.types";
import { getCurrentUser } from "@/features/auth/services/authService";
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  getSessionUser,
  setSessionMessage,
  updateStoredUser,
} from "@/features/auth/services/authStorage";
import { isTokenExpired, refreshSession } from "@/features/auth/services/tokenRefresh";

type SessionCheckResult =
  | { authenticated: true; user: SessionUser; offline?: boolean }
  | { authenticated: false };

async function endSession(withMessage: boolean): Promise<SessionCheckResult> {
  if (withMessage) setSessionMessage(SESSION_EXPIRED_MESSAGE);
  await clearSession();
  return { authenticated: false };
}

/**
 * App start and return to the foreground: silent reconnection.
 * - access token still valid -> GET /auth/me (fresh rights)
 * - access token expired + refresh token -> POST /auth/refresh, then /auth/me
 * - no network -> the user stays logged in with the saved profile (reconnects later)
 * - refresh refused (60 days, account deactivated, password reset) -> login + message
 */
export async function restoreSession(): Promise<SessionCheckResult> {
  const token = await getAccessToken();
  const cachedUser = await getSessionUser();
  const hasRefresh = !!(await getRefreshToken());

  if (!cachedUser || (!token && !hasRefresh)) {
    return endSession(false);
  }

  if (!token || isTokenExpired(token, 60)) {
    if (!hasRefresh) return endSession(true);
    const result = await refreshSession();
    if (result === "offline") return { authenticated: true, user: cachedUser, offline: true };
    if (result === "expired") return endSession(true);
  }

  try {
    const user = await getCurrentUser();
    await updateStoredUser(user);
    return { authenticated: true, user };
  } catch (error) {
    // No network or server down: keep the session, nothing is lost
    if (error instanceof ApiError && (error.status === 0 || error.status >= 500)) {
      return { authenticated: true, user: cachedUser, offline: true };
    }
    // 401 already handled by the API client (renewal tried, session cleared if refused)
    if (error instanceof ApiError && error.status === 401) {
      return { authenticated: false };
    }
    return endSession(false);
  }
}
