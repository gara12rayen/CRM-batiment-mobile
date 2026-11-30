import { useCallback, useEffect, useState } from "react";

import { getChantiers } from "../services/chantiersService";
import type { Chantier } from "../models/Chantier";

export function useChantiers() {
  const [chantiers, setChantiers] = useState<Chantier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadChantiers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getChantiers();
      setChantiers(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les chantiers.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadChantiers();
  }, [loadChantiers]);

  return {
    chantiers,
    loading,
    error,
    refresh: loadChantiers,
  };
}
