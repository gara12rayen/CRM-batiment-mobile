import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { couvreLeJour, joursSemaine, libelleJour, lundiDe, parJour } from "./Planning.ts";

describe("planning", () => {
  it("trouve le lundi de la semaine", () => {
    assert.equal(lundiDe("2026-12-02"), "2026-11-30"); // mercredi
    assert.equal(lundiDe("2026-11-30"), "2026-11-30"); // lundi
    assert.equal(lundiDe("2026-12-06"), "2026-11-30"); // dimanche
  });

  it("donne les 7 jours, même à cheval sur deux mois", () => {
    assert.deepEqual(joursSemaine("2026-11-30"), [
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ]);
  });

  it("une tâche couvre ses jours ; sans fin, un seul jour", () => {
    assert.equal(
      couvreLeJour("2026-12-01T00:00:00.000Z", "2026-12-03T00:00:00.000Z", "2026-12-02"),
      true,
    );
    assert.equal(
      couvreLeJour("2026-12-01T00:00:00.000Z", "2026-12-03T00:00:00.000Z", "2026-12-04"),
      false,
    );
    assert.equal(couvreLeJour("2026-12-01T00:00:00.000Z", null, "2026-12-01"), true);
    assert.equal(couvreLeJour("2026-12-01T00:00:00.000Z", null, "2026-12-02"), false);
  });

  it("range tâches et indisponibilités par jour", () => {
    const t = {
      id: 1,
      libelle: "Pose",
      statut: "A_FAIRE",
      avancement: 0,
      dateDebut: "2026-12-01T00:00:00.000Z",
      dateFin: "2026-12-02T00:00:00.000Z",
      chantier: { id: 1, reference: "CH-1", adresse: "", statut: "EN_COURS" },
      intervenants: [],
    };
    const i = {
      id: 9,
      dateDebut: "2026-12-02T00:00:00.000Z",
      dateFin: "2026-12-02T00:00:00.000Z",
      notes: null,
      sousTraitant: { id: 3, nom: "Pose Pro", userId: null },
    };
    const jours = parJour({ taches: [t], indisponibilites: [i] }, [
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
    ]);
    assert.deepEqual(
      jours.map((j) => [j.taches.length, j.indisponibles.length]),
      [
        [1, 0],
        [1, 1],
        [0, 0],
      ],
    );
  });

  it("nomme le jour", () => {
    assert.equal(libelleJour("2026-12-02"), "mercredi 02/12");
    assert.equal(libelleJour("2026-12-06"), "dimanche 06/12");
  });
});
