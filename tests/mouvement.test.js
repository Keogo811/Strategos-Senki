import test from "node:test";
import assert from "node:assert/strict";
import { creerUnite, disques, MODELES } from "../moteur/unites.js";
import { creerBataille, jouerTour, projeter } from "../moteur/bataille.js";
import { angleCourt } from "../moteur/geometrie.js";

const bataille = (...unites) => creerBataille({ relief: null, unites });
const aller = (...points) => ({ type: "marcher", chemin: points });

test("une ligne marche à son allure : environ 150 m en deux minutes", () => {
  const u = creerUnite("a", "io", "lourde", 400, 500, 0);
  jouerTour(bataille(u), new Map([["a", aller([900, 500])]]));
  const fait = u.x - 400;
  assert.ok(fait > 135 && fait <= 120 * MODELES.lourde.marche, `${fait} m`);
});

test("l'ordre trop long continue au tour suivant", () => {
  const u = creerUnite("a", "io", "lourde", 400, 500, 0);
  const b = bataille(u);
  jouerTour(b, new Map([["a", aller([640, 500])]]));
  jouerTour(b);
  assert.ok(Math.abs(u.x - 640) < 2);
  assert.equal(u.ordre, null);
});

test("tourner sur place ne déplace pas l'unité", () => {
  const u = creerUnite("a", "io", "lourde", 400, 500, 0);
  jouerTour(bataille(u), new Map([["a", { type: "marcher", cap: Math.PI / 2 }]]));
  assert.ok(Math.abs(angleCourt(u.cap - Math.PI / 2)) < 0.02);
  assert.ok(Math.abs(u.x - 400) + Math.abs(u.y - 500) < 0.01);
});

test("une longue ligne pivote moins vite qu'une courte", () => {
  const quart = (hommes) => {
    const u = creerUnite("a", "io", "lourde", 400, 500, 0);
    u.effectif = hommes; u.front = (hommes / 8) * 0.95;
    const film = jouerTour(bataille(u), new Map([["a", { type: "marcher", cap: Math.PI / 2 }]]));
    return film.images.findIndex(([p]) => Math.abs(p.cap - Math.PI / 2) < 0.05);
  };
  assert.ok(quart(960) > quart(320) * 2);
});

test("le repli recule sans tourner le dos", () => {
  const u = creerUnite("a", "io", "lourde", 400, 500, 0);
  jouerTour(bataille(u), new Map([["a", { type: "replier", chemin: [[340, 500]] }]]));
  assert.ok(u.x < 345);
  assert.ok(Math.abs(u.cap) < 0.05);
});

test("deux lignes alliées ne se chevauchent pas, les légers passent", () => {
  const ecart = (type) => {
    const a = creerUnite("a", "io", "lourde", 500, 500, 0);
    const b = creerUnite("b", "io", type, 440, 500, 0);
    jouerTour(bataille(a, b), new Map([["b", aller([500, 500])]]));
    return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
  };
  assert.ok(ecart("lourde") > 8);
  assert.ok(ecart("legere") < 3);
});

test("le fantôme arrive là où l'unité arrive vraiment", () => {
  const u = creerUnite("a", "io", "cavalerie", 300, 300, 1);
  const b = bataille(u), ordre = aller([360, 420], [520, 460], [700, 300]);
  const prevu = projeter(b, u, ordre).unite;
  jouerTour(b, new Map([["a", ordre]]));
  assert.ok(Math.sqrt((prevu.x - u.x) ** 2 + (prevu.y - u.y) ** 2) < 6);
});

test("les disques couvrent tout le front", () => {
  const u = creerUnite("a", "io", "lourde", 0, 0, 0);
  const d = disques(u);
  assert.ok(Math.abs(d[d.length - 1].lateral + d[0].r - u.front / 2) < 0.01);
});
