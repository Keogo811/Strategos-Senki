import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { svgIcone } from "../jeu/icones.js";
import { EVENEMENTS, ORDRES } from "../jeu/textes.js";
import { ANECDOTES } from "../jeu/anecdotes.js";
import { MODELES } from "../moteur/unites.js";

test("chaque fait annoncé par le moteur a son texte et son icône", () => {
  const code = ["combat", "bataille"].map((f) => readFileSync(new URL(`../moteur/${f}.js`, import.meta.url), "utf8")).join("\n");
  const types = new Set([...code.matchAll(/noter\(tour, \w+, (?:[^"]*\? )?"(\w+)"(?: : "(\w+)")?/g)].flatMap((m) => [m[1], m[2]]).filter(Boolean));
  assert.ok(types.size >= 11, [...types].join());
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
