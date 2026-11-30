import { apiRequest } from "@/core/api/api-client";
import { apiEndpoints } from "@/core/api/api-endpoints";
import type { Page } from "@/features/demandes/models/Demande";
import { titreFacture, type FactureListe } from "@/features/factures/models/Facture";
import { COMMANDE_STATUTS, type CommandeListItem } from "@/features/livraisons/models/Livraison";
import { formatDate, formatEuros, fullName } from "@/shared/utils/format";
import {
  COMMANDES_EN_ATTENTE,
  estDuMois,
  joursDeRetard,
  type CompteursValidations,
  type DashboardAdmin,
  type Indicateur,
  type LigneDetail,
} from "../models/DashboardAdmin";

export const getDashboardAdmin = () => apiRequest<DashboardAdmin>(apiEndpoints.dashboard);

export const getCompteursValidations = () =>
  apiRequest<CompteursValidations>(`${apiEndpoints.validations}/compteurs`);

const SANS_ECHEANCE = -100_000;

type DevisSigne = {
  id: number;
  reference: string;
  versionCourante: number;
  dateValidation: string | null;
  totalHT: number;
  client: { nom: string; prenom: string | null };
};

/** The API has no « signed this month » filter: last 100 signed quotes, kept if signed this month. */
async function lignesCa(): Promise<LigneDetail[]> {
  const page = await apiRequest<Page<DevisSigne>>(`${apiEndpoints.devis}?statuts=SIGNE&limit=100`);
  return page.data
    .filter((d) => estDuMois(d.dateValidation))
    .sort((a, b) => (b.dateValidation ?? "").localeCompare(a.dateValidation ?? ""))
    .map((d) => ({
      id: String(d.id),
      titre: `${d.reference} – v${d.versionCourante}`,
      sousTitre: `${fullName(d.client)} · signé le ${formatDate(d.dateValidation)}`,
      valeur: `${formatEuros(d.totalHT)} HT`,
      cible: { pathname: "/devis/[id]", id: d.id },
    }));
}

/** Sent invoices not paid yet (credit notes excluded), the most overdue first. */
async function lignesFactures(): Promise<LigneDetail[]> {
  const page = await apiRequest<Page<FactureListe>>(
    `${apiEndpoints.factures}?statuts=ENVOYEE&limit=100`,
  );
  return (
    page.data
      .filter((f) => f.typeFacture !== "AVOIR")
      .map((f) => ({ f, retard: joursDeRetard(f.dateEcheance) }))
      // Without a due date: last (a sentinel, not -Infinity: -Infinity - -Infinity is NaN)
      .sort((a, b) => (b.retard ?? SANS_ECHEANCE) - (a.retard ?? SANS_ECHEANCE))
      .map(({ f, retard }) => ({
        id: String(f.id),
        titre: titreFacture(f),
        sousTitre: [
          f.devis ? fullName(f.devis.client) : null,
          retard === null
            ? "sans échéance"
            : retard > 0
              ? `échue depuis ${retard} j`
              : `échéance le ${formatDate(f.dateEcheance)}`,
        ]
          .filter(Boolean)
          .join(" · "),
        valeur: formatEuros(f.montantTTC),
        alerte: retard !== null && retard > 0,
        cible: { pathname: "/factures/[id]", id: f.id },
      }))
  );
}

async function lignesCommandes(): Promise<LigneDetail[]> {
  const page = await apiRequest<Page<CommandeListItem>>(
    `${apiEndpoints.commandesFournisseur}?statuts=${COMMANDES_EN_ATTENTE.join(",")}&limit=100`,
  );
  return page.data.map((c) => {
    const retard = joursDeRetard(c.dateLivraisonPrevue);
    return {
      id: String(c.id),
      titre: `${c.reference} · ${c.fournisseur.nom}`,
      sousTitre: [
        COMMANDE_STATUTS[c.statutLivraison]?.label ?? c.statutLivraison,
        c.chantier?.reference,
        c.dateLivraisonPrevue ? `livraison prévue le ${formatDate(c.dateLivraisonPrevue)}` : null,
      ]
        .filter(Boolean)
        .join(" · "),
      alerte: retard !== null && retard > 0,
    };
  });
}

function lignesConversion(d: DashboardAdmin): LigneDetail[] {
  const p = `sur ${d.periodeJours} jours`;
  return [
    { id: "envoyes", titre: "Devis envoyés", sousTitre: p, valeur: String(d.devis.envoyes) },
    {
      id: "acceptes",
      titre: "Devis acceptés ou signés",
      sousTitre: p,
      valeur: String(d.devis.acceptes),
    },
    { id: "refuses", titre: "Devis refusés", sousTitre: p, valeur: String(d.devis.refuses) },
  ];
}

function lignesChantiers(d: DashboardAdmin): LigneDetail[] {
  return d.chantiersEnRetard.liste.map((c) => ({
    id: String(c.id),
    titre: `${c.reference} · ${c.client.nom}`,
    sousTitre: `Fin prévue le ${formatDate(c.dateFin)} · retard ${c.joursRetard} j`,
    alerte: true,
    cible: { pathname: "/chantiers/[id]", id: c.id },
  }));
}

/** Lines of an indicator. Conversion and late job sites come from GET /dashboard itself. */
export async function detailIndicateur(indicateur: Indicateur): Promise<LigneDetail[]> {
  switch (indicateur) {
    case "ca":
      return lignesCa();
    case "factures":
      return lignesFactures();
    case "commandes":
      return lignesCommandes();
    case "conversion":
      return lignesConversion(await getDashboardAdmin());
    case "chantiers":
      return lignesChantiers(await getDashboardAdmin());
  }
}
