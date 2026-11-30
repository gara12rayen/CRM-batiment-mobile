import { AccessGate } from "@/features/access/AccessGate";
import { HeuresView } from "@/features/heures/views/HeuresView";

export default function HeuresTabRoute() {
  return (
    <AccessGate permission="heures">
      <HeuresView />
    </AccessGate>
  );
}
