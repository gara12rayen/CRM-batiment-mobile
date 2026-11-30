import { AccessGate } from "@/features/access/AccessGate";
import { DemandesRoute } from "@/features/demandes/views/DemandesRoute";

/** « Demandes » tab: requests for quotes (filters, « Prospects terrain », actions). */
export default function DemandesTabRoute() {
  return (
    <AccessGate permission="demandes.read">
      <DemandesRoute />
    </AccessGate>
  );
}
