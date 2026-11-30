import { AccessGate } from "@/features/access/AccessGate";
import { UtilisateursView } from "@/features/utilisateurs/views/UtilisateursView";

export default function UtilisateursRoute() {
  return (
    <AccessGate permission="users.manage">
      <UtilisateursView />
    </AccessGate>
  );
}
