import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { estErreurQr, lireQrBatiflow } from "./qrBatiflow.ts";

describe("lireQrBatiflow", () => {
  it("lit le QR d’un devis imprimé par l’API", () => {
    assert.deepEqual(lireQrBatiflow("BATIFLOW:DEV:12:1:7K3Q9P", "DEV"), {
      type: "DEV",
      id: 12,
      version: 1,
      code: "7K3Q9P",
      contenu: "BATIFLOW:DEV:12:1:7K3Q9P",
    });
  });

  it("lit le QR d’un PV et ignore les espaces autour", () => {
    assert.deepEqual(lireQrBatiflow("  BATIFLOW:PV:3:K7M2QX \n", "PV"), {
      type: "PV",
      id: 3,
      code: "K7M2QX",
      contenu: "BATIFLOW:PV:3:K7M2QX",
    });
  });

  it("refuse un QR vide ou étranger avec un message clair", () => {
    for (const [brut, code] of [
      ["", "VIDE"],
      [null, "VIDE"],
      ["https://exemple.fr", "PAS_BATIFLOW"],
      ["DEV-2026-0042 - v1", "PAS_BATIFLOW"],
    ] as const) {
      const r = lireQrBatiflow(brut, "DEV");
      assert.ok(estErreurQr(r));
      assert.equal(r.erreur, code);
      assert.ok(r.message.length > 10);
    }
  });

  it("signale un PV scanné à la place d’un devis (et l’inverse)", () => {
    const a = lireQrBatiflow("BATIFLOW:PV:3:K7M2QX", "DEV");
    assert.ok(estErreurQr(a) && a.erreur === "MAUVAIS_DOCUMENT");
    const b = lireQrBatiflow("BATIFLOW:DEV:12:1:7K3Q9P", "PV");
    assert.ok(estErreurQr(b) && b.erreur === "MAUVAIS_DOCUMENT");
  });

  it("refuse un QR abîmé (code trop court, minuscules, champ manquant)", () => {
    for (const brut of [
      "BATIFLOW:DEV:12:1:7K3",
      "BATIFLOW:DEV:12:1:7k3q9p",
      "BATIFLOW:DEV:12:7K3Q9P",
      "BATIFLOW:DEV:x:1:7K3Q9P",
    ]) {
      const r = lireQrBatiflow(brut, "DEV");
      assert.ok(estErreurQr(r) && r.erreur === "FORMAT", brut);
    }
  });
});
