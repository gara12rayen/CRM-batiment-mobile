
import { useCallback, useState } from "react";

import { updateTaskProgress } from "../services/chantierProgressService";

export type TaskStatus =
  | "A_FAIRE"
  | "EN_COURS"
  | "BLOQUEE"
  | "TERMINEE";

type UpdateTaskParams = {
  tacheId: number;
  statut: TaskStatus;
  avancement: number;
  commentaire?: string | null;
};

export function useTaskProgress(refresh: () => Promise<void>) {
  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const updateTask = useCallback(
    async ({
      tacheId,
      statut,
      avancement,
      commentaire,
    }: UpdateTaskParams) => {
      if (avancement < 0 || avancement > 100) {
        setError("L'avancement doit être entre 0 et 100.");
        return;
      }

      try {
        setUpdatingTaskId(tacheId);
        setError(null);
        setSuccess(null);

        await updateTaskProgress(tacheId, {
          statut,
          avancement,
          commentaire,
        });

        await refresh();

        setSuccess("Tâche mise à jour avec succès.");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de mettre à jour la tâche.",
        );
      } finally {
        setUpdatingTaskId(null);
      }
    },
    [refresh],
  );

  return {
    updatingTaskId,
    error,
    success,
    updateTask,
  };
}
