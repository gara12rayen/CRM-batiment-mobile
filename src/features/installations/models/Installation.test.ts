import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  actionsInstallation,
  ETAPES,
  indexEtape,
  installationsVisibles,
  type Etape,
} from "./Installation.ts";

const base = { dateProposee: null, pvAVerifier: false, sousTraitant: null };
const avecInstallateur = { id: 1, nom: "Pose Pro", telephone: null, userId: 9 };

describe("installations déléguées", () => {
  it("garde les 8 étapes de l’API dans l’ordre", () => {
    assert.equal(ETAPES.length, 8);
    assert.equal(indexEtape("DEVIS_SIGNE"), 0);
    assert.equal(indexEtape("CLOTUREE"), 7);
  });

  it("n’est visible que pour les entreprises en régie ou les deux", () => {
    assert.equal(installationsVisibles("REGIE"), true);
    assert.equal(installationsVisibles("LES_DEUX"), true);
    assert.equal(installationsVisibles("POSE"), false);
    assert.equal(installationsVisibles(null), false);
    assert.equal(installationsVisibles(undefined), false);
  });

  it("attribuer : seulement avant l’acceptation de la mission", () => {
    const oui: Etape[] = ["DEVIS_SIGNE", "INSTALLATEUR_PROPOSE"];
    for (const e of ETAPES.map((x) => x.cle)) {
      assert.equal(actionsInstallation({ ...base, etape: e }).attribuer, oui.includes(e), e);
    }
  });

  it("relancer : un installateur avec un compte, pas avant ni après la mission", () => {
    assert.equal(actionsInstallation({ ...base, etape: "POSE" }).relancer, false);
    assert.equal(
      actionsInstallation({ ...base, etape: "POSE", sousTraitant: avecInstallateur }).relancer,
      true,
    );
    assert.equal(
      actionsInstallation({ ...base, etape: "TERMINEE", sousTraitant: avecInstallateur }).relancer,
      false,
    );
    assert.equal(
      actionsInstallation({
        ...base,
        etape: "POSE",
        sousTraitant: { ...avecInstallateur, userId: null },
      }).relancer,
      false,
    );
  });

  it("date proposée, PV à vérifier et clôture suivent l’étape", () => {
    assert.equal(
      actionsInstallation({ ...base, etape: "LIVRAISON", dateProposee: "2026-12-01" }).accepterDate,
      true,
    );
    assert.equal(
      actionsInstallation({ ...base, etape: "POSE", dateProposee: "2026-12-01" }).accepterDate,
      false,
    );
    assert.equal(
      actionsInstallation({ ...base, etape: "FINITIONS", pvAVerifier: true }).verifierPv,
      true,
    );
    assert.equal(actionsInstallation({ ...base, etape: "FINITIONS" }).verifierPv, false);
    assert.equal(actionsInstallation({ ...base, etape: "TERMINEE" }).cloturer, true);
    assert.equal(actionsInstallation({ ...base, etape: "CLOTUREE" }).cloturer, false);
  });
});
