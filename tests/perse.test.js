import test from "node:test";
import assert from "node:assert/strict";
import { creerUnite } from "../moteur/unites.js";
import { mur } from "../moteur/combat.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";

test("les archers tirent de loin, à l'arrêt, jusqu'à vider leurs carquois", () => {
  const s = creerUnite("s", "io", "sparabara", 500, 500, 0), h = creerUnite("h", "ia", "hoplites", 620, 500, Math.PI);
  const etat = creerBataille({ relief: null, unites: [s, h] });
  const film = jouerTour(etat);
  assert.ok(film.lancers.every((l) => l.arme === "fleches") && film.lancers.length > 6);
  assert.ok(h.effectif < 480);
  for (let i = 0; i < 4; i++) jouerTour(etat);
  assert.equal(s.coups, 0);
});

test("en marche, les archers à pied ne tirent pas", () => {
  const s = creerUnite("s", "io", "sparabara", 400, 500, 0), h = creerUnite("h", "ia", "hoplites", 700, 500, Math.PI);
  const etat = creerBataille({ relief: null, unites: [s, h] });
  const film = jouerTour(etat, new Map([["s", { type: "marcher", chemin: [[640, 500]] }]]));
  const arret = film.images.findIndex((p, i) => i > 20 && p[0].vitesse < 0.2);
  assert.ok(film.lancers.every((l) => arret < 0 || l.t * 2 >= arret - 2));
});

test("le mur d'osier se plante en une minute, tient de face, et se perd en marchant", () => {
  const s = creerUnite("s", "io", "sparabara", 500, 500, 0);
  const etat = creerBataille({ relief: null, unites: [s] });
  assert.ok(!mur(s));
  jouerTour(etat);
  assert.ok(mur(s));
  jouerTour(etat, new Map([["s", { type: "marcher", chemin: [[900, 500]] }]]));
  assert.ok(!mur(s));
});

test("derrière leur mur, les sparabara tiennent plus longtemps face aux hoplites", () => {
  const duree = (plante) => {
    let somme = 0;
    for (let g = 1; g <= 16; g++) {
      const s = creerUnite("s", "io", "sparabara", 700, 500, 0), h = creerUnite("h", "ia", "hoplites", 720, 500, Math.PI);
      const etat = creerBataille({ relief: null, unites: [s, h], graine: g });
      s.coups = 0; s.plante = plante;
      let t = 0;
      while (!etat.fin && t < 40) { jouerTour(etat, t ? new Map() : new Map([["h", { type: "marcher", cible: "s" }]])); t++; }
      somme += t;
    }
    return somme / 16;
  };
  assert.ok(duree(100) > duree(-1e6) * 1.15, `${duree(100)} contre ${duree(-1e6)} tours`);
});
