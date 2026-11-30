
import { apiRequest } from "@/core/api/api-client";
import type { ImagePickerAsset } from "expo-image-picker";

export type TypeSignalement = "RESERVE" | "RETARD" | "INCIDENT";

type CreateRapportParams = {
  chantierId: number;
  tacheId?: number;
  type: TypeSignalement;
  description: string;
  avancement?: number;
  photos: ImagePickerAsset[];
};

export async function createRapportChantier({
  chantierId,
  tacheId,
  type,
  description,
  avancement,
  photos,
}: CreateRapportParams): Promise<unknown> {
  const formData = new FormData();

  formData.append("chantierId", String(chantierId));
  formData.append("contenu", `[${type}] ${description.trim()}`);

  if (tacheId !== undefined) {
    formData.append("tacheId", String(tacheId));
  }

  if (avancement !== undefined && tacheId !== undefined) {
    formData.append("avancement", String(avancement));
  }

  photos.forEach((photo, index) => {
    formData.append(
      "photos",
      {
        uri: photo.uri,
        name: photo.fileName ?? `signalement-${index + 1}.jpg`,
        type: photo.mimeType ?? "image/jpeg",
      } as unknown as Blob,
    );
  });

  return apiRequest<unknown>("portail/sous-traitant/rapports", {
    method: "POST",
    body: formData,
  });
}
