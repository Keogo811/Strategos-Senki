// La bataille avance par petits pas fixes. Un tour est calculé d'un bloc,
// et chaque position est enregistrée : l'affichage ne fait que relire le film.

import { bouger, separer } from "./mouvement.js";
import { active, baisser, blesser, derouter, etats, melees, noter, preparer, sujet, tirer, tirs } from "./combat.js";
import { distance } from "./geometrie.js";
import { fiche } from "./unites.js";
import { LARGEUR, HAUTEUR } from "./relief.js";
import { ennemisVisibles } from "./vision.js";
import { ACTIONS, consigneDeclenchee, DELAI_OFFICIERS } from "./consignes.js";
import { delaiOrdre, grade } from "./grades.js";
import { creerEffets } from "./terrain.js";
import { PLACES } from "./armees.js";
import { creerCamps, payerCamps, vivreCamps } from "./camps.js";
import { buter, creerObstacles, numeroter, tomberDansLesPieges, vivreOuvrages } from "./ouvrages.js";
import { passager, preparerMoments, vivreMoments } from "./moments.js";
import { meteoDe, porteeVue } from "./meteo.js";

export const PAS_TEMPS = 0.5;       // secondes

export function creerBataille({ relief, unites, dureeTour, grade: cle = 4, graine = 1, brouillard = false, places = PLACES, echelle = 1, ouvrages = [], moments = [], meteo = null, siege = null, tenir = null, jour = JOUR, nations = null }) {
  const etat = { relief, unites, grade: cle, dureeTour: dureeTour ?? grade(cle).duree, brouillard, places, echelle, tour: 0, temps: 0, rapports: [], grain: graine >>> 0, pouls: new Map(), contacts: new Map(), fin: null, camps: creerCamps(places), ouvrages: numeroter(ouvrages), moments: preparerMoments(moments), meteo, siege, tenir, jour, nations: nations ?? Object.fromEntries(["io", "ia"].map((c) => [c, unites.find((u) => u.camp === c)?.nation ?? "grec"])) };
  for (const u of unites) preparer(u, etat);
  // Ceux qu'on attend encore : ils entreront avec un moment de la bataille.
  for (const u of unites) if (u.attendu) u.perdue = true;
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
    if (u.camp !== camp || u.attendu) continue;
    // Une troupe de mille hommes compte plus qu'une troupe de trois cents.
    const poids = fiche(u).poids * (u.initial / fiche(u).hommes);
    total += poids;
    if (active(u)) reste += poids;
  }
  return total ? reste / total : 0;
}

/** Ce qui reste debout, en comptant les morts : 1 pour une armée intacte. */
function force(etat, camp) {
  let total = 0, reste = 0;
  for (const u of etat.unites) {
    if (u.camp !== camp || u.attendu) continue;
    const poids = fiche(u).poids * (u.initial / fiche(u).hommes);
    total += poids;
    if (active(u)) reste += poids * (u.effectif / u.initial);
  }
  return total ? reste / total : 0;
}
/**
 * Le soir, qui est maître du terrain ? Chez les Grecs, celui qui y reste dresse un trophée, et l'autre doit
 * demander une trêve pour ramasser ses morts : c'est lui, le vaincu. Entre les deux, personne n'a gagné.
 */
export const MAITRE = 1.4;
export function maitreDuTerrain(etat) {
  const io = force(etat, "io"), ia = force(etat, "ia");
  return io > ia * MAITRE ? "io" : ia > io * MAITRE ? "ia" : null;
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
    vus[u.camp] ??= ennemisVisibles(etat.unites, u.camp, monde, etat.brouillard, etat.ouvrages);
    o.perdue = !vus[u.camp].has(c.id);
    if (!o.perdue) o.vue = [c.x, c.y];
  }
}

function creerMonde(etat) {
  const parId = new Map(etat.unites.map((u) => [u.id, u]));
  const effets = etat.relief && creerEffets(etat.relief, () => porteeVue(etat)), obstacles = creerObstacles(etat.ouvrages), allure = meteoDe(etat).allure ?? 1;
  const freinSol = effets && ((u, direction) => {
    let v = effets.freinSol(u, direction) * allure * passager(u, "allure");
    // Un fossé : on y descend un par un, on en remonte à quatre pattes.
    if (etat.ouvrages?.length && obstacles.fosse(u.x, u.y)) { const cheval = fiche(u).montee; v *= cheval ? 0.12 : 0.3; u.derange += cheval ? 0.05 : fiche(u).serree ? 0.022 : 0.006; u.effort += 1.2; }
    return v;
  });
  return { ...effets, ...(effets && { freinSol }), ...obstacles, relief: etat.relief, unites: etat.unites, places: etat.places, camps: etat.camps, trouver: (id) => parId.get(id) ?? null };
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
    ...etat, unites, rapports: [], pouls: new Map([...etat.pouls].map(([k, p]) => [k, { ...p }])), contacts: new Map(etat.contacts), ouvrages: etat.ouvrages?.map((o) => ({ ...o })), moments: etat.moments?.map((m) => ({ ...m })),
    camps: Object.fromEntries(Object.entries(etat.camps).map(([k, c]) => [k, { ...c }])), fin: etat.fin && { ...etat.fin },
  };
}

const photoOuvrages = (etat) => etat.ouvrages.map((o) => ({ id: o.id, x: o.x, y: o.y, cap: o.cap, debout: o.debout, k: Number.isFinite(o.max) ? o.solidite / o.max : 1, comble: o.comble ?? 0, vu: Boolean(o.vu) }));

/** Des renforts entrent là où on les attendait. */
function accueillir(etat, codes, camp) {
  for (const u of etat.unites) if (u.camp === camp && u.attendu && codes.some((c) => u.id === `${camp}-${c}`)) {
    Object.assign(u, { attendu: false, perdue: false, px: u.x, py: u.y });
    // Des renforts ne tombent pas du ciel : ils ont une route, et ils la suivent tant qu'on ne leur dit rien d'autre.
    if (u.route) u.ordre = { type: "marcher", chemin: u.route.map((p) => [...p]), etape: 0, fini: false };
  }
}

const pose = (u) => ({
  id: u.id, x: u.x, y: u.y, cap: u.cap, vitesse: u.vitesse, effectif: u.effectif,
  front: u.front, profondeur: u.profondeur, cerne: Boolean(u.cerne), cohesion: u.cohesion, fatigue: u.fatigue, moral: u.moral, fuite: u.fuite, perdue: u.perdue, engage: u.engage, serre: u.serre ?? 0, general: Boolean(u.general), bute: Boolean(u.bute), passe: Boolean(u.passe),
});

/** Pourquoi cet ordre est impossible, ou null s'il peut être exécuté. */
export function motifRefus(etat, u, o) {
  if (!o) return null;
  if (u.attendu) return "n'est pas encore arrivée";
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
  const outils = { blesser, baisser, noter, tirer, tour, etat }, chantiers = etat.ouvrages?.length ? [photoOuvrages(etat)] : [];
  let duree = etat.dureeTour;
  for (let t = 0; t < duree; t += PAS_TEMPS) {
    for (const u of etat.unites) recevoirOrdre(u, t);
    if (t % 4 === 0) { suivreCibles(etat, monde); appliquerConsignes(etat, monde, tour, t); }
    if (t % 4 === 0 && etat.moments?.length) vivreMoments(etat, tour, { noter, ajouter: (codes, camp) => accueillir(etat, codes, camp) });
    for (const u of etat.unites) { u.px = u.x; u.py = u.y; }
    for (const u of etat.unites) bouger(u, PAS_TEMPS, monde);
    tour.t = t + PAS_TEMPS;
    if (etat.ouvrages?.length) for (const u of etat.unites) { buter(u, monde, PAS_TEMPS, noter, tour); tomberDansLesPieges(u, monde, PAS_TEMPS, outils); }
    melees(etat, separer(etat.unites, PAS_TEMPS), PAS_TEMPS, monde, tour);
    // Les corps se poussent : personne ne traverse un mur parce qu'un ami appuie dans son dos.
    if (etat.ouvrages?.length) for (const u of etat.unites) buter(u, monde, 0, noter, tour);
    tirs(etat, PAS_TEMPS, monde, tour);
    if (etat.ouvrages?.length) { vivreOuvrages(etat, PAS_TEMPS, monde, tour, outils); if ((t + PAS_TEMPS) % 4 === 0) chantiers.push(photoOuvrages(etat)); }
    etats(etat, PAS_TEMPS, tour, monde);
    vivreCamps(etat, PAS_TEMPS, noter, tour);
    if (etat.camps.io) prises.push([etat.camps.io.prise, etat.camps.ia.prise]);
    if (!etat.leger) images.push(etat.unites.map(pose)); // `leger` : une bataille rêvée, que personne ne regardera
    if (t + PAS_TEMPS === etat.dureeTour && !etat.fin && duree === etat.dureeTour) {
      const reste = debouts(etat);
      if (reste.length === 1 && etat.unites.some((u) => u.camp !== reste[0] && !u.perdue)) { duree += POURSUITE; derouter(etat, reste[0], tour); }
    }
  }
  etat.tour++;
  etat.temps += duree;
  for (const u of etat.unites) { u.vitesse = 0; u.px = u.x; u.py = u.y; if (u.ordre?.fini) u.ordre = null; if (u.route && distance(u, { x: u.route[u.route.length - 1][0], y: u.route[u.route.length - 1][1] }) < 45) u.route = null; }
  const debout = debouts(etat);
  if (debout.length < 2) {
    etat.fin ??= { vainqueur: debout[0] ?? null, tour: etat.tour };
    // La bataille s'arrête, pas le massacre : ceux qui étaient enfermés n'en sont pas sortis.
    if (debout.length === 1) for (const u of etat.unites) if (u.camp !== debout[0] && u.cerne && !u.perdue) Object.assign(u, { effectif: 0, perdue: true, aneantie: true, cerne: false });
  }
  // Un siège : la ville tombe avec sa place, et tient si elle tient jusqu'au soir.
  else if (etat.siege && etat.camps[etat.siege]?.effet) etat.fin ??= { vainqueur: etat.siege === "io" ? "ia" : "io", tour: etat.tour, place: true };
  else if (etat.temps >= (etat.jour ?? JOUR)) {
    // Le soir donne raison à celui qui devait tenir ; sinon, à celui qui est resté maître du terrain.
    const gardien = etat.siege ?? etat.tenir ?? null;
    etat.fin ??= { vainqueur: gardien ?? maitreDuTerrain(etat), tour: etat.tour, nuit: true, ...(!gardien && { terrain: true }) };
  }
  return { images, prises, chantiers, pas: PAS_TEMPS, evenements: tour.evenements, morts: tour.morts, lancers: tour.lancers };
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
