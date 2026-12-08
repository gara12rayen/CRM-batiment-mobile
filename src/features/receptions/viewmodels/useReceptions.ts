
import { useCallback, useEffect, useState } from "react";

import type {
  Commande,
  ReceptionInput,
} from "../models/Commande";

import {
  createReception,
  getCommandeById,
  getCommandes,
  uploadReceptionFile,
  type CommandeResume,
  type SelectedReceptionFile,
} from "../services/receptionsService";

export function useReceptions() {
  const [commandes, setCommandes] = useState<CommandeResume[]>([]);
  const [commande, setCommande] = useState<Commande | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCommandes = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getCommandes();
      setCommandes(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les commandes.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCommandeDetails = useCallback(async (commandeId: number) => {
    setLoading(true);
    setError(null);

    try {
      const result = await getCommandeById(commandeId);
      setCommande(result);
      return result;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger le détail de la commande.",
      );
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const enregistrerReception = useCallback(
    async (
      commandeId: number,
      reception: ReceptionInput,
      files: SelectedReceptionFile[] = [],
    ) => {
      setSaving(true);
      setError(null);

      try {
        const result = await createReception(commandeId, reception);

        for (const file of files) {
          await uploadReceptionFile(result.receptionId, file);
        }

        await loadCommandeDetails(commandeId);

        return result.receptionId;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible d'enregistrer la réception.",
        );
        return null;
      } finally {
        setSaving(false);
      }
    },
    [loadCommandeDetails],
  );

  const clearCommande = useCallback(() => {
    setCommande(null);
    setError(null);
  }, []);

  useEffect(() => {
    void loadCommandes();
  }, [loadCommandes]);

  return {
    commandes,
    commande,
    loading,
    saving,
    error,
    loadCommandes,
    loadCommandeDetails,
    enregistrerReception,
    clearCommande,
  };
}
