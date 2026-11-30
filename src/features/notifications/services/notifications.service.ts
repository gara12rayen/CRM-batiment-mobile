import { apiClient } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import type { PageNotifications } from "../models/Notification";

const e = apiEndpoints.notifications;

export async function listerNotifications(page = 1, limit = 30): Promise<PageNotifications> {
  const { data } = await apiClient.get<PageNotifications>(e.liste, { params: { page, limit } });
  return data;
}

export async function compterNonLues(): Promise<number> {
  const { data } = await apiClient.get<{ nonLues: number }>(e.compteur);
  return data.nonLues;
}

/** Answers the new unread count. */
export async function marquerLue(id: number): Promise<number> {
  const { data } = await apiClient.post<{ nonLues: number }>(e.lue(id));
  return data.nonLues;
}

/**
 * Several at once: the API reads one by one, so one call per notification.
 * Answers the ids that failed (the others are read).
 */
export async function marquerPlusieursLues(ids: number[]): Promise<number[]> {
  const resultats = await Promise.allSettled(ids.map((id) => apiClient.post(e.lue(id))));
  return ids.filter((_, i) => resultats[i].status === "rejected");
}

export async function toutMarquerLu(): Promise<void> {
  await apiClient.post(e.toutLire);
}
