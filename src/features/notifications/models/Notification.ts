import type { Permission } from "@/features/access/access.types";

/** Notification as returned by GET /notifications (only the user's own). */
export type AppNotification = {
  id: number;
  type: string;
  niveau: "INFO" | "SUCCES" | "ALERTE";
  titre: string;
  message: string;
  /** Route of the WEB app (e.g. « /devis/42 ») — translated for the phone by `cibleMobile` */
  lien: string | null;
  lueAt: string | null;
  createdAt: string;
};

export type PageNotifications = {
  data: AppNotification[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

export const estLue = (n: AppNotification) => n.lueAt !== null;

/** Colour of the small dot / left border, by level. */
export const NIVEAU_COULEUR: Record<string, string> = {
  INFO: "#2563EB",
  SUCCES: "#15803D",
  ALERTE: "#D97706",
};

/** Mobile screen to open: a route of this app + its parameters. */
export type CibleMobile = {
  pathname: string;
  params?: Record<string, string>;
};

type Regle = {
  motif: RegExp;
  permission: Permission;
  cible: (m: RegExpMatchArray, query: URLSearchParams) => CibleMobile;
};

/**
 * Web link → mobile screen. Only screens that exist in the app; the others (orders,
 * visits, subcontractors, demo requests…) answer null: « à ouvrir sur la version web ».
 * The permission is checked too: a link outside the role opens nothing.
 */
const REGLES: Regle[] = [
  {
    motif: /^\/devis\/(\d+)$/,
    permission: "devis.read",
    cible: (m) => ({ pathname: "/devis/[id]", params: { id: m[1] } }),
  },
  {
    motif: /^\/(?:portail\/)?chantiers\/(\d+)$/,
    permission: "chantiers.read",
    cible: (m, q) => ({
      pathname: "/chantiers/[id]",
      params: { id: m[1], ...(q.get("onglet") ? { onglet: q.get("onglet") as string } : {}) },
    }),
  },
  {
    motif: /^\/clients\/(\d+)$/,
    permission: "clients.read",
    cible: (m) => ({ pathname: "/clients/[id]", params: { id: m[1] } }),
  },
  {
    motif: /^\/demandes(?:\/(\d+))?$/,
    permission: "demandes.read",
    cible: (m) =>
      m[1]
        ? { pathname: "/prospects/[id]", params: { id: m[1] } }
        : { pathname: "/(tabs)/prospects" },
  },
  {
    motif: /^\/assistant\/prospects\/\d+$/,
    permission: "demandes.read",
    cible: () => ({ pathname: "/(tabs)/prospects" }),
  },
  {
    motif: /^\/sav(?:\/\d+)?$/,
    permission: "sav.read",
    cible: () => ({ pathname: "/(tabs)/sav" }),
  },
  {
    motif: /^\/factures(?:\/(\d+))?$/,
    permission: "factures.read",
    cible: (m) =>
      m[1]
        ? { pathname: "/factures/[id]", params: { id: m[1] } }
        : { pathname: "/(tabs)/factures" },
  },
  {
    motif: /^\/portail\/heures$/,
    permission: "heures",
    cible: () => ({ pathname: "/(tabs)/heures" }),
  },
  {
    motif: /^\/portail\/rapports$/,
    permission: "photos",
    cible: () => ({ pathname: "/(tabs)/photos" }),
  },
  {
    motif: /^\/pointages$/,
    permission: "validation",
    cible: () => ({ pathname: "/(tabs)/validation" }),
  },
];

export function cibleMobile(
  lien: string | null | undefined,
  has: (p: Permission) => boolean,
): CibleMobile | null {
  if (!lien) return null;
  const [chemin, query = ""] = lien.trim().split("?");
  const params = new URLSearchParams(query);
  for (const regle of REGLES) {
    const m = chemin.replace(/\/+$/, "").match(regle.motif);
    if (m) return has(regle.permission) ? regle.cible(m, params) : null;
  }
  return null;
}

/** What opens a notification: its web link, or its type when the API gives no link. */
export type LienNotification = { lien: string | null; type?: string | null };

/**
 * Delegated installations have no web page (no link): the type opens « Mes missions » for the
 * installer, « Installations déléguées » for the office.
 */
function cibleParType(
  type: string | null | undefined,
  role: string | undefined,
): CibleMobile | null {
  if (!type?.startsWith("INSTALLATION_")) return null;
  if (role === "SOUS_TRAITANT") return { pathname: "/missions" };
  if (role === "ADMIN" || role === "ASSISTANTE") return { pathname: "/installations" };
  return null;
}

/** Screen of a notification: its link first, then its type. */
export function cibleNotification(
  n: LienNotification,
  has: (p: Permission) => boolean,
  role: string | undefined,
): CibleMobile | null {
  return cibleMobile(n.lien, has) ?? cibleParType(n.type, role);
}

/** « il y a 5 min », « hier à 14:05 », « 12/11/2026 ». */
export function dateRelative(iso: string, maintenant = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const minutes = Math.floor((maintenant.getTime() - d.getTime()) / 60000);
  if (minutes < 1) return "à l’instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const heure = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const jour = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const ecartJours = Math.round((jour(maintenant) - jour(d)) / 86400000);
  if (ecartJours === 0) return `aujourd’hui à ${heure}`;
  if (ecartJours === 1) return `hier à ${heure}`;
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}
