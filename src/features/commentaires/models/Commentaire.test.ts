import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  dateCourte,
  erreurTexte,
  nomAuteur,
  TEXTE_MAX,
  trier,
  type Commentaire,
} from "./Commentaire.ts";

const c = (id: number, createdAt: string, auteur: Commentaire["auteur"] = null): Commentaire => ({
  id,
  texte: "x",
  createdAt,
  auteur,
});

describe("commentaires des tâches", () => {
  it("nomme l'auteur avec son rôle, « Moi » pour soi", () => {
    const a = { id: 3, nom: "Benali", prenom: "Karim", role: "CHEF_CHANTIER" };
    assert.equal(nomAuteur({ auteur: a }), "Karim Benali (chef)");
    assert.equal(nomAuteur({ auteur: a }, 3), "Moi");
    assert.equal(
      nomAuteur({ auteur: { ...a, role: "SOUS_TRAITANT" } }, 9),
      "Karim Benali (sous-traitant)",
    );
    assert.equal(nomAuteur({ auteur: null }), "Compte supprimé");
  });

  it("refuse un texte vide ou trop long", () => {
    assert.equal(erreurTexte("   "), "Écrivez un commentaire.");
    assert.equal(erreurTexte("a".repeat(TEXTE_MAX + 1)), `${TEXTE_MAX} caractères au maximum.`);
    assert.equal(erreurTexte("  Livraison décalée à jeudi  "), null);
  });

  it("garde le plus ancien en premier", () => {
    const l = trier([
      c(2, "2026-12-02T10:00:00Z"),
      c(1, "2026-12-01T08:00:00Z"),
      c(3, "2026-12-02T10:00:00Z"),
    ]);
    assert.deepEqual(
      l.map((x) => x.id),
      [1, 2, 3],
    );
  });

  it("affiche jour et heure", () => {
    const iso = new Date(2026, 11, 2, 9, 5).toISOString();
    assert.equal(dateCourte(iso), "02/12 à 09:05");
    assert.equal(dateCourte("pas une date"), "");
  });
});
