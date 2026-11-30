import { apiRequest } from "@/core/api/api-client";
import { secureStorage } from "@/core/storage/secure-storage";
import type { User } from "../models/User";

export type LoginCredentials = {
  email: string;
  password: string;
};

export type SessionResponse = {
  accessToken: string;
  refreshToken?: string;
  refreshExpiresAt?: string;
  user: User;
};

export type PasswordChangeRequiredResponse = {
  mustChangePassword: true;
  passwordChangeToken: string;
  message: string;
};

export type LoginResponse =
  | SessionResponse
  | PasswordChangeRequiredResponse;

export async function login(
  credentials: LoginCredentials,
): Promise<LoginResponse> {
  const response = await apiRequest<LoginResponse>("auth/login", {
    method: "POST",
    headers: {
      "X-Client": "mobile",
    },
    body: JSON.stringify(credentials),
  });

  if ("mustChangePassword" in response) {
    return response;
  }

  await secureStorage.setItem("accessToken", response.accessToken);

  if (response.refreshToken) {
    await secureStorage.setItem("refreshToken", response.refreshToken);
  }

  await secureStorage.setItem("currentUser", JSON.stringify(response.user));

  return response;
}
