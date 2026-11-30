
export type NotificationType = "mission_refused" | "info";

export type AppNotification = {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  createdAt: string;
  isRead: boolean;
  missionId?: string;
  missionReference?: string;
};
