import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cibleMobile, cibleNotification, dateRelative } from "./Notification.ts";

const tout = () => true;
const rien = () => false;

describe("cibleMobile — lien web → écran mobile", () => {
  it("ouvre le détail d’un devis", () => {
    assert.deepEqual(cibleMobile("/devis/42", tout), {
      pathname: "/devis/[id]",
      params: { id: "42" },
    });
  });

  it("ouvre un chantier, y compris depuis le portail, et garde l’onglet", () => {
    assert.deepEqual(cibleMobile("/chantiers/7?onglet=photos", tout), {
      pathname: "/chantiers/[id]",
      params: { id: "7", onglet: "photos" },
    });
    assert.deepEqual(cibleMobile("/portail/chantiers/3", tout), {
      pathname: "/chantiers/[id]",
      params: { id: "3" },
    });
  });

  it("ouvre la liste SAV (pas de fiche ticket sur mobile)", () => {
    assert.deepEqual(cibleMobile("/sav/5", tout), { pathname: "/(tabs)/sav" });
  });

  it("envoie vers la liste quand l’écran de détail n’existe pas", () => {
    assert.deepEqual(cibleMobile("/sav", tout), { pathname: "/(tabs)/sav" });
    assert.deepEqual(cibleMobile("/demandes", tout), { pathname: "/(tabs)/prospects" });
    assert.deepEqual(cibleMobile("/assistant/prospects/9", tout), {
      pathname: "/(tabs)/prospects",
    });
  });

  it("n’ouvre rien hors du périmètre du rôle", () => {
    assert.equal(cibleMobile("/devis/42", rien), null);
    assert.equal(
      cibleMobile("/devis/42", (p) => p !== "devis.read"),
      null,
    );
  });

  it("n’ouvre rien pour les écrans seulement web ou un lien vide", () => {
    assert.equal(cibleMobile("/commandes/12", tout), null);
    assert.equal(cibleMobile("/visites/3", tout), null);
    assert.equal(cibleMobile("/demandes-demo/1", tout), null);
    assert.equal(cibleMobile(null, tout), null);
    assert.equal(cibleMobile("", tout), null);
  });
});

describe("dateRelative", () => {
  const maintenant = new Date(2026, 10, 30, 15, 0);
  it("formate selon l’ancienneté", () => {
    assert.equal(
      dateRelative(new Date(2026, 10, 30, 14, 59, 40).toISOString(), maintenant),
      "à l’instant",
    );
    assert.equal(
      dateRelative(new Date(2026, 10, 30, 14, 45).toISOString(), maintenant),
      "il y a 15 min",
    );
    assert.equal(
      dateRelative(new Date(2026, 10, 30, 9, 5).toISOString(), maintenant),
      "aujourd’hui à 09:05",
    );
    assert.equal(
      dateRelative(new Date(2026, 10, 29, 18, 30).toISOString(), maintenant),
      "hier à 18:30",
    );
    assert.equal(
      dateRelative(new Date(2026, 10, 12, 8, 0).toISOString(), maintenant),
      "12/11/2026",
    );
    assert.equal(dateRelative("pas une date", maintenant), "");
  });
});

describe("cibleMobile — onglets terrain et factures", () => {
  it("ouvre la facture, les heures à valider et les heures du sous-traitant", () => {
    assert.deepEqual(cibleMobile("/factures/12", tout), {
      pathname: "/factures/[id]",
      params: { id: "12" },
    });
    assert.deepEqual(cibleMobile("/factures", tout), { pathname: "/(tabs)/factures" });
    assert.deepEqual(cibleMobile("/pointages", tout), { pathname: "/(tabs)/validation" });
    assert.equal(cibleMobile("/pointages", rien), null);
    assert.deepEqual(cibleMobile("/portail/heures", tout), { pathname: "/(tabs)/heures" });
  });
});

describe("cibleNotification — installations sans lien web", () => {
  const n = { lien: null, type: "INSTALLATION_PROPOSEE" };
  it("ouvre « Mes missions » pour l’installateur et le suivi pour le bureau", () => {
    assert.deepEqual(cibleNotification(n, tout, "SOUS_TRAITANT"), { pathname: "/missions" });
    assert.deepEqual(cibleNotification(n, tout, "ADMIN"), { pathname: "/installations" });
    assert.equal(cibleNotification(n, tout, "TECHNICO"), null);
  });
  it("garde le lien quand il existe", () => {
    assert.deepEqual(cibleNotification({ lien: "/devis/42", type: "DEVIS_SIGNE" }, tout, "ADMIN"), {
      pathname: "/devis/[id]",
      params: { id: "42" },
    });
    assert.equal(cibleNotification({ lien: null, type: "AUTRE" }, tout, "ADMIN"), null);
  });
});
