// Les peuples du nord : la Gaule de Vercingétorix (52 av. J.-C.), les Gaulois de Télamon (225) et les
// Germains d'Arioviste (58). Presque tout ce qu'on sait d'eux a été écrit par leurs ennemis.
// Sources et doutes : voir SOURCES.md.
const flanc = [["flanc", "face"]], esquive = [["approche", "replier"]], fonce = [["recule", "charger"]];

export const GAULE = {
  nom: "Ligne de Gaulois", culture: "gaule",
  epoque: "vers 52 av. J.-C.",
  devise: "Le premier choc fait tout trembler. Le problème, c'est le deuxième.",
  modeles: {
    guerriers: {
      type: "lourde", nom: "Guerriers", quoi: "Des hommes libres, venus avec leur chef et leur clan. Lance, longue épée, grand bouclier de bois. Une seule charge, mais quelle charge.", hommes: 440, rangs: 8, ecartFile: 1.2, ecartRang: 1.35, bouclier: "oval",
      marche: 1.32, course: 2.7, elan: 0.52, serree: true,
      corps: 0.98, protection: 0.86, masse: 1.16, poids: 0.85, essoufflement: 0.0038, poursuite: 0.03, trempe: 1.02, tenue: 1.12,
    },
    soldures: {
      type: "lourde", nom: "Soldures", quoi: "Ils ont juré de vivre et de mourir avec leur chef. César n'en a jamais vu un seul survivre au sien.", hommes: 300, rangs: 6, ecartFile: 1.15, ecartRang: 1.3, bouclier: "oval",
      marche: 1.34, course: 2.7, elan: 0.5, serree: true,
      corps: 1.14, protection: 1.06, masse: 1.12, poids: 1.05, essoufflement: 0.0029, poursuite: 0.026, trempe: 0.5,
    },
    noblesgaulois: {
      type: "cavalerie", nom: "Cavaliers nobles", quoi: "La meilleure arme de la Gaule. Cotte de mailles, casque, une selle à quatre cornes qui tient son homme.", hommes: 220, rangs: 5, ecartFile: 1.7, ecartRang: 3.2, bouclier: "oval",
      marche: 2.9, course: 6.5, elan: 0.85, serree: true, montee: true,
      corps: 1.02, protection: 0.92, masse: 1.3, poids: 0.72, essoufflement: 0.0015, poursuite: 0.07, trempe: 0.86,
    },
    archersgaulois: {
      type: "legere", nom: "Troupe d'archers", quoi: "Vercingétorix fait venir tous les archers de Gaule après Avaricum. Il y en a beaucoup.", hommes: 220, rangs: 5, ecartFile: 1.8, ecartRang: 2, bouclier: "aucun",
      marche: 1.45, course: 3, elan: 0.75, serree: false,
      corps: 0.38, protection: 0.45, masse: 0.28, poids: 0.3, essoufflement: 0.0016, poursuite: 0.03, trempe: 1.08,
      tir: { arme: "fleches", coups: 22, portee: 135, touche: 0.0042, trouble: 0.005, cadence: 11 },
    },
    gesates: {
      type: "lourde", nom: "Gésates", quoi: "Des mercenaires des Alpes, nus sous leurs colliers d'or. Terrifiants de près, sans défense sous les javelots.", hommes: 360, rangs: 7, ecartFile: 1.25, ecartRang: 1.35, bouclier: "croissant",
      marche: 1.38, course: 2.9, elan: 0.58, serree: true,
      corps: 1.16, protection: 0.6, masse: 1.22, poids: 0.85, essoufflement: 0.0031, poursuite: 0.034, trempe: 0.82, tenue: 1.2,
    },
    chars: {
      type: "cavalerie", nom: "Chars", quoi: "Deux chevaux, un cocher, un noble qui saute à terre pour se battre et remonte quand ça tourne mal.", hommes: 90, rangs: 3, ecartFile: 5, ecartRang: 5, bouclier: "oval",
      marche: 3, course: 6.6, elan: 0.8, serree: false, montee: true,
      corps: 1.5, protection: 1.1, masse: 1.7, poids: 0.6, essoufflement: 0.0015, poursuite: 0.12, trempe: 0.95, tenue: 1.3,
      tir: { arme: "javelots", coups: 6, portee: 34, touche: 0.022, trouble: 0.02, cadence: 13 },
    },
    sueves: {
      type: "lourde", nom: "Suèves", quoi: "Le plus grand peuple de Germanie. Ils se battent par familles, serrés comme une phalange, et chantent avant de charger.", hommes: 460, rangs: 9, ecartFile: 1.05, ecartRang: 1.2, bouclier: "oval",
      marche: 1.34, course: 2.75, elan: 0.52, serree: true,
      corps: 1.02, protection: 0.84, masse: 1.18, poids: 0.88, essoufflement: 0.0033, poursuite: 0.03, trempe: 0.92,
    },
    cavaliersgermains: {
      type: "cavalerie", nom: "Troupe de cavaliers germains", quoi: "Chaque cavalier a son fantassin, qui court accroché à la crinière. César les paie pour qu'ils soient de son côté.", hommes: 190, rangs: 5, ecartFile: 1.7, ecartRang: 3, bouclier: "oval",
      marche: 2.8, course: 6.3, elan: 0.88, serree: true, montee: true,
      corps: 1.16, protection: 0.84, masse: 1.18, poids: 0.72, essoufflement: 0.0012, poursuite: 0.075, trempe: 0.72,
    },
  },
  profil: { g1: [1, 1], g2: [1, 1], g3: [1, 0], g4: [1, 1], g5: [0, 0], s1: [4, 2], a1: [1, 1], a2: [0, 0], c1: [3, 2], c2: [2, 2], c3: [2, 1] },
  bataille: [
    ...[-1.5, -0.5, 0.5, 1.5].map((i, n) => ({ code: `g${n + 1}`, modele: "guerriers", nom: ["Ligne de guerriers arvernes", "Ligne de guerriers bituriges", "Ligne de guerriers carnutes", "Ligne de guerriers sénons"][n], devant: 0, droite: i * 74, consignes: n === 0 || n === 3 ? flanc : fonce })),
    { code: "g5", modele: "guerriers", nom: "Ligne de guerriers cadurques", devant: -56, droite: -40, consignes: [["voisine", "soutenir"]] },
    { code: "s1", modele: "soldures", nom: "Garde des soldures", devant: -56, droite: 34, general: true, consignes: [["voisine", "soutenir"]] },
    { code: "a1", modele: "archersgaulois", nom: "1re troupe d'archers", devant: 46, droite: -80, consignes: esquive },
    { code: "a2", modele: "archersgaulois", nom: "2e troupe d'archers", devant: 46, droite: 80, consignes: esquive },
    { code: "c1", modele: "noblesgaulois", nom: "Troupe de cavaliers arvernes", devant: -8, droite: 225 },
    { code: "c2", modele: "noblesgaulois", nom: "Troupe de cavaliers éduens", devant: -8, droite: -225 },
    { code: "c3", modele: "noblesgaulois", nom: "Troupe de cavaliers trévires", devant: -46, droite: 240 },
  ],
  armees: {
    coalition: { nom: "La coalition de 52", quoi: "Les peuples unis derrière Vercingétorix. Beaucoup de cavaliers, et enfin des archers." },
    telamon: {
      nom: "Télamon", quoi: "225. Les Gésates nus au premier rang, des chars aux ailes. La dernière grande invasion gauloise de l'Italie.",
      profil: { z1: [3, 1], z2: [3, 1], g1: [1, 1], g2: [1, 1], g3: [1, 1], j1: [0, 0], s1: [3, 2], h1: [2, 1], h2: [2, 1], c1: [2, 1], c2: [2, 1] },
      bataille: [
        { code: "z1", modele: "gesates", nom: "1re troupe de Gésates", devant: 10, droite: -40, consignes: fonce },
        { code: "z2", modele: "gesates", nom: "2e troupe de Gésates", devant: 10, droite: 40, consignes: fonce },
        { code: "g1", modele: "guerriers", nom: "Ligne de guerriers insubres", devant: 0, droite: -122, consignes: flanc },
        { code: "g2", modele: "guerriers", nom: "Ligne de guerriers boïens", devant: 0, droite: 122, consignes: flanc },
        { code: "g3", modele: "guerriers", nom: "Ligne de guerriers taurisques", devant: -58, droite: -36, consignes: [["voisine", "soutenir"]] },
        { code: "s1", modele: "soldures", nom: "Garde du roi", devant: -58, droite: 40, general: true, consignes: [["voisine", "soutenir"]] },
        { code: "j1", modele: "archersgaulois", nom: "Troupe d'archers", devant: 56, droite: 0, consignes: esquive },
        { code: "h1", modele: "chars", nom: "Troupe de chars de gauche", devant: 14, droite: -205, consignes: esquive },
        { code: "h2", modele: "chars", nom: "Troupe de chars de droite", devant: 14, droite: 205, consignes: esquive },
        { code: "c1", modele: "noblesgaulois", nom: "Troupe de cavaliers insubres", devant: -20, droite: -270 },
        { code: "c2", modele: "noblesgaulois", nom: "Troupe de cavaliers boïens", devant: -20, droite: 270 },
      ],
    },
    arioviste: {
      nom: "Les Germains d'Arioviste", quoi: "58. Des familles serrées bouclier contre bouclier, et des cavaliers que même César préfère acheter.",
      profil: { s1: [2, 1], s2: [2, 0], s3: [2, 1], s4: [1, 0], r1: [4, 2], j1: [1, 0], j2: [1, 0], c1: [3, 1], c2: [3, 1], c3: [2, 1] },
      bataille: [
        ...[-1.5, -0.5, 0.5, 1.5].map((i, n) => ({ code: `s${n + 1}`, modele: "sueves", nom: ["Ligne de Harudes", "Ligne de Marcomans", "Ligne de Triboques", "Ligne de Némètes"][n], devant: 0, droite: i * 66, consignes: n === 0 || n === 3 ? flanc : fonce })),
        { code: "r1", modele: "soldures", nom: "Suite d'Arioviste", devant: -56, droite: 0, general: true, consignes: [["voisine", "soutenir"]] },
        { code: "j1", modele: "lanceurs", nom: "1re troupe de coureurs", devant: 46, droite: -90, consignes: esquive },
        { code: "j2", modele: "lanceurs", nom: "2e troupe de coureurs", devant: 46, droite: 90, consignes: esquive },
        { code: "c1", modele: "cavaliersgermains", nom: "1re troupe de cavaliers", devant: -8, droite: -205 },
        { code: "c2", modele: "cavaliersgermains", nom: "2e troupe de cavaliers", devant: -8, droite: 205 },
        { code: "c3", modele: "cavaliersgermains", nom: "3e troupe de cavaliers", devant: -48, droite: 205 },
      ],
    },
  },
};
