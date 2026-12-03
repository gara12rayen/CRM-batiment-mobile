/**
 * Professional client: the SIRET (14 digits) fills the company name, address and VAT number,
 * from the State's public directory (recherche-entreprises.api.gouv.fr, free, no key).
 */
export type EntrepriseTrouvee = {
  siret: string;
  siren: string;
  raisonSociale: string;
  adresse: string | null;
  tvaIntracom: string;
  /** false: the company or this establishment is closed */
  active: boolean;
};

/** Keeps the digits only (« 732 829 320 00074 » → « 73282932000074 »). */
export const chiffres = (texte: string) => texte.replace(/\D/g, "");

/** Luhn check of a SIRET (La Poste, SIREN 356000000, has its own rule). */
export function siretValide(siret: string): boolean {
  if (!/^\d{14}$/.test(siret)) return false;
  if (siret.startsWith("356000000")) {
    return [...siret].reduce((s, c) => s + Number(c), 0) % 5 === 0;
  }
  let somme = 0;
  for (let i = 0; i < 14; i += 1) {
    let n = Number(siret[13 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    somme += n;
  }
  return somme % 10 === 0;
}

/** French intra-EU VAT number from the SIREN: FR + key + SIREN, key = (12 + 3 × (SIREN mod 97)) mod 97. */
export function tvaDepuisSiren(siren: string): string {
  const cle = (12 + 3 * (Number(siren) % 97)) % 97;
  return `FR${String(cle).padStart(2, "0")}${siren}`;
}

type Etablissement = { siret?: string; adresse?: string | null; etat_administratif?: string };
type Resultat = {
  siren?: string;
  nom_complet?: string;
  nom_raison_sociale?: string | null;
  etat_administratif?: string;
  siege?: Etablissement;
  matching_etablissements?: Etablissement[];
};

/** Reads the directory answer for this SIRET (null when no company matches it). */
export function lireEntreprise(
  reponse: { results?: Resultat[] },
  siret: string,
): EntrepriseTrouvee | null {
  const r = reponse.results?.find((x) => x.siren && siret.startsWith(x.siren));
  if (!r?.siren) return null;
  const etab =
    r.matching_etablissements?.find((e) => e.siret === siret) ??
    (r.siege?.siret === siret ? r.siege : undefined);
  const raisonSociale = (r.nom_raison_sociale || r.nom_complet || "").trim();
  if (!raisonSociale) return null;
  return {
    siret,
    siren: r.siren,
    raisonSociale,
    adresse: (etab ?? r.siege)?.adresse?.trim() || null,
    tvaIntracom: tvaDepuisSiren(r.siren),
    active: r.etat_administratif !== "C" && (etab?.etat_administratif ?? "A") !== "F",
  };
}
