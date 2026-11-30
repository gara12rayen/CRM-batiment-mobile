import axios, { type AxiosRequestConfig } from "axios";
import { env } from "@/core/config/env";
import { CLIENT_HEADERS } from "@/core/api/client-headers";
import { secureStorage } from "@/core/storage/secure-storage";
import {
  clearSession,
  getRefreshToken,
  setSessionMessage,
} from "@/features/auth/services/authStorage";
import { notifySessionExpired } from "@/features/auth/services/sessionEvents";
import { isTokenExpired, refreshSession } from "@/features/auth/services/tokenRefresh";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    /** Business code of the API (e.g. CLIENT_EXISTANT), when it sends one */
    public readonly code?: string,
    /** Extra data of the error (e.g. the possible duplicates) */
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const SESSION_EXPIRED_MESSAGE = "Votre session a expiré. Reconnectez-vous pour continuer.";
const NETWORK_MESSAGE = "Impossible de contacter le serveur. Vérifiez votre connexion.";

/** Routes that never trigger a silent renewal (they handle their own 401). */
const AUTH_SANS_RENOUVELLEMENT = [
  "/auth/login",
  "/auth/refresh",
  "/auth/logout",
  "/auth/change-password",
  "/auth/forgot-password",
  "/auth/verify-reset-code",
  "/auth/reset-password",
];
const estRouteAuth = (url?: string) =>
  !!url && AUTH_SANS_RENOUVELLEMENT.some((r) => url.startsWith(r));

type ConfigRejouable = AxiosRequestConfig & { _rejoue?: boolean };

export const apiClient = axios.create({
  baseURL: env.apiUrl,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...CLIENT_HEADERS,
  },
});

/** Session over for good: tokens cleared, message for the login screen, redirection. */
async function finDeSession() {
  setSessionMessage(SESSION_EXPIRED_MESSAGE);
  await clearSession();
  notifySessionExpired();
}

apiClient.interceptors.request.use(async (config) => {
  let token = await secureStorage.getItem("accessToken");

  // Renew BEFORE sending when the token is about to expire (saves a 401 round trip)
  if (
    token &&
    !estRouteAuth(config.url) &&
    isTokenExpired(token, 60) &&
    (await getRefreshToken())
  ) {
    const resultat = await refreshSession();
    if (resultat === "ok") token = await secureStorage.getItem("accessToken");
  }

  // A header already set by the caller (e.g. passwordChangeToken) is kept
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = ["Bearer", token].join(" ");
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        const config = error.config as ConfigRejouable | undefined;

        if (error.response.status === 401) {
          // Logged-in request refused: one silent renewal, then the same request again
          if (config && !config._rejoue && !estRouteAuth(config.url) && (await getRefreshToken())) {
            const resultat = await refreshSession();
            if (resultat === "ok") {
              config._rejoue = true;
              const token = await secureStorage.getItem("accessToken");
              config.headers = { ...config.headers, Authorization: `Bearer ${token}` };
              return apiClient(config);
            }
            if (resultat === "offline") {
              return Promise.reject(new ApiError(NETWORK_MESSAGE, 0));
            }
            await finDeSession();
            return Promise.reject(new ApiError(SESSION_EXPIRED_MESSAGE, 401));
          }

          if (!estRouteAuth(config?.url)) {
            await finDeSession();
          } else {
            void clearSession();
            notifySessionExpired();
          }
        }

        const responseMessage = error.response.data?.message;
        const message = Array.isArray(responseMessage)
          ? responseMessage.join(" ")
          : typeof responseMessage === "string"
            ? responseMessage
            : `La requête API a échoué (${error.response.status}).`;

        const data = error.response.data as { code?: unknown; details?: unknown } | undefined;
        return Promise.reject(
          new ApiError(
            message,
            error.response.status,
            typeof data?.code === "string" ? data.code : undefined,
            data?.details,
          ),
        );
      }

      if (error.request) {
        return Promise.reject(new ApiError(NETWORK_MESSAGE, 0));
      }
    }

    return Promise.reject(error);
  },
);

/** Message to show to the user for any error. */
export function getErrorMessage(
  error: unknown,
  fallback = "Une erreur est survenue. Veuillez réessayer.",
): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

/** GET returning the data directly. */
export async function apiRequest<T>(url: string): Promise<T> {
  const response = await apiClient.get<T>(url);
  return response.data;
}
