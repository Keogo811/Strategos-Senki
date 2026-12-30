// L'armée d'Alexandre vers 331 av. J.-C. : une forêt de piques qui tient, et une cavalerie qui tue.
// Sources et doutes : voir SOURCES.md. Plus tard, les rois qui se partagent l'Empire gardent les
// piques et perdent la cavalerie : voir `armees`, plus bas.

const PIQUE = {
  type: "lourde", rangs: 16, ecartFile: 0.95, ecartRang: 0.95, marche: 1.2, course: 1.95, elan: 0.3, serree: true, bouclier: "pelte",
  // Cinq fers dépassent devant chaque homme du premier rang (Polybe 18.29-30). Mais il faut deux mains,
  // un sol plat, et personne sur le côté.
  pointes: 3.4, masse: 1.12, poursuite: 0.011, essoufflement: 0.0033,
};
const flanc = [["flanc", "face"]], esquive = [["approche", "replier"]];

export const MACEDOINE = {
  nom: "Macédoine", culture: "grec",
  epoque: "vers 331 av. J.-C.",
  devise: "Les piques fixent, la cavalerie tranche. L'enclume et le marteau.",
  modeles: {
    phalangites: {
      ...PIQUE, nom: "Phalangites", quoi: "Des paysans macédoniens devenus soldats de métier. Une pique de cinq mètres et demi, tenue à deux mains. De face, on ne les approche pas.", hommes: 512,
      corps: 0.78, protection: 1.04, poids: 1.1, trempe: 0.88, tenue: 1.35,
    },
    hypaspistes: {
      type: "lourde", nom: "Ligne d'hypaspistes", quoi: "L'infanterie d'élite. Bouclier rond et lance courte : ils courent là où les piques ne peuvent pas suivre, et gardent leur flanc.", hommes: 380, rangs: 8, ecartFile: 1, ecartRang: 1.2,
      marche: 1.38, course: 2.7, elan: 0.45, serree: true,
      corps: 1.12, protection: 1.1, masse: 1.05, poids: 1.1, essoufflement: 0.0024, poursuite: 0.024, trempe: 0.68, tenue: 0.8, reaction: 0.8,
    },
    compagnons: {
      type: "cavalerie", nom: "Compagnons", quoi: "Les nobles qui mangent à la table du roi. Ils chargent en pointe, à la lance, et le roi est devant.", hommes: 210, rangs: 6, ecartFile: 1.6, ecartRang: 3.1, bouclier: "aucun",
      marche: 2.9, course: 6.8, elan: 0.9, serree: true, montee: true,
      corps: 1.2, protection: 0.92, masse: 1.55, poids: 1, essoufflement: 0.0013, poursuite: 0.075, trempe: 0.66, reaction: 0.75,
    },
    prodromoi: {
      type: "cavalerie", nom: "Troupe d'éclaireurs", quoi: "Cavalerie légère à la longue lance. Ils ouvrent la route, reviennent avec des nouvelles, et chargent quand on le leur demande.", hommes: 170, rangs: 4, ecartFile: 1.8, ecartRang: 3.2, bouclier: "aucun",
      marche: 3.1, course: 7, elan: 0.95, serree: false, montee: true,
      corps: 0.8, protection: 0.62, masse: 1.05, poids: 0.5, essoufflement: 0.0011, poursuite: 0.085, trempe: 0.85, reaction: 0.8,
    },
    agrianes: {
      type: "legere", nom: "Troupe d'Agrianes", quoi: "Des montagnards du nord. Alexandre les emmène partout où personne ne veut aller.", hommes: 240, rangs: 5, ecartFile: 1.6, ecartRang: 1.9, bouclier: "croissant",
      marche: 1.52, course: 3.3, elan: 0.85, serree: false,
      corps: 0.62, protection: 0.62, masse: 0.45, poids: 0.4, essoufflement: 0.0013, poursuite: 0.045, trempe: 0.78, reaction: 0.75,
      tir: { arme: "javelots", coups: 7, portee: 34, touche: 0.0145, trouble: 0.015, cadence: 13 },
    },
    argyraspides: {
      ...PIQUE, nom: "Boucliers d'argent", quoi: "Les anciens d'Alexandre. Le plus jeune a soixante ans, d'après Plutarque, et personne ne les a jamais vus reculer. « Vous frappez vos pères, misérables. »", hommes: 460,
      marche: 1.12, course: 1.7, elan: 0.26,
      corps: 0.94, protection: 1.08, poids: 1.2, trempe: 0.4, tenue: 0.95, reaction: 0.66, essoufflement: 0.0038,
    },
    chalcaspides: {
      ...PIQUE, nom: "Boucliers de bronze", quoi: "La phalange des derniers rois. Des piques encore plus longues, un bouclier de bronze plus lourd. De face, un consul romain a avoué n'avoir jamais rien vu d'aussi terrible.", hommes: 512,
      marche: 1.15, course: 1.8, elan: 0.27, pointes: 3.7, masse: 1.18,
      corps: 0.82, protection: 1.14, poids: 1.18, trempe: 0.82, tenue: 1.42, essoufflement: 0.0034,
    },
    peltastesroyaux: {
      type: "lourde", nom: "Peltastes du roi", quoi: "La garde à pied des Antigonides. Petit bouclier, lance plus courte : ils finissent la phalange, prennent une colline en courant, ou passent une rivière en rangs serrés.", hommes: 360, rangs: 8, ecartFile: 1.04, ecartRang: 1.15, bouclier: "pelte",
      marche: 1.4, course: 2.75, elan: 0.5, serree: true, pointes: 2.4,
      corps: 1.02, protection: 0.98, masse: 1.04, poids: 1, essoufflement: 0.0024, poursuite: 0.026, trempe: 0.7, tenue: 0.86, reaction: 0.78,
    },
    thraces: {
      type: "lourde", nom: "Thraces à la rhomphaia", quoi: "Grands boucliers blancs, tuniques noires, et sur l'épaule droite une lame longue comme le bras. Un témoin romain dit qu'ils étaient les plus effrayants de tous.", hommes: 340, rangs: 7, ecartFile: 1.35, ecartRang: 1.45, bouclier: "oval",
      marche: 1.4, course: 2.95, elan: 0.58, serree: true,
      corps: 1.24, protection: 0.82, masse: 1.12, poids: 0.88, essoufflement: 0.0032, poursuite: 0.038, trempe: 0.86, tenue: 1.22,
    },
  },
  profil: { p1: [2, 1], p2: [2, 1], p3: [2, 1], p4: [2, 1], y1: [3, 2], h1: [1, 1], g1: [3, 1], a1: [2, 1], c1: [4, 3], c2: [3, 2], t1: [3, 2], e1: [2, 1] },
  bataille: [
    { code: "h1", modele: "hoplites", nom: "Ligne des Grecs alliés", devant: -70, droite: -10, consignes: flanc },
    ...[-1.5, -0.5, 0.5, 1.5].map((i, n) => ({ code: `p${n + 1}`, modele: "phalangites", nom: `${n + 1}${n ? "e" : "re"} phalange`, devant: 0, droite: i * 42 - 34, consignes: n ? [] : flanc })),
    { code: "y1", modele: "hypaspistes", nom: "Ligne des hypaspistes", devant: 0, droite: 86, consignes: flanc },
    { code: "g1", modele: "agrianes", nom: "Troupe d'Agrianes", devant: 46, droite: 150, consignes: esquive },
    { code: "a1", modele: "cretois", nom: "Troupe d'archers crétois", devant: 46, droite: -90, consignes: esquive },
    { code: "c1", modele: "compagnons", nom: "Garde royale à cheval", devant: 0, droite: 170, general: true },
    { code: "c2", modele: "compagnons", nom: "2e troupe de Compagnons", devant: -34, droite: 215 },
    { code: "t1", modele: "thessaliens", nom: "Troupe de Thessaliens", devant: -5, droite: -190 },
    { code: "e1", modele: "prodromoi", nom: "Troupe d'éclaireurs", devant: 30, droite: 250 },
  ],
  armees: {
    alexandre: { nom: "L'armée d'Alexandre", quoi: "Celle de Gaugamèles : les piques au centre, le roi à droite avec ses Compagnons." },
    diadoques: {
      nom: "Un roi successeur", quoi: "Vers 300. Des piques plus nombreuses, des éléphants venus de l'Inde, et moins de bons cavaliers.",
      profil: { p1: [1, 1], p2: [1, 1], p3: [2, 1], p4: [1, 1], p5: [1, 1], y1: [4, 2], e1: [1, 1], e2: [1, 1], a1: [1, 1], k1: [1, 1], c1: [2, 2], c2: [1, 1] },
      bataille: [
        ...[-2, -1, 0, 1, 2].map((i, n) => ({ code: `p${n + 1}`, modele: "phalangites", nom: `${n + 1}${n ? "e" : "re"} phalange`, devant: 0, droite: i * 42, general: n === 2, consignes: n % 4 ? [] : flanc })),
        { code: "y1", modele: "argyraspides", nom: "Phalange des Boucliers d'argent", devant: -60, droite: 0, consignes: [["voisine", "soutenir"], ["flanc", "face"]] },
        { code: "e1", modele: "elephantsinde", nom: "1re troupe d'éléphants", devant: 60, droite: -130 },
        { code: "e2", modele: "elephantsinde", nom: "2e troupe d'éléphants", devant: 60, droite: 130 },
        { code: "a1", modele: "cretois", nom: "Troupe d'archers", devant: 60, droite: 0, consignes: esquive },
        { code: "k1", modele: "peltastes", nom: "Troupe de peltastes", devant: 46, droite: 70, consignes: esquive },
        { code: "c1", modele: "compagnons", nom: "Garde à cheval", devant: -10, droite: 215 },
        { code: "c2", modele: "prodromoi", nom: "Troupe de lanciers", devant: -10, droite: -215 },
      ],
    },
    philippe2: {
      nom: "Philippe II", quoi: "Chéronée, 338. Le père. Il a inventé cette armée, il y a perdu un œil, et c'est son fils qu'on cite.",
      profil: { p1: [2, 1], p2: [2, 1], p3: [3, 1], p4: [2, 1], y1: [4, 2], k1: [1, 1], a1: [2, 1], i1: [1, 0], c1: [3, 3], c2: [2, 2], t1: [3, 2] },
      bataille: [
        ...[-1.5, -0.5, 0.5, 1.5].map((i, n) => ({ code: `p${n + 1}`, modele: "phalangites", nom: `${n + 1}${n ? "e" : "re"} phalange`, devant: 0, droite: i * 42 - 34, consignes: n ? [] : flanc })),
        { code: "y1", modele: "hypaspistes", nom: "Garde à pied du roi", devant: 0, droite: 86, general: true, consignes: flanc },
        { code: "k1", modele: "peltastes", nom: "Troupe de Thraces", devant: 46, droite: -120, consignes: esquive },
        { code: "a1", modele: "cretois", nom: "Troupe d'archers crétois", devant: 46, droite: 20, consignes: esquive },
        { code: "i1", modele: "psiloi", nom: "Troupe de frondeurs", devant: 50, droite: 130, consignes: esquive },
        { code: "c1", modele: "compagnons", nom: "Troupe de Compagnons d'Alexandre", devant: -6, droite: -190 },
        { code: "c2", modele: "compagnons", nom: "2e troupe de Compagnons", devant: -40, droite: -200 },
        { code: "t1", modele: "thessaliens", nom: "Troupe de Thessaliens", devant: -6, droite: 190 },
      ],
    },
    philippe: {
      nom: "Philippe V", quoi: "Cynoscéphales, 197. Presque toute l'armée est dans la phalange. Il lui faut un sol plat, et il n'y en a pas.",
      profil: { p1: [1, 1], p2: [1, 1], p3: [1, 1], p4: [1, 1], p5: [0, 1], y1: [3, 2], k1: [1, 1], k2: [1, 1], i1: [1, 0], c1: [2, 1], c2: [1, 1] },
      bataille: [
        ...[-2, -1, 0, 1, 2].map((i, n) => ({ code: `p${n + 1}`, modele: "chalcaspides", nom: `${n + 1}${n ? "e" : "re"} phalange de bronze`, devant: 0, droite: i * 42 - 20, general: n === 3 })),
        { code: "y1", modele: "peltastesroyaux", nom: "Garde des peltastes du roi", devant: 0, droite: 122, consignes: flanc },
        { code: "k1", modele: "thraces", nom: "Ligne de Thraces", devant: 0, droite: -164, consignes: flanc },
        { code: "k2", modele: "peltastes", nom: "Troupe de peltastes mercenaires", devant: 46, droite: 120, consignes: esquive },
        { code: "i1", modele: "psiloi", nom: "Troupe d'Illyriens", devant: 50, droite: 0, consignes: esquive },
        { code: "c1", modele: "thessaliens", nom: "Troupe de cavaliers thessaliens", devant: -10, droite: 215 },
        { code: "c2", modele: "prodromoi", nom: "Troupe de cavaliers macédoniens", devant: -10, droite: -222 },
      ],
    },
    persee: {
      nom: "Persée, le dernier roi", quoi: "Pydna, 168. La plus belle phalange depuis Alexandre. En une heure, elle se défait sur un terrain un peu bosselé.",
      profil: { p1: [2, 2], p2: [2, 2], p3: [2, 2], p4: [2, 1], p5: [1, 1], y1: [4, 3], k1: [2, 1], k2: [2, 1], a1: [2, 1], c1: [2, 2], c2: [2, 1] },
      bataille: [
        ...[-2, -1, 0, 1, 2].map((i, n) => ({ code: `p${n + 1}`, modele: "chalcaspides", nom: `${n + 1}${n ? "e" : "re"} phalange de bronze`, devant: 0, droite: i * 42 + 10 })),
        { code: "y1", modele: "peltastesroyaux", nom: "Garde de l'agéma", devant: 0, droite: -108, general: true, consignes: flanc },
        { code: "k1", modele: "thraces", nom: "1re ligne de Thraces", devant: 0, droite: 156, consignes: flanc },
        { code: "k2", modele: "thraces", nom: "2e ligne de Thraces", devant: -54, droite: 60, consignes: [["voisine", "soutenir"], ["flanc", "face"]] },
        { code: "a1", modele: "cretois", nom: "Troupe de Crétois", devant: 48, droite: 0, consignes: esquive },
        { code: "c1", modele: "compagnons", nom: "Troupe de l'escadron sacré", devant: -10, droite: 235 },
        { code: "c2", modele: "thessaliens", nom: "Troupe de cavaliers odryses", devant: -10, droite: -200 },
      ],
    },
  },
};
