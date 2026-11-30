import { useCallback, useEffect, useState } from "react";

import { getChantierById } from "../services/chantiersService";
import type { ChantierDetail } from "../models/Chantier";


export function useChantierDetail(id: number) {
  const [chantier, setChantier] = useState<ChantierDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadChantier = useCallback(async () => {
    if (!Number.isInteger(id) || id <= 0) {
      setError("Identifiant du chantier invalide.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = await getChantierById(id);
      setChantier(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger le chantier.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadChantier();
  }, [loadChantier]);

  return {
    chantier,
    loading,
    error,
    refresh: loadChantier,
  };
}
