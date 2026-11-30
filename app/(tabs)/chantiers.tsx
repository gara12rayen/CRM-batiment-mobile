import { AccessGate } from "@/features/access/AccessGate";
import { useAccess } from "@/features/access/AccessProvider";
import { ChantiersSousTraitantListe } from "@/features/chantier-fiche/views/ChantiersSousTraitantListe";
import { ChantiersView } from "@/features/chantiers/views/ChantiersView";

/** « Chantiers » tab: list (the chef sees only his sites); the sous-traitant sees his own (portal, no price). */
export default function ChantiersTabRoute() {
  const { user } = useAccess();
  return (
    <AccessGate permission="chantiers.read">
      {user?.role === "SOUS_TRAITANT" ? <ChantiersSousTraitantListe /> : <ChantiersView />}
    </AccessGate>
  );
}
