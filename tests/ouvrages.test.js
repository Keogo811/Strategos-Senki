import test from "node:test";
import assert from "node:assert/strict";
import { armeesEssai, reglesBataille } from "../moteur/armees.js";
import { creerBataille, jouerTour, photographier } from "../moteur/bataille.js";
import { construire, construireFort, contournerMurs, creerObstacles, OUVRAGES, travailDe } from "../moteur/ouvrages.js";
import { creerUnite } from "../moteur/unites.js";
import { etatConnu } from "../moteur/vision.js";
import { effetTir, METEOS, porteeVue } from "../moteur/meteo.js";
import { BATAILLES } from "../batailles/index.js";

/** Une seule troupe d'Io marche vers l'est ; une troupe d'Ia attend loin derrière. */
const marche = (modele, ouvrages, minutes = 4) => {
  const u = creerUnite("io-a", "io", modele, 500, 500, 0), v = creerUnite("ia-b", "ia", "lourde", 1200, 880, Math.PI);
  const etat = creerBataille({ unites: [u, v], ouvrages, dureeTour: minutes * 60 });
  const film = jouerTour(etat, new Map([["io-a", { type: "marcher", chemin: [[800, 500]] }]]));
  return { u, etat, film };
};

test("une palissade arrête l'ennemi, puis cède, et ceux qui l'ont construite passent", () => {
  const mur = construire("palissade", "ia", [[600, 400], [600, 600]]);
  assert.equal(marche("lourde", mur, 1).u.x > 595, false, "arrêtés au mur");
  const { u, film } = marche("lourde", mur, 8);
  assert.ok(film.evenements.some((e) => e.type === "breche"), "une brèche s'ouvre");
  assert.ok(u.x > 620, `passés par la brèche (${u.x.toFixed()})`);
  assert.ok(marche("lourde", construire("palissade", "io", [[600, 400], [600, 600]]), 5).u.x > 700, "les siens ont des portes");
});

test("des chevaux n'ouvrent pas une palissade, et un fossé les arrête presque", () => {
  assert.ok(marche("cavalerie", construire("palissade", "ia", [[600, 300], [600, 700]]), 5).u.x < 600);
  assert.ok(marche("lourde", construire("muraille", "ia", [[600, 300], [600, 700]]), 8).u.x < 600, "une muraille ne tombe pas à la main");
});

test("les pièges sont invisibles, blessent les premiers, et se remplissent", () => {
  const { u, etat, film } = marche("lourde", construire("lys", "ia", [[640, 500]]), 5);
  assert.ok(u.effectif < u.initial && u.effectif > u.initial * 0.8, String(u.effectif));
  assert.ok(film.evenements.some((e) => e.type === "piege"));
  const neuf = creerBataille({ unites: armeesEssai(), ouvrages: construire("lys", "ia", [[640, 500]]) });
  assert.equal(etatConnu(neuf, "io", null).ouvrages.length, 0, "Io ne les voit pas");
  assert.equal(etatConnu(neuf, "ia", null).ouvrages.length, 1);
  assert.ok(etat.ouvrages[0].vu);
});

test("un bélier ouvre une muraille, si des fantassins le poussent", () => {
  const ouvrages = [...construire("muraille", "ia", [[620, 420], [620, 580]]), ...construire("belier", "io", [[545, 500]])];
  const seul = creerBataille({ unites: [creerUnite("io-a", "io", "lourde", 200, 200, 0), creerUnite("ia-b", "ia", "lourde", 1200, 880, Math.PI)], ouvrages, dureeTour: 900 });
  jouerTour(seul);
  assert.equal(seul.ouvrages.at(-1).x, 545, "personne ne pousse");
  const pousse = creerBataille({ unites: [creerUnite("io-a", "io", "lourde", 540, 500, 0), creerUnite("ia-b", "ia", "lourde", 1200, 880, Math.PI)], ouvrages, dureeTour: 900 });
  const film = jouerTour(pousse, new Map([["io-a", { type: "marcher", chemin: [[600, 500]] }]]));
  assert.ok(film.evenements.some((e) => e.type === "breche"));
  assert.ok(film.chantiers.length > 100, "le film garde la vie des ouvrages");
});

test("on se bat moins bien par-dessus un rempart", () => {
  const duel = (ouvrages) => {
    const a = creerUnite("io-a", "io", "lourde", 590, 500, 0), b = creerUnite("ia-b", "ia", "lourde", 605.5, 500, Math.PI);
    const etat = creerBataille({ unites: [a, b], ouvrages, dureeTour: 200 });
    jouerTour(etat, new Map([["io-a", { type: "charger", cible: "ia-b" }], ["ia-b", { type: "tenir" }]]));
    return a.moral - b.moral;
  };
  assert.ok(duel(construire("rempart", "ia", [[600, 440], [600, 560]])) < duel([]) - 0.1);
});

test("trouver son chemin : autour d'un mur, et rien quand tout est fermé", () => {
  const m = creerObstacles(construire("muraille", "ia", [[800, 200], [800, 700]]));
  const route = contournerMurs(m, "io", { x: 600, y: 500 }, { x: 1000, y: 500 });
  assert.ok(route.length >= 2 && route.some(([, y]) => y > 690 || y < 210));
  assert.equal(contournerMurs(creerObstacles(construire("muraille", "ia", [[800, -20], [800, 1020]])), "io", { x: 600, y: 500 }, { x: 1000, y: 500 }), null);
  assert.deepEqual(contournerMurs(m, "ia", { x: 600, y: 500 }, { x: 1000, y: 500 }), [[1000, 500]], "ses propres murs ne le gênent pas");
});

test("la même bataille avec des ouvrages, rejouée, donne la même fin", () => {
  const etat = creerBataille({ unites: armeesEssai(), graine: 4, ouvrages: construireFort("ia", 900, 480) }), copie = photographier(etat);
  const o = () => new Map(etat.unites.filter((u) => u.camp === "io").map((u) => [u.id, { type: "charger", cible: "ia-l1" }]));
  jouerTour(etat, o()); jouerTour(copie, o());
  assert.deepEqual(etat.unites.map((u) => [u.x, u.effectif]), copie.unites.map((u) => [u.x, u.effectif]));
  assert.deepEqual(etat.ouvrages.map((w) => w.solidite), copie.ouvrages.map((w) => w.solidite));
});

test("chaque ouvrage a un nom, un prix et une explication", () => {
  for (const [cle, o] of Object.entries(OUVRAGES)) assert.ok(o.nom && o.texte.length > 15 && ["ligne", "zone", "point"].includes(o.forme), cle);
  assert.equal(travailDe("palissade", [[0, 0], [104, 0]]), 12);
});

test("les moments n'arrivent qu'une fois, dans leur bataille, avec leur source", () => {
  for (const b of Object.values(BATAILLES)) for (const m of b.moments) assert.ok(m.titre && m.texte.length > 40 && m.source.length > 5 && [0, 1].includes(m.camp), b.cle);
  assert.equal(creerBataille({ unites: armeesEssai() }).moments.length, 0, "aucun dans un duel ordinaire");
  const { moments } = reglesBataille(BATAILLES.marathon, 1);
  assert.equal(moments[0].camp, "ia", "si Io commande les Perses, l'élan est pour Ia");
  const etat = creerBataille({ unites: armeesEssai(), moments: [{ camp: "io", quand: { apres: 10 }, titre: "Essai", texte: "", source: "", siens: { moral: -0.3, dure: 60, peur: 0.5 } }] });
  const film = jouerTour(etat);
  assert.equal(film.evenements.filter((e) => e.type === "moment").length, 1);
  assert.equal(jouerTour(etat).evenements.filter((e) => e.type === "moment").length, 0);
  assert.ok(etat.unites.every((u) => !u.passe), "l'effet est passé");
});

test("le temps qu'il fait : la pluie détend les arcs, le brouillard se lève", () => {
  const e = { meteo: { cle: "pluie" }, temps: 0 };
  assert.ok(effetTir(e, { camp: "io" }, "fleches") < 0.6);
  assert.equal(effetTir({ meteo: null }, { camp: "io" }, "fleches"), 1);
  const v = { meteo: { cle: "vent", pour: "io" } };
  assert.ok(effetTir(v, { camp: "io" }, "javelots") > effetTir(v, { camp: "ia" }, "javelots"));
  const b = { meteo: { cle: "brouillard" }, temps: 0 };
  assert.ok(porteeVue({ ...b, temps: 3000 }) > porteeVue(b) + 300);
  for (const m of Object.values(METEOS)) assert.ok(m.nom && m.texte);
});
