// Les troupes. Leurs caractéristiques viennent des fiches d'armée (dossier armees/).
// Distances en mètres, vitesses en mètres par seconde. Aucun bonus caché : chaque
// nombre décrit une arme, un équipement, un espacement ou un entraînement.

import { NATIONS } from "../armees/index.js";
import { ficheAjustee, NIVEAUX, niveauDe, nouveauxFaits } from "./qualite.js";

// corps : aptitude au corps à corps, d'après l'arme et l'entraînement
// protection : bouclier et armure          masse : poids du choc
// trempe : 1 pour un homme ordinaire ; plus bas, il s'effraie moins vite
// serree : rangs serrés, qui ne laissent passer personne
// effroi : la bête que les chevaux craignent ; habitue : celles que ces chevaux-là connaissent
// pointes : combien de rangs frappent de face. Deux d'habitude ; davantage quand les piques sont longues
// groupe : combien d'« hommes » compte une seule figurine (dix pour un éléphant)
// tenue : à quelle vitesse les rangs se défont ; reaction : le temps de comprendre un ordre
const BASE = { nation: "grec", trempe: 1, tenue: 1, reaction: 1, tir: null, derive: 0, intervalles: false, mur: false, bouclier: "rond", montee: false, effroi: null, habitue: [], pointes: 2, groupe: 1 };

/** Des troupes neutres, pour les tests et les essais. */
const ESSAI = {
  lourde: {
    type: "lourde", nom: "Infanterie lourde", hommes: 480, rangs: 8, ecartFile: 0.95, ecartRang: 1.25,
    marche: 1.25, course: 2.3, elan: 0.35, serree: true,
    corps: 1, protection: 1, masse: 1, poids: 1, essoufflement: 0.003, poursuite: 0.018,
  },
  legere: {
    type: "legere", nom: "Infanterie légère", hommes: 240, rangs: 6, ecartFile: 1.8, ecartRang: 2,
    marche: 1.4, course: 3, elan: 0.7, serree: false,
    corps: 0.45, protection: 0.55, masse: 0.35, poids: 0.3, essoufflement: 0.0018, poursuite: 0.03,
    tir: { arme: "javelots", coups: 5, portee: 32, touche: 0.013, trouble: 0.014, cadence: 15 },
  },
  cavalerie: {
    type: "cavalerie", nom: "Cavalerie", hommes: 200, rangs: 5, ecartFile: 1.6, ecartRang: 3.2,
    marche: 1.8, course: 6.5, elan: 0.8, serree: true, montee: true,
    corps: 0.9, protection: 0.8, masse: 1.3, poids: 0.7, essoufflement: 0.0016, poursuite: 0.065,
  },
};

export const MODELES = {};
{
  // Toutes les fiches ont les mêmes champs, dans le même ordre : le moteur les lit deux fois plus vite.
  const brutes = [...Object.entries(ESSAI).map(([cle, m]) => [cle, { ...BASE, ...m }]), ...Object.entries(NATIONS).flatMap(([nation, n]) => Object.entries(n.modeles).map(([cle, m]) => [cle, { ...BASE, ...m, nation }]))];
  const champs = [...new Set(brutes.flatMap(([, m]) => Object.keys(m)))].sort();
  for (const [cle, m] of brutes) { const f = {}; for (const c of champs) f[c] = m[c]; MODELES[cle] = f; }
}

/** Les caractéristiques d'une troupe, avec son expérience et son matériel. */
export const fiche = (u) => u.fiche ?? MODELES[u.modele];

/**
 * `plus` : ce qui change pour cette troupe-là. rangs, hommes ; depart : { fatigue, moral, cohesion } ;
 * niveau : de 0 (recrues) à 4 ; experience : des points, à la place du niveau ; materiel : de 0 à 3.
 */
export function creerUnite(id, camp, modele, x, y, cap, nom, plus = {}) {
  const m = MODELES[modele];
  const experience = plus.experience ?? NIVEAUX[plus.niveau ?? 1].seuil, niveau = niveauDe(experience), materiel = plus.materiel ?? 1;
  const u = {
    experience, niveau, materiel, fiche: ficheAjustee(modele, m, niveau, materiel), faits: nouveauxFaits(),
    id, camp, modele, type: m.type, nation: m.nation, nom: nom ?? m.nom, x, y, cap,
    rangs: plus.rangs ?? m.rangs, depart: plus.depart ?? null,
    effectif: plus.hommes ?? m.hommes, vrais: plus.vrais ?? null, vitesse: 0, demiTour: 0, ordre: null, consignes: [], front: 0, profondeur: 0,
    // Tout ce qu'une bataille ajoutera, déjà à sa place.
    general: false, attendu: false, attente: null, reflexe: null, cohesion: 1, fatigue: 0, moral: 1, fuite: false, perdue: false, aneantie: false, engage: null, initial: 0, blesses: 0, chocs: 0, calme: 0, rallie: 0,
    recharge: 0, coups: 0, coupsDepart: 0, plante: 0, rupture: 0.25, px: x, py: y, serre: 0, effort: 1, derange: 0, cerne: null, issue: null, axe: null, depuisFuite: 0, frappes: 0, crie: false, passe: null, bute: null,
    ravitaille: 0, pocheVue: null, effroiVu: null, route: null, poste: false,
  };
  mesurer(u);
  return u;
}

/** Combien de fois plus profonde que d'habitude : 1 pour une formation normale. */
export const epaisseur = (u) => u.rangs / fiche(u).rangs;

/** Le front dépend du nombre d'hommes : une unité qui perd du monde rétrécit. */
export function mesurer(u) {
  const t = fiche(u);
  u.front = Math.max(4, Math.ceil(u.effectif / u.rangs) * t.ecartFile);
  u.profondeur = u.rangs * t.ecartRang;
  if (u.fuite) {
    // En vingt secondes, une ligne qui fuit n'est plus une ligne : c'est une foule, à peu près ronde.
    const k = Math.min(1, (u.depuisFuite ?? 0) / 20), cote = Math.max(5, Math.sqrt(u.effectif * (t.montee ? 5 : 1.9)));
    u.front += (cote - u.front) * k; u.profondeur += (cote - u.profondeur) * k;
  }
}

/** L'unité vue comme une rangée de disques : simple à tester, et ça pivote sans accroc. */
export function disques(u) {
  const cap = u.fuite ? u.axe ?? u.cap : u.cap;
  if (u.profondeur > u.front * 1.3) {
    // Une colonne très profonde : la rangée de disques va de la tête à la queue.
    const r = u.front / 2, n = Math.round(u.profondeur / u.front), c = Math.cos(cap), s = Math.sin(cap);
    return Array.from({ length: n }, (_, i) => { const d = (u.profondeur / 2 - r) * (n === 1 ? 0 : (2 * i) / (n - 1) - 1); return { x: u.x + c * d, y: u.y + s * d, r, lateral: 0 }; });
  }
  const r = u.profondeur / 2;
  const n = Math.max(1, Math.round(u.front / u.profondeur));
  const cote = Math.max(0, u.front / 2 - r);
  const dx = -Math.sin(cap), dy = Math.cos(cap);
  const sortie = [];
  for (let i = 0; i < n; i++) {
    const d = n === 1 ? 0 : -cote + (2 * cote * i) / (n - 1);
    sortie.push({ x: u.x + dx * d, y: u.y + dy * d, r, lateral: d });
  }
  return sortie;
}
