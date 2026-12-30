// La campagne : une armée, une route, du pain, et des gens qui ne sont pas d'accord. Ce fichier ne
// connaît ni l'écran ni l'histoire : il applique des règles à un état. L'histoire est dans hannibal.js,
// cesar.js et alexandre.js. Tout l'état est fait de nombres et de textes : on peut l'enregistrer tel quel.
//
// Un tour dure quinze jours. À chaque tour, une seule grande décision : marcher, fourrager, se reposer,
// entraîner, éclairer, ou ce que propose l'endroit. Recruter, équiper et fondre deux troupes ne prennent pas de tour.
import { NATIONS } from "../armees/index.js";
import { experienceGagnee, MATERIELS, NIVEAUX, niveauDe } from "../moteur/qualite.js";
import { MODELES } from "../moteur/unites.js";

const borner = (v, a, b) => Math.max(a, Math.min(b, v));
export const hasard = (e) => { e.graine = (Math.imul(e.graine, 1664525) + 1013904223) >>> 0; return e.graine / 4294967296; };
export const hommesDe = (e) => e.armee.reduce((s, t) => s + t.hommes, 0);
const actives = (e) => e.armee.filter((t) => t.hommes > 0);

/** Combien de quinzaines l'armée peut manger. Les vivres se comptent en milliers d'hommes nourris quinze jours. */
export const quinzaines = (e) => e.vivres / Math.max(1, hommesDe(e) / 1000);

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export function dateDe(c, tour) { const j = c.depart.mois * 2 + (c.depart.moitie ?? 0) + tour, an = c.depart.an + Math.floor(j / 24), m = Math.floor((((j % 24) + 24) % 24) / 2); return { an, mois: m, hiver: m === 11 || m < 2, texte: `${j % 2 ? "Fin" : "Début"} ${MOIS[m]} ${-an} av. J.-C.` }; }

// ---------- Commencer, enregistrer ----------
export function commencer(c, { force = "rivale", difficulte = "normal", graine = 1, joueur = "Io" } = {}) {
  const e = {
    version: 1, cle: c.cle, joueur, force, difficulte, graine: graine >>> 0 || 1, tour: 0, lieu: c.depart.lieu, route: null,
    vivres: c.depart.vivres, or: c.depart.or, moral: c.depart.moral, renom: c.depart.renom, armes: 0,
    armee: c.armee.map((t) => ({ hommes: 0, points: 100, materiel: 1, blesses: 0, ...t, plein: t.hommes, faits: [] })),
    drapeaux: {}, ailleurs: {}, vus: {}, epuise: {}, recrues: {}, carnet: [], attente: null, eclaire: false, fin: null, visites: [c.depart.lieu], batailles: 0,
  };
  noter(c, e, c.depart.texte);
  chercherRecit(c, e);
  return e;
}
export const copier = (e) => JSON.parse(JSON.stringify(e));
const noter = (c, e, texte) => { if (texte) e.carnet.push({ tour: e.tour, texte }); };

// ---------- Ce que l'histoire peut faire à l'état ----------
/** Les outils donnés aux récits. `quoi` choisit des troupes : une liste de codes, ou une fonction. */
export function outils(c, e) {
  const troupes = (quoi) => actives(e).filter((t) => !quoi || (Array.isArray(quoi) ? quoi.includes(t.code) : quoi(MODELES[t.modele], t)));
  const o = {
    e, c, troupes, hasard: () => hasard(e), hommes: () => hommesDe(e),
    /** En quinzaines pour toute l'armée. */
    vivres(n) { e.vivres = Math.max(0, e.vivres + (n * hommesDe(e)) / 1000); return o; },
    or(n) { e.or = Math.max(0, Math.round(e.or + n)); return o; },
    moral(n) { e.moral = borner(e.moral + n, 0.05, 1); return o; },
    renom(n) { e.renom = borner(e.renom + n, 0, 100); return o; },
    armes(n) { e.armes = Math.max(0, e.armes + n); return o; },
    points(n, quoi) { for (const t of troupes(quoi)) t.points = Math.max(0, t.points + n); return o; },
    materiel(n, quoi) { for (const t of troupes(quoi)) t.materiel = borner(t.materiel + n, 0, MATERIELS.length - 1); return o; },
    pertes(part, quoi) { let n = 0; for (const t of troupes(quoi)) { const m = Math.round(t.hommes * part); t.hommes -= m; n += m; } e.morts = (e.morts ?? 0) + n; return o; },
    /** De nouveaux hommes : ils complètent la troupe du même code, ou en forment une nouvelle. */
    rejoindre(t) {
      const la = e.armee.find((x) => x.code === t.code);
      if (!la) e.armee.push({ points: 100, materiel: 1, blesses: 0, faits: [], ...t, plein: t.hommes });
      else { const n = la.hommes + t.hommes; la.points = Math.round((la.points * la.hommes + (t.points ?? 0) * t.hommes) / Math.max(1, n)); la.hommes = n; la.plein = Math.max(la.plein, n); }
      return o;
    },
    partir(code) { e.armee = e.armee.filter((t) => t.code !== code); return o; },
    /** Donne des troupes à un lieutenant, qui part avec. Elles reviendront, ou pas. */
    confier(codes, qui) { e.ailleurs[qui] = e.armee.filter((t) => codes.includes(t.code)); e.armee = e.armee.filter((t) => !codes.includes(t.code)); return o; },
    reprendre(qui, part = 1, points = 0) { for (const t of e.ailleurs[qui] ?? []) e.armee.push({ ...t, hommes: Math.round(t.hommes * part), points: t.points + points }); delete e.ailleurs[qui]; return o; },
    /** Ce qu'une terre a déjà donné, ou perdu dans un incendie : de 0 (intacte) à 1 (vide). */
    bruler(lieux, n = 0.8) { for (const l of lieux) e.epuise[l] = Math.min(1, Math.max(e.epuise[l] ?? 0, n)); return o; },
    drapeau(k, v = true) { e.drapeaux[k] = v; return o; },
    temps(n) { for (let i = 0; i < n && !e.fin; i++) passer(c, e, { repos: 0.4 }); return o; },
    aller(lieu) { e.lieu = lieu; e.route = null; if (!e.visites.includes(lieu)) e.visites.push(lieu); return o; },
    bataille(cle) { e.attente = { type: "bataille", cle }; return o; },
    noter(t) { noter(c, e, t); return o; },
    finir(cle) { e.fin = cle; return o; },
  };
  return o;
}

// ---------- Le temps qui passe ----------
/** Quinze jours : on mange, on se remet, on s'use. `route` : le chemin qu'on suit, `repos` : de 0 à 1. */
function passer(c, e, { route = null, repos = 0 } = {}) {
  e.tour++;
  const d = dateDe(c, e.tour), lieu = c.lieux[e.lieu], rude = route?.rude ?? 0;
  // En marche, une armée prend un peu partout sur son passage. Pas en montagne.
  e.vivres = Math.max(0, e.vivres - (hommesDe(e) / 1000) * (route ? (rude > 0.03 ? 1.15 : 0.7) : 1));
  // Les blessés : beaucoup reviennent si on s'arrête, peu si on marche.
  for (const t of e.armee) { const r = Math.round(t.blesses * (0.25 + 0.5 * repos)); t.hommes += r; t.blesses = Math.max(0, Math.round((t.blesses - r) * 0.7)); }
  if (e.vivres <= 0) { // la faim
    e.moral = borner(e.moral - 0.12, 0.05, 1);
    for (const t of actives(e)) t.hommes -= Math.round(t.hommes * 0.06);
    noter(c, e, "Plus rien à manger. Des hommes sont partis dans la nuit.");
  }
  // La fatigue de la route, le froid, la montagne : ça tue plus que les batailles.
  const usure = rude * (d.hiver ? 1.7 : 1) + (d.hiver && !lieu?.quartiers && repos < 0.5 ? 0.012 : 0);
  if (usure) for (const t of actives(e)) t.hommes -= Math.round(t.hommes * usure * (MODELES[t.modele].effroi === "elephants" ? 2.5 : 1) * (0.7 + 0.6 * hasard(e)));
  if (rude) e.moral = borner(e.moral - rude * 1.2, 0.05, 1);
  // Un courage moyen revient tout seul ; un renom trop haut s'oublie.
  e.moral += (0.62 - e.moral) * 0.04;
  if (e.moral < 0.25) { for (const t of actives(e)) t.hommes -= Math.round(t.hommes * 0.04); noter(c, e, "On ne croit plus en toi. Des hommes désertent."); }
  // La terre se remet, lentement.
  for (const l of Object.keys(e.epuise)) e.epuise[l] = Math.max(0, e.epuise[l] - (d.hiver ? 0.05 : 0.18));
  for (const t of e.armee) t.hommes = Math.max(0, t.hommes);
}

const chemin = (c, a, b) => c.routes.find((r) => (r.a === a && r.b === b) || (r.b === a && r.a === b && !r.sens));
/** Les routes ouvertes depuis ici : [{ vers, tours, rude, texte, ferme }]. `ferme` : la raison, si elle est fermée. */
export function routes(c, e) {
  if (e.route || e.attente || e.fin) return [];
  return c.routes.filter((r) => (r.a === e.lieu || (r.b === e.lieu && !r.sens)) && (!r.si || r.si(e))).map((r) => ({ vers: r.a === e.lieu ? r.b : r.a, tours: r.tours, rude: r.rude ?? 0, texte: r.texte ?? "", ferme: r.ferme?.(e, dateDe(c, e.tour)) || null }));
}

// ---------- Les décisions ----------
/** Ce qu'une région peut donner, en milliers d'hommes nourris quinze jours, pour une richesse de 1. */
const RICHESSE = 1.7;
/** Ce qu'on peut faire ce tour-ci. `effet` : ce que ça change, en clair. */
export function decisions(c, e) {
  if (e.attente || e.fin) return [];
  if (e.route) return [{ cle: "continuer", nom: "Continuer la marche", effet: `Encore ${e.route.reste} quinzaine${e.route.reste > 1 ? "s" : ""} jusqu'à ${c.lieux[e.route.vers].nom}.` }];
  const l = c.lieux[e.lieu], d = dateDe(c, e.tour), reste = Math.max(0, RICHESSE * (l.richesse ?? 0) * (1 - (e.epuise[e.lieu] ?? 0)) * (d.hiver ? 0.45 : 1)), gain = Math.min(reste, 60 + 0.9 * hommesDe(e) / 1000 * 2) / Math.max(1, hommesDe(e) / 1000);
  const verts = actives(e).filter((t) => t.points < 250).length, blesses = e.armee.reduce((s, t) => s + t.blesses, 0);
  return [
    { cle: "fourrager", nom: "Chercher du blé", effet: reste > 4 ? `${gain >= 1.5 ? `Environ ${(gain / 2).toFixed(1).replace(".", ",")} mois de vivres.` : gain >= 0.7 ? "Environ quinze jours de vivres." : "Quelques jours de vivres."} ${l.camp === "ami" ? "Tes alliés n'aimeront pas ça." : ""}` : "Il n'y a plus rien à prendre ici.", non: reste <= 4 },
    { cle: "reposer", nom: "Se reposer", effet: blesses > 200 ? `Des blessés reviennent (${(Math.round(blesses / 100) * 100).toLocaleString("fr-FR")} à soigner). Le courage remonte.` : "Le courage remonte.", non: false },
    { cle: "entrainer", nom: "Entraîner", effet: verts ? `${verts} troupe${verts > 1 ? "s" : ""} apprend${verts > 1 ? "ent" : ""} le métier. Les vétérans, eux, n'apprennent plus rien sans se battre.` : "Tes hommes n'ont plus rien à apprendre ici.", non: !verts },
    { cle: "eclairer", nom: "Envoyer des éclaireurs", effet: e.eclaire ? "C'est fait : à la prochaine bataille, tu arriveras le premier." : "À la prochaine bataille, tu choisis le terrain et tu as le temps de bâtir.", non: e.eclaire },
    ...(l.actions ?? []).filter((a) => !a.si || a.si(e)).map((a) => ({ cle: a.cle, nom: a.nom, effet: a.effet, non: Boolean(a.cout && e.or < a.cout), prix: a.cout, propre: true })),
  ];
}

/** Applique une décision, fait passer le temps, et cherche ce que l'histoire a à dire. */
export function decider(c, e, cle) {
  if (e.attente || e.fin) return e;
  const l = c.lieux[e.lieu], k = hommesDe(e) / 1000;
  if (cle === "continuer") avancer(c, e);
  else if (cle === "fourrager") {
    const d = dateDe(c, e.tour), reste = RICHESSE * (l.richesse ?? 0) * (1 - (e.epuise[e.lieu] ?? 0)) * (d.hiver ? 0.45 : 1), cavaliers = actives(e).filter((t) => MODELES[t.modele].type === "cavalerie").reduce((s, t) => s + t.hommes, 0), pris = Math.min(reste, (60 + 1.8 * k) * (0.85 + 0.3 * hasard(e)) * (cavaliers > 2000 ? 1 : 0.75));
    e.vivres += pris + k * 0.35; // pendant qu'on cherche, on mange une partie de ce qu'on trouve
    e.epuise[e.lieu] = Math.min(1, (e.epuise[e.lieu] ?? 0) + pris / Math.max(1, RICHESSE * (l.richesse ?? 1)));
    if (l.camp === "ami") e.renom = borner(e.renom - 6, 0, 100); else if (l.camp === "ennemi") e.renom = borner(e.renom + 1, 0, 100);
    passer(c, e, { repos: 0.25 });
  } else if (cle === "reposer") { e.moral = borner(e.moral + 0.09 * (e.vivres > k ? 1 : 0.2), 0, 1); passer(c, e, { repos: 1 }); }
  else if (cle === "entrainer") { for (const t of actives(e)) if (t.points < 250) t.points = Math.min(250, t.points + 45); passer(c, e, { repos: 0.35 }); }
  else if (cle === "eclairer") { e.eclaire = true; passer(c, e, { repos: 0.4 }); }
  else {
    const a = (l.actions ?? []).find((x) => x.cle === cle);
    if (!a || (a.si && !a.si(e)) || (a.cout && e.or < a.cout)) return e;
    if (a.cout) e.or -= a.cout;
    a.faire(outils(c, e));
    if (a.dure !== 0) passer(c, e, { repos: 0.4 });
  }
  verifier(c, e);
  if (!e.attente) chercherRecit(c, e);
  return e;
}

export function marcher(c, e, vers) {
  const r = chemin(c, e.lieu, vers);
  if (!r || e.route || e.attente || e.fin || (r.si && !r.si(e)) || r.ferme?.(e, dateDe(c, e.tour))) return e;
  e.route = { de: e.lieu, vers, reste: r.tours, total: r.tours };
  // Ce qui arrive en chemin arrive en chemin : la marche reprendra après.
  chercherRecit(c, e, true);
  if (e.attente) return e;
  avancer(c, e);
  verifier(c, e);
  if (!e.attente) chercherRecit(c, e);
  return e;
}
function avancer(c, e) {
  const r = chemin(c, e.route.de, e.route.vers);
  passer(c, e, { route: r });
  if (--e.route.reste > 0) return;
  e.lieu = e.route.vers; e.route = null;
  if (!e.visites.includes(e.lieu)) { e.visites.push(e.lieu); noter(c, e, `Arrivée : ${c.lieux[e.lieu].nom}.`); }
}

function verifier(c, e) {
  if (e.fin || e.attente) return;
  if (hommesDe(e) < (c.minimum ?? 4000)) e.fin = "aneantie";
  else if (c.duree && e.tour >= c.duree) e.fin = "temps";
}

// ---------- Acheter, équiper, fondre : sans perdre de temps ----------
/** Qui veut s'engager ici, et à quel prix. */
export function offres(c, e) {
  if (e.route || e.attente || e.fin) return [];
  return (c.lieux[e.lieu].recrues ?? []).map((r, i) => {
    const cle = `${e.lieu}|${i}`, pris = e.recrues[cle] ?? 0, reste = Math.max(0, (typeof r.hommes === "function" ? r.hommes(e) : r.hommes) - pris);
    return { ...r, cle, i, reste, lot: Math.min(reste, r.lot ?? 1000), prix: Math.round((Math.min(reste, r.lot ?? 1000) / 1000) * r.prix), non: r.si && !r.si(e) ? r.sinon ?? "Pas encore." : reste <= 0 ? "Plus personne." : null };
  });
}
export function recruter(c, e, i) {
  const o = offres(c, e)[i];
  if (!o || o.non || e.or < o.prix || !o.lot) return false;
  e.or -= o.prix; e.recrues[o.cle] = (e.recrues[o.cle] ?? 0) + o.lot;
  outils(c, e).rejoindre({ code: o.code, modele: o.modele, nom: o.nom, hommes: o.lot, points: o.points ?? 40, materiel: o.materiel ?? 1 });
  return true;
}
/** Un lot d'armes équipe trois mille hommes, un cran mieux. */
export const lotsPour = (t) => Math.max(1, Math.round(t.hommes / 3000));
export function equiper(e, code) {
  const t = e.armee.find((x) => x.code === code);
  if (!t || !t.hommes || t.materiel >= MATERIELS.length - 1 || e.armes < lotsPour(t)) return false;
  e.armes -= lotsPour(t); t.materiel++;
  return true;
}
/** Deux troupes du même modèle n'en font plus qu'une : moins de noms, mais des rangs pleins. */
export function fondre(e, code, dans) {
  const a = e.armee.find((x) => x.code === code), b = e.armee.find((x) => x.code === dans);
  if (!a || !b || a === b || a.modele !== b.modele) return false;
  const n = a.hommes + b.hommes;
  b.points = Math.round((a.points * a.hommes + b.points * b.hommes) / Math.max(1, n)); b.materiel = Math.round((a.materiel * a.hommes + b.materiel * b.hommes) / Math.max(1, n));
  b.hommes = n; b.blesses += a.blesses; b.plein = Math.max(b.plein, n);
  e.armee = e.armee.filter((x) => x !== a);
  return true;
}

/** Acheter du blé, là où l'on n'est pas en guerre. Rend { prix, quinzaines, non }. */
export function ble(c, e) {
  const l = c.lieux[e.lieu], k = hommesDe(e) / 1000, reste = (l.richesse ?? 0) * (1 - (e.epuise[e.lieu] ?? 0)), prix = Math.max(3, Math.round(k * 0.2));
  return { prix, non: e.route || e.attente || e.fin ? "Pas maintenant." : l.camp === "ennemi" ? "On ne te vend rien ici." : reste < k * 0.5 ? "Les marchés sont vides." : e.or < prix ? "Pas assez d'argent." : null };
}
export function acheterBle(c, e) {
  const b = ble(c, e);
  if (b.non) return false;
  const k = hommesDe(e) / 1000;
  e.or -= b.prix; e.vivres += k; e.epuise[e.lieu] = Math.min(1, (e.epuise[e.lieu] ?? 0) + (k * 0.6) / Math.max(1, c.lieux[e.lieu].richesse));
  return true;
}

// ---------- L'histoire ----------
function chercherRecit(c, e, enChemin = false) {
  if (e.fin || e.attente) return;
  const o = { ...dateDe(c, e.tour), hommes: hommesDe(e), quinzaines: quinzaines(e), hasard: () => hasard(e) };
  const r = c.recits.find((x) => !e.vus[x.cle] && (!enChemin || x.route) && (!x.lieu || (x.lieu === e.lieu && !e.route)) && (!x.route || (e.route && [e.route.de, e.route.vers].includes(x.route[0]) && [e.route.de, e.route.vers].includes(x.route[1]))) && (!x.quand || x.quand(e, o)));
  if (r) { e.vus[r.cle] = e.tour + 1; e.attente = { type: "recit", cle: r.cle }; }
}
export const recitDe = (c, e) => (e.attente?.type === "recit" ? c.recits.find((r) => r.cle === e.attente.cle) : null);
/** Les choix d'un récit, avec ceux qui ne sont pas possibles aujourd'hui. */
export const choixDe = (r, e) => (r.choix ?? [{ texte: "Continuer" }]).map((x, i) => ({ ...x, i, non: x.si && !x.si(e) ? x.sinon ?? "Impossible aujourd'hui." : null }));

/** Rend ce que le choix a changé, pour l'écran : { avant, apres, suite }. */
export function choisir(c, e, i) {
  const r = recitDe(c, e), x = r && choixDe(r, e)[i];
  if (!x || x.non) return null;
  const avant = bilan(e);
  e.attente = null;
  const retour = x.effet?.(outils(c, e));
  if (x.noter) noter(c, e, x.noter);
  e.dernierChoix = { recit: r.cle, i };
  verifier(c, e);
  const suite = typeof retour === "object" && retour?.dire ? retour.dire : typeof x.suite === "function" ? x.suite(e) : x.suite;
  return { avant, apres: bilan(e), suite: suite ?? null };
}
/** Après un récit, un autre peut suivre tout de suite. */
export function poursuivre(c, e) { if (!e.attente) chercherRecit(c, e); return e; }
export const bilan = (e) => ({ hommes: hommesDe(e), vivres: quinzaines(e), or: e.or, moral: e.moral, renom: e.renom, armes: e.armes, tour: e.tour, blesses: e.armee.reduce((s, t) => s + t.blesses, 0) });

// ---------- Les batailles ----------
const largeur = (t, echelle) => Math.ceil(t.hommes / echelle / (t.rangs ?? MODELES[t.modele].rangs)) * MODELES[t.modele].ecartFile;
/**
 * Une troupe de huit mille hommes ne se commande pas d'une seule voix : au combat, elle se partage en corps
 * de taille comparable à ceux d'en face. Elle garde un seul nom, une seule expérience et une seule liste de morts.
 */
const CORPS = 340, BORD = 425, ROMAINS = ["", " I", " II", " III", " IV"];
export const codeDe = (code) => code.split("_")[0];
function diviser(t, echelle) {
  const sorte = MODELES[t.modele], n = sorte.effroi === "elephants" ? 1 : borner(Math.ceil(t.hommes / echelle / (sorte.type === "cavalerie" ? 200 : CORPS)), 1, 4);
  return n === 1 ? [t] : Array.from({ length: n }, (_, i) => ({ ...t, code: `${t.code}_${i + 1}`, nom: t.nom + ROMAINS[i + 1], hommes: Math.round(t.hommes / n) }));
}

/**
 * Range une liste de troupes comme le ferait n'importe quel général : les lignes au centre, le reste
 * derrière, les tireurs devant, les cavaliers aux ailes. Le joueur déplace ensuite ce qu'il veut.
 */
export function aligner(troupes, echelle, { large = 640 } = {}) {
  const l = troupes.filter((t) => t.hommes / echelle >= 24).flatMap((t) => diviser(t, echelle)), sorte = (t) => (MODELES[t.modele].effroi === "elephants" ? "elephants" : MODELES[t.modele].type), de = (...s) => l.filter((t) => s.includes(sorte(t)));
  // Autant de rangées qu'il en faut pour ne jamais dépasser la place qu'on a.
  const ranger = (liste, maximum) => { const r = [[]]; let place = 0; for (const t of liste) { const w = largeur(t, echelle) + 8; if (place && place + w > large && r.length < maximum) { r.push([]); place = 0; } r.at(-1).push(t); place += w; } return r; };
  const lignes = de("lourde", "archers"), sortie = [], rangees = ranger(lignes, 4);
  // Les plus fragiles au milieu de la première ligne, les plus solides à ses bouts : comme presque partout.
  rangees.forEach((r, i) => { const s = [...r].sort((a, b) => a.points - b.points), o = []; s.forEach((t, k) => (k % 2 ? o.push(t) : o.unshift(t))); if (o.length) sortie.push({ centre: 0, ligne: o.reverse().sort(() => 0).map((t) => fiche(t, { devant: -62 * i })) }); });
  const front = Math.max(120, ...rangees.map((r) => r.reduce((s, t) => s + largeur(t, echelle) + 8, 0)));
  const legers = de("legere"), devant = legers.length ? ranger(legers, 2) : [];
  devant.forEach((r, i) => sortie.push({ centre: 0, ligne: r.map((t) => fiche(t, { devant: 52 + 34 * i, consignes: [["approche", "replier"]] })) }));
  const betes = de("elephants");
  if (betes.length) sortie.push({ centre: 0, ligne: betes.map((t) => fiche(t, { devant: 54 + 34 * devant.length })) });
  // Les cavaliers aux ailes ; quand une aile est pleine, une deuxième vague se range derrière la première.
  const debut = lignes.length ? front / 2 + 26 : 8, cote = { g: [debut, 0], d: [debut, 0] };
  de("cavalerie").sort((a, b) => b.hommes - a.hommes).forEach((t, i) => {
    const q = i % 2 ? "g" : "d", w = largeur(t, echelle), c = cote[q];
    if (c[0] > debut && c[0] + w > BORD) { c[0] = debut; c[1]++; }
    sortie.push(fiche(t, { devant: -6 - 58 * c[1], droite: (q === "d" ? 1 : -1) * (c[0] + w / 2) })); c[0] += w + 14;
  });
  return sortie;
}
const fiche = (t, plus) => ({ code: t.code, modele: t.modele, nom: t.nom, hommes: t.hommes, niveau: niveauDe(t.points), materiel: t.materiel, ...(t.rangs && { rangs: t.rangs }), ...plus });

const minuscule = (t) => t[0].toLowerCase() + t.slice(1);
const valeur = (v, e) => (typeof v === "function" ? v(e) : v);
/** L'armée d'en face, à la bonne taille. `d` : { armee, hommes, niveau, materiel, moral } ou { troupes }. */
function enFace(d, armeeDe) {
  const l = d.troupes ?? armeeDe(d.armee).bataille.map((t) => ({ code: t.code, modele: t.modele, nom: t.nom, rangs: t.rangs, points: 100, materiel: 1, hommes: MODELES[t.modele].hommes }));
  const total = l.reduce((s, t) => s + t.hommes, 0), k = d.hommes ? d.hommes / total : 1;
  return l.map((t) => ({ points: 100, materiel: 1, ...t, hommes: Math.round(t.hommes * k), points: NIVEAUX[borner(niveauDe(t.points ?? 100) + (d.niveau ?? 0), 0, 4)].seuil, materiel: borner((t.materiel ?? 1) + (d.materiel ?? 0), 0, 3) }));
}

/**
 * Prépare une bataille pour le jeu, dans la même forme que batailles/index.js. Ton armée est la tienne,
 * avec ses morts et ses vétérans ; celle d'en face vient de l'histoire, à la date où tu arrives.
 */
export function preparerBataille(c, e, cle, { armeeDe, BATAILLES }) {
  const b = c.batailles[cle], f = typeof b.ennemi === "function" ? b.ennemi(e) : b.ennemi, h = b.comme ? BATAILLES[b.comme] : null, mien = b.cote ?? 0;
  // `fidele` : en face, exactement l'armée de la bataille historique, avec ses renforts et ses moments.
  const fidele = Boolean(b.fidele && h), siens = fidele ? [] : enFace(f, armeeDe), miens = actives(e).filter((t) => !b.avec || b.avec(MODELES[t.modele])), total = (l) => l.reduce((s, t) => s + t.hommes, 0), plus = Math.max(total(miens), total(siens)), echelle = fidele ? h.echelle : b.echelle ?? borner(Math.round(plus / 4600), 1, 14);
  const place = (i, defaut) => { const k = h?.camps[i]; return k ? { x: k.x, y: k.y, cap: k.cap, fuite: k.fuite, camp: k.camp, zone: k.zone } : defaut; };
  const moi = { ...place(mien, { x: 480, y: 500, cap: 0, fuite: [-1, 0], camp: [170, 500], zone: [60, 60, 660, 940] }), ...b.moi }, lui = { ...place(1 - mien, { x: 1100, y: 500, cap: Math.PI, fuite: [1, 0], camp: [1430, 500], zone: [940, 60, 1540, 940] }), ...b.lui };
  const chef = [...miens].filter((t) => MODELES[t.modele].type !== "legere" && MODELES[t.modele].effroi !== "elephants").sort((a, b2) => b2.points - a.points)[0]?.code;
  const depart = { moral: borner(0.62 + 0.42 * e.moral, 0.6, 1), fatigue: b.fatigue?.moi ?? 0 };
  const range = (l, plus2, large) => aligner(l, echelle, { large }).map((t) => (t.ligne ? { ...t, ligne: t.ligne.map((x) => ({ ...x, ...plus2(x) })) } : { ...t, ...plus2(t) }));
  const meilleur = [...siens].filter((t) => MODELES[t.modele].type !== "legere" && MODELES[t.modele].effroi !== "elephants").sort((a, b2) => b2.points - a.points || b2.hommes - a.hommes)[0]?.code;
  return {
    cle: `campagne-${c.cle}-${cle}`, campagne: { cle: c.cle, bataille: cle }, nom: b.nom, echelle, date: minuscule(dateDe(c, e.tour).texte), an: dateDe(c, e.tour).an, carte: b.carte ?? h.carte, lieu: b.lieu ?? c.lieux[e.lieu].nom,
    contexte: b.contexte ?? "", recit: b.vrai ?? h?.recit ?? "", lecon: b.lecon ?? h?.lecon ?? "", source: b.source ?? h?.source ?? "", decor: b.decor,
    camps: [
      { nation: c.nation, nom: c.nomArmee, chef: c.general, defi: b.defi ?? "", ...moi, ...(b.plan ?? h?.camps[mien].plan ? { plan: b.plan ?? h.camps[mien].plan } : {}), bataille: range(miens, (t) => ({ general: t.code === chef || t.code === `${chef}_1`, depart }), b.large?.moi), ...(b.trousse || e.eclaire ? { trousse: b.trousse ?? "campagne", travail: (valeur(b.travail, e) ?? 0) + (e.eclaire ? 12 : 0) } : {}) },
      fidele ? { ...h.camps[1 - mien], ...b.lui } : { nation: f.nation ?? f.armee?.split("/")[0] ?? "rome", nom: f.nom, chef: f.chef, plan: f.plan, defi: "", ...lui, bataille: range(siens, (t) => ({ general: t.code === meilleur || t.code === `${meilleur}_1`, depart: { moral: f.moral ?? 1, cohesion: f.rangs ?? 1, fatigue: f.fatigue ?? 0 } }), b.large?.lui) },
    ],
    ouvrages: valeur(b.ouvrages, e) ?? (valeur(b.murs, e) && h?.ouvrages) ?? [], moments: [...(fidele ? h.moments ?? [] : []), ...(b.moments ?? [])].filter((m) => !m.si || m.si(e)).map(({ si: _, ...m }) => m), ...(b.meteo && { meteo: b.meteo }), ...(b.siege != null && { siege: b.siege }), ...(b.jour && { jour: b.jour }),
    pertinent: { voir: e.difficulte },
  };
}

/** Les corps d'une même troupe se retrouvent le soir et se comptent. */
function regrouper(unites, camp) {
  const par = new Map();
  for (const u of unites) { const code = codeDe(u.id.slice(camp.length + 1)); par.set(code, [...(par.get(code) ?? []), u]); }
  return [...par].map(([code, l]) => {
    const depart = l.reduce((s, u) => s + (u.initial || 1), 0), pese = (f) => l.reduce((s, u) => s + f(u) * (u.initial || 1), 0) / depart;
    return { code, part: pese((u) => (u.aneantie ? 0 : u.effectif / (u.initial || 1))), points: Math.round(pese((u) => experienceGagnee(u).total)), aneantie: l.every((u) => u.aneantie), general: l.some((u) => u.general && u.perdue && u.aneantie) };
  });
}

/** Ce que la bataille du jeu a donné, réduit à ce que la campagne doit savoir. `camp` : celui du joueur. */
export function resumer(etat, camp = "io") {
  const v = etat.fin?.vainqueur, autres = etat.unites.filter((u) => u.camp !== camp && !u.attendu);
  return {
    gagne: v === camp ? true : v ? false : null, minutes: Math.round(etat.temps / 60),
    siens: regrouper(etat.unites.filter((u) => u.camp === camp && !u.attendu), camp),
    ennemis: { hommes: Math.round(autres.reduce((s, u) => s + u.initial, 0) * (etat.echelle ?? 1)), pertes: Math.round(autres.reduce((s, u) => s + u.initial - u.effectif, 0) * (etat.echelle ?? 1)) },
  };
}

/** Rapporte une bataille dans la campagne : les morts, les blessés, l'expérience, le butin. */
export function conclure(c, e, r) {
  const cle = e.attente?.cle, b = c.batailles[cle];
  if (e.attente?.type !== "bataille" || !b) return null;
  const bilanB = { cle, nom: b.nom, gagne: r.gagne, morts: 0, blesses: 0, ennemis: r.ennemis, troupes: [], butin: 0, armes: 0 }, soignes = r.gagne ? 0.5 : r.gagne === null ? 0.35 : 0.2;
  for (const s of r.siens) {
    const t = e.armee.find((x) => x.code === s.code);
    if (!t) continue;
    const perdus = Math.round(t.hommes * (1 - s.part)), b2 = s.aneantie ? 0 : Math.round(perdus * soignes), avant = niveauDe(t.points);
    t.hommes -= perdus; t.blesses += b2; bilanB.morts += perdus - b2; bilanB.blesses += b2;
    if (s.aneantie || t.hommes < 60) { t.hommes = 0; t.blesses = 0; t.points = 0; t.materiel = 1; bilanB.troupes.push({ nom: t.nom, perdue: true }); t.faits.push(`Anéantie : ${b.nom}`); }
    else { t.points += s.points; const n = niveauDe(t.points); if (n > avant) bilanB.troupes.push({ nom: t.nom, niveau: NIVEAUX[n].nom }); if (s.points > 70) t.faits.push(b.nom); }
  }
  e.morts = (e.morts ?? 0) + bilanB.morts; e.tues = (e.tues ?? 0) + r.ennemis.pertes; e.batailles++; e.eclaire = false; e.attente = null;
  if (r.gagne) { bilanB.butin = Math.round(r.ennemis.hommes / 1300); bilanB.armes = Math.max(1, Math.round(r.ennemis.pertes / 4000)); e.or += bilanB.butin; e.armes += bilanB.armes; e.moral = borner(e.moral + 0.16, 0, 1); e.renom = borner(e.renom + 10, 0, 100); }
  else if (r.gagne === false) { e.moral = borner(e.moral - 0.2, 0.05, 1); e.renom = borner(e.renom - 10, 0, 100); e.vivres *= 0.6; }
  e.drapeaux[`bataille-${cle}`] = r.gagne === true ? "gagnee" : r.gagne === false ? "perdue" : "nulle";
  noter(c, e, `${b.nom} : ${r.gagne ? "victoire" : r.gagne === false ? "défaite" : "sans vainqueur"}. ${bilanB.morts.toLocaleString("fr-FR")} morts chez toi, ${r.ennemis.pertes.toLocaleString("fr-FR")} hommes perdus en face.`);
  (r.gagne ? b.gagne : r.gagne === false ? b.perdu : b.nul ?? b.perdu)?.(outils(c, e), r);
  verifier(c, e);
  return bilanB;
}

/** La nation qui sert de couleur, de musique et de tentes. */
export const cultureDe = (c) => NATIONS[c.nation];
