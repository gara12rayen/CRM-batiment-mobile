import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RUBRIQUES } from "./rubriques.ts";

const par = (...noms: string[]) => RUBRIQUES.filter((r) => noms.includes(r.name));

describe("navigation", () => {
  it("chaque rubrique a une icône et un nom", () => {
    for (const r of RUBRIQUES) {
      assert.ok(r.icone && r.titre, r.name);
    }
    assert.equal(new Set(RUBRIQUES.map((r) => r.name)).size, RUBRIQUES.length);
  });
});

describe("menu groupé", () => {
  it("range les rubriques par métier et saute les groupes vides", async () => {
    const { parGroupe } = await import("./rubriques.ts");
    const chef = par("index", "chantiers", "planning", "sav", "validation", "profile");
    assert.deepEqual(
      parGroupe(chef).map((g) => [g.id, g.rubriques.map((r) => r.name)]),
      [
        ["accueil", ["index"]],
        ["chantier", ["chantiers", "planning", "validation"]],
        ["suivi", ["sav"]],
        ["compte", ["profile"]],
      ],
    );
  });

  it("chaque rubrique a un groupe connu", async () => {
    const { GROUPES } = await import("./rubriques.ts");
    const ids = new Set(GROUPES.map((g) => g.id));
    for (const r of RUBRIQUES) assert.ok(ids.has(r.groupe), r.name);
  });
});
