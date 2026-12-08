
import { apiRequest } from "@/core/api/api-client";

import type {
  Mission,
  MissionActionStatus,
  MissionArticle,
  MissionStatus,
} from "../models/Mission";

type BackendEtape =
  | "DEVIS_SIGNE"
  | "INSTALLATEUR_PROPOSE"
  | "MISSION_ACCEPTEE"
  | "LIVRAISON"
  | "POSE"
  | "FINITIONS"
  | "TERMINEE"
  | "CLOTUREE";

type BackendMission = {
  id: number;
  reference: string;
  etape: BackendEtape;

  dateSouhaitee: string | null;
  dateProposee: string | null;
  dateConfirmee: string | null;

  noteAttribution: string | null;

  chantier: {
    adresse: string;
    client: {
      prenom: string | null;
      nom: string | null;
      contactNom: string | null;
      telephone: string | null;
    };
  };

  devis: {
    lignes: {
      id: number;
      description: string;
      quantite: number;
      unite: string | null;
      prestation: {
        nom: string;
      } | null;
    }[];
  } | null;
};

type PaginatedResponse<T> = {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

function mapStatus(etape: BackendEtape): MissionStatus {
  switch (etape) {
    case "INSTALLATEUR_PROPOSE":
      return "proposed";

    case "MISSION_ACCEPTEE":
    case "LIVRAISON":
    case "POSE":
    case "FINITIONS":
      return "accepted";

    case "TERMINEE":
    case "CLOTUREE":
      return "completed";

    case "DEVIS_SIGNE":
      return "proposed";
  }
}

function mapArticle(
  article: BackendMission["devis"] extends infer D
    ? D extends { lignes: (infer L)[] }
      ? L
      : never
    : never,
): MissionArticle {
  return {
    id: article.id,
    name: article.prestation?.nom || article.description,
    quantity: article.quantite,
    description: article.description,
  };
}

function mapMission(item: BackendMission): Mission {
  const client = item.chantier.client;

  const clientName =
    client.contactNom?.trim() ||
    [client.prenom, client.nom]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    "Client";

  return {
    id: item.id,
    reference: item.reference,

    clientName,
    clientPhone: client.telephone ?? undefined,

    chantierAddress: item.chantier.adresse,

    articles: item.devis?.lignes.map(mapArticle) ?? [],

    desiredDate: item.dateSouhaitee ?? undefined,
    proposedDate: item.dateProposee ?? undefined,
    confirmedDate: item.dateConfirmee ?? undefined,

    status: mapStatus(item.etape),

    noteAttribution: item.noteAttribution ?? undefined,
  };
}

// Récupérer toutes les missions avec pagination.
export async function getMissions(): Promise<Mission[]> {
  const limit = 100;
  let page = 1;
  let totalPages = 1;

  const missions: Mission[] = [];

  do {
    const response = await apiRequest<
      PaginatedResponse<BackendMission>
    >(
      `installateur/missions?page=${page}&limit=${limit}`,
    );

    missions.push(...response.data.map(mapMission));

    totalPages = response.meta.totalPages;
    page += 1;
  } while (page <= totalPages);

  return missions;
}

// Récupérer une mission par son identifiant.
export async function getMissionById(
  missionId: number,
): Promise<Mission> {
  const response = await apiRequest<BackendMission>(
    `installateur/missions/${missionId}`,
  );

  return mapMission(response);
}

// Accepter ou refuser une mission.
export async function updateMissionStatus(
  missionId: number,
  status: MissionActionStatus,
  refusalReason?: string,
): Promise<Mission[]> {
  if (status === "accepted") {
    await apiRequest<BackendMission>(
      `installateur/missions/${missionId}/accepter`,
      {
        method: "POST",
      },
    );
  } else {
    const motif = refusalReason?.trim();

    if (!motif) {
      throw new Error("Le motif de refus est obligatoire.");
    }

    await apiRequest<{ id: number; etape: BackendEtape }>(
      `installateur/missions/${missionId}/refuser`,
      {
        method: "POST",
        body: JSON.stringify({ motif }),
      },
    );
  }

  // Synchroniser la liste après l'action.
  return getMissions();
}

// Confirmer la date souhaitée proposée par le bureau.
export async function confirmerDateMission(
  missionId: number,
): Promise<Mission> {
  const response = await apiRequest<BackendMission>(
    `installateur/missions/${missionId}/dates/confirmer`,
    {
      method: "POST",
    },
  );

  return mapMission(response);
}

// Proposer une autre date au bureau.
export async function proposerDateMission(
  missionId: number,
  date: string,
): Promise<Mission> {
  const response = await apiRequest<BackendMission>(
    `installateur/missions/${missionId}/dates/proposer`,
    {
      method: "POST",
      body: JSON.stringify({ date }),
    },
  );

  return mapMission(response);
}
