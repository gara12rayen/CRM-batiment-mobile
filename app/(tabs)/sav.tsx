import { AccessGate } from "@/features/access/AccessGate";
import { SavListeView } from "@/features/sav-terrain/views/SavListeView";

/** « SAV » tab: tickets and « Nouveau ticket SAV » (chef: his sites; office: all). */
export default function SavTabRoute() {
  return (
    <AccessGate permission="sav.read">
      <SavListeView />
    </AccessGate>
  );
}
