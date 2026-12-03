import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { chiffres, lireEntreprise, siretValide, tvaDepuisSiren } from "./Entreprise.ts";

describe("client professionnel : SIRET", () => {
  it("garde seulement les chiffres", () => {
    assert.equal(chiffres("732 829 320 00074"), "73282932000074");
  });

  it("vérifie la clé du SIRET", () => {
    assert.equal(siretValide("73282932000074"), true);
    assert.equal(siretValide("73282932000075"), false);
    assert.equal(siretValide("7328293200007"), false);
    assert.equal(siretValide("35600000052135"), true); // La Poste : règle à part
  });

  it("calcule le numéro de TVA depuis le SIREN", () => {
    assert.equal(tvaDepuisSiren("732829320"), "FR44732829320");
    assert.equal(tvaDepuisSiren("443061841"), "FR64443061841");
  });

  it("lit la réponse de l'annuaire", () => {
    const reponse = {
      results: [
        {
          siren: "732829320",
          nom_complet: "ENTREPRISE TEST (SIGLE)",
          nom_raison_sociale: "ENTREPRISE TEST",
          etat_administratif: "A",
          siege: { siret: "73282932000074", adresse: "1 RUE DU TEST 75001 PARIS" },
          matching_etablissements: [
            {
              siret: "73282932000074",
              adresse: "1 RUE DU TEST 75001 PARIS",
              etat_administratif: "A",
            },
          ],
        },
      ],
    };
    assert.deepEqual(lireEntreprise(reponse, "73282932000074"), {
      siret: "73282932000074",
      siren: "732829320",
      raisonSociale: "ENTREPRISE TEST",
      adresse: "1 RUE DU TEST 75001 PARIS",
      tvaIntracom: "FR44732829320",
      active: true,
    });
  });

  it("prend l'adresse de l'établissement, signale un établissement fermé", () => {
    const reponse = {
      results: [
        {
          siren: "732829320",
          nom_complet: "ENTREPRISE TEST",
          siege: { siret: "73282932000074", adresse: "SIÈGE PARIS" },
          matching_etablissements: [
            { siret: "73282932000090", adresse: "AGENCE LYON", etat_administratif: "F" },
          ],
        },
      ],
    };
    const e = lireEntreprise(reponse, "73282932000090");
    assert.equal(e?.adresse, "AGENCE LYON");
    assert.equal(e?.active, false);
  });

  it("rien si aucune entreprise ne correspond", () => {
    assert.equal(lireEntreprise({ results: [] }, "73282932000074"), null);
    assert.equal(
      lireEntreprise({ results: [{ siren: "111111111", nom_complet: "AUTRE" }] }, "73282932000074"),
      null,
    );
  });
});
