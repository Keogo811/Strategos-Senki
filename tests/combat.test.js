import test from "node:test";
import assert from "node:assert/strict";
import { creerUnite } from "../moteur/unites.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";

const duel = (a, b, graine, ordres, tours = 40) => {
  const etat = creerBataille({ relief: null, unites: [a, b], graine });
  let evenements = [], duree = null;
  for (let i = 0; i < tours && duree === null; i++) {
    const film = jouerTour(etat, i ? new Map() : new Map(Object.entries(ordres)));
    evenements = evenements.concat(film.evenements);
    const f = film.evenements.find((e) => e.type === "fuite");
    if (f) duree = i * 120 + f.t;
  }
  return { a, b, evenements, duree: duree ?? Infinity };
};
const charge = (cible) => ({ type: "charger", cible });
const face = (graine) => duel(creerUnite("a", "io", "lourde", 700, 500, 0), creerUnite("b", "ia", "lourde", 830, 500, Math.PI), graine, { a: charge("b"), b: charge("a") });

test("deux armées en miroir : aucun camp n'est favorisé", () => {
  let io = 0;
  const n = 120;
  for (let g = 1; g <= n; g++) {
    // On échange les identifiants une fois sur deux : le point de rupture dépend du nom.
    const [ida, idb] = g % 2 ? ["a", "b"] : ["b", "a"];
    const r = duel(creerUnite(ida, "io", "lourde", 700, 500, 0), creerUnite(idb, "ia", "lourde", 830, 500, Math.PI), g, { [ida]: charge(idb), [idb]: charge(ida) });
    if (r.b.fuite || r.b.perdue) io++;
  }
  assert.ok(io > n * 0.36 && io < n * 0.64, `Io gagne ${io} fois sur ${n}`);
});

test("un choc de face dure de dix à quarante minutes et le vainqueur perd peu d'hommes", () => {
  let pertes = 0, durees = 0;
  for (let g = 1; g <= 30; g++) {
    const r = face(g), v = r.a.fuite || r.a.perdue ? r.b : r.a;
    pertes += 1 - v.effectif / v.initial;
    durees += r.duree;
  }
  assert.ok(pertes / 30 < 0.07, `le vainqueur perd ${(pertes / 0.3).toFixed(1)} %`);
  assert.ok(durees / 30 > 600 && durees / 30 < 2400, `durée moyenne ${Math.round(durees / 30)} s`);
});

test("prise de flanc, une ligne cède plus vite que de face, et de dos encore plus vite", () => {
  const moyenne = (cap) => {
    let s = 0;
    for (let g = 1; g <= 20; g++) s += duel(creerUnite("a", "io", "lourde", 780, 500, 0), creerUnite("b", "ia", "lourde", 830, 500, cap), g, { a: charge("b") }).duree;
    return s / 20;
  };
  const devant = moyenne(Math.PI), flanc = moyenne(Math.PI / 2), dos = moyenne(0);
  assert.ok(flanc < devant * 0.6 && dos < flanc, `face ${devant}, flanc ${flanc}, dos ${dos}`);
});

test("la cavalerie échoue contre des lances en ordre, mais brise une ligne par-derrière", () => {
  const essai = (cap) => {
    let perd = 0;
    for (let g = 1; g <= 20; g++) {
      const r = duel(creerUnite("c", "io", "cavalerie", 600, 500, 0), creerUnite("b", "ia", "lourde", 830, 500, cap), g, { c: charge("b") });
      if (r.b.fuite || r.b.perdue) perd++;
    }
    return perd / 20;
  };
  assert.ok(essai(Math.PI) < 0.2);
  assert.ok(essai(0) > 0.8);
});

test("la fuite d'une ligne inquiète ses voisines", () => {
  const a = creerUnite("a", "io", "lourde", 700, 500, 0), v = creerUnite("v", "io", "lourde", 700, 570, 0);
  const loin = creerUnite("l", "io", "lourde", 700, 900, 0);
  const etat = creerBataille({ relief: null, unites: [a, v, loin] });
  a.moral = 0.05;
  const film = jouerTour(etat);
  assert.ok(film.evenements.some((e) => e.type === "fuite"));
  assert.ok(film.images[2][1].moral < 0.95);
  assert.equal(film.images[2][2].moral, 1);
});

test("une troupe tranquille ne panique pas toute seule", () => {
  const u = creerUnite("a", "io", "lourde", 700, 500, 0);
  const etat = creerBataille({ relief: null, unites: [u] });
  for (let i = 0; i < 8; i++) jouerTour(etat);
  assert.equal(u.moral, 1);
  assert.equal(u.effectif, 480);
});

test("les légers gardent leurs distances et s'esquivent devant une ligne", () => {
  const v = creerUnite("v", "io", "legere", 700, 500, 0), b = creerUnite("b", "ia", "lourde", 800, 500, Math.PI);
  const r = duel(v, b, 3, { v: { type: "harceler", cible: "b" }, b: { type: "marcher", cible: "v" } }, 1);
  assert.ok(b.effectif < 480, "les javelots touchent");
  assert.ok(v.effectif > 230, "les légers ne sont pas rattrapés");
  assert.ok(r.a.coups < 5);
});

test("une unité en fuite n'entend pas l'ordre, et le rapport le dit", () => {
  const u = creerUnite("a", "io", "lourde", 700, 500, 0);
  const etat = creerBataille({ relief: null, unites: [u] });
  u.fuite = true;
  jouerTour(etat, new Map([["a", { type: "marcher", chemin: [[900, 500]] }]]));
  assert.match(etat.rapports[0].texte, /en fuite/);
});

test("deux armées identiques : le premier de la liste n'a aucun avantage", async () => {
  const { armeesEssai } = await import("../moteur/armees.js");
  const { planifierEssai } = await import("../ia/essai.js");
  let premier = 0, finies = 0, pertes = 0;
  for (let g = 1; g <= 40; g++) {
    const unites = g % 2 ? armeesEssai() : armeesEssai().reverse();
    const camp = unites[0].camp;
    const etat = creerBataille({ relief: null, unites, graine: g });
    for (let i = 0; i < 45 && !etat.fin; i++) jouerTour(etat, new Map([...planifierEssai(etat, "ia"), ...planifierEssai(etat, "io")]));
    const v = etat.fin?.vainqueur;
    if (!v) continue;
    finies++;
    if (v === camp) premier++;
    const siennes = etat.unites.filter((u) => u.camp === v);
    pertes += 1 - siennes.reduce((s, u) => s + u.effectif, 0) / siennes.reduce((s, u) => s + u.initial, 0);
  }
  assert.ok(finies >= 34, `${finies} batailles finies`);
  assert.ok(premier > finies * 0.27 && premier < finies * 0.73, `le premier gagne ${premier} fois sur ${finies}`);
  // La poursuite tue davantage depuis le 29/12 (choix de Keogo) : même le vainqueur a des troupes rattrapées.
  assert.ok(pertes / finies < 0.25, `le vainqueur perd ${((pertes / finies) * 100).toFixed(1)} %`);
});

test("mettre l'ennemi en fuite rend courage à la troupe et à ses voisines", () => {
  const a = creerUnite("a", "io", "lourde", 700, 500, 0), b = creerUnite("b", "ia", "lourde", 711, 500, Math.PI);
  const v = creerUnite("v", "io", "lourde", 700, 570, 0);
  const etat = creerBataille({ relief: null, unites: [a, b, v] });
  a.moral = v.moral = 0.6; b.moral = 0.01;
  const film = jouerTour(etat);
  const i = film.images.findIndex((p) => p[1].fuite);
  assert.ok(film.images[i][0].moral > 0.72, "la troupe victorieuse");
  assert.ok(film.images[i][2].moral > 0.62, "sa voisine");
  assert.match(film.evenements.find((e) => e.type === "percee").texte, /cri de victoire/);
});
