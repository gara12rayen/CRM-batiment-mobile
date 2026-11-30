
import { useCallback, useState } from "react";
import * as ImagePicker from "expo-image-picker";

import {
  uploadAvancementPhotos,
  type MomentPhoto,
} from "../services/photosAvancementService";

import type { ImagePickerAsset } from "expo-image-picker";

export function usePhotosAvancement(tacheId: number) {
  const [photos, setPhotos] = useState<ImagePickerAsset[]>([]);
  const [moment, setMoment] = useState<MomentPhoto>("AVANT");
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

  const envoyerPhotos = useCallback(async () => {
    if (photos.length === 0) {
      setError("Veuillez sélectionner au moins une photo.");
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

      await uploadAvancementPhotos({
        tacheId,
        moment,
        photos,
      });

      setSuccess("Photos envoyées avec succès.");
      setPhotos([]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'envoyer les photos.",
      );
    } finally {
      setLoading(false);
    }
  }, [tacheId, moment, photos]);

  return {
    photos,
    moment,
    setMoment,
    loading,
    error,
    success,
    choisirPhotos,
    envoyerPhotos,
  };
}
