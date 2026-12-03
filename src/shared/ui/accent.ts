import { usePathname } from "expo-router";
import { colors } from "@/core/theme/colors";
import type { NomIcone } from "./Icone";
import { rubriqueDeChemin, type Part } from "./chemins";

export type Accent = { fort: string; texte: string; doux: string };

export const accentDe = (part: Part): Accent => colors.rubrique[part];

/** Accent colour of the screen on display (buttons, titles): blue sales, purple job site, green follow-up. */
export function useAccent(): Accent & { icone: NomIcone; part: Part } {
  const r = rubriqueDeChemin(usePathname() ?? "");
  return { ...accentDe(r.part), icone: r.icone, part: r.part };
}
