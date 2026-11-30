import { AccessGate } from "@/features/access/AccessGate";
import { ValidationChefView } from "@/features/validation-chantier/views/ValidationChefView";

export default function ValidationTabRoute() {
  return (
    <AccessGate permission="validation">
      <ValidationChefView />
    </AccessGate>
  );
}
