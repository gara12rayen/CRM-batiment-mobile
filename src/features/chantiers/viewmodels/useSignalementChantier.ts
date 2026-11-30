
import { useCallback, useState } from "react";
import * as ImagePicker from "expo-image-picker";

import {
  createRapportChantier,
  type TypeSignalement,
} from "../services/rapportsChantierService";

import type { ImagePickerAsset } from "expo-image-picker";

export function useSignalementChantier(
  chantierId: number,
  tacheId?: number,
) {
  const [type, setType] = useState<TypeSignalement>("INCIDENT");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<ImagePickerAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const choisirPhotos = useCallback(async () => {
    try {
      setError(null);
      setSuccess(null);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: 10,
        quality: 0.8,
      });

      if (!result.canceled) {
        setPhotos(result.assets.slice(0, 10));
      }
    } catch {
      setError("Impossible de sélectionner les photos.");
    }
  }, []);

  const envoyerSignalement = useCallback(async () => {
    if (!description.trim()) {
      setError("Veuillez décrire le problème.");
      return;
    }

    if (photos.length > 10) {
      setError("Vous pouvez envoyer 10 photos maximum.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      await createRapportChantier({
        chantierId,
        tacheId,
        type,
        description,
        photos,
      });

      setSuccess("Signalement envoyé avec succès.");
      setDescription("");
      setPhotos([]);
      setType("INCIDENT");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'envoyer le signalement.",
      );
    } finally {
      setLoading(false);
    }
  }, [chantierId, tacheId, type, description, photos]);

  return {
    type,
    setType,
    description,
    setDescription,
    photos,
    loading,
    error,
    success,
    choisirPhotos,
    envoyerSignalement,
  };
}
