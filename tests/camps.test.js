import test from "node:test";
import assert from "node:assert/strict";
import { BATAILLES } from "../batailles/index.js";
import { CARTES } from "../cartes/index.js";
import { armeesBataille, PLACES, planterCamps } from "../moteur/armees.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";
import { creerRelief } from "../moteur/relief.js";
import { creerUnite } from "../moteur/unites.js";

const scene = (...unites) => creerBataille({ unites, dureeTour: 120, graine: 4 });
const [cx, cy] = PLACES.ia.camp;

test("un camp sans défense tombe, mais son armée ne le paie qu'au tour suivant", () => {
  const voleur = creerUnite("v", "io", "equites", cx - 5, cy, 0), armee = creerUnite("a", "ia", "hoplites", 800, 100, 0);
  const etat = scene(voleur, armee), un = jouerTour(etat);
  assert.ok(etat.camps.ia.pris);
  assert.ok(un.evenements.some((e) => e.type === "camp"));
  assert.equal(armee.moral, 1, "pas encore d'effet");
  assert.ok(voleur.cohesion < 0.9, "les pillards se débandent");
  jouerTour(etat);
  assert.ok(armee.moral < 0.9 && armee.moral > 0.7, `moral ${armee.moral}`);
});

test("un défenseur suffit à empêcher la prise", () => {
  const etat = scene(creerUnite("v", "io", "equites", cx - 45, cy, 0), creerUnite("g", "ia", "triarii", cx + 50, cy, Math.PI));
  etat.unites[1].ordre = { type: "tenir" };
  jouerTour(etat);
  assert.equal(etat.camps.ia.pris, false);
});

test("près de son camp, on retrouve des javelots et on se rallie plus souvent", () => {
  const u = creerUnite("u", "ia", "peltastes", cx, cy, 0), loin = creerUnite("l", "ia", "peltastes", cx - 500, cy, 0), etat = scene(u, loin, creerUnite("e", "io", "hoplites", 100, 900, 0));
  u.coups = loin.coups = 0;
  jouerTour(etat);
  assert.ok(u.coups >= 4 && loin.coups === 0, `${u.coups} volées`);
});

test("chaque camp des vraies batailles est au sec et loin des lignes adverses", () => {
  for (const b of Object.values(BATAILLES)) {
    const { places, unites } = armeesBataille(b), p = planterCamps(creerRelief({ ...CARTES[b.carte], gouttes: 1500 }), places);
    for (const c of ["io", "ia"]) {
      const [x, y] = p[c].camp;
      for (const u of unites) if (u.camp !== c && !u.attendu) assert.ok(Math.hypot(u.x - x, u.y - y) > 150, `${b.nom} : ${u.nom} trop près du camp`);
    }
  }
});
