import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { NATIONS } from "../armees/index.js";
import { BATAILLES } from "../batailles/index.js";
import { DECORS, decorDe } from "../jeu/decors.js";

const la = (f) => fs.existsSync(new URL(`../jeu/decors/${f}`, import.meta.url));

test("chaque décor a son image et sa profondeur", () => {
  for (const nom of Object.keys(DECORS)) for (const f of [`${nom}.webp`, `${nom}-relief.webp`]) assert.ok(la(f), f);
  assert.ok(la("LICENCE.md"));
});

test("chaque bataille et chaque nation ont un décor à elles", () => {
  for (const cle of Object.keys(BATAILLES)) assert.ok(decorDe({ bataille: cle }) in DECORS && decorDe({ bataille: cle }) !== "camp", cle);
  for (const n of Object.keys(NATIONS)) assert.ok(decorDe({ nation: n }) !== "camp", n);
  assert.equal(decorDe(), "camp");
});
