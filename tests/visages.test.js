import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { BATAILLES } from "../batailles/index.js";
import { GENERAUX, generalNomme } from "../generaux/index.js";
import { origineVisage, PEINTS, svgPortrait } from "../jeu/visages.js";

test("les huit généraux ont un visage, son origine est dite, et chaque dessin a ses propres découpes", () => {
  assert.deepEqual([...PEINTS].sort(), Object.keys(GENERAUX).sort());
  for (const cle of PEINTS) assert.match(origineVisage(cle), /^Visage .{20,130}\.$/, cle);
  for (const cle of PEINTS) for (const rond of [true, false]) {
    const a = svgPortrait(cle, { rond }), b = svgPortrait(cle, { rond });
    assert.ok(!/NaN|undefined/.test(a), cle);
    const ids = (s) => new Set([...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])), communs = [...ids(a)].filter((x) => ids(b).has(x));
    assert.deepEqual(communs, [], cle);
    for (const [, id] of a.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids(a).has(id), `${cle} : ${id}`);
  }
});

test("chaque portrait a son image et ses deux paupières", () => {
  for (const qui of ["io", "ia", ...PEINTS]) assert.equal([...svgPortrait(qui).matchAll(/<image /g)].length, 3, qui);
  for (const qui of ["io", "ia", ...PEINTS]) for (const [, f] of svgPortrait(qui, { rond: false }).matchAll(/href="([^"]+)"/g)) assert.ok(fs.existsSync(new URL(f)), f);
});

test("on retrouve les généraux dans leurs batailles", () => {
  assert.equal(generalNomme("Hannibal"), "hannibal"); assert.equal(generalNomme("Épaminondas et Pélopidas"), "epaminondas"); assert.equal(generalNomme("Varron et Paul-Émile"), null);
  for (const cle of ["alexandre", "pyrrhus", "hannibal", "scipion", "cesar", "vercingetorix", "epaminondas", "surena"]) assert.ok(Object.values(BATAILLES).some((b) => b.camps.some((c) => generalNomme(c.chef) === cle)), cle);
});
