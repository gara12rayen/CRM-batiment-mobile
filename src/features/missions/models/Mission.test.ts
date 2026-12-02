import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { actionsMission, etapeSuivante, messageDateProposee, resumePlanning } from "./Mission.ts";

const base = { dateSouhaitee: null, dateConfirmee: null, pvAVerifier: false };
const fmt = (d: string) => d.slice(0, 10);

describe("missions de l’installateur", () => {
  it("répondre seulement à une mission proposée", () => {
    assert.equal(actionsMission({ ...base, etape: "INSTALLATEUR_PROPOSE" }).repondre, true);
    assert.equal(actionsMission({ ...base, etape: "MISSION_ACCEPTEE" }).repondre, false);
  });

  it("confirmer la date du bureau tant qu’elle n’est pas la date confirmée", () => {
    const m = {
      ...base,
      etape: "MISSION_ACCEPTEE" as const,
      dateSouhaitee: "2026-12-03T00:00:00.000Z",
    };
    assert.equal(actionsMission(m).confirmerDate, true);
    assert.equal(
      actionsMission({ ...m, dateConfirmee: "2026-12-03T00:00:00.000Z" }).confirmerDate,
      false,
    );
    assert.equal(actionsMission({ ...m, etape: "POSE" }).confirmerDate, false);
    assert.equal(actionsMission({ ...base, etape: "LIVRAISON" }).confirmerDate, false);
    assert.equal(actionsMission({ ...base, etape: "LIVRAISON" }).proposerDate, true);
  });

  it("étapes : livraison → pose → finitions, puis le PV (géré par le bureau)", () => {
    assert.equal(etapeSuivante("LIVRAISON"), "POSE");
    assert.equal(etapeSuivante("POSE"), "FINITIONS");
    assert.equal(etapeSuivante("FINITIONS"), null);
    assert.equal(actionsMission({ ...base, etape: "FINITIONS" }).infoPv, true);
    assert.equal(actionsMission({ ...base, etape: "TERMINEE" }).infoPv, true);
    assert.equal(actionsMission({ ...base, etape: "POSE" }).infoPv, false);
    assert.equal(actionsMission({ ...base, etape: "MISSION_ACCEPTEE" }).photos, false);
  });

  it("résume le planning", () => {
    assert.match(
      resumePlanning(
        { dateSouhaitee: "2026-12-03", dateProposee: "2026-12-05", dateConfirmee: null },
        fmt,
      ),
      /2026-12-05 attend/,
    );
    assert.match(
      resumePlanning(
        { dateSouhaitee: "2026-12-03", dateProposee: null, dateConfirmee: "2026-12-03" },
        fmt,
      ),
      /confirmée le 2026-12-03/,
    );
    assert.match(
      resumePlanning({ dateSouhaitee: "2026-12-03", dateProposee: null, dateConfirmee: null }, fmt),
      /souhaite le 2026-12-03/,
    );
    assert.match(
      resumePlanning({ dateSouhaitee: null, dateProposee: null, dateConfirmee: null }, fmt),
      /Aucune date/,
    );
  });

  it("refuse une date proposée vide, invalide ou passée", () => {
    assert.equal(messageDateProposee(undefined, "2026-11-30"), "Date invalide (JJ/MM/AAAA).");
    assert.equal(messageDateProposee(null, "2026-11-30"), "Indiquez une date.");
    assert.equal(
      messageDateProposee("2026-11-29", "2026-11-30"),
      "La date ne peut pas être passée.",
    );
    assert.equal(messageDateProposee("2026-11-30", "2026-11-30"), null);
  });
});
