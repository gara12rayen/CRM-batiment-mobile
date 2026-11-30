
export type PendingDevis = {
  id: string;
  reference: string;
  clientName: string;
  objet: string;
  version: number;
  status: "Envoyé";
};

export const pendingDevisList: PendingDevis[] = [
  {
    id: "123",
    reference: "DEV-2026-0001",
    clientName: "Société Atlas",
    objet: "Installation électrique",
    version: 2,
    status: "Envoyé",
  },
  {
    id: "124",
    reference: "DEV-2026-0002",
    clientName: "Société Bâtir",
    objet: "Maintenance climatisation",
    version: 1,
    status: "Envoyé",
  },
];

export function findPendingDevisByReference(
  reference: string
): PendingDevis | null {
  const normalizedReference = reference.trim().toUpperCase();

  return (
    pendingDevisList.find(
      (devis) => devis.reference === normalizedReference
    ) ?? null
  );
}
