// L'armée perse vers 480 av. J.-C., au temps de Xerxès. Une partie seulement : les
// effectifs donnés par Hérodote sont jugés impossibles par les historiens.
// Nos récits sont presque tous grecs : voir SOURCES.md pour les doutes.

// Au corps à corps, Hérodote les juge égaux par le courage et la force, mais sans armure, et moins
// exercés que les hoplites (9.62-63) : c'est ce que disent `corps` et `protection`.
const ARC = { arme: "fleches", coups: 24, portee: 150, touche: 0.0025, trouble: 0.0052, cadence: 11 };

export const PERSE = {
  nom: "Perse",
  epoque: "vers 480 av. J.-C.",
  devise: "Un mur d'osier, une pluie de flèches, des cavaliers partout. Fragile au corps à corps.",
  modeles: {
    sparabara: {
      type: "archers", nom: "Sparabara", quoi: "Un rang de grands boucliers d'osier, et derrière, des archers sur neuf rangs.", hommes: 480, rangs: 10, ecartFile: 1.1, ecartRang: 1.2,
      marche: 1.3, course: 2.4, elan: 0.45, serree: true, bouclier: "osier", mur: true,
      corps: 0.68, protection: 0.6, masse: 0.75, poids: 0.85, essoufflement: 0.0024, poursuite: 0.02, tir: ARC,
    },
    immortels: {
      type: "archers", nom: "Immortels", quoi: "La garde du Roi, dix mille hommes toujours remplacés. Lance, arc et étoffes précieuses.", hommes: 500, rangs: 10, ecartFile: 1.05, ecartRang: 1.2,
      marche: 1.3, course: 2.5, elan: 0.5, serree: true, bouclier: "osier", mur: true,
      corps: 0.88, protection: 0.76, masse: 0.85, poids: 1, essoufflement: 0.0022, poursuite: 0.022, trempe: 0.7,
      tir: { ...ARC, touche: 0.0027 },
    },
    takabara: {
      type: "legere", nom: "Takabara", quoi: "De l'infanterie mobile : bouclier en croissant, lance courte ou hache.", hommes: 300, rangs: 5, ecartFile: 1.5, ecartRang: 1.8,
      marche: 1.45, course: 3, elan: 0.75, serree: false, bouclier: "croissant",
      corps: 0.6, protection: 0.55, masse: 0.45, poids: 0.4, essoufflement: 0.0017, poursuite: 0.045,
      tir: { arme: "javelots", coups: 3, portee: 30, touche: 0.012, trouble: 0.012, cadence: 15 },
    },
    asabari: {
      type: "cavalerie", nom: "Asabari", quoi: "Les cavaliers perses : arc et javelots. Ils tirent, tournent, reviennent.", hommes: 200, rangs: 4, ecartFile: 1.9, ecartRang: 3.4,
      marche: 3.1, course: 6.6, elan: 0.9, serree: false, montee: true, bouclier: "aucun",
      corps: 0.78, protection: 0.7, masse: 1.05, poids: 0.55, essoufflement: 0.0014, poursuite: 0.075,
      tir: { arme: "fleches", coups: 14, portee: 60, touche: 0.0045, trouble: 0.0065, cadence: 12 },
    },
  },
  // [expérience, matériel]. La garde est toujours au complet et la mieux équipée (Hérodote 7.83).
  profil: { s1: [1, 1], s2: [2, 1], s3: [1, 1], s4: [0, 1], i1: [3, 3], t1: [1, 0], t2: [0, 0], a1: [2, 1], a2: [1, 1], a3: [2, 2], a4: [1, 1] },
  bataille: [
    ...[-2, -1, 1, 2].map((i, n) => ({ code: `s${n + 1}`, modele: "sparabara", nom: `${n + 1}${n ? "e" : "re"} ligne de sparabara`, devant: 0, droite: i * 64 })),
    { code: "i1", modele: "immortels", nom: "Garde des Immortels", devant: 0, droite: 0, general: true, consignes: [["voisine", "soutenir"]] },
    ...[-1, 1].map((i, n) => ({ code: `t${n + 1}`, modele: "takabara", nom: `${n + 1}${n ? "e" : "re"} troupe de takabara`, devant: 40, droite: i * 95, consignes: [["approche", "replier"]] })),
    { code: "a1", modele: "asabari", nom: "1re troupe d'asabari", devant: 10, droite: -205, consignes: [["approche", "replier"]] },
    { code: "a2", modele: "asabari", nom: "2e troupe d'asabari", devant: -35, droite: -215 },
    { code: "a3", modele: "asabari", nom: "3e troupe d'asabari", devant: 10, droite: 205, consignes: [["approche", "replier"]] },
    { code: "a4", modele: "asabari", nom: "4e troupe d'asabari", devant: -35, droite: 215 },
  ],
};
