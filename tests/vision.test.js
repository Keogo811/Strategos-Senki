import test from "node:test";
import assert from "node:assert/strict";
import { creerRelief } from "../moteur/relief.js";
import { creerEffets } from "../moteur/terrain.js";
import { creerUnite } from "../moteur/unites.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";
import { ennemisVisibles, etatConnu } from "../moteur/vision.js";

const relief = creerRelief(), effets = creerEffets(relief);
// Une troupe au sud de la crête, une autre au nord : elles ne se voient pas.
const derriereLaCrete = () => [creerUnite("a", "io", "lourde", 1100, 460, -Math.PI / 2), creerUnite("b", "ia", "lourde", 1100, 60, Math.PI / 2)];

test("le brouillard cache aux deux camps ce que leurs troupes ne voient pas", () => {
  const unites = derriereLaCrete();
  assert.equal(ennemisVisibles(unites, "io", effets).size, 0);
  assert.equal(ennemisVisibles(unites, "ia", effets).size, 0);
  assert.equal(ennemisVisibles(unites, "io", effets, false).size, 1, "en facile, on voit tout");
});

test("Ia ne reçoit que les ennemis qu'elle voit", () => {
  const etat = creerBataille({ relief, unites: derriereLaCrete(), brouillard: true });
  assert.deepEqual(etatConnu(etat, "ia", effets).unites.map((u) => u.id), ["b"]);
});

test("une cible perdue de vue est cherchée là où on l'a vue, pas là où elle est", () => {
  const unites = derriereLaCrete();
  const etat = creerBataille({ relief, unites, brouillard: true });
  jouerTour(etat, new Map([["a", { type: "marcher", cible: "b", vue: [1000, 480] }]]));
  assert.ok(unites[0].x < 1040 && unites[0].y > 440, `${unites[0].x}, ${unites[0].y}`);
});

test("les faits marquants disent où ils se passent", () => {
  const a = creerUnite("a", "io", "lourde", 780, 480, 0), b = creerUnite("b", "ia", "lourde", 830, 480, 0);
  const etat = creerBataille({ relief: null, unites: [a, b] });
  const faits = jouerTour(etat, new Map([["a", { type: "charger", cible: "b" }]])).evenements;
  assert.deepEqual(faits.map((e) => e.type).filter((t) => t !== "assaut").slice(0, 3), ["flanc", "fuite", "percee"]);
  assert.ok(faits.every((e) => Number.isFinite(e.x) && Number.isFinite(e.y)));
});
