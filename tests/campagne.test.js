import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { armeeDe } from "../armees/index.js";
import { BATAILLES } from "../batailles/index.js";
import { CADRES, CAMPAGNES, placer } from "../campagnes/index.js";
import * as M from "../campagnes/moteur.js";
import { monter, resoudre } from "../campagnes/resoudre.js";
import { CARTES } from "../cartes/index.js";
import { DECORS } from "../jeu/decors.js";
import { MODELES } from "../moteur/unites.js";

const outils = { armeeDe, BATAILLES }, hasardDe = (g) => () => { g = (Math.imul(g, 1664525) + 1013904223) >>> 0; return g / 4294967296; };
const compter = (k) => k.bataille.flatMap((t) => t.ligne ?? [t]).reduce((s, t) => s + t.hommes, 0);

/** Une partie entière, jouée par quelqu'un de raisonnable et d'un peu fantasque. Les batailles se tirent au sort. */
function jouer(c, graine, observer = () => {}) {
  const e = M.commencer(c, { graine }), h = hasardDe(graine * 31 + 7);
  let pas = 0;
  while (!e.fin && pas++ < 500) {
    observer(e);
    if (e.attente?.type === "recit") {
      const r = M.recitDe(c, e), l = M.choixDe(r, e).filter((x) => !x.non);
      assert.ok(l.length, `${c.cle} : aucun choix possible dans « ${r.titre} »`);
      assert.ok(M.choisir(c, e, l[Math.floor(h() * l.length)].i)); M.poursuivre(c, e);
    } else if (e.attente?.type === "bataille") {
      const b = M.preparerBataille(c, e, e.attente.cle, outils), p = compter(b.camps[0]) / (compter(b.camps[0]) + compter(b.camps[1])), gagne = h() < p + 0.15;
      M.conclure(c, e, { gagne, siens: e.armee.filter((t) => t.hommes).map((t) => ({ code: t.code, part: gagne ? 0.93 : 0.7, points: 60, aneantie: !gagne && h() < 0.1 })), ennemis: { hommes: compter(b.camps[1]), pertes: 3000 } }); M.poursuivre(c, e);
    } else if (e.route) M.decider(c, e, "continuer");
    else {
      for (const o of M.offres(c, e)) if (!o.non && e.or > o.prix + 6) M.recruter(c, e, o.i);
      const q = M.quinzaines(e), rs = M.routes(c, e).filter((r) => !r.ferme), neufs = rs.filter((r) => !e.visites.includes(r.vers)), ds = M.decisions(c, e).filter((d) => !d.non), va = neufs.length ? neufs : rs;
      if (q < 1.5 && M.acheterBle(c, e)) continue;
      if (q < 2.2 && ds.some((d) => d.cle === "fourrager") && h() < 0.85) M.decider(c, e, "fourrager");
      else if (e.moral < 0.4 || h() < 0.08 || !rs.length) M.decider(c, e, h() < 0.5 ? "reposer" : "entrainer");
      else M.marcher(c, e, va[Math.floor(h() * va.length)].vers);
    }
  }
  assert.ok(e.fin, `${c.cle} ${graine} : la partie ne finit pas`);
  return e;
}

for (const c of Object.values(CAMPAGNES)) {
  test(`${c.general} : les lieux, les routes, les voix et les décors existent tous`, () => {
    assert.ok(existsSync(new URL(`../campagnes/cartes/${c.carte}.webp`, import.meta.url)));
    for (const [id, l] of Object.entries(c.lieux)) { const p = placer(CADRES[c.carte], l.lon, l.lat); assert.ok(p.x > 30 && p.y > 30 && p.x < CADRES[c.carte].l - 30 && p.y < CADRES[c.carte].h - 30, `${id} sort de la carte`); }
    for (const r of c.routes) assert.ok(c.lieux[r.a] && c.lieux[r.b] && r.tours > 0, `${r.a} ${r.b}`);
    for (const t of [...c.armee, ...Object.values(c.lieux).flatMap((l) => l.recrues ?? [])]) { assert.ok(MODELES[t.modele], t.modele); assert.ok(/^(\d+(re|e) |Troupe|Ligne|Garde|Cavalerie|Phalange|Légion|Armée|.*légion)/.test(t.nom), t.nom); }
    const dits = [...c.recits.map((r) => [r.cle, r.texte]), ...c.recits.flatMap((r) => (r.choix ?? []).filter((x) => Array.isArray(x.suite)).map((x) => [r.cle, x.suite])), ...Object.entries(c.fins).map(([k, f]) => [k, f.texte])];
    for (const [cle, l] of dits) for (const [q, t] of l) { assert.ok(q === "" || ["io", "ia", c.cle].includes(q) || c.voix[q], `${cle} : ${q}`); assert.ok(t.length > 1 && t.length < 270, `${cle} : ${t.length} signes`); }
    for (const r of [...c.recits, ...Object.values(c.fins)]) assert.ok(DECORS[r.decor], `décor ${r.decor}`);
    for (const r of c.recits) { if (r.vrai) assert.ok(r.source, `${r.cle} : sans source`); assert.equal(new Set(c.recits.map((x) => x.cle)).size, c.recits.length); }
    for (const [k, b] of Object.entries(c.batailles)) { assert.ok(CARTES[b.carte ?? BATAILLES[b.comme].carte], k); if (b.decor) assert.ok(DECORS[b.decor], k); }
  });

  test(`${c.general} : cent parties se finissent, et chaque récit peut arriver`, () => {
    const vus = new Set(), fins = {}, menes = new Set();
    for (let g = 1; g <= 100; g++) {
      const e = jouer(c, g * 7919, (x) => {
        if (x.attente?.type === "bataille") menes.add(x.attente.cle);
        assert.ok(x.vivres >= 0 && x.or >= 0 && x.moral >= 0 && x.moral <= 1 && x.renom >= 0 && x.renom <= 100);
        for (const t of x.armee) assert.ok(Number.isInteger(t.hommes) && t.hommes >= 0 && t.materiel >= 0 && t.materiel <= 3, `${t.nom} ${t.hommes}`);
      });
      for (const k of Object.keys(e.vus)) vus.add(k);
      fins[e.fin] = (fins[e.fin] ?? 0) + 1;
    }
    const oublies = c.recits.filter((r) => !vus.has(r.cle)).map((r) => r.cle);
    assert.ok(oublies.length <= 2, `jamais vus : ${oublies.join(", ")}`);
    assert.ok(Object.keys(fins).length >= 3, JSON.stringify(fins));
    assert.ok(menes.size >= Object.keys(c.batailles).length - 1, `batailles : ${[...menes]}`);
  });

  test(`${c.general} : chaque bataille se prépare, voyage entre deux fils, et garde le compte des hommes`, () => {
    for (const cle of Object.keys(c.batailles)) {
      const e = M.commencer(c, { graine: 3 }), b = structuredClone(M.preparerBataille(c, e, cle, outils)), avec = c.batailles[cle].avec, attendus = e.armee.filter((t) => t.hommes / b.echelle >= 24 && (!avec || avec(MODELES[t.modele]))).reduce((s, t) => s + t.hommes, 0);
      assert.ok(Math.abs(compter(b.camps[0]) - attendus) < 40, `${cle} : ${compter(b.camps[0])} au lieu de ${attendus}`);
      const etat = monter(b, 1), codes = etat.unites.map((u) => u.id);
      assert.equal(new Set(codes).size, codes.length, `${cle} : deux troupes du même nom`);
      for (const camp of ["io", "ia"]) assert.equal(etat.unites.filter((u) => u.camp === camp && u.general).length, 1, `${cle} : un général par camp`);
      for (const u of etat.unites) if (!u.attendu) assert.ok(u.x > 0 && u.y > 0 && u.x < 1600 && u.y < 1000, `${cle} : ${u.nom} hors du terrain (${Math.round(u.x)}, ${Math.round(u.y)})`);
    }
  });
}

test("une partie enregistrée reprend exactement où elle en était", () => {
  const c = CAMPAGNES.hannibal, a = M.commencer(c, { graine: 5 });
  M.choisir(c, a, 0); M.poursuivre(c, a); M.choisir(c, a, 0); M.poursuivre(c, a);
  const b = JSON.parse(JSON.stringify(a));
  for (const e of [a, b]) { M.marcher(c, e, "sagonte"); M.choisir(c, e, 1); M.poursuivre(c, e); M.decider(c, e, "reposer"); }
  assert.deepEqual(JSON.parse(JSON.stringify(b)), JSON.parse(JSON.stringify(a)));
});

test("une bataille confiée aux officiers revient avec ses morts, ses blessés et son expérience", () => {
  const c = CAMPAGNES.hannibal, e = M.commencer(c, { graine: 2 });
  e.lieu = "rhone"; e.attente = { type: "bataille", cle: "rhone" };
  const avant = M.hommesDe(e), r = resoudre(structuredClone(M.preparerBataille(c, e, "rhone", outils)), 4, "hannibal");
  // Une troupe partagée en corps ne revient qu'une fois.
  assert.equal(new Set(r.siens.map((s) => s.code)).size, r.siens.length);
  for (const s of r.siens) assert.ok(e.armee.some((t) => t.code === s.code), s.code);
  const bilan = M.conclure(c, e, r);
  assert.equal(M.hommesDe(e) + bilan.morts + bilan.blesses, avant);
  assert.equal(e.drapeaux["bataille-rhone"], r.gagne ? "gagnee" : r.gagne === false ? "perdue" : "nulle");
  assert.ok(e.armee.some((t) => t.points > c.armee.find((x) => x.code === t.code).points));
  M.poursuivre(c, e);
});

test("la faim fait partir les hommes, le repos ramène les blessés", () => {
  const c = CAMPAGNES.alexandre, faim = M.commencer(c, { graine: 1 }), repos = M.commencer(c, { graine: 1 });
  for (const e of [faim, repos]) { e.attente = null; for (const r of c.recits) e.vus[r.cle] = 1; }
  faim.vivres = 0; const n = M.hommesDe(faim); M.decider(c, faim, "reposer"); assert.ok(M.hommesDe(faim) < n * 0.96);
  repos.armee[0].blesses = 1000; const m = repos.armee[0].hommes; M.decider(c, repos, "reposer"); assert.ok(repos.armee[0].hommes >= m + 700);
});
