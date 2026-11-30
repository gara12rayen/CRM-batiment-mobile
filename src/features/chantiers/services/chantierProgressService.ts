
import { apiRequest } from "@/core/api/api-client";

type UpdateTaskProgressParams = {
  statut?: string;
  avancement?: number;
  commentaire?: string | null;
};

/**
 * Cocher ou décocher un élément de checklist.
 * Le Backend recalcule automatiquement l'avancement de la tâche.
 */
export async function updateChecklistItem(
  tacheId: number,
  itemId: number,
  fait: boolean,
): Promise<unknown> {
  return apiRequest<unknown>(
    `portail/sous-traitant/taches/${tacheId}/checklist/${itemId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ fait }),
    },
  );
}

/**
 * Mettre à jour l'avancement manuel d'une tâche.
 */
export async function updateTaskProgress(
  tacheId: number,
  data: UpdateTaskProgressParams,
): Promise<unknown> {
  return apiRequest<unknown>(
    `portail/sous-traitant/taches/${tacheId}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
  );
}
