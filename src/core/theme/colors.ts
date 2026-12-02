/**
 * BATILIA palette (maquette « clair et doux »): light grey ground, white cards, night-blue text,
 * bright blue for the main action, amber only for what is still to do, red only for late / urgent.
 * Keys are kept from the first theme, so every screen follows the new values.
 */
export const colors = {
  brand: {
    900: "#1E3A8A",
    800: "#1D4ED8",
    700: "#2563EB",
    500: "#3B82F6",
    100: "#EAF1FE",
  },

  background: {
    DEFAULT: "#F4F6FA",
    soft: "#F8FAFC",
    dark: "#07111F",
    darkSoft: "#0B1626",
  },

  surface: {
    DEFAULT: "#FFFFFF",
    muted: "#EEF2F6",
    dark: "#111827",
    darkMuted: "#162235",
  },

  text: {
    DEFAULT: "#0F172A",
    muted: "#556070",
    dark: "#E5EDF7",
    darkMuted: "#94A3B8",
  },

  border: {
    DEFAULT: "#E2E8F0",
    strong: "#CBD5E1",
    dark: "#293548",
  },

  /** « À faire »: solid amber with night-blue text; soft amber with brown text */
  ambre: {
    DEFAULT: "#F59E0B",
    doux: "#FEF3C7",
    texte: "#92400E",
  },

  /**
   * One soft tint per subject on the dashboards (pale background + darker number):
   * money green, quotes blue, to-do amber, late red, field purple.
   */
  teintes: {
    vert: { fond: "#E8F7EE", texte: "#15803D" },
    bleu: { fond: "#EAF1FE", texte: "#1D4ED8" },
    ambre: { fond: "#FEF3C7", texte: "#92400E" },
    rouge: { fond: "#FEE2E2", texte: "#B91C1C" },
    violet: { fond: "#F1ECFE", texte: "#6D28D9" },
    neutre: { fond: "#FFFFFF", texte: "#0F172A" },
  },

  status: {
    success: "#15803D",
    successSoft: "#DCFCE7",
    warning: "#B45309",
    error: "#DC2626",
    errorSoft: "#FEE2E2",
    errorText: "#B91C1C",
    info: "#2563EB",
  },

  white: "#FFFFFF",
  black: "#000000",
} as const;
