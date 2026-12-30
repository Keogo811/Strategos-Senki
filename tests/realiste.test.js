import test from "node:test";
import assert from "node:assert/strict";
import { estimer, PartieRealiste, REGARD } from "../jeu/realiste.js";
import { creerIa } from "../ia/regles.js";
import { CARTES } from "../cartes/index.js";
import { armees, planterCamps } from "../moteur/armees.js";
import { creerBataille } from "../moteur/bataille.js";
import { creerRelief } from "../moteur/relief.js";

const relief = creerRelief({ ...CARTES.plaine, gouttes: 1500 }), places = planterCamps(relief);
async function jouer(tours) {
  const etat = creerBataille({ relief, places, unites: armees({ io: "grec", ia: "rome" }), graine: 6, grade: 3, brouillard: true }), ia = creerIa({ force: "apprentie", graine: 3 });
  const p = new PartieRealiste(etat, { penser: (e) => Promise.resolve(ia.penser(e)) });
  await p.lancer();
  for (let i = 0; i < tours; i++) { for (const u of etat.unites) if (p.mienne(u) && !u.fuite && !u.perdue) p.donner(u, { type: "marcher", chemin: [[u.x + 120, u.y]] }); await p.lancer(); p.film.t = p.dureeFilm; p.avancer(0.01); }
  return p;
}

test("le général voit ce qui l'entoure, et apprend le reste avec du retard", async () => {
  const p = await jouer(4), chef = p.chef;
  assert.ok(chef);
  const poses = new Map(p.poses().map((u) => [u.id, u])), miennes = p.etat.unites.filter((u) => p.mienne(u) && !u.perdue);
  assert.equal(poses.get(chef.id).rapporte, undefined);
  for (const u of miennes) if (Math.hypot(u.x - chef.x, u.y - chef.y) > REGARD) assert.ok(p.retard(u.id) > 0, `${u.nom} : vu sans délai à ${Math.round(Math.hypot(u.x - chef.x, u.y - chef.y))} m`);
  // Une troupe lointaine en marche est montrée plus en arrière que là où elle est vraiment.
  const loin = miennes.filter((u) => poses.get(u.id).rapporte && !u.fuite && !u.engage);
  assert.ok(loin.length, "personne n'est loin du général");
  assert.ok(loin.some((u) => Math.hypot(u.x - poses.get(u.id).x, u.y - poses.get(u.id).y) > 3));
});

test("une nouvelle n'arrive jamais avant le fait, et les dernières attendent le tour suivant", async () => {
  const p = await jouer(6);
  for (const e of p.film.nouvelles) { const vrai = p.film.evenements.find((x) => x.id === e.id && x.type === e.type && x.texte === e.texte); if (vrai && !e.tard) assert.ok(e.t >= vrai.t); assert.ok(e.t <= p.dureeFilm); }
  for (const e of p.enRoute) assert.ok(e.t >= 0);
});

test("un messager estime, il ne compte pas", () => {
  assert.equal(estimer(40), "une poignée d'hommes");
  assert.match(estimer(2140), /^environ 2\s000 hommes$/);
  assert.match(estimer(27400), /^environ 25/);
});

test("les règles de la bataille ne changent pas : seul ce qu'on en sait change", async () => {
  const p = await jouer(2);
  for (const u of p.poses()) { const v = p.unite(u.id); assert.ok(v.effectif <= u.effectif + 1e-6, `${v.nom} : le rapport compte moins d'hommes que la réalité`); }
});
