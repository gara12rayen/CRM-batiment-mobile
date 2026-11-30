
import { env } from "@/core/config/env";
import { secureStorage } from "@/core/storage/secure-storage";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  endpoint: string,
  init?: RequestInit,
): Promise<T> {
  if (!env.apiUrl) {
    throw new Error(
      "EXPO_PUBLIC_API_URL n'est pas configurée.",
    );
  }

  // Préparer les en-têtes HTTP.
  const headers = new Headers(init?.headers);

  headers.set("Accept", "application/json");

  // Ajouter Content-Type uniquement pour les données JSON.
  if (
    init?.body &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  // Récupérer le token JWT.
  const token = await secureStorage.getItem("accessToken");

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // Construire correctement l'URL de l'API.
  const baseUrl = env.apiUrl.endsWith("/")
    ? env.apiUrl
    : `${env.apiUrl}/`;

  const cleanEndpoint = endpoint.replace(/^\/+/, "");

  const url = new URL(cleanEndpoint, baseUrl);

  // Envoyer la requête HTTP.
  const response = await fetch(url, {
    ...init,
    headers,
  });

  // Gérer les erreurs HTTP.
  if (!response.ok) {
    let message = `La requête API a échoué (${response.status}).`;

    try {
      const errorData = await response.json();

      if (typeof errorData.message === "string") {
        message = errorData.message;
      } else if (Array.isArray(errorData.message)) {
        message = errorData.message.join(", ");
      }
    } catch {
      // Garder le message HTTP par défaut.
    }

    throw new ApiError(message, response.status);
  }

  // Réponse sans contenu.
  if (response.status === 204) {
    return undefined as T;
  }

  // Retourner les données JSON.
  return (await response.json()) as T;
}
