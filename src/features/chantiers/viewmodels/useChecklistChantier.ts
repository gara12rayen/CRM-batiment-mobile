
import { useCallback, useState } from "react";

import { updateChecklistItem } from "../services/chantierProgressService";

export function useChecklistChantier(
  refresh: () => Promise<void>,
) {
  const [updatingItemId, setUpdatingItemId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleItem = useCallback(
    async (tacheId: number, itemId: number, fait: boolean) => {
      setError(null);

      try {
        setUpdatingItemId(itemId);

        await updateChecklistItem(tacheId, itemId, !fait);

        await refresh();
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de mettre à jour la checklist.",
        );
      } finally {
        setUpdatingItemId(null);
      }
    },
    [refresh],
  );

  return {
    updatingItemId,
    error,
    toggleItem,
  };
}
