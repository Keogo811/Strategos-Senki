import test from "node:test";
import assert from "node:assert/strict";
import { CAUSES, filmer, preparerLecon, tournants } from "../ia/lecon.js";
import { appliquerPlan, PLANS } from "../ia/regles.js";
import { armees } from "../moteur/armees.js";
import { creerBataille, jouerTour, photographier } from "../moteur/bataille.js";
import { creerUnite } from "../moteur/unites.js";

/** Joue une bataille entière en tenant le journal. */
function raconter(etat, planIo, planIa, tours = 30) {
  const journal = [];
  while (!etat.fin && etat.tour < tours) {
    const avant = photographier(etat), ordres = new Map([...planIo(etat), ...planIa(etat)]), consignes = new Map(), f = jouerTour(etat, ordres, consignes);
    journal.push({ avant, ordres, consignes, evenements: f.evenements, lancers: f.lancers, apres: photographier(etat) });
  }
  return journal;
}
const plan = (camp, k) => (e) => appliquerPlan(e, camp, PLANS[k]);

test("une photo rejouée avec les mêmes ordres redonne exactement le même tour", () => {
  const e = creerBataille({ unites: armees({ io: "rome", ia: "perse" }), graine: 11, grade: 4 });
  for (let i = 0; i < 4; i++) jouerTour(e, new Map([...plan("io", 0)(e), ...plan("ia", 0)(e)]));
  const photo = photographier(e), ordres = new Map([...plan("io", 0)(e), ...plan("ia", 0)(e)]);
  const a = jouerTour(e, ordres), b = jouerTour(photo, ordres);
  assert.deepEqual(a.images.at(-1), b.images.at(-1));
  assert.deepEqual(a.evenements, b.evenements);
});

test("la leçon d'une vraie partie a un fait, une cause, un essai et une histoire sourcée", () => {
  const e = creerBataille({ unites: armees({ io: "grec", ia: "rome" }), graine: 5, grade: 3 }), journal = raconter(e, plan("io", 2), plan("ia", 0));
  const l = preparerLecon(journal, "io", e.fin?.vainqueur === "io");
  assert.ok(l.fait.startsWith("Tour ") && l.cause in CAUSES && l.source.length > 5);
  assert.ok(l.essai.essayes >= 3 && l.essai.fois >= 8);
  assert.ok(tournants(journal, l.camp).slice(0, 3).some((x) => x.i === l.i));
  const { film } = filmer(journal, l, false);
  assert.deepEqual(film.images.at(-1).map((p) => p.id), journal[0].avant.unites.map((u) => u.id));
});

test("une ligne prise de flanc : la leçon nomme la bonne cause", () => {
  const u = creerUnite("io-a", "io", "hoplites", 700, 500, 0, "1re ligne d'hoplites"), g = creerUnite("io-g", "io", "epilectes", 500, 250, 0, "Ligne d'élite"); g.general = true;
  const e = creerBataille({ unites: [u, g, creerUnite("ia-f", "ia", "hoplites", 745, 500, Math.PI, "Ligne de face"), creerUnite("ia-c", "ia", "equites", 700, 330, Math.PI / 2, "1re troupe d'equites")], graine: 3, dureeTour: 180 });
  const ordres = new Map([["io-a", { type: "charger", cible: "ia-f" }], ["ia-f", { type: "charger", cible: "io-a" }], ["ia-c", { type: "charger", cible: "io-a" }], ["io-g", { type: "tenir" }]]);
  const journal = [];
  for (let t = 0; t < 4 && !u.fuite; t++) { const avant = photographier(e), o = t ? new Map() : ordres, f = jouerTour(e, o); journal.push({ avant, ordres: o, consignes: new Map(), evenements: f.evenements, lancers: f.lancers, apres: photographier(e) }); }
  assert.ok(u.fuite);
  const l = preparerLecon(journal, "io", false);
  assert.equal(l.cause, "flanc");
  assert.equal(l.unite, "io-a");
});
