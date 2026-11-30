import { Platform } from "react-native";
import { File } from "expo-file-system";
import * as Print from "expo-print";
import type { FichierLocal } from "@/shared/media/media.service";

/** Pages of a scan: enough for a signed quote, small enough for the upload limit (10 Mo). */
export const MAX_PAGES = 10;

/** One A4 page per photo, the photo fitted inside the margins. */
export function htmlPages(images: string[]): string {
  const pages = images
    .map((src, i) => `<div class="page"><img src="${src}" alt="Page ${i + 1}" /></div>`)
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8" /><style>
@page { size: A4; margin: 8mm; }
html, body { margin: 0; padding: 0; }
.page { width: 100%; height: 277mm; display: flex; align-items: center; justify-content: center; page-break-after: always; }
.page:last-child { page-break-after: auto; }
img { max-width: 100%; max-height: 100%; object-fit: contain; }
</style></head><body>${pages}</body></html>`;
}

async function enDataUrl(f: FichierLocal): Promise<string> {
  return `data:${f.type || "image/jpeg"};base64,${await new File(f.uri).base64()}`;
}

/**
 * Pages (photos already cropped and under 500 Ko) → ONE PDF file (expo-print), ready for a
 * multipart upload. Phone only: the web cannot write a PDF file this way.
 */
export async function assemblerPdf(pages: FichierLocal[], nom: string): Promise<FichierLocal> {
  if (Platform.OS === "web") throw new Error("Le scan en PDF se fait sur le téléphone.");
  if (!pages.length) throw new Error("Ajoutez au moins une page.");
  const images = await Promise.all(pages.map(enDataUrl));
  const { uri } = await Print.printToFileAsync({ html: htmlPages(images) });
  const fichier = new File(uri);
  return { uri, nom, type: "application/pdf", taille: fichier.size ?? null };
}
