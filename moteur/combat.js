// Le combat sans points de vie. On ne tue pas une unité : on la fatigue, on la
// désordonne, on lui fait peur, et elle s'enfuit. L'origine de chaque règle est
// dans SOURCES.md. Aucun bonus caché : tout vient d'une cause visible.

import { angleCourt, borner, distance } from "./geometrie.js";
import { epaisseur, fiche, mesurer } from "./unites.js";
import { encerclee } from "./mouvement.js";
import { LARGEUR, HAUTEUR } from "./relief.js";
import { nouveauxFaits } from "./qualite.js";
import { presDuCamp } from "./camps.js";
import { chanceDeTomber, GENERAL } from "./general.js";
import { hasardCase } from "./bruit.js";
import { couvertPar, OUVRAGES } from "./ouvrages.js";
import { passager } from "./moments.js";
import { effetTir, meteoDe } from "./meteo.js";

export const REGLES = {
  rangsAuContact: 2,          // seuls les premiers rangs frappent
  faceTournee: { front: 1, flanc: 0.35, dos: 0.12 }, // part des hommes qui font face
  taux: 0.00042,               // blessés par homme au contact et par seconde
  melee: [10, 26],            // durée d'une poussée, en secondes
  repit: [25, 90],            // puis on se fait face à distance
  usureMelee: 0.0018, usureRepit: 0.0002, // moral perdu par seconde
  peurFlanc: 0.0024, peurDos: 0.0055,
  peurPertes: 2.4,            // moral perdu par fraction de l'effectif tombée
  contagion: 0.1, rayonContagion: 110,
  peurGeneral: 0.12,
  poursuite: 6,               // frapper un homme qui a tourné le dos et jeté son bouclier
  massacre: 0.62,             // enfermés, ils meurent moins vite que s'ils couraient, mais personne n'en sort
  peurPoche: 0.0045,          // moral perdu par seconde quand on se bat sans aucune issue
  elan: { lourde: 30, archers: 0, legere: 60, cavalerie: 75 }, // secondes passées à poursuivre, sans ordre. Les archers restent et tirent
  calmePourRallier: 60,
  effroi: { distance: 55, rangs: 0.012, courage: 0.0024 }, // des chevaux devant une bête inconnue, par seconde
  furie: 3,                   // ce que les javelots troublent en plus chez des éléphants
  pietines: 4,                // des éléphants en fuite bousculent les leurs bien plus que des hommes
};

/** « Première ligne lourde » devient « La première ligne lourde ». */
export const sujet = (u) => `La ${u.nom.charAt(0).toLowerCase()}${u.nom.slice(1)}`;

/** Un fait marquant : quand, où, à qui. L'affichage en fait un signe, un son et une nouvelle. */
export const noter = (tour, u, type, texte) => tour.evenements.push({ t: tour.t, camp: u.camp, id: u.id, type, texte, x: u.x, y: u.y });

export const MUNITIONS = { javelots: "javelots", fleches: "flèches", pierres: "pierres" };

export const active = (u) => !u.perdue && !u.fuite;

export function preparer(u, etat) {
  Object.assign(u, {
    attente: null,
    cohesion: 1, fatigue: 0, moral: 1, fuite: false, perdue: false, engage: null,
    initial: u.effectif, blesses: 0, chocs: 0, calme: 0, rallie: 0, recharge: 0,
    coups: fiche(u).tir?.coups ?? 0, coupsDepart: fiche(u).tir?.coups ?? 0, faits: nouveauxFaits(), plante: 0, reflexe: null,
    // Toutes les troupes n'ont pas le même courage : le point de rupture est tiré au sort.
    rupture: 0.2 + 0.1 * tirer(etat),
  }, u.depart);
  return u;
}

/** Tirage au sort de la bataille. L'état tient dans un entier : même graine, même combat. */
export function tirer(etat) {
  etat.grain = (etat.grain + 0x6d2b79f5) >>> 0;
  const a = etat.grain;
  let t = Math.imul(a ^ (a >>> 15), a | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const entre = (etat, [min, max]) => min + (max - min) * tirer(etat);

/**
 * Les rangs de derrière retiennent ceux de devant : deux fois plus profond, un tiers de peur en moins.
 * Derrière un mur d'osier, ils n'ont qu'un arc : ils rassurent bien moins, et ne poussent pas.
 */
const appui = (u) => borner(epaisseur(u) ** (u.type === "archers" ? -0.2 : -0.55), 0.45, 1.6);
const poussee = (u) => epaisseur(u) ** (u.type === "archers" ? 0.05 : 0.45);
/** v > 0 fait baisser, v < 0 fait remonter. Une troupe aguerrie perd courage moins vite. */
export const baisser = (u, cle, v) => { u[cle] = borner(u[cle] - (cle === "moral" && v > 0 ? v * fiche(u).trempe * appui(u) * passager(u, "peur") * (u.general ? GENERAL.peur : 1) : v), 0, 1); };

/** Le mur de boucliers d'osier : planté en une minute, utile de face tant que les rangs tiennent. */
const MUR = 60;
export const mur = (u) => fiche(u).mur && u.plante >= MUR && u.cohesion > 0.5;
/**
 * Ce qui traverse, de face, quand on lève son bouclier sous les flèches ou les pierres. Un javelot
 * lourd, lancé de près, passe mieux : on n'en retient que la moitié.
 */
const COUVERT = { rond: 0.3, scutum: 0.28, oval: 0.4, pelte: 0.42, croissant: 0.75, osier: 0.45, aucun: 1 };
const couvert = (u, arme) => { const c = COUVERT[fiche(u).bouclier] ?? 1; return arme === "javelots" ? (1 + c) / 2 : c; };
/** Une masse très profonde n'a presque pas de côté : les hommes du bord se tournent, et elle continue. */
const masse = (u) => borner((epaisseur(u) - 1.5) / 4, 0, 1);
const protection = (u, cote) => fiche(u).protection * (cote === "front" && mur(u) ? 1.5 : 1);

/** De quel côté de l'unité vient cette direction ? */
export function secteur(u, dx, dy) {
  const a = Math.abs(angleCourt(Math.atan2(dy, dx) - u.cap));
  return a < 1 ? "front" : a < 2.3 ? "flanc" : "dos";
}

export function blesser(etat, u, nombre, vers, tour, auteur) {
  u.blesses += nombre;
  const n = Math.min(Math.floor(u.blesses), u.effectif);
  if (n < 1) return;
  u.blesses -= n;
  u.effectif -= n;
  auteur.faits.tues += n;
  u.chocs += n;
  baisser(u, "moral", (REGLES.peurPertes * n) / u.initial);
  if (u.general && tirer(etat) < chanceDeTomber(n, u.effectif)) tomber(etat, u, tour);
  // Un corps au sol pour deux tués. Leur place vient d'un bruit fixe : elle ne change pas le combat.
  while (u.chocs >= 2) {
    u.chocs -= 2;
    const g = tour.morts.length, lateral = (hasardCase(g, u.effectif, 5) - 0.5) * u.front * 0.95;
    const recul = (hasardCase(g, u.effectif, 9) - 0.2) * 5;
    const [dx, dy] = vers;
    tour.morts.push({ t: tour.t, camp: u.camp, id: u.id, fuite: u.fuite, x: u.x + dx * (u.profondeur / 2 - recul) - dy * lateral, y: u.y + dy * (u.profondeur / 2 - recul) + dx * lateral });
  }
  mesurer(u);
}

/** Le général tombe. Toute l'armée l'apprend, et un lieutenant prend sa place, moins vite obéi. */
function tomber(etat, u, tour) {
  u.general = false;
  etat.chefsMorts = { ...etat.chefsMorts, [u.camp]: true };
  noter(tour, u, "chefmort", "Le général tombe au milieu des siens");
  for (const v of etat.unites) if (v.camp === u.camp && active(v)) baisser(v, "moral", GENERAL.deuil + (v === u ? GENERAL.deuilDesSiens : 0));
}

/** Longueur de la ligne où les hommes se touchent vraiment. */
function largeurContact(touches, dx, dy) {
  let min = Infinity, max = -Infinity;
  for (const p of touches) {
    const l = -p.x * dy + p.y * dx;
    if (l < min) min = l;
    if (l > max) max = l;
  }
  return max - min + 8;
}

/**
 * Trop serrés pour se battre : des amis collés devant et derrière, l'ennemi sur le côté, et plus
 * personne ne peut lever le bras. C'est Cannes (Polybe 3.115-116). Une seule ligne d'appui dans le
 * dos ne gêne pas ; les voisins de rang, à gauche et à droite, ne comptent pas.
 */
export function pression(u, unites) {
  let n = 0;
  for (const v of unites) {
    if (v === u || v.camp !== u.camp || !active(v) || !fiche(v).serree || fiche(v).montee || v.ordre?.releve) continue;
    const dx = v.x - u.x, dy = v.y - u.y, c = Math.cos(u.cap), s = Math.sin(u.cap);
    const long = Math.abs(dx * c + dy * s), large = Math.abs(-dx * s + dy * c);
    if (long < (u.profondeur + v.profondeur) / 2 + 7 && long > 3 && large < (u.front + v.front) * 0.35) n++;
  }
  if (u.engage && u.engage.cote !== "front") n++;
  return borner((n - 1) / 2, 0, 1);
}

/** Combien d'hommes se battent vraiment, et dans quel état. */
export function force(u, largeur, cote, monde, contre) {
  const t = fiche(u);
  // Les piques longues : cinq fers devant chaque homme, mais rien sur le côté, et rien du tout en désordre.
  const pique = t.pointes > 2, rangs = !pique ? REGLES.rangsAuContact : cote === "front" ? 2 + (t.pointes - 2) * borner((u.cohesion - 0.45) / 0.35, 0, 1) : 1;
  const hommes = Math.min((largeur / t.ecartFile) * rangs, u.effectif) * (REGLES.faceTournee[cote] + (cote === "flanc" ? 0.35 : cote === "dos" ? 0.15 : 0) * masse(u));
  const pente = monde.avantageHauteur ? monde.avantageHauteur(u, contre) : 1;
  return hommes * (1 - 0.6 * (u.serre ?? 0)) * t.corps * poussee(u) * (pique ? u.cohesion * (0.25 + 0.75 * u.cohesion) : 0.35 + 0.65 * u.cohesion) * (1 - 0.5 * u.fatigue) * pente;
}

/** Le premier contact, quand quelqu'un arrive en courant. Renvoie l'effet, à appliquer ensuite. */
function choquer(attaquant, defenseur, dx, dy, cote) {
  const elan = attaquant.vitesse * Math.cos(Math.atan2(dy, dx) - attaquant.cap);
  if (elan < 1.5) return null;
  let brise = false;
  let impact = Math.min(1.5, elan / 2.3) * fiche(attaquant).masse * attaquant.cohesion * passager(attaquant, "elan");
  if (fiche(attaquant).montee && fiche(attaquant).effroi !== "elephants" && fiche(defenseur).serree && !fiche(defenseur).montee && cote === "front" && defenseur.cohesion > 0.5) {
    // Un cheval ne se jette pas sur une haie de lances en ordre : la charge se brise.
    impact *= 0.2;
    brise = true;
  }
  // Des hommes dispersés, à découvert, n'ont rien à opposer à des chevaux lancés.
  if (fiche(attaquant).montee && !fiche(defenseur).serree && !fiche(defenseur).montee) impact *= 2.4;
  if (cote === "front" && mur(defenseur)) impact *= 0.6;
  const surprise = { front: 1, flanc: 1.8, dos: 2.6 }[cote];
  const effet = () => {
    baisser(defenseur, "cohesion", 0.11 * impact * surprise);
    baisser(defenseur, "moral", 0.07 * impact * surprise);
    if (brise) { baisser(attaquant, "cohesion", 0.3); baisser(attaquant, "moral", 0.12); }
  };
  return { effet, brise };
}

/** On ne frappe que là où l'on touche la foule. Des cavaliers, plus rapides, la débordent un peu. */
function poursuivre(etat, chasseur, fuyard, touches, dx, dy, dt, tour) {
  const large = Math.min(chasseur.front, (largeurContact(touches, dx, dy) + 14) * (fiche(chasseur).montee ? 1.6 : 1)), files = large / fiche(chasseur).ecartFile;
  // Si la foule court, seuls les derniers sont à portée : un deuxième poursuivant n'ajoute que la moitié.
  // Enfermée, elle est frappée de tous les côtés à la fois.
  const rang = fuyard.frappes = (fuyard.frappes ?? 0) + 1, place = fuyard.cerne ? 1 : 1 / 2 ** (rang - 1);
  blesser(etat, fuyard, files * fiche(chasseur).poursuite * REGLES.poursuite * (fuyard.cerne ? REGLES.massacre : 1) * place * dt, [-dx, -dy], tour, chasseur);
}

/** Tous les corps à corps, pendant dt secondes. */
export function melees(etat, contacts, dt, monde, tour) {
  const vus = new Set();
  for (const u of etat.unites) { u.engage = null; u.frappes = 0; }
  for (const { a, b, touches } of contacts) {
    if (a.perdue || b.perdue || (a.fuite && b.fuite)) continue;
    let dx = 0, dy = 0;
    for (const p of touches) { dx += p.dx; dy += p.dy; }
    const n = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= n; dy /= n;
    if (b.fuite) { poursuivre(etat, a, b, touches, dx, dy, dt, tour); continue; }
    if (a.fuite) { poursuivre(etat, b, a, touches, -dx, -dy, dt, tour); continue; }

    const ca = secteur(a, dx, dy), cb = secteur(b, -dx, -dy);
    const cle = `${a.id}|${b.id}`;
    vus.add(cle);
    let p = etat.pouls.get(cle);
    // Une palissade entre les deux : pas de choc, pas de poussée, et l'un frappe par-dessus.
    const obstacle = etat.ouvrages?.length ? monde.entre(a, b) : null;
    if (!p) {
      // Les deux chocs se calculent avant de s'appliquer : personne ne frappe le premier.
      const chocs = [[a, b, cb, obstacle ? null : choquer(a, b, dx, dy, cb)], [b, a, ca, obstacle ? null : choquer(b, a, -dx, -dy, ca)]];
      for (const [, , , c] of chocs) c?.effet();
      // Deux lignes qui se cognent de nouveau après un pas de recul, ce n'est pas une nouvelle.
      if (tour.t - (etat.contacts.get(cle) ?? -Infinity) > 25) {
        for (const [qui, sur, cote, c] of chocs) {
          if (cote !== "front") noter(tour, sur, "flanc", `${sujet(sur)} est prise ${cote === "dos" ? "à revers" : "de flanc"}`);
          else if (c?.brise) noter(tour, qui, "brisee", `${sujet(qui)} se brise sur les lances`);
          else if (c) noter(tour, qui, "choc", `${sujet(qui)} charge de face`);
        }
      }
      p = { melee: true, reste: entre(etat, REGLES.melee), ea: 0.8 + 0.4 * tirer(etat), eb: 0.8 + 0.4 * tirer(etat) };
      etat.pouls.set(cle, p);
    }
    p.reste -= dt;
    // Pris de flanc ou de dos, on ne peut pas reculer d'un pas pour souffler.
    if (p.reste <= 0) {
      p.melee = !p.melee || ca !== "front" || cb !== "front";
      p.reste = entre(etat, p.melee ? REGLES.melee : REGLES.repit);
      if (p.melee) { p.ea = 0.8 + 0.4 * tirer(etat); p.eb = 0.8 + 0.4 * tirer(etat); }
    }

    a.vitesse = b.vitesse = 0;
    for (const [u, v, cote, s] of [[a, b, ca, 1], [b, a, cb, -1]]) {
      const grave = { front: 0, flanc: 1, dos: 2 };
      if (!u.engage || grave[cote] > grave[u.engage.cote]) u.engage = { contre: v.id, cote, melee: p.melee, dx: dx * s, dy: dy * s };
      if (cote === "flanc") baisser(u, "moral", REGLES.peurFlanc * (1 - 0.65 * masse(u)) * dt);
      if (cote === "dos") baisser(u, "moral", REGLES.peurDos * (1 - 0.4 * masse(u)) * dt);
      u.faits.combat += dt;
      // Tenir sous la pression : pris de côté, ou le courage déjà bas.
      if (cote !== "front" || u.moral < 0.55) u.faits.tenu += dt;
    }
    if (!p.melee) {
      for (const u of [a, b]) {
        baisser(u, "moral", REGLES.usureRepit * dt);
        baisser(u, "cohesion", -0.002 * dt);
        baisser(u, "fatigue", 0.00055 * dt);
      }
      continue;
    }

    const l = largeurContact(touches, dx, dy);
    // Devant une palissade debout, on frappe par-dessus, de loin et mal.
    const gene = (u, cote) => (cote === "front" && mur(u) ? 0.68 : 1);
    const renverse = (u, v) => (!fiche(u).serree && !fiche(u).montee && fiche(v).montee ? 0.55 : 1);
    const derriere = (u) => (obstacle ? (obstacle.camp === u.camp ? OUVRAGES[obstacle.type] : null) : null);
    const fa = force(a, l, ca, monde, b) * p.ea * gene(b, cb) * renverse(a, b) * (derriere(b)?.gene ?? 1), fb = force(b, l, cb, monde, a) * p.eb * gene(a, ca) * renverse(b, a) * (derriere(a)?.gene ?? 1);
    const pa = fa / (fa + fb || 1);
    blesser(etat, b, (fa * REGLES.taux * dt) / (protection(b, cb) * (derriere(b)?.abri ?? 1)), [-dx, -dy], tour, a);
    blesser(etat, a, (fb * REGLES.taux * dt) / (protection(a, ca) * (derriere(a)?.abri ?? 1)), [dx, dy], tour, b);
    for (const [u, part] of [[a, pa], [b, 1 - pa]]) {
      const domine = Math.max(0, 0.5 - part) * 2; // 0 à égalité, 1 si l'on est submergé
      baisser(u, "moral", (REGLES.usureMelee + 0.008 * domine) * dt);
      baisser(u, "cohesion", (0.0008 + 0.0032 * domine) * dt);
      baisser(u, "fatigue", -0.0011 * dt);
    }
    // Le plus fort fait reculer l'autre, pas à pas.
    const pousse = obstacle ? 0 : (pa - 0.5) * 0.7 * dt;
    a.x += dx * pousse; a.y += dy * pousse;
    b.x += dx * pousse; b.y += dy * pousse;
  }
  for (const cle of vus) etat.contacts.set(cle, tour.t);
  for (const cle of etat.pouls.keys()) if (!vus.has(cle)) etat.pouls.delete(cle);
}

/** Javelots et flèches : peu de morts, surtout du désordre et de l'inquiétude. */
export function tirs(etat, dt, monde, tour) {
  const effets = []; // tout part en même temps, puis tout arrive
  for (const u of etat.unites) {
    if (!active(u)) continue;
    u.recharge = Math.max(0, u.recharge - dt);
    const { tir } = fiche(u);
    // On lance un javelot en marchant ; pour tirer à l'arc en rangs, il faut s'arrêter.
    if (!u.coups || u.recharge || u.engage || u.vitesse > (tir.arme !== "javelots" && !fiche(u).montee ? 0.2 : 2.5)) continue;
    let cible = null, min = Infinity;
    for (const v of etat.unites) {
      if (v.camp === u.camp || !active(v)) continue;
      const d = distance(u, v) - (u.profondeur + v.profondeur) / 2;
      if (d < min) { min = d; cible = v; }
    }
    if (!cible) continue;
    const portee = tir.portee * (monde.avantagePortee ? monde.avantagePortee(u, cible) : 1);
    if (min > portee || (tir.arme !== "javelots" && secteur(u, cible.x - u.x, cible.y - u.y) !== "front") || (monde.voit && !monde.voit(u, cible))) continue;
    u.coups--;
    u.recharge = tir.cadence * (0.85 + 0.35 * tirer(etat));
    const dx = (u.x - cible.x) / (distance(u, cible) || 1), dy = (u.y - cible.y) / (distance(u, cible) || 1);
    const decouvert = { front: 1, flanc: 2, dos: 2.6 }[secteur(cible, dx, dy)]; // le bouclier ne couvre que devant
    const abri = monde.abri ? monde.abri(cible) : 1;
    // Au-delà de dix rangs, ceux de derrière ne voient plus rien et gardent leurs traits.
    const lanceurs = Math.min(u.effectif, Math.ceil(u.effectif / u.rangs) * 10);
    const couverture = secteur(cible, dx, dy) === "front" ? couvert(cible, tir.arme) : 1;
    const touches = (lanceurs * tir.touche * decouvert * couverture * abri * effetTir(etat, u, tir.arme) * passager(u, "tirFait") * passager(cible, "tirSubi") * (etat.ouvrages?.length ? couvertPar(monde.entre(u, cible), cible) : 1) * (0.6 + 0.8 * tirer(etat))) / protection(cible, secteur(cible, dx, dy));
    effets.push(() => {
      blesser(etat, cible, touches, [dx, dy], tour, u);
      const gene = tir.trouble * decouvert * abri * (0.4 + 0.6 * couverture) * (tir.arme === "javelots" && fiche(cible).effroi === "elephants" ? REGLES.furie : 1);
      baisser(cible, "cohesion", gene);
      baisser(cible, "moral", gene * 0.55);
    });
    tour.lancers.push({ t: tour.t, de: u.id, vers: cible.id, arme: tir.arme });
    if (!u.coups) noter(tour, u, "javelots", `${sujet(u)} n'a plus de ${MUNITIONS[tir.arme]}`);
  }
  for (const effet of effets) effet();
}

/**
 * L'armée battue s'en va tout entière, et les vainqueurs courent après elle. Une troupe qui
 * tient sa place ou se replie garde son ordre : c'est au général de l'avoir voulu.
 */
export function derouter(etat, vainqueur, tour) {
  const perdants = etat.unites.filter((u) => u.camp !== vainqueur && !u.perdue), chef = perdants.find((u) => u.general) ?? perdants[0];
  if (chef) noter(tour, chef, "debacle", "Toute l'armée s'effondre, la poursuite commence");
  for (const u of perdants) if (!u.fuite) Object.assign(u, { fuite: true, ordre: null, calme: 0, demiTour: 0, depuisFuite: 0, engage: null });
  for (const v of etat.unites) {
    if (v.camp !== vainqueur || !active(v) || (v.ordre && !v.ordre.fini && ["tenir", "replier", "harceler"].includes(v.ordre.type))) continue;
    const proie = perdants.reduce((m, u) => { const d = distance(u, v); return !m || d < m.d ? { u, d } : m; }, null);
    if (proie && proie.d < (fiche(v).montee ? 600 : 260)) v.ordre = { type: "charger", cible: proie.u.id, etape: 0, fini: false, vue: [proie.u.x, proie.u.y], elan: Infinity };
  }
}

/** Effort, repos, ordre des rangs, puis la question : tient-on encore ? */
export function etats(etat, dt, tour, monde) {
  const ciel = meteoDe(etat), paniques = [], cris = [], betes = etat.unites.filter((u) => fiche(u).effroi);
  for (const u of etat.unites) {
    if (u.perdue) continue;
    const t = fiche(u);
    const ennemi = etat.unites.reduce((m, v) => (v.camp !== u.camp && active(v) ? Math.min(m, distance(u, v)) : m), Infinity);
    if (t.serree && !t.montee && !u.fuite) {
      // La cohue se forme et se défait en une vingtaine de secondes.
      u.serre = borner((u.serre ?? 0) + borner(pression(u, etat.unites) - (u.serre ?? 0), -dt / 20, dt / 20), 0, 1);
      if (u.serre > 0.05 && u.engage) { baisser(u, "cohesion", 0.005 * u.serre * dt); baisser(u, "moral", 0.0022 * u.serre * dt); }
    }
    if (fiche(u).mur) u.plante = u.vitesse > 0.1 || u.fuite ? 0 : u.plante + dt;
    if (!u.engage && !u.fuite) {
      const court = u.vitesse > t.marche * 1.2;
      if (court && !u.crie && u.ordre?.type === "charger" && ennemi < 110) {
        u.crie = true;
        noter(tour, u, "assaut", `${sujet(u)} s'élance en criant`);
        // Le cri effraie en face et entraîne les siens (César, Guerre civile 3.92).
        cris.push(u);
      } else if (!court) u.crie = false;
      // `effort` et `derange` viennent du terrain traversé (terrain.js).
      baisser(u, "fatigue", (u.vitesse < 0.1 ? (etat.camps?.[u.camp]?.effet ? 0.0004 : 0.001) : (court ? -t.essoufflement : -0.00035) * (u.effort ?? 1) * passager(u, "souffle") * (ciel.souffle ?? 1)) * dt);
      if (u.vitesse >= 0.1) baisser(u, "cohesion", (u.derange ?? 0) * t.tenue * (ciel.rangs ?? 1) * dt);
      baisser(u, "cohesion", (u.vitesse < 0.1 ? -0.009 : court ? (t.serree ? 0.006 : 0.002) * t.tenue : u.cohesion < 0.8 ? -0.001 : 0.0002) * dt);
      // Sans camp, on ne se remet pas : plus d'eau, plus de tentes, plus d'endroit où revenir.
      const sansCamp = etat.camps?.[u.camp]?.effet, plafond = 1 - 1.2 * (1 - u.effectif / u.initial) - (sansCamp ? 0.2 : 0);
      if (ennemi > 60 && u.moral < plafond) u.moral = Math.min(plafond, u.moral + (sansCamp ? 0.0005 : 0.0013) * (u.general ? GENERAL.ardeur : 1) * dt);
    }

    if (u.fuite) {
      if (u.effectif <= Math.max(5, u.initial * 0.04)) {
        // Les derniers ne vont nulle part.
        Object.assign(u, { perdue: true, aneantie: true, effectif: 0, cerne: false });
        noter(tour, u, "aneantie", `${sujet(u)} est anéantie`);
        continue;
      }
      if (u.cerne && tour.t - (u.pocheVue ?? -Infinity) > 60) { u.pocheVue = tour.t; noter(tour, u, "poche", `${sujet(u)} n'a plus d'issue`); }
      baisser(u, "cohesion", 0.05 * dt);
      baisser(u, "fatigue", -0.0015 * dt);
      const sorti = u.x < 18 || u.y < 18 || u.x > LARGEUR - 18 || u.y > HAUTEUR - 18;
      u.calme = ennemi > (u.general ? GENERAL.distance : 170) ? u.calme + dt : 0;
      // Au bord d'un lac ou de la mer, il n'y a pas d'issue : on jette ses armes et on nage.
      const noye = etat.relief?.carte.lac && etat.relief.bordEau(u.x, u.y) < -12;
      if (sorti || noye) {
        u.perdue = true;
        noter(tour, u, "perdue", noye ? `${sujet(u)} se jette à l'eau et ne reviendra pas` : `${sujet(u)} quitte le champ de bataille`);
      } else if (u.general) {
        // Le général arrête ses hommes bien avant les autres : il est au milieu d'eux.
        if (u.calme > GENERAL.calme && u.rallie < GENERAL.ralliements && tirer(etat) < GENERAL.ralliement * dt) {
          Object.assign(u, { fuite: false, cerne: false, issue: null, moral: 0.6, cohesion: 0.5, rallie: u.rallie + 1, ordre: null });
          mesurer(u);
          noter(tour, u, "rallie", `Le général arrête ses hommes : ${sujet(u).charAt(0).toLowerCase()}${sujet(u).slice(1)} se reforme`);
        }
      } else if (u.calme > REGLES.calmePourRallier && u.rallie < (presDuCamp(etat, u) ? 2 : 1) && !etat.camps?.[u.camp]?.effet && tirer(etat) < (presDuCamp(etat, u) ? 0.03 : 0.007) * dt * (u.effectif / u.initial)) {
        Object.assign(u, { fuite: false, cerne: false, issue: null, moral: 0.45, cohesion: 0.35, rallie: u.rallie + 1, ordre: null });
        mesurer(u);
        noter(tour, u, "rallie", `${sujet(u)} se reforme`);
      }
      continue;
    }

    // Encerclés et au contact : plus personne derrière soi, plus d'issue. Le courage s'en va avec l'espoir.
    if (monde && u.engage) {
      if (u.engage.cote === "front") u.cerne = false;
      else if (tour.t % 3 === 0 || u.cerne == null) {
        const avant = u.cerne;
        u.cerne = encerclee(u, monde);
        if (u.cerne && !avant && tour.t - (u.pocheVue ?? -Infinity) > 60) { u.pocheVue = tour.t; noter(tour, u, "poche", `${sujet(u)} est encerclée`); }
      }
      if (u.cerne) { baisser(u, "moral", REGLES.peurPoche * dt); baisser(u, "cohesion", 0.002 * dt); }
    } else u.cerne = false;

    // Des fuyards qui traversent une ligne amie la bousculent (Leuctres : Xénophon, Helléniques, 6.4.13).
    if (t.serree && !t.montee) for (const v of etat.unites) {
      if (v.camp !== u.camp || !v.fuite || v.perdue || Math.abs(v.x - u.x) + Math.abs(v.y - u.y) > (u.front + v.front) / 2 + 30 || distance(u, v) > (u.profondeur + v.profondeur) / 2 + 6) continue;
      const k = fiche(v).effroi === "elephants" ? REGLES.pietines : 1;
      baisser(u, "cohesion", 0.03 * k * dt); baisser(u, "moral", 0.003 * k * dt);
    }

    // Les chevaux ne supportent pas les chameaux, ni les éléphants qu'ils n'ont jamais vus. Les leurs non plus.
    if (t.montee && !t.effroi) {
      const bete = betes.find((v) => !v.perdue && !t.habitue.includes(fiche(v).effroi) && Math.abs(v.x - u.x) + Math.abs(v.y - u.y) < 260 && distance(u, v) < REGLES.effroi.distance + (Math.min(u.front, 70) + Math.min(v.front, 70)) / 4);
      if (bete) {
        baisser(u, "cohesion", REGLES.effroi.rangs * dt); baisser(u, "moral", REGLES.effroi.courage * dt);
        if (tour.t - (u.effroiVu ?? -Infinity) > 90) { u.effroiVu = tour.t; noter(tour, u, "effroi", `${sujet(u)} n'arrive plus à tenir ses chevaux devant les ${fiche(bete).effroi === "elephants" ? "éléphants" : "chameaux"}`); }
      }
    }

    if (u.moral < u.rupture - (u.general ? GENERAL.rupture : 0) || u.effectif < u.initial * 0.25) {
      paniques.push(u);
    }
  }
  for (const u of cris) {
    for (const v of etat.unites) if (v.camp !== u.camp && active(v) && distance(u, v) < 130) baisser(v, "moral", 0.012);
  }
  for (const u of cris) baisser(u, "moral", -0.02);
  // Ceux qui craquent au même instant craquent ensemble ; la peur se propage ensuite.
  for (const u of paniques) {
    const cause = u.engage?.cote === "dos" ? ", prise à revers" : u.engage?.cote === "flanc" ? ", prise de flanc" : "";
    Object.assign(u, { fuite: true, ordre: null, calme: 0, demiTour: 0, depuisFuite: 0 });
    noter(tour, u, "fuite", `${sujet(u)} s'enfuit${cause}`);
    if (u.general) {
      // Le général n'est pas immortel : quand il recule, toute l'armée le voit.
      noter(tour, u, "general", "Le général est emporté par la fuite");
      for (const v of etat.unites) if (v.camp === u.camp && active(v)) baisser(v, "moral", REGLES.peurGeneral);
    }
    for (const v of etat.unites) {
      if (v === u || !active(v)) continue;
      if (v.camp === u.camp && distance(u, v) < REGLES.rayonContagion) baisser(v, "moral", REGLES.contagion * fiche(u).poids);
      if (v.engage?.contre !== u.id) continue;
      // Le cri de victoire : ceux qui ont percé reprennent courage, et leurs voisins aussi.
      baisser(v, "moral", -0.15);
      // Sans ordre, on court quand même après ceux qui viennent de tourner le dos.
      if ((!v.ordre || v.ordre.fini || (v.ordre.cible === u.id && v.ordre.type !== "charger" && v.ordre.type !== "harceler")) && REGLES.elan[v.type]) v.ordre = { type: "charger", cible: u.id, etape: 0, fini: false, vue: [u.x, u.y], elan: REGLES.elan[v.type] };
      for (const w of etat.unites) if (w !== v && w.camp === v.camp && active(w) && distance(v, w) < REGLES.rayonContagion) baisser(w, "moral", -0.04);
      noter(tour, v, "percee", `${sujet(v)} enfonce l'ennemi et pousse un cri de victoire`);
    }
  }
}
