
import type { Mission, MissionStatus } from "../models/Mission";

// Données temporaires pour tester les missions
let missions: Mission[] = [
  {
    id: "1",
    reference: "MIS-2026-0001",
    clientName: "Société Atlas",
    clientPhone: "0600000000",
    chantierAddress: "Avenue Hassan II",
    city: "Casablanca",
    articles: [
      {
        id: "1",
        name: "Climatiseur",
        quantity: 2,
        description: "Installation de deux climatiseurs",
      },
      {
        id: "2",
        name: "Unité de ventilation",
        quantity: 1,
      },
    ],
    desiredStartDate: "2026-11-20",
    desiredEndDate: "2026-11-22",
    status: "proposed",
  },
  {
    id: "2",
    reference: "MIS-2026-0002",
    clientName: "Société Bâtir",
    chantierAddress: "Quartier industriel",
    city: "Marrakech",
    articles: [
      {
        id: "3",
        name: "Installation électrique",
        quantity: 1,
      },
    ],
    desiredStartDate: "2026-11-25",
    desiredEndDate: "2026-11-27",
    status: "accepted",
  },
];

// Récupérer toutes les missions
export async function getMissions(): Promise<Mission[]> {
  return missions.map((mission) => ({ ...mission }));
}

// Recuperer une mission par son identifiant
export async function getMissionById(
  missionId: string
): Promise<Mission | undefined> {
  const mission = missions.find(
    (item) => item.id === missionId
  );

  return mission ? { ...mission } : undefined;
}


// Accepter ou refuser une mission
export async function updateMissionStatus(
  missionId: string,
  status: MissionStatus,
  refusalReason?: string
): Promise<Mission[]> {
  const missionIndex = missions.findIndex(
    (mission) => mission.id === missionId
  );

  if (missionIndex === -1) {
    throw new Error("Mission introuvable.");
  }

  if (missions[missionIndex].status !== "proposed") {
    throw new Error("Cette mission a déjà été traitée.");
  }

  if (status === "refused" && !refusalReason?.trim()) {
    throw new Error("Le motif de refus est obligatoire.");
  }

  missions[missionIndex] = {
    ...missions[missionIndex],
    status,
    refusalReason:
      status === "refused" ? refusalReason?.trim() : undefined,
  };

  return getMissions();
}
