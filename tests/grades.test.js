import test from "node:test";
import assert from "node:assert/strict";
import { creerUnite } from "../moteur/unites.js";
import { creerBataille, jouerTour, projeter } from "../moteur/bataille.js";
import { delaiOrdre, GRADES } from "../moteur/grades.js";

const deux = (cle) => {
  const chef = creerUnite("chef", "io", "lourde", 300, 500, 0), u = creerUnite("u", "io", "lourde", 300, 800, 0);
  chef.general = true;
  return creerBataille({ relief: null, unites: [chef, u], grade: cle });
};

test("plus le grade est haut, plus le tour est court et plus l'ordre arrive vite", () => {
  for (let i = 1; i < GRADES.length; i++) {
    assert.ok(GRADES[i].duree < GRADES[i - 1].duree);
    const [bas, haut] = [deux(GRADES[i - 1].cle), deux(GRADES[i].cle)];
    bas.tour = haut.tour = 1;
    assert.ok(delaiOrdre(haut, haut.unites[1]) < delaiOrdre(bas, bas.unites[1]));
  }
});

test("le plan donné avant la bataille est connu de tous ; ensuite, il faut un messager", () => {
  const etat = deux(4), ordre = { type: "marcher", chemin: [[900, 800]] };
  assert.equal(delaiOrdre(etat, etat.unites[1]), 0);
  jouerTour(etat);
  const delai = delaiOrdre(etat, etat.unites[1]);
  assert.ok(delai > 50 && delai < 70, `${delai} s`);
  const prevu = projeter(etat, etat.unites[1], ordre);
  const film = jouerTour(etat, new Map([["u", ordre]]));
  const depart = film.images.findIndex((p) => p[1].x > 300.2);
  assert.ok(Math.abs(depart / 2 - delai) < 3, `parti à ${depart / 2} s pour ${delai} s`);
  assert.ok(Math.abs(prevu.unite.x - etat.unites[1].x) < 3, "le fantôme tient compte du messager");
});

test("sans général, les ordres traînent et l'armée prend peur", () => {
  const etat = deux(4);
  jouerTour(etat);
  const avant = delaiOrdre(etat, etat.unites[1]);
  etat.unites[0].moral = 0.01;
  const film = jouerTour(etat);
  assert.ok(film.evenements.some((e) => e.type === "general"));
  assert.ok(film.images[4][1].moral < 0.95, "l'autre troupe a vu fuir le général");
  Object.assign(etat.unites[0], { fuite: true });
  assert.ok(delaiOrdre(etat, etat.unites[1]) > avant);
});

test("au corps à corps, on n'obéit plus qu'à l'ordre de reculer", () => {
  const a = creerUnite("a", "io", "lourde", 700, 500, 0), b = creerUnite("b", "ia", "lourde", 711, 500, Math.PI);
  const etat = creerBataille({ relief: null, unites: [a, b] });
  jouerTour(etat);
  jouerTour(etat, new Map([["a", { type: "marcher", chemin: [[300, 300]] }]]));
  assert.match(etat.rapports[0].texte, /corps à corps/);
  jouerTour(etat, new Map([["a", { type: "replier", chemin: [[600, 500]] }]]));
  assert.equal(etat.rapports.length, 0);
});

test("chaque nation a ses grades", async () => {
  const { NATIONS } = await import("../armees/index.js");
  const { GRADES } = await import("../moteur/grades.js");
  for (const n of Object.keys(NATIONS)) for (const g of GRADES) assert.ok(g.noms[n] && g.sens[n], `${n} ${g.cle}`);
});
