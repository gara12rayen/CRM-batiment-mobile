import type { MenuId } from "@/features/access/access.types";
import type { NomIcone } from "./Icone";

/**
 * Sections of the app, in menu order. The role decides which ones show (profile.tabs).
 * `name` is the tab route in app/(tabs); the 4 first visible ones are the bottom shortcuts.
 */
export type Groupe = "accueil" | "commercial" | "chantier" | "suivi" | "compte";

export type Rubrique = {
  name: string;
  titre: string;
  menu: MenuId;
  href: string;
  icone: NomIcone;
  groupe: Groupe;
};

/** Groups of the left menu, in order (one neutral look for all: icon on a light grey tile). */
export const GROUPES: {
  id: Groupe;
  titre: string | null;
  teinte: "neutre" | "bleu";
}[] = [
  { id: "accueil", titre: null, teinte: "neutre" },
  { id: "commercial", titre: "Commercial", teinte: "neutre" },
  { id: "chantier", titre: "Chantier", teinte: "neutre" },
  { id: "suivi", titre: "Suivi", teinte: "neutre" },
  { id: "compte", titre: "Compte", teinte: "neutre" },
];

export const RUBRIQUES: Rubrique[] = [
  {
    name: "index",
    titre: "Accueil",
    menu: "home",
    href: "/(tabs)",
    icone: "home",
    groupe: "accueil",
  },
  {
    name: "prospects",
    titre: "Demandes",
    menu: "demandes",
    href: "/(tabs)/prospects",
    icone: "chatbubbles",
    groupe: "commercial",
  },
  {
    name: "devis",
    titre: "Devis",
    menu: "devis",
    href: "/(tabs)/devis",
    icone: "document-text",
    groupe: "commercial",
  },
  {
    name: "clients",
    titre: "Clients",
    menu: "clients",
    href: "/(tabs)/clients",
    icone: "people",
    groupe: "commercial",
  },
  {
    name: "catalogue",
    titre: "Catalogue",
    menu: "catalogue",
    href: "/(tabs)/catalogue",
    icone: "grid",
    groupe: "commercial",
  },
  {
    name: "chantiers",
    titre: "Chantiers",
    menu: "chantiers",
    href: "/(tabs)/chantiers",
    icone: "construct",
    groupe: "chantier",
  },
  {
    name: "planning",
    titre: "Planning",
    menu: "planning",
    href: "/(tabs)/planning",
    icone: "calendar",
    groupe: "chantier",
  },
  {
    name: "validation",
    titre: "Validation",
    menu: "validation",
    href: "/(tabs)/validation",
    icone: "checkmark-done",
    groupe: "chantier",
  },
  {
    name: "heures",
    titre: "Heures",
    menu: "heures",
    href: "/(tabs)/heures",
    icone: "time",
    groupe: "chantier",
  },
  {
    name: "photos",
    titre: "Photos",
    menu: "photos",
    href: "/(tabs)/photos",
    icone: "images",
    groupe: "chantier",
  },
  {
    name: "factures",
    titre: "Factures",
    menu: "factures",
    href: "/(tabs)/factures",
    icone: "receipt",
    groupe: "suivi",
  },
  { name: "sav", titre: "SAV", menu: "sav", href: "/(tabs)/sav", icone: "build", groupe: "suivi" },
  {
    name: "profile",
    titre: "Profil",
    menu: "profile",
    href: "/(tabs)/profile",
    icone: "person-circle",
    groupe: "compte",
  },
];

/** Visible sections sorted into their groups (empty groups left out), for the left menu. */
export function parGroupe(visibles: Rubrique[]) {
  return GROUPES.map((g) => ({
    ...g,
    rubriques: visibles.filter((r) => r.groupe === g.id),
  })).filter((g) => g.rubriques.length > 0);
}
