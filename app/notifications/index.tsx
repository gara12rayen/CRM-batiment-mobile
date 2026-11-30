import { AccessGate } from "@/features/access/AccessGate";
import { NotificationsView } from "@/features/notifications/views/NotificationsView";

export default function NotificationsRoute() {
  return (
    <AccessGate permission="mobile.use">
      <NotificationsView />
    </AccessGate>
  );
}
