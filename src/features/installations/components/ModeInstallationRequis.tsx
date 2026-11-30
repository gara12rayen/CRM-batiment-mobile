import type { ReactNode } from "react";
import { useAccess } from "@/features/access/AccessProvider";
import { PlaceholderView } from "@/shared/components/PlaceholderView";
import { installationsVisibles } from "../models/Installation";

/** « Installations déléguées » only for « Régie » or « Les deux » companies (company settings). */
export function ModeInstallationRequis({ children }: { children: ReactNode }) {
  const { user } = useAccess();
  if (!installationsVisibles(user?.company?.modeInstallation)) {
    return (
      <PlaceholderView
        title="Installations déléguées"
        description="Votre entreprise fait la pose elle-même : ce suivi est réservé aux modes « Régie » et « Les deux » (paramètres de l’entreprise, sur le site web)."
      />
    );
  }
  return <>{children}</>;
}
