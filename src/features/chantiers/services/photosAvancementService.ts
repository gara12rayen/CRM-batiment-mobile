import { apiRequest } from "@/core/api/api-client";
import type { ImagePickerAsset } from "expo-image-picker";

export type MomentPhoto = "AVANT" | "APRES";

type UploadPhotosParams = {
  tacheId: number;
  moment: MomentPhoto;
  photos: ImagePickerAsset[];
  date?: string;
  checklistItemId?: number;
  commentaire?: string;
};

export async function uploadAvancementPhotos({
  tacheId,
  moment,
  photos,
  date,
  checklistItemId,
  commentaire,
}: UploadPhotosParams): Promise<unknown> {
  const formData = new FormData();

  formData.append("tacheId", String(tacheId));
  formData.append("moment", moment);

  if (date) {
    formData.append("date", date);
  }

  if (checklistItemId !== undefined) {
    formData.append("checklistItemId", String(checklistItemId));
  }

  if (commentaire?.trim()) {
    formData.append("commentaire", commentaire.trim());
  }

  photos.forEach((photo, index) => {
    formData.append(
      "photos",
      {
        uri: photo.uri,
        name: photo.fileName ?? `photo-${index + 1}.jpg`,
        type: photo.mimeType ?? "image/jpeg",
      } as unknown as Blob,
    );
  });

  return apiRequest<unknown>("portail/sous-traitant/photos", {
    method: "POST",
    body: formData,
  });
}