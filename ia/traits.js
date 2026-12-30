// Ce que le réseau « voit » d'une bataille : des nombres, à peu près entre -1 et 1. Un seul endroit
// les calcule, pour l'entraînement (Node) comme pour le jeu (navigateur) : sinon les deux divergent.
// Rien de caché : ni les ordres de l'autre, ni ce que nos troupes ne voient pas.
import { borner, distance } from "../moteur/geometrie.js";
import { epaisseur, fiche } from "../moteur/unites.js";
import { OUVRAGES } from "../moteur/ouvrages.js";

/** Les traits d'une troupe, dans l'ordre. Leur nom sert au cours et à l'écran d'apprentissage. */
export const TRAITS_TROUPE = [
  "poids", "effectif", "rangs", "fatigue", "courage", "en fuite", "perdue", "encerclée", "se bat de face", "prise de flanc", "prise à revers",
  "infanterie lourde", "infanterie légère", "archers en ligne", "cavalerie", "éléphants", "piques", "arme", "protection", "nerfs", "élan",
  "portée", "munitions", "vitesse", "expérience", "matériel", "général", "avance", "côté", "ennemi proche", "face à lui", "au-dessus de lui",
  "sous les arbres", "dans la boue", "loin du camp", "profondeur", "derrière un mur", "entourée d'amis",
];
export const TRAITS_BATAILLE = ["mon camp pillé", "mon camp pris", "son camp pillé", "son camp pris", "temps passé", "je tiens la place", "mes murs", "ses murs"];
export const N_TROUPE = TRAITS_TROUPE.length, N_BATAILLE = TRAITS_BATAILLE.length;

const moyenne = (l, f) => l.reduce((s, x) => s + f(x), 0) / (l.length || 1);
const debout = (u) => !u.fuite && !u.perdue;

function traitsTroupe(u, amis, ennemis, etat, repere, murs) {
  const f = fiche(u), { gx, gy, ax, ay } = repere, r = etat.relief, camp = etat.camps?.[u.camp];
  let e = null, d = 600;
  for (const v of ennemis) { if (!debout(v)) continue; const n = distance(u, v); if (n < d) { d = n; e = v; } }
  let voisins = 0;
  for (const v of amis) if (v !== u && debout(v) && Math.abs(v.x - u.x) + Math.abs(v.y - u.y) < 170) voisins++;
  const oui = (x) => (x ? 1 : 0), elephants = f.effroi === "elephants";
  return [
    f.poids * (u.initial / f.hommes), u.effectif / (u.initial || 1), u.cohesion, u.fatigue, u.moral, oui(u.fuite), oui(u.perdue), oui(u.cerne),
    oui(u.engage?.cote === "front"), oui(u.engage?.cote === "flanc"), oui(u.engage?.cote === "dos"),
    oui(u.type === "lourde" && !elephants && f.pointes <= 2), oui(u.type === "legere"), oui(u.type === "archers"), oui(u.type === "cavalerie"), oui(elephants), oui(f.pointes > 2),
    Math.min(f.corps, 3) / 1.5, Math.min(f.protection, 3) / 1.5, f.trempe, f.masse / 2, f.tir && u.coups ? f.tir.portee / 150 : 0, u.coupsDepart ? u.coups / u.coupsDepart : 0, f.course / 7,
    u.niveau / 4, u.materiel / 3, oui(u.general),
    borner(((u.x - gx) * ax + (u.y - gy) * ay) / 300, -2, 2), borner(Math.abs(-(u.x - gx) * ay + (u.y - gy) * ax) / 300, 0, 2),
    d / 300, e ? Math.cos(Math.atan2(e.y - u.y, e.x - u.x) - u.cap) : 0, e && r ? borner((r.hauteurRapide(u.x, u.y) - r.hauteurRapide(e.x, e.y)) / 15, -2, 2) : 0,
    r ? (r.foretRapide ?? r.foret)(u.x, u.y) : 0, r ? Math.min(1, r.marais(u.x, u.y) + 2 * r.profondeurEau(u.x, u.y)) : 0,
    camp ? distance(u, camp) / 1000 : 0, borner(Math.log2(epaisseur(u)), -2, 2), oui(murs.some((o) => distance(u, o) < 32)), voisins / 5,
  ];
}

/**
 * L'état vu par un camp : { moi, lui } (une ligne par troupe, à plat) et { bataille }.
 * Les troupes qu'on attend encore n'y sont pas : personne ne sait qu'elles viennent.
 */
export function lireEtat(etat, camp) {
  const autre = camp === "io" ? "ia" : "io", l = { [camp]: [], [autre]: [] };
  for (const u of etat.unites) if (!u.attendu) l[u.camp].push(u);
  const milieu = (c) => { const b = l[c].filter(debout), s = b.length ? b : l[c]; return { x: moyenne(s, (u) => u.x), y: moyenne(s, (u) => u.y) }; };
  const a = milieu(camp), b = milieu(autre), n = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const cote = (c, de, vers) => {
    const repere = { gx: de.x, gy: de.y, ax: (vers.x - de.x) / n, ay: (vers.y - de.y) / n }, murs = (etat.ouvrages ?? []).filter((o) => o.camp === c && o.debout && OUVRAGES[o.type].bloque);
    const sortie = new Float32Array(l[c].length * N_TROUPE);
    l[c].forEach((u, i) => sortie.set(traitsTroupe(u, l[c], l[c === camp ? autre : camp], etat, repere, murs), i * N_TROUPE));
    return sortie;
  };
  const murs = (c) => { const m = (etat.ouvrages ?? []).filter((o) => o.camp === c && OUVRAGES[o.type].bloque); return m.length ? m.filter((o) => o.debout).length / m.length : 0; };
  const k = (c) => etat.camps?.[c], prise = (c) => k(c)?.prise ?? 0, pris = (c) => (k(c)?.pris ? 1 : 0);
  return {
    moi: cote(camp, a, b), lui: cote(autre, b, a),
    bataille: Float32Array.of(prise(camp), pris(camp), prise(autre), pris(autre), (etat.temps ?? 0) / 7200, etat.siege === camp ? 1 : etat.siege ? -1 : 0, murs(camp), murs(autre)),
  };
}

// ---------- Ce qui sert à choisir un plan : la situation en une seule ligne ----------
const GENRES = [(f, u) => u.type === "lourde" && f.effroi !== "elephants" && f.pointes <= 2, (f) => f.pointes > 2, (f, u) => u.type === "archers", (f, u) => u.type === "legere", (f, u) => u.type === "cavalerie" && f.serree, (f, u) => u.type === "cavalerie" && !f.serree, (f) => f.effroi === "elephants"];
const NOMS = ["lignes", "piques", "archers", "légers", "cavalerie lourde", "cavalerie légère", "éléphants"];
export const TRAITS_SITUATION = [...NOMS.map((n) => `mes ${n}`), ...NOMS.map((n) => `ses ${n}`), "rapport des forces", "mon courage", "son courage", "ma fatigue", "mes rangs", "ses rangs", "ma ligne se bat", "distance", "je suis plus haut", "eau entre nous", "bois", "mes flèches", "ses flèches", "mes murs", "ses murs", "mon camp menacé", "temps passé", "début"];
export const N_SITUATION = TRAITS_SITUATION.length;

export function lireSituation(etat, camp) {
  const autre = camp === "io" ? "ia" : "io", vivantes = (c) => etat.unites.filter((u) => u.camp === c && debout(u)), A = vivantes(camp), B = vivantes(autre);
  const force = (u) => (fiche(u).poids * u.effectif) / fiche(u).hommes, total = (l) => l.reduce((s, u) => s + force(u), 0) || 1e-6, ta = total(A), tb = total(B);
  const parts = (l, t) => GENRES.map((g) => l.reduce((s, u) => s + (g(fiche(u), u) ? force(u) : 0), 0) / t);
  const c = (l) => ({ x: moyenne(l, (u) => u.x), y: moyenne(l, (u) => u.y) }), a = c(A), b = B.length ? c(B) : a, r = etat.relief, d = distance(a, b);
  let eau = 0, bois = 0;
  if (r) for (let i = 1; i < 12; i++) { const x = a.x + ((b.x - a.x) * i) / 12, y = a.y + ((b.y - a.y) * i) / 12; eau = Math.max(eau, Math.min(1, r.profondeurEau(x, y))); bois += (r.foretRapide ?? r.foret)(x, y) > 0.5 ? 1 / 11 : 0; }
  const m = (l, f) => (l.length ? moyenne(l, f) : 0), fleches = (l, t) => l.reduce((s, u) => s + (fiche(u).tir && u.coupsDepart ? (force(u) * u.coups) / u.coupsDepart : 0), 0) / t;
  const murs = (q) => { const w = (etat.ouvrages ?? []).filter((o) => o.camp === q && o.debout && OUVRAGES[o.type].bloque).length; return Math.min(1, w / 20); }, k = etat.camps?.[camp];
  return Float32Array.of(
    ...parts(A, ta), ...parts(B, tb), borner(Math.log2(ta / tb), -2, 2), m(A, (u) => u.moral), m(B, (u) => u.moral), m(A, (u) => u.fatigue), m(A, (u) => u.cohesion), m(B, (u) => u.cohesion),
    m(A, (u) => (u.engage ? 1 : 0)), d / 600, r ? borner((m(A, (u) => r.hauteurRapide(u.x, u.y)) - m(B, (u) => r.hauteurRapide(u.x, u.y))) / 15, -2, 2) : 0, eau, bois, fleches(A, ta), fleches(B, tb), murs(camp), murs(autre),
    k && !k.pris && B.some((u) => distance(u, k) < 260) ? 1 : 0, (etat.temps ?? 0) / 7200, etat.tour === 0 ? 1 : 0,
  );
}
