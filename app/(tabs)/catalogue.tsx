import { AccessGate } from "@/features/access/AccessGate";
import { CatalogueGuard } from "@/features/catalogue/views/CatalogueGuard";
import { CatalogueView } from "@/features/catalogue/views/CatalogueView";

/** « Catalogue » tab: consultation (prestations, matériaux), prices hidden by the API when needed. */
export default function CatalogueTabRoute() {
  return (
    <AccessGate permission="catalogue.read">
      <CatalogueGuard>
        <CatalogueView />
      </CatalogueGuard>
    </AccessGate>
  );
}
