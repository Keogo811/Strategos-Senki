import test from "node:test";
import assert from "node:assert/strict";
import { creerRelief } from "../moteur/relief.js";
import { armeesEssai } from "../moteur/armees.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";
import { creerUnite, disques } from "../moteur/unites.js";
import { planifierEssai } from "../ia/essai.js";

const relief = creerRelief();
const nouvelle = () => creerBataille({ relief, unites: armeesEssai() });

test("même état, mêmes ordres : exactement le même film", () => {
  const films = [nouvelle(), nouvelle()].map((b) => jouerTour(b, planifierEssai(b, "ia")).images);
  assert.deepEqual(films[0], films[1]);
});

test("Ia ne dépend pas des ordres d'Io", () => {
  const a = nouvelle(), b = nouvelle();
  b.unites[0].ordre = { type: "charger", chemin: [[900, 500]], etape: 0 };
  assert.deepEqual([...planifierEssai(a, "ia")], [...planifierEssai(b, "ia")]);
});

test("un ordre impossible est ignoré, et le motif sort au rapport", () => {
  const b = nouvelle();
  jouerTour(b, new Map([
    ["io-l1", { type: "harceler", chemin: [[600, 400]] }],
    ["io-l2", { type: "marcher", chemin: [relief.cours[60]] }],
  ]));
  assert.equal(b.rapports.length, 2);
  assert.match(b.rapports[0].texte, /harceler/);
  assert.match(b.rapports[1].texte, /rivière/);
  jouerTour(b);
  assert.equal(b.rapports.length, 0);
});

test("deux lignes ennemies ne se traversent pas", () => {
  const a = creerUnite("a", "io", "lourde", 400, 500, 0), b = creerUnite("b", "ia", "lourde", 560, 500, Math.PI);
  const etat = creerBataille({ relief: null, unites: [a, b] });
  jouerTour(etat, new Map([["a", { type: "charger", cible: "b" }], ["b", { type: "charger", cible: "a" }]]));
  assert.ok(a.x < b.x);
  for (const p of disques(a)) for (const q of disques(b)) assert.ok(Math.sqrt((p.x - q.x) ** 2 + (p.y - q.y) ** 2) > p.r + q.r - 1.5);
});
