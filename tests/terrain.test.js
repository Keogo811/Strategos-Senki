import test from "node:test";
import assert from "node:assert/strict";
import { creerRelief } from "../moteur/relief.js";
import { creerEffets } from "../moteur/terrain.js";
import { creerUnite } from "../moteur/unites.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";

/** Un versant régulier : `p` = montée par mètre vers l'est. */
const versant = (p, autres = {}) => ({
  largeur: 1600, hauteur: 1000,
  altitude: (x) => x * p, hauteurRapide: (x) => x * p, gradient: () => [p, 0],
  marais: () => 0, carte: { lac: null }, brume: Infinity, foret: () => 0, profondeurEau: () => 0, dansEau: () => false, ...autres,
});
const attaque = (relief, graine) => {
  const a = creerUnite("a", "io", "lourde", 640, 500, 0), b = creerUnite("b", "ia", "lourde", 830, 500, Math.PI);
  const etat = creerBataille({ relief, unites: [a, b], graine });
  for (let i = 0; i < 40 && !etat.fin; i++) jouerTour(etat, i ? new Map() : new Map([["a", { type: "charger", cible: "b" }]]));
  return etat.fin?.vainqueur;
};
const reussite = (p) => {
  let n = 0;
  for (let g = 1; g <= 40; g++) if (attaque(versant(p), g) === "io") n++;
  return n / 40;
};

test("la même attaque réussit en descente, hésite à plat, échoue en montée", () => {
  const bas = reussite(-0.18), plat = reussite(0), haut = reussite(0.18);
  assert.ok(bas > 0.8, `descente ${bas}`);
  assert.ok(plat > 0.2 && plat < 0.9, `plat ${plat}`);
  assert.ok(haut < 0.2, `montée ${haut}`);
});

test("monter ralentit et fatigue plus que marcher à plat", () => {
  const marche = (p) => {
    const u = creerUnite("a", "io", "lourde", 500, 500, 0);
    jouerTour(creerBataille({ relief: versant(p), unites: [u] }), new Map([["a", { type: "marcher", chemin: [[1200, 500]] }]]));
    return u;
  };
  const plat = marche(0), haut = marche(0.2);
  assert.ok(haut.x - 500 < (plat.x - 500) * 0.65);
  assert.ok(haut.fatigue > plat.fatigue * 1.5);
});

test("un bois défait les rangs serrés bien plus que les troupes légères", () => {
  const relief = versant(0, { marais: () => 0, foret: () => 1 });
  const traverse = (type) => {
    const u = creerUnite("a", "io", type, 500, 500, 0);
    jouerTour(creerBataille({ relief, unites: [u] }), new Map([["a", { type: "marcher", chemin: [[1200, 500]] }]]));
    return 1 - u.cohesion;
  };
  assert.ok(traverse("lourde") > 0.3);
  assert.ok(traverse("legere") < traverse("lourde") * 0.5);
});

const relief = creerRelief(), effets = creerEffets(relief);

test("la crête cache ce qui est derrière elle", () => {
  assert.ok(!effets.voitPoint(1100, 460, 1100, 40));
  assert.ok(effets.voitPoint(1100, 460, 1100, 540));
  // Le bord du plateau voit la vallée ; plus en arrière, la rupture de pente la cache.
  assert.ok(effets.voitPoint(1100, 300, 1100, 540));
});

test("au gué on passe, ailleurs l'eau est profonde", () => {
  for (const [x, y] of relief.gues) assert.ok(relief.profondeurEau(x, y) > 0 && relief.profondeurEau(x, y) < 0.8);
  assert.ok(relief.profondeurEau(...relief.cours[130]) > 0.8);
  assert.equal(relief.profondeurEau(760, 480), 0);
});

test("les deux camps ne commencent ni dans l'eau ni dans un bois", async () => {
  const { armeesEssai } = await import("../moteur/armees.js");
  for (const u of armeesEssai()) {
    assert.equal(relief.dansEau(u.x, u.y), false, u.id);
    assert.ok(relief.foret(u.x, u.y) < 0.5, u.id);
  }
});
