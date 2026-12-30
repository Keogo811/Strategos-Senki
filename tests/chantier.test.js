import test from "node:test";
import assert from "node:assert/strict";
import { CARTES } from "../cartes/index.js";
import { batirSeul } from "../ia/chantier.js";
import { armees, assecher, planterCamps } from "../moteur/armees.js";
import { creerBataille } from "../moteur/bataille.js";
import { TROUSSES, travailDe } from "../moteur/ouvrages.js";
import { creerRelief } from "../moteur/relief.js";
import { Partie } from "../jeu/partie.js";

const relief = creerRelief(CARTES.plaine), places = planterCamps(relief);
const neuve = () => creerBataille({ relief, unites: assecher(armees({ io: "rome", ia: "carthage" }), relief, places), places, graine: 3 });
const partie = (travail) => { const p = new Partie(neuve(), { penser: () => ({ ordres: new Map() }) }); p.chantier = { trousse: TROUSSES.campagne, travail, reste: travail, type: null }; return p; };

test("on bâtit tant qu'il reste du travail, et défaire rend le temps", () => {
  const p = partie(6);
  assert.ok(p.batir("palissade", [[500, 400], [500, 452]]), "deux tronçons coûtent six heures");
  assert.equal(p.chantier.reste, 0);
  assert.equal(p.batir("lys", [[520, 300]]), false);
  assert.match(p.empechement("lys", [[520, 300]]), /manque/);
  assert.ok(p.defaire(p.etat.ouvrages.find((o) => o.lot)));
  assert.equal(p.chantier.reste, 6); assert.equal(p.etat.ouvrages.length, 0);
});

test("on ne bâtit pas chez l'ennemi, ni après le début", () => {
  const p = partie(30);
  assert.match(p.empechement("lys", [[1300, 500]]), /zone/);
  p.phase = "plan";
  assert.equal(p.batir("lys", [[400, 500]]), false);
});

test("Ia bâtit chez elle, sans dépasser son temps", () => {
  for (const sort of [0.1, 0.5, 0.9]) for (const travail of [12, 36]) {
    const e = neuve(), fait = batirSeul(e, "ia", travail, sort);
    assert.ok(fait > 0 && fait <= travail, `${sort} ${travail} ${fait}`);
    assert.ok(e.ouvrages.every((o) => o.camp === "ia" && o.x > 700));
    assert.ok(new Set(e.ouvrages.map((o) => o.id)).size === e.ouvrages.length);
  }
  assert.equal(travailDe("palissade", [[0, 0], [52, 0]]), 6);
});

test("le menu pour bâtir se range : à la demande, quand on place une troupe, ou sans temps", async () => {
  globalThis.document ??= { getElementById: () => null };
  const { estPlie, plier } = await import("../jeu/chantier.js");
  const p = partie(24);
  assert.equal(estPlie(p), false);
  p.selection.add(p.etat.unites[0].id);
  assert.equal(estPlie(p), true, "une troupe choisie : on voit la carte");
  p.selection.clear();
  assert.equal(estPlie(p), true, "et il ne revient pas tout seul");
  p.selection.add(p.etat.unites[0].id); plier(p);
  assert.equal(estPlie(p), false); assert.equal(p.selection.size, 0);
  p.chantier.type = "fosse"; plier(p);
  assert.equal(p.chantier.type, null, "rangé, on ne bâtit plus par erreur");
  const vide = partie(24); vide.chantier.reste = 0.5;
  assert.equal(estPlie(vide), true);
});
