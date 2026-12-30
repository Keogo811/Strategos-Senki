import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { svgIcone } from "../jeu/icones.js";
import { EVENEMENTS, ORDRES } from "../jeu/textes.js";
import { ANECDOTES } from "../jeu/anecdotes.js";
import { creerUnite, mesurer, MODELES } from "../moteur/unites.js";
import { NATIONS } from "../armees/index.js";
import { EMBLEMES, svgEmbleme } from "../jeu/emblemes.js";
import { CONSIGNES_ROMAINES, MODELES_CONSIGNES } from "../jeu/textes.js";
import { ACTIONS, SITUATIONS } from "../moteur/consignes.js";

test("chaque fait annoncé par le moteur a son texte et son icône", () => {
  const code = ["combat", "bataille", "camps"].map((f) => readFileSync(new URL(`../moteur/${f}.js`, import.meta.url), "utf8")).join("\n");
  const types = new Set([...code.matchAll(/noter\(tour, \w+, (?:[^"]*\? )?"(\w+)"(?: : "(\w+)")?/g)].flatMap((m) => [m[1], m[2]]).filter(Boolean));
  types.add("camp").add("nouvelle");
  assert.ok(types.size >= 13, [...types].join());
  for (const t of types) {
    assert.ok(t in EVENEMENTS, `texte de ${t}`);
    // Les javelots empruntent l'icône de « harceler », l'assaut ne s'affiche pas.
    if (t !== "javelots" && t !== "assaut") assert.match(svgIcone(t), /<svg/, `icône de ${t}`);
  }
});

test("chaque ordre et chaque sorte de troupe ont leur icône", () => {
  for (const o of Object.keys(ORDRES)) assert.match(svgIcone(o), /<svg/);
  for (const m of Object.values(MODELES)) assert.match(svgIcone(m.type), /<svg/);
});

test("chaque anecdote cite sa source", () => {
  for (const a of ANECDOTES) assert.ok(a.source.length > 5 && a.texte.length > 80 && a.quand.length, a.titre);
  assert.equal(new Set(ANECDOTES.map((a) => a.titre)).size, ANECDOTES.length);
});

test("chaque troupe a son nom, son emblème à elle et une phrase qui l'explique", () => {
  const dessins = new Set();
  for (const n of Object.values(NATIONS)) for (const [cle, m] of Object.entries(n.modeles)) {
    assert.ok(cle in EMBLEMES, `emblème de ${cle}`);
    assert.ok(m.quoi?.length > 30, `phrase de ${cle}`);
    dessins.add(svgEmbleme(cle));
  }
  assert.equal(dessins.size, Object.values(NATIONS).flatMap((n) => Object.keys(n.modeles)).length);
});

test("les consignes toutes prêtes existent dans le moteur, avec leurs icônes", () => {
  for (const [, si, alors] of [...Object.values(MODELES_CONSIGNES).flat(), ...CONSIGNES_ROMAINES]) assert.ok(si in SITUATIONS && alors in ACTIONS, `${si} ${alors}`);
  for (const k of [...Object.keys(SITUATIONS), ...Object.keys(ACTIONS)]) assert.match(svgIcone(k), /<svg/);
});

test("deux portraits du même visage n'ont jamais la même découpe", async () => {
  const { svgPortrait } = await import("../jeu/visages.js");
  const nom = (s) => s.match(/clipPath id="([^"]+)"/)[1];
  assert.notEqual(nom(svgPortrait("io")), nom(svgPortrait("io")));
});

test("chaque portrait montre une image qui existe", async () => {
  const { svgPortrait } = await import("../jeu/visages.js"), { existsSync } = await import("node:fs");
  for (const qui of ["io", "ia"]) for (const rond of [true, false]) assert.ok(existsSync(new URL(svgPortrait(qui, { rond }).match(/<image href="([^"]+)"/)[1])), qui);
});

test("dessiner un ordre abandonné en route ne casse pas l'affichage", async () => {
  globalThis.Path2D ??= class {}; // Node ne sait pas dessiner
  const { dessinerOrdre } = await import("../jeu/dessin-unites.js");
  const { creerUnite } = await import("../moteur/unites.js");
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => ({ addColorStop() {} })), set: (o, k, v) => { o[k] = v; return true; } });
  const u = creerUnite("a", "io", "hastati", 300, 300, 0), vue = { versEcran: (x, y) => [x, y], zoom: 1, angle: 0 };
  assert.doesNotThrow(() => dessinerOrdre(ctx, vue, u, { type: "marcher", chemin: [[400, 300]] }, { unite: { ...u, ordre: null }, trace: [[300, 300], [310, 300]], fini: false }, false));
});

test("un homme du moteur, un homme dessiné, à la même place quand la troupe rétrécit", async () => {
  const { placerHommes } = await import("../jeu/figurines.js");
  const u = creerUnite("a", "io", "hoplites", 0, 0, 0);
  Object.assign(u, { cohesion: 1, vitesse: 0 });
  const avant = placerHommes(u, 0);
  assert.equal(avant.length, u.effectif);
  // Ils tiennent dans le rectangle de la troupe, à un pas près.
  for (const [x, y] of avant) assert.ok(Math.abs(x) < u.profondeur / 2 + 1 && Math.abs(y) < u.front / 2 + 1);
  const place = new Map(avant.map(([x, y, r, f]) => [`${r}/${f}`, [x, y]]));
  u.effectif -= 3 * u.rangs; mesurer(u);
  for (const [x, y, r, f] of placerHommes(u, 0)) if (r < u.rangs - 1) { const p = place.get(`${r}/${f}`); assert.ok(p && Math.hypot(p[0] - x, p[1] - y) < 0.6, `rang ${r}, file ${f}`); }
});
