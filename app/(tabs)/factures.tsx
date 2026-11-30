import { AccessGate } from "@/features/access/AccessGate";
import { FacturesView } from "@/features/factures/views/FacturesView";

export default function FacturesTabRoute() {
  return (
    <AccessGate permission="factures.read">
      <FacturesView />
    </AccessGate>
  );
}
