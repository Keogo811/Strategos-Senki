// Des unités d'essai, les mêmes pour les deux camps. Les vraies armées viendront aux arcs 6 à 8.
// Distances en mètres, vitesses en mètres par seconde.

export const TYPES = {
  lourde: {
    nom: "Infanterie lourde", hommes: 480, rangs: 8, ecartFile: 0.95, ecartRang: 1.25,
    marche: 1.25, course: 2.3, elan: 0.35, serree: true, montee: false,
    // corps : aptitude au corps à corps, d'après l'arme et l'entraînement. protection : bouclier et armure.
    corps: 1, protection: 1, masse: 1, poids: 1, essoufflement: 0.003, poursuite: 0.018,
  },
  legere: {
    nom: "Infanterie légère", hommes: 240, rangs: 6, ecartFile: 1.8, ecartRang: 2,
    marche: 1.4, course: 3, elan: 0.7, serree: false, montee: false,
    corps: 0.45, protection: 0.55, masse: 0.35, poids: 0.3, essoufflement: 0.0018, poursuite: 0.03,
    javelots: 5, portee: 32,
  },
  cavalerie: {
    nom: "Cavalerie", hommes: 200, rangs: 5, ecartFile: 1.6, ecartRang: 3.2,
    marche: 1.8, course: 6.5, elan: 0.8, serree: true, montee: true,
    corps: 0.9, protection: 0.8, masse: 1.3, poids: 0.7, essoufflement: 0.0016, poursuite: 0.065,
  },
};

/** Les caractéristiques d'une troupe. */
export const fiche = (u) => TYPES[u.type];

export function creerUnite(id, camp, type, x, y, cap, nom) {
  const u = {
    id, camp, type, nom: nom ?? TYPES[type].nom, x, y, cap,
    effectif: TYPES[type].hommes, vitesse: 0, demiTour: 0, ordre: null, front: 0, profondeur: 0,
  };
  mesurer(u);
  return u;
}

/** Le front dépend du nombre d'hommes : une unité qui perd du monde rétrécit. */
export function mesurer(u) {
  const t = TYPES[u.type];
  u.front = Math.max(4, Math.ceil(u.effectif / t.rangs) * t.ecartFile);
  u.profondeur = t.rangs * t.ecartRang;
}

/** L'unité vue comme une rangée de disques : simple à tester, et ça pivote sans accroc. */
export function disques(u) {
  const r = u.profondeur / 2;
  const n = Math.max(1, Math.round(u.front / u.profondeur));
  const cote = Math.max(0, u.front / 2 - r);
  const dx = -Math.sin(u.cap), dy = Math.cos(u.cap);
  const sortie = [];
  for (let i = 0; i < n; i++) {
    const d = n === 1 ? 0 : -cote + (2 * cote * i) / (n - 1);
    sortie.push({ x: u.x + dx * d, y: u.y + dy * d, r, lateral: d });
  }
  return sortie;
}
