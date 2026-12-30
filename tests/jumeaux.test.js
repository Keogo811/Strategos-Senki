import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { BATAILLE, COMMENCEMENT, DUELS, FINS, HISTOIRES, TERRAINS } from "../jeu/dialogues.js";
import { DUELS_INTIMES, FINS_INTIMES, INTIMES } from "../jeu/dialogues-jumeaux.js";
import { BATAILLES } from "../batailles/index.js";
import { CARTES, LIBRES } from "../cartes/index.js";
import { NATIONS } from "../armees/index.js";
import { ANECDOTES, THEMES } from "../jeu/anecdotes.js";
import { LIVRES } from "../jeu/livres.js";

const verifier = (texte, permis, ou) => {
  assert.ok(texte.length, ou);
  for (const [qui, phrase] of texte) {
    assert.ok(permis.includes(qui), `${ou} : ${qui}`);
    assert.ok(phrase.length > 3 && phrase.length < 190, `${ou} : « ${phrase} »`);
  }
};

test("chaque vraie bataille a son dialogue d'avant, et deux fins", () => {
  for (const cle of Object.keys(BATAILLES)) {
    verifier(HISTOIRES[cle].avant, [0, 1, "io", "ia", ""], cle);
    assert.equal(HISTOIRES[cle].fin.length, 2);
    for (const f of HISTOIRES[cle].fin) verifier(f, [0, 1, "io", "ia", ""], cle);
  }
});

test("les autres dialogues sont complets, et les phrases du combat sont courtes", () => {
  verifier(COMMENCEMENT, ["io", "ia", ""], "commencement");
  for (const c of LIBRES) for (const t of TERRAINS[c]) verifier(t, ["moi", "autre", ""], c);
  for (const d of DUELS) { verifier(d.texte, ["moi", "autre", ""], "duel"); for (const n of d.armees ?? []) assert.ok(n in NATIONS, n); }
  for (const l of Object.values(FINS)) for (const t of l) verifier(t, ["moi", "autre", ""], "fin");
  for (const d of BATAILLE) {
    verifier(d.texte, ["moi", "autre", ""], d.quand);
    assert.ok(["pointe", "plate", "poing"].includes(d.main), d.quand);
    if (d.film) assert.ok(d.texte.length === 1 && d.texte[0][1].length < 62, d.texte[0][1]);
  }
});

test("les dialogues propres à Io et Ia valent pour les deux, dans des situations connues", () => {
  const connus = new Set(BATAILLE.map((d) => d.quand));
  for (const d of INTIMES) {
    verifier(d.texte, ["io", "ia"], d.quand);
    assert.ok(connus.has(d.quand), d.quand);
    assert.ok(["pointe", "plate", "poing"].includes(d.main), d.quand);
    if (d.film) assert.ok(d.texte.length === 1 && d.texte[0][1].length < 62, d.texte[0][1]);
  }
  for (const l of [INTIMES, DUELS_INTIMES, FINS_INTIMES.victoire, FINS_INTIMES.defaite]) for (const q of ["io", "ia"]) assert.ok(l.some((d) => d.pour === q));
  for (const d of [...DUELS_INTIMES, ...FINS_INTIMES.victoire, ...FINS_INTIMES.defaite]) verifier(d.texte, ["io", "ia"], "intime");
});

test("chaque carte a son image, chaque morceau de musique existe et cite sa licence", () => {
  for (const c of Object.keys(CARTES)) assert.ok(existsSync(new URL(`../cartes/apercus/${c}.webp`, import.meta.url)), c);
  const code = readFileSync(new URL("../jeu/musique.js", import.meta.url), "utf8"), listes = code.slice(code.indexOf("const LISTES"), code.indexOf("const FONDU"));
  const noms = new Set([...listes.matchAll(/"([a-z-]+\d?)"/g)].map((m) => m[1]));
  assert.ok(noms.size >= 14);
  for (const n of noms) assert.ok(existsSync(new URL(`../musiques/${n}.mp3`, import.meta.url)), n);
  assert.match(readFileSync(new URL("../musiques/LICENCE.md", import.meta.url), "utf8"), /Wildfire Games[\s\S]*by-sa\/3\.0/);
  for (const n of Object.keys(NATIONS)) assert.match(listes, new RegExp(`${n}: \\[`));
});

test("les batailles des livres mènent au bon acte, et disent ce qui est vrai", () => {
  const livres = Object.values(BATAILLES).filter((b) => b.uchronie);
  assert.ok(livres.length >= 6);
  for (const b of livres) {
    assert.match(b.uchronie.lien, /^https:\/\/kriegsenki\.keogo\.workers\.dev\/acte\.html#a\d/, b.nom);
    assert.match(b.source, /Krieg Senki/, b.nom);
    assert.ok(b.doute.length > 80 && b.doute.length < 460, `${b.nom} : ${b.doute.length}`);
    assert.ok(LIVRES.some((l) => l.batailles?.includes(b.cle)), `${b.nom} : aucun livre ne la propose`);
    for (const m of b.moments) assert.match(m.source, /Krieg Senki/, m.titre);
    // Dans leurs souvenirs, Io et Ia parlent par leur nom.
    assert.ok(HISTOIRES[b.cle].avant.every(([q]) => ["io", "ia", ""].includes(q)), b.nom);
  }
  for (const l of LIVRES) for (const k of l.batailles ?? []) assert.ok(k in BATAILLES, k);
});

test("chaque anecdote a un thème connu et figure dans la liste de vérification", () => {
  const doc = readFileSync(new URL("../docs/anecdotes.md", import.meta.url), "utf8");
  for (const a of ANECDOTES) { assert.ok(a.theme in THEMES, a.titre); assert.ok(doc.includes(`| ${a.titre} |`), a.titre); }
  assert.ok(doc.includes(`Il y a ${ANECDOTES.length} anecdotes`), "le compte est à jour");
  for (const etat of ["relu", "à vérifier"]) assert.ok(doc.includes(`(${doc.split(`| ${etat} |`).length - 1})`), etat);
});
