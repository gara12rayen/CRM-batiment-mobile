import { lireEntreprise, type EntrepriseTrouvee } from "../models/Entreprise";

/** Public directory of French companies (State service, free, no key, CORS open). */
const ANNUAIRE = "https://recherche-entreprises.api.gouv.fr/search";
const DELAI_MS = 8000;

/**
 * Looks a SIRET up. null: no company with this number.
 * Throws an Error with a message for the user (no network, service busy…).
 */
export async function chercherParSiret(siret: string): Promise<EntrepriseTrouvee | null> {
  const ctrl = new AbortController();
  const minuteur = setTimeout(() => ctrl.abort(), DELAI_MS);
  try {
    const rep = await fetch(`${ANNUAIRE}?q=${siret}&page=1&per_page=1`, {
      headers: { Accept: "application/json" },
      signal: ctrl.signal,
    });
    if (rep.status === 429) {
      throw new Error("Le service de l’État est occupé. Réessayez dans quelques secondes.");
    }
    if (!rep.ok) throw new Error("Le service de l’État ne répond pas. Remplissez à la main.");
    return lireEntreprise(await rep.json(), siret);
  } catch (e) {
    if (e instanceof Error && e.name !== "AbortError" && e.message.startsWith("Le service"))
      throw e;
    throw new Error("Pas de réseau ou service indisponible : remplissez à la main.");
  } finally {
    clearTimeout(minuteur);
  }
}
