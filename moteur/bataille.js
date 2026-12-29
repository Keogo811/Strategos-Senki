// La bataille avance par petits pas fixes. Un tour est calculé d'un bloc,
// et chaque position est enregistrée : l'affichage ne fait que relire le film.

import { bouger, separer } from "./mouvement.js";
import { active, derouter, etats, melees, noter, preparer, sujet, tirs } from "./combat.js";
import { fiche } from "./unites.js";
import { LARGEUR, HAUTEUR } from "./relief.js";
import { ennemisVisibles } from "./vision.js";
import { ACTIONS, consigneDeclenchee, DELAI_OFFICIERS } from "./consignes.js";
import { delaiOrdre, grade } from "./grades.js";
import { creerEffets } from "./terrain.js";
import { PLACES } from "./armees.js";
import { creerCamps, payerCamps, vivreCamps } from "./camps.js";

export const PAS_TEMPS = 0.5;       // secondes

export function creerBataille({ relief, unites, dureeTour, grade: cle = 4, graine = 1, brouillard = false, places = PLACES, echelle = 1 }) {
  const etat = { relief, unites, grade: cle, dureeTour: dureeTour ?? grade(cle).duree, brouillard, places, echelle, tour: 0, temps: 0, rapports: [], grain: graine >>> 0, pouls: new Map(), contacts: new Map(), fin: null, camps: creerCamps(places) };
  for (const u of unites) preparer(u, etat);
  return etat;
}

/** Quand il ne reste qu'un tiers de l'armée en ligne, le reste s'en va : la bataille est perdue. */
const SEUIL_ARMEE = 0.35;
/** Le film du dernier tour continue : la bataille est gagnée, la poursuite commence. En secondes. */
export const POURSUITE = 150;
const debouts = (etat) => ["io", "ia"].filter((c) => part(etat, c) > SEUIL_ARMEE);
function part(etat, camp) {
  let total = 0, reste = 0;
  for (const u of etat.unites) {
    if (u.camp !== camp) continue;
    // Une troupe de mille hommes compte plus qu'une troupe de trois cents.
    const poids = fiche(u).poids * (u.initial / fiche(u).hommes);
    total += poids;
    if (active(u)) reste += poids;
  }
  return total ? reste / total : 0;
}

/** Une bataille antique se règle en deux ou trois heures (Végèce, 3.9). Après, la nuit sépare les armées. */
export const JOUR = 7200;

/** Les officiers appliquent ce qui était prévu, sans attendre le général. */
function appliquerConsignes(etat, monde, tour, t) {
  for (const u of etat.unites) {
    if (!active(u) || u.reflexe) continue;
    const d = consigneDeclenchee(u, monde);
    if (!d) continue;
    u.reflexe = { ordre: copierOrdre(d.ordre), a: t + DELAI_OFFICIERS * fiche(u).reaction };
    noter(tour, u, d.ordre.releve ? "releve" : "consigne", `${sujet(u)} applique sa consigne : ${ACTIONS[d.consigne.alors].nom}`);
  }
}

/** Le messager arrive : l'ordre remplace le précédent. */
function recevoirOrdre(u, t) {
  if (u.reflexe && t >= u.reflexe.a) {
    if (!u.fuite && !u.perdue) u.ordre = u.reflexe.ordre;
    u.reflexe = null;
  }
  if (!u.attente || t < u.attente.a) return;
  if (!u.fuite && !u.perdue) u.ordre = u.attente.ordre;
  u.attente = null;
}

/** Chaque troupe apprend si sa cible est encore en vue, et retient où elle était. */
function suivreCibles(etat, monde) {
  const vus = {};
  for (const u of etat.unites) {
    const o = u.ordre, c = o?.cible != null ? monde.trouver(o.cible) : null;
    if (!c) continue;
    vus[u.camp] ??= ennemisVisibles(etat.unites, u.camp, monde, etat.brouillard);
    o.perdue = !vus[u.camp].has(c.id);
    if (!o.perdue) o.vue = [c.x, c.y];
  }
}

function creerMonde(etat) {
  const parId = new Map(etat.unites.map((u) => [u.id, u]));
  return { ...(etat.relief && creerEffets(etat.relief)), relief: etat.relief, unites: etat.unites, places: etat.places, camps: etat.camps, trouver: (id) => parId.get(id) ?? null };
}

export function copierOrdre(o) {
  return o && { ...o, chemin: o.chemin?.map((p) => [...p]), etape: o.etape ?? 0, fini: Boolean(o.fini) };
}

/**
 * Une photo complète de la bataille : rejouée avec les mêmes ordres, elle redonne exactement
 * le même tour. Le relief, qui ne change jamais, est partagé.
 */
export function photographier(etat) {
  const unites = etat.unites.map((u) => ({
    ...u, ordre: copierOrdre(u.ordre), attente: u.attente && { ...u.attente, ordre: copierOrdre(u.attente.ordre) }, reflexe: u.reflexe && { ...u.reflexe, ordre: copierOrdre(u.reflexe.ordre) },
    consignes: u.consignes.map((c) => ({ ...c })), engage: u.engage && { ...u.engage }, faits: { ...u.faits },
  }));
  return {
    ...etat, unites, rapports: [], pouls: new Map([...etat.pouls].map(([k, p]) => [k, { ...p }])), contacts: new Map(etat.contacts),
    camps: Object.fromEntries(Object.entries(etat.camps).map(([k, c]) => [k, { ...c }])), fin: etat.fin && { ...etat.fin },
  };
}

const pose = (u) => ({
  id: u.id, x: u.x, y: u.y, cap: u.cap, vitesse: u.vitesse, effectif: u.effectif,
  front: u.front, profondeur: u.profondeur, cerne: Boolean(u.cerne), cohesion: u.cohesion, fatigue: u.fatigue, moral: u.moral, fuite: u.fuite, perdue: u.perdue, engage: u.engage, serre: u.serre ?? 0, general: Boolean(u.general),
});

/** Pourquoi cet ordre est impossible, ou null s'il peut être exécuté. */
export function motifRefus(etat, u, o) {
  if (!o) return null;
  if (u.fuite || u.perdue) return "est en fuite et n'a pas entendu l'ordre";
  if (u.engage && u.engage.cote !== "front") return "est prise de côté et ne peut plus manœuvrer";
  if (u.engage && o.type !== "replier" && o.type !== "tenir" && o.cible !== u.engage.contre) return "est au corps à corps et ne peut plus manœuvrer, sauf reculer";
  if (o.type === "harceler" && !fiche(u).tir) return "n'a rien à lancer et ne peut pas harceler";
  if (o.cible != null && !etat.unites.some((v) => v.id === o.cible && !v.perdue)) return "ne trouve plus sa cible";
  if (o.chemin) {
    const [x, y] = o.chemin[o.chemin.length - 1];
    if (x < 15 || y < 15 || x > LARGEUR - 15 || y > HAUTEUR - 15) return "ne peut pas quitter le champ de bataille";
    if (etat.relief?.profondeurEau(x, y) > 0.8) return "ne peut pas s'arrêter au milieu de la rivière";
  }
  return null;
}

/** Joue un tour entier. `ordres` : Map identifiant -> ordre. Sans nouvel ordre, l'ancien continue. */
export function jouerTour(etat, ordres = new Map(), consignes = new Map()) {
  const monde = creerMonde(etat);
  // Les refus ne sont pas annoncés pendant la planification : ils remontent au tour suivant.
  etat.rapports = [];
  for (const u of etat.unites) if (consignes.has(u.id)) u.consignes = consignes.get(u.id).map((c) => ({ ...c }));
  for (const u of etat.unites) {
    if (!ordres.has(u.id)) continue;
    const motif = motifRefus(etat, u, ordres.get(u.id));
    if (motif) {
      etat.rapports.push({ id: u.id, camp: u.camp, texte: `${sujet(u)} ${motif}.` });
      u.attente = null;
      continue;
    }
    // L'ordre part avec un messager. En attendant, la troupe continue ce qu'elle faisait.
    u.attente = { ordre: copierOrdre(ordres.get(u.id)), a: delaiOrdre(etat, u) };
  }
  const images = [etat.unites.map(pose)], prises = etat.camps.io ? [[etat.camps.io.prise, etat.camps.ia.prise]] : [];
  etat.contacts.clear();
  for (const cle of etat.pouls.keys()) etat.contacts.set(cle, 0);
  const tour = { t: 0, evenements: [], morts: [], lancers: [] };
  payerCamps(etat, noter, tour);
  let duree = etat.dureeTour;
  for (let t = 0; t < duree; t += PAS_TEMPS) {
    for (const u of etat.unites) recevoirOrdre(u, t);
    if (t % 4 === 0) { suivreCibles(etat, monde); appliquerConsignes(etat, monde, tour, t); }
    for (const u of etat.unites) { u.px = u.x; u.py = u.y; }
    for (const u of etat.unites) bouger(u, PAS_TEMPS, monde);
    tour.t = t + PAS_TEMPS;
    melees(etat, separer(etat.unites, PAS_TEMPS), PAS_TEMPS, monde, tour);
    tirs(etat, PAS_TEMPS, monde, tour);
    etats(etat, PAS_TEMPS, tour, monde);
    vivreCamps(etat, PAS_TEMPS, noter, tour);
    if (etat.camps.io) prises.push([etat.camps.io.prise, etat.camps.ia.prise]);
    images.push(etat.unites.map(pose));
    if (t + PAS_TEMPS === etat.dureeTour && !etat.fin && duree === etat.dureeTour) {
      const reste = debouts(etat);
      if (reste.length === 1 && etat.unites.some((u) => u.camp !== reste[0] && !u.perdue)) { duree += POURSUITE; derouter(etat, reste[0], tour); }
    }
  }
  etat.tour++;
  etat.temps += duree;
  for (const u of etat.unites) { u.vitesse = 0; u.px = u.x; u.py = u.y; if (u.ordre?.fini) u.ordre = null; }
  const debout = debouts(etat);
  if (debout.length < 2) {
    etat.fin ??= { vainqueur: debout[0] ?? null, tour: etat.tour };
    // La bataille s'arrête, pas le massacre : ceux qui étaient enfermés n'en sont pas sortis.
    if (debout.length === 1) for (const u of etat.unites) if (u.camp !== debout[0] && u.cerne && !u.perdue) Object.assign(u, { effectif: 0, perdue: true, aneantie: true, cerne: false });
  }
  else if (etat.temps >= JOUR) etat.fin ??= { vainqueur: null, tour: etat.tour, nuit: true };
  return { images, prises, pas: PAS_TEMPS, evenements: tour.evenements, morts: tour.morts, lancers: tour.lancers };
}

/** Où sera cette unité à la fin du tour, si rien ne la gêne ? Sert au fantôme de l'interface. */
export function projeter(etat, unite, ordre) {
  const copie = { ...unite, ordre: copierOrdre(unite.ordre), engage: null, reflexe: null };
  const delai = ordre === unite.ordre ? 0 : delaiOrdre(etat, unite);
  const monde = { ...creerMonde(etat), unites: [] };
  const trace = [[copie.x, copie.y]];
  let recu = false;
  for (let t = 0; t < etat.dureeTour; t++) {
    if (t >= delai && !recu) { copie.ordre = copierOrdre(ordre); recu = true; }
    bouger(copie, 1, monde);
    if (t % 4 === 3) trace.push([copie.x, copie.y]);
  }
  trace.push([copie.x, copie.y]);
  return { unite: copie, trace, delai, fini: Boolean(copie.ordre?.fini) };
}
