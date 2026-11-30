import { AccessGate } from "@/features/access/AccessGate";
import { PlanningView } from "@/features/planning/views/PlanningView";

export default function PlanningTabRoute() {
  return (
    <AccessGate permission="planning">
      <PlanningView />
    </AccessGate>
  );
}
