
import type { AppNotification } from "../models/Notification";

let notifications: AppNotification[] = [];

export async function getNotifications(): Promise<AppNotification[]> {
  return [...notifications];
}

export async function addMissionRefusalNotification(
  missionId: string,
  missionReference: string,
  refusalReason: string,
): Promise<AppNotification> {
  const notification: AppNotification = {
    id: `${Date.now()}`,
    title: "Mission refusee",
    message: `La mission ${missionReference} a ete refusee. Motif : ${refusalReason}`,
    type: "mission_refused",
    missionId,
    missionReference,
    createdAt: new Date().toISOString(),
    isRead: false,
  };

  notifications = [notification, ...notifications];

  return notification;
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<void> {
  notifications = notifications.map((notification) =>
    notification.id === notificationId
      ? { ...notification, isRead: true }
      : notification,
  );
}
