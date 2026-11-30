import { Platform } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import * as Sharing from "expo-sharing";
import { apiClient, ApiError } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import { env } from "@/core/config/env";
import { getValidAccessToken } from "@/features/auth/services/tokenRefresh";
import { AutorisationRefuseeError } from "@/shared/permissions/autorisation";

/**
 * Everything about media in ONE file (photos, PDF, files of the API, GPS position).
 * Packages: expo-image-picker, expo-image-manipulator, expo-document-picker, expo-file-system,
 * expo-location, expo-sharing.
 * Every photo (gallery or camera) is compressed under 500 Ko before it is used (partie 1).
 * The voice recorder (expo-audio) is in useEnregistreurVocal.ts, the player in LecteurAudio.tsx.
 */

/** A local file ready to be sent in a multipart request. */
export type FichierLocal = { uri: string; nom: string; type: string; taille?: number | null };

/** Part of a FormData for React Native (uri + name + type); a Blob on the web. */
export async function partieFormData(f: FichierLocal): Promise<Blob | { uri: string; name: string; type: string }> {
  if (Platform.OS === "web") return (await fetch(f.uri)).blob();
  return { uri: f.uri, name: f.nom, type: f.type };
}

// ── Photos ────────────────────────────────────────────────────────────────

/** Size limit of a photo sent by the app (partie 1: « réduction du poids automatique »). */
export const TAILLE_MAX_PHOTO = 500_000;

/** Longest side then JPEG quality, tried in this order until the photo is small enough. */
const PALIERS: { cote: number; qualite: number }[] = [
  { cote: 1600, qualite: 0.7 },
  { cote: 1600, qualite: 0.5 },
  { cote: 1280, qualite: 0.5 },
  { cote: 1024, qualite: 0.45 },
];

async function tailleFichier(uri: string): Promise<number | null> {
  try {
    if (Platform.OS === "web") return (await (await fetch(uri)).blob()).size;
    return new File(uri).size ?? null;
  } catch {
    return null;
  }
}

/**
 * Photo under 500 Ko (JPEG): resized (longest side) and recompressed step by step.
 * A photo already small enough is kept as it is. The last step is kept even if still
 * a bit bigger (very detailed photo): the API accepts up to UPLOAD_MAX_MB.
 */
export async function compresserPhoto(
  photo: FichierLocal & { largeur?: number; hauteur?: number },
  maxOctets = TAILLE_MAX_PHOTO,
): Promise<FichierLocal> {
  const taille = photo.taille ?? (await tailleFichier(photo.uri));
  if (taille !== null && taille <= maxOctets) return { uri: photo.uri, nom: photo.nom, type: photo.type, taille };

  const paysage = (photo.largeur ?? 1) >= (photo.hauteur ?? 0);
  const nom = photo.nom.replace(/\.[^.]+$/, "") + ".jpg";
  let resultat: FichierLocal = { uri: photo.uri, nom: photo.nom, type: photo.type, taille };
  for (const { cote, qualite } of PALIERS) {
    const contexte = ImageManipulator.manipulate(photo.uri);
    const plusGrand = Math.max(photo.largeur ?? 0, photo.hauteur ?? 0);
    if (!plusGrand || plusGrand > cote) contexte.resize(paysage ? { width: cote } : { height: cote });
    const image = await contexte.renderAsync();
    const sortie = await image.saveAsync({ compress: qualite, format: SaveFormat.JPEG });
    const t = await tailleFichier(sortie.uri);
    resultat = { uri: sortie.uri, nom, type: "image/jpeg", taille: t };
    if (t !== null && t <= maxOctets) break;
  }
  return resultat;
}

const versFichier = (a: ImagePicker.ImagePickerAsset, i: number) =>
  compresserPhoto({
    uri: a.uri,
    nom: a.fileName ?? `photo-${Date.now()}-${i + 1}.jpg`,
    type: a.mimeType ?? "image/jpeg",
    taille: a.fileSize ?? null,
    largeur: a.width,
    hauteur: a.height,
  });

/** Photos from the gallery (max photos). Empty list if the user cancels. */
export async function choisirPhotos(max: number): Promise<FichierLocal[]> {
  if (max <= 0) return [];
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new AutorisationRefuseeError("photos");
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: max > 1,
    selectionLimit: max,
    quality: 0.7,
  });
  if (res.canceled) return [];
  return Promise.all(res.assets.slice(0, max).map(versFichier));
}

/**
 * One photo taken with the camera (null if cancelled).
 * `recadrer`: the system crop screen opens after the shot (document scan: keep only the page).
 */
export async function prendrePhoto(options: { recadrer?: boolean } = {}): Promise<FichierLocal | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) throw new AutorisationRefuseeError("camera");
  const res = await ImagePicker.launchCameraAsync({
    mediaTypes: ["images"],
    quality: 0.8,
    allowsEditing: options.recadrer ?? false,
  });
  if (res.canceled || !res.assets.length) return null;
  return versFichier(res.assets[0], 0);
}

// ── PDF ───────────────────────────────────────────────────────────────────

/** A PDF from the phone (plan…). null if cancelled. */
export async function choisirPdf(): Promise<FichierLocal | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: "application/pdf", copyToCacheDirectory: true, multiple: false });
  if (res.canceled || !res.assets.length) return null;
  const a = res.assets[0];
  return { uri: a.uri, nom: a.name, type: a.mimeType ?? "application/pdf", taille: a.size ?? null };
}

// ── Files stored by the API (GET /fichiers/:id/contenu, needs the token) ──

const cache = new Map<number, string>();

/**
 * Downloads a file of the API once (with the token), then gives a local address to show the
 * photo or play the voice note. Web: an object URL.
 */
export async function telechargerFichier(id: number, nom: string): Promise<string> {
  const deja = cache.get(id);
  if (deja) return deja;
  const url = `${apiEndpoints.fichiers}/${id}/contenu`;

  if (Platform.OS === "web") {
    const { data } = await apiClient.get<Blob>(url, { responseType: "blob" });
    const local = URL.createObjectURL(data);
    cache.set(id, local);
    return local;
  }

  if (!env.apiUrl) throw new ApiError("Adresse de l’API non configurée (EXPO_PUBLIC_API_URL).", 0);
  const token = await getValidAccessToken();
  const propre = nom.replace(/[^\w.-]+/g, "_") || "fichier";
  const destination = new File(Paths.cache, `api-${id}-${propre}`);
  if (!destination.exists) {
    await File.downloadFileAsync(`${env.apiUrl}${url}`, destination, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).catch(() => {
      throw new ApiError("Impossible de télécharger le fichier. Vérifiez votre connexion.", 0);
    });
  }
  cache.set(id, destination.uri);
  return destination.uri;
}

/**
 * A PDF generated by the API (quote, PV…: the route needs the token). Always downloaded again
 * (the latest version), then the system viewer / share sheet; a new tab on the web.
 */
export async function ouvrirPdfApi(chemin: string, nom: string, titre: string): Promise<void> {
  if (Platform.OS === "web") {
    const { data } = await apiClient.get<Blob>(chemin, { responseType: "blob" });
    const url = URL.createObjectURL(data);
    window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return;
  }
  if (!env.apiUrl) throw new ApiError("Adresse de l’API non configurée (EXPO_PUBLIC_API_URL).", 0);
  const token = await getValidAccessToken();
  const destination = new File(Paths.cache, `${nom.replace(/[^\w.-]+/g, "_") || "document"}.pdf`);
  if (destination.exists) destination.delete();
  const fichier = await File.downloadFileAsync(`${env.apiUrl}${chemin}`, destination, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  }).catch(() => {
    throw new ApiError("Impossible de télécharger le PDF. Vérifiez votre connexion.", 0);
  });
  if (!(await Sharing.isAvailableAsync())) {
    throw new ApiError("Ce téléphone ne permet pas d’ouvrir le PDF.", 0);
  }
  await Sharing.shareAsync(fichier.uri, {
    mimeType: "application/pdf",
    UTI: "com.adobe.pdf",
    dialogTitle: titre,
  });
}

/** Opens a file of the API (PDF scan, photo…): system viewer / share sheet; new tab on the web. */
export async function ouvrirFichierApi(f: { id: number; nom: string; mime: string }): Promise<void> {
  const uri = await telechargerFichier(f.id, f.nom);
  if (Platform.OS === "web") {
    window.open(uri, "_blank");
    return;
  }
  if (!(await Sharing.isAvailableAsync())) throw new ApiError("Ce téléphone ne permet pas d’ouvrir ce fichier.", 0);
  await Sharing.shareAsync(uri, { mimeType: f.mime, dialogTitle: f.nom });
}

// ── GPS position (optional) ───────────────────────────────────────────────

/** Current position, or null if refused / unavailable (never blocks the action). */
export async function positionActuelle(): Promise<{ latitude: number; longitude: number } | null> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return null;
    const pos = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000)),
    ]);
    return pos ? { latitude: pos.coords.latitude, longitude: pos.coords.longitude } : null;
  } catch {
    return null;
  }
}
