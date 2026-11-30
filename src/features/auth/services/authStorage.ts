import type { SessionResponse, SessionUser } from "@/features/auth/models/auth.types";
import { secureStorage } from "@/core/storage/secure-storage";
import { notifySessionChanged } from "@/features/auth/services/sessionEvents";

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_KEY = "sessionUser";
const PASSWORD_CHANGE_TOKEN_KEY = "passwordChangeToken";
const LAST_EMAIL_KEY = "lastEmail";

/**
 * Saves the session. The refresh token is replaced only when the API sends a new one
 * (login, password change, refresh): a plain user update never removes it.
 */
export async function saveSession(session: SessionResponse) {
  await Promise.all([
    secureStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken),
    secureStorage.setItem(USER_KEY, JSON.stringify(session.user)),
    session.refreshToken
      ? secureStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken)
      : Promise.resolve(),
    session.user?.email
      ? secureStorage.setItem(LAST_EMAIL_KEY, session.user.email)
      : Promise.resolve(),
    secureStorage.deleteItem(PASSWORD_CHANGE_TOKEN_KEY),
  ]);
  notifySessionChanged();
}

export async function getAccessToken() {
  return secureStorage.getItem(ACCESS_TOKEN_KEY);
}

export async function getRefreshToken() {
  return secureStorage.getItem(REFRESH_TOKEN_KEY);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const user = await secureStorage.getItem(USER_KEY);

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user) as SessionUser;
  } catch {
    await clearSession();
    return null;
  }
}

export async function updateStoredUser(user: SessionResponse["user"]) {
  await secureStorage.setItem(USER_KEY, JSON.stringify(user));
  notifySessionChanged();
}

export async function savePasswordChangeToken(token: string) {
  await secureStorage.setItem(PASSWORD_CHANGE_TOKEN_KEY, token);
}

export async function getPasswordChangeToken() {
  return secureStorage.getItem(PASSWORD_CHANGE_TOKEN_KEY);
}

export async function clearPasswordChangeToken() {
  await secureStorage.deleteItem(PASSWORD_CHANGE_TOKEN_KEY);
}

/** Email of the last account, kept after logout to prefill the login screen. */
export async function getLastEmail() {
  return secureStorage.getItem(LAST_EMAIL_KEY);
}

export async function clearSession() {
  await Promise.all([
    secureStorage.deleteItem(ACCESS_TOKEN_KEY),
    secureStorage.deleteItem(REFRESH_TOKEN_KEY),
    secureStorage.deleteItem(USER_KEY),
    clearPasswordChangeToken(),
  ]);
  notifySessionChanged();
}

// ── Message shown once on the login screen (session expired, revoked…) ──
let sessionMessage: string | null = null;

export function setSessionMessage(message: string) {
  sessionMessage = message;
}

export function consumeSessionMessage(): string | null {
  const message = sessionMessage;
  sessionMessage = null;
  return message;
}
