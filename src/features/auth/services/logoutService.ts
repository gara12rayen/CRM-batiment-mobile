import { apiClient } from "@/core/api/api-client";
import { clearSession, getRefreshToken } from "@/features/auth/services/authStorage";
import {
  desinscrireAppareil,
  lireJetonPush,
  oublierJetonPush,
} from "@/features/notifications/services/push.service";

/**
 * Logout of the phone, in this order:
 * 1. POST /auth/logout { refreshToken, jetonPush }: the long session is revoked on the server
 *    and this phone stops receiving the pushes of the account (works even if the access
 *    token has expired: public route)
 *    - no refresh token (old session): DELETE /mobile/appareils/:jeton instead
 * 2. tokens erased from the phone
 * The server call never blocks the logout (no network = logged out on the phone anyway).
 */
export async function logout(): Promise<void> {
  try {
    const [refreshToken, jetonPush] = await Promise.all([getRefreshToken(), lireJetonPush()]);
    if (refreshToken) {
      await apiClient.post(
        "/auth/logout",
        { refreshToken, ...(jetonPush ? { jetonPush } : {}) },
        { timeout: 5000 },
      );
    } else if (jetonPush) {
      await desinscrireAppareil();
    }
  } catch (error) {
    console.warn("Déconnexion : le serveur n’a pas été prévenu.", error);
  } finally {
    await oublierJetonPush();
    await clearSession();
  }
}
