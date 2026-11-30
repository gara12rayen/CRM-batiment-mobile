
import { useCallback, useEffect, useState } from "react";

import {
  ajouterDisponibilite,
  getDisponibilites,
  supprimerDisponibilite,
} from "../services/planningService";

import type {
  Disponibilite,
  CreateDisponibiliteDto,
} from "../models/Disponibilite";

export function usePlanning() {
  const [disponibilites, setDisponibilites] = useState<Disponibilite[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDisponibilites = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getDisponibilites();
      setDisponibilites(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les disponibilités.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const addDisponibilite = useCallback(
    async (data: CreateDisponibiliteDto) => {
      try {
        setSaving(true);
        setError(null);

        await ajouterDisponibilite(data);
        await loadDisponibilites();

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible d'ajouter cette disponibilité.",
        );
        return false;
      } finally {
        setSaving(false);
      }
    },
    [loadDisponibilites],
  );

  const removeDisponibilite = useCallback(
    async (id: number) => {
      try {
        setError(null);

        await supprimerDisponibilite(id);
        await loadDisponibilites();

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de supprimer cette disponibilité.",
        );
        return false;
      }
    },
    [loadDisponibilites],
  );

  useEffect(() => {
    void loadDisponibilites();
  }, [loadDisponibilites]);

  return {
    disponibilites,
    loading,
    saving,
    error,
    refresh: loadDisponibilites,
    addDisponibilite,
    removeDisponibilite,
  };
}
