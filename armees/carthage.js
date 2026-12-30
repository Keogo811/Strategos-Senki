// L'armée d'Hannibal vers 216 av. J.-C. : des peuples différents, chacun avec ses armes.
// Sources et doutes : voir SOURCES.md. Pas d'éléphants dans l'armée de base : il n'en avait plus à
// Cannes. Ils sont à la Trébie (218) et à Zama (202) : voir `armees`, plus bas.

const DRESSES = ["elephants"]; // les chevaux de Carthage ont grandi à côté des éléphants

export const CARTHAGE = {
  nom: "Carthage",
  epoque: "vers 216 av. J.-C.",
  devise: "Cinq peuples, une seule volonté. Un centre qui plie, des ailes qui tuent, la meilleure cavalerie.",
  modeles: {
    libyens: {
      type: "lourde", nom: "Libyens", quoi: "Les vétérans d'Afrique, le noyau de l'armée. Après Trasimène, ils portent les armures prises aux Romains.", hommes: 420, rangs: 7, ecartFile: 1.05, ecartRang: 1.3,
      marche: 1.28, course: 2.35, elan: 0.4, serree: true,
      corps: 1.02, protection: 1.12, masse: 1.02, poids: 1, essoufflement: 0.0028, poursuite: 0.018, trempe: 0.78,
    },
    gaulois: {
      type: "lourde", nom: "Gaulois", quoi: "Des guerriers de la plaine du Pô. Longue épée, grand bouclier, souvent torse nu. Terribles au premier choc.", hommes: 420, rangs: 7, ecartFile: 1.2, ecartRang: 1.35, bouclier: "oval",
      marche: 1.3, course: 2.6, elan: 0.5, serree: true,
      corps: 1.02, protection: 0.86, masse: 1.12, poids: 0.85, essoufflement: 0.0038, poursuite: 0.03, trempe: 1.05,
    },
    iberes: {
      type: "lourde", nom: "Ibères", quoi: "Des fantassins d'Espagne en tunique de lin bordée de pourpre. Une épée courbe qui fend les casques.", hommes: 360, rangs: 6, ecartFile: 1.15, ecartRang: 1.35, bouclier: "oval",
      marche: 1.35, course: 2.6, elan: 0.48, serree: true,
      corps: 1, protection: 0.92, masse: 0.95, poids: 0.8, essoufflement: 0.0028, poursuite: 0.025, trempe: 0.98,
      tir: { arme: "javelots", coups: 1, portee: 22, touche: 0.016, trouble: 0.018, cadence: 10 },
    },
    baleares: {
      type: "legere", nom: "Baléares", quoi: "Les frondeurs des îles. Trois frondes sur eux, une pour chaque distance, et des années d'entraînement.", hommes: 200, rangs: 4, ecartFile: 2, ecartRang: 2.2, bouclier: "aucun",
      marche: 1.45, course: 3.1, elan: 0.8, serree: false,
      corps: 0.32, protection: 0.42, masse: 0.25, poids: 0.25, essoufflement: 0.0016, poursuite: 0.03, trempe: 1.15,
      tir: { arme: "pierres", coups: 30, portee: 110, touche: 0.0042, trouble: 0.006, cadence: 11 },
    },
    lanceurs: {
      type: "legere", nom: "Lanceurs libyens", quoi: "Des hommes agiles, petit bouclier rond et javelots. Ils ouvrent la bataille puis se glissent derrière la ligne.", hommes: 280, rangs: 5, ecartFile: 1.6, ecartRang: 1.9, bouclier: "croissant",
      marche: 1.45, course: 3, elan: 0.75, serree: false,
      corps: 0.55, protection: 0.6, masse: 0.4, poids: 0.35, essoufflement: 0.0016, poursuite: 0.038,
      tir: { arme: "javelots", coups: 6, portee: 32, touche: 0.0125, trouble: 0.013, cadence: 14 },
    },
    numides: {
      type: "cavalerie", nom: "Numides", quoi: "Les meilleurs cavaliers légers du monde. Ils montent sans selle et sans mors, frappent, disparaissent, reviennent.", hommes: 200, rangs: 4, ecartFile: 2, ecartRang: 3.4, bouclier: "aucun",
      marche: 3.3, course: 7.1, elan: 1, serree: false, montee: true,
      corps: 0.6, protection: 0.58, masse: 0.8, poids: 0.5, essoufflement: 0.0011, poursuite: 0.09, trempe: 0.95, habitue: DRESSES,
      tir: { arme: "javelots", coups: 9, portee: 34, touche: 0.012, trouble: 0.012, cadence: 13 },
    },
    celtiberes: {
      type: "cavalerie", nom: "Cavaliers ibères et gaulois", quoi: "La cavalerie de choc d'Hannibal. Elle ne tourne pas autour de l'ennemi : elle entre dedans.", hommes: 220, rangs: 5, ecartFile: 1.6, ecartRang: 3.2, bouclier: "oval",
      marche: 2.8, course: 6.4, elan: 0.85, serree: true, montee: true,
      corps: 0.95, protection: 0.84, masse: 1.28, poids: 0.7, essoufflement: 0.0015, poursuite: 0.065, trempe: 0.9, habitue: DRESSES,
    },
    // Les troupes suivantes ne sont pas à Cannes : voir `armees`, plus bas.
    citoyens: {
      type: "lourde", nom: "Citoyens de Carthage", quoi: "Les fils des grandes familles, en ligne serrée derrière de grands boucliers blancs. On ne les voit que quand la ville est en danger.", hommes: 400, rangs: 8, ecartFile: 1, ecartRang: 1.25,
      marche: 1.2, course: 2.2, elan: 0.36, serree: true,
      corps: 0.97, protection: 1.16, masse: 1.05, poids: 1.05, essoufflement: 0.0032, poursuite: 0.014, trempe: 0.92,
    },
    ligures: {
      type: "lourde", nom: "Ligures", quoi: "Des montagnards secs et endurants, un long bouclier, une épée courte, des javelots. Mercenaires depuis des siècles.", hommes: 360, rangs: 6, ecartFile: 1.2, ecartRang: 1.4, bouclier: "oval",
      marche: 1.42, course: 2.85, elan: 0.55, serree: true,
      corps: 0.92, protection: 0.86, masse: 0.92, poids: 0.8, essoufflement: 0.0022, poursuite: 0.027, trempe: 0.98,
      tir: { arme: "javelots", coups: 2, portee: 24, touche: 0.015, trouble: 0.016, cadence: 11 },
    },
    lusitaniens: {
      type: "legere", nom: "Lusitaniens", quoi: "Des hommes d'embuscade, de l'ouest de l'Espagne : petit bouclier creux, javelot tout en fer, et l'art de disparaître.", hommes: 240, rangs: 5, ecartFile: 1.6, ecartRang: 1.9, bouclier: "croissant",
      marche: 1.5, course: 3.3, elan: 0.82, serree: false,
      corps: 0.74, protection: 0.64, masse: 0.48, poids: 0.42, essoufflement: 0.0015, poursuite: 0.048, trempe: 0.96,
      tir: { arme: "javelots", coups: 4, portee: 30, touche: 0.0155, trouble: 0.0155, cadence: 14 },
    },
    maures: {
      type: "legere", nom: "Maures", quoi: "Des tireurs d'Afrique du Nord, en première ligne à Zama à côté des Baléares.", hommes: 200, rangs: 4, ecartFile: 1.8, ecartRang: 2, bouclier: "aucun",
      marche: 1.45, course: 3.1, elan: 0.8, serree: false,
      corps: 0.42, protection: 0.46, masse: 0.3, poids: 0.28, essoufflement: 0.0016, poursuite: 0.034, trempe: 1.05,
      tir: { arme: "fleches", coups: 22, portee: 135, touche: 0.0042, trouble: 0.0052, cadence: 11 },
    },
    puniques: {
      type: "cavalerie", nom: "Cavaliers carthaginois", quoi: "Les cavaliers de la ville elle-même : casque, cuirasse, bouclier et lance. Ils tiennent l'aile droite à Zama.", hommes: 200, rangs: 5, ecartFile: 1.6, ecartRang: 3.2,
      marche: 2.75, course: 6.2, elan: 0.8, serree: true, montee: true, habitue: DRESSES,
      corps: 0.88, protection: 0.88, masse: 1.22, poids: 0.65, essoufflement: 0.0017, poursuite: 0.06, trempe: 0.98,
    },
    elephants: {
      // Un éléphant, son cornac et ses tireurs comptent pour dix : un « rang » est une vie de la bête.
      type: "lourde", nom: "Éléphants", quoi: "Ils affolent les chevaux et crèvent les lignes. Mais les javelots les rendent fous, et un éléphant fou ne choisit pas son camp.", hommes: 120, rangs: 10, ecartFile: 9, ecartRang: 0.8, groupe: 10, bouclier: "aucun",
      marche: 1.5, course: 4.2, elan: 0.6, serree: false, montee: true, effroi: "elephants",
      corps: 7.4, protection: 3.4, masse: 3.4, poids: 0.9, essoufflement: 0.0026, poursuite: 0.5, trempe: 1.95,
    },
  },
  // [expérience, matériel]. Les Africains et les Ibères suivent Hannibal depuis l'Espagne ; les Gaulois
  // viennent d'arriver. Les Libyens portent des armures romaines (Polybe 3.87 et 3.114).
  profil: { g1: [1, 0], g2: [0, 0], g3: [0, 1], i1: [3, 1], l1: [3, 2], l2: [3, 2], l3: [2, 2], b1: [3, 0], b2: [2, 0], j1: [1, 1], c1: [3, 2], n1: [3, 0], n2: [2, 0] },
  bataille: [
    { code: "g1", modele: "gaulois", nom: "1re bande de Gaulois", devant: 22, droite: -64, consignes: [["courage", "replier"]] },
    { code: "i1", modele: "iberes", nom: "Ligne d'Ibères", devant: 34, droite: 12, general: true, consignes: [["courage", "replier"]] },
    { code: "g2", modele: "gaulois", nom: "2e bande de Gaulois", devant: 22, droite: 88, consignes: [["courage", "replier"]] },
    { code: "g3", modele: "gaulois", nom: "3e bande de Gaulois", devant: -36, droite: 12, consignes: [["voisine", "soutenir"]] },
    { code: "l1", modele: "libyens", nom: "1re ligne de Libyens", devant: -20, droite: -142, consignes: [["flanc", "face"]] },
    { code: "l2", modele: "libyens", nom: "2e ligne de Libyens", devant: -20, droite: 166, consignes: [["flanc", "face"]] },
    { code: "l3", modele: "libyens", nom: "3e ligne de Libyens", devant: -70, droite: 60, consignes: [["voisine", "soutenir"], ["flanc", "face"]] },
    { code: "b1", modele: "baleares", nom: "1re troupe de Baléares", devant: 72, droite: -70, consignes: [["approche", "replier"]] },
    { code: "b2", modele: "baleares", nom: "2e troupe de Baléares", devant: 72, droite: 90, consignes: [["approche", "replier"]] },
    { code: "j1", modele: "lanceurs", nom: "Troupe de lanceurs", devant: 76, droite: 10, consignes: [["approche", "replier"]] },
    { code: "c1", modele: "celtiberes", nom: "Troupe d'Hasdrubal", devant: 0, droite: -230 },
    { code: "n1", modele: "numides", nom: "1re troupe de Numides", devant: 0, droite: 250, consignes: [["approche", "replier"]] },
    { code: "n2", modele: "numides", nom: "2e troupe de Numides", devant: -45, droite: 262 },
  ],
  // D'autres armées de la même guerre. La première, « Cannes », est celle du dessus.
  armees: {
    cannes: { nom: "Hannibal en Italie", quoi: "L'armée de Cannes : les Gaulois plient, les Africains attendent, la cavalerie décide." },
    trebie: {
      nom: "La Trébie", quoi: "Décembre 218. Des éléphants devant chaque aile, et des légers de toute l'Espagne.",
      profil: { e1: [2, 1], e2: [2, 1], l1: [3, 1], l2: [3, 1], i1: [3, 1], g1: [1, 0], g2: [0, 0], g3: [0, 1], b1: [3, 0], u1: [2, 1], j1: [1, 1], c1: [3, 2], n1: [3, 0], n2: [2, 0] },
      bataille: [
        { code: "e1", modele: "elephants", nom: "1re ligne d'éléphants", devant: 40, droite: -190 },
        { code: "e2", modele: "elephants", nom: "2e ligne d'éléphants", devant: 40, droite: 190 },
        { code: "l1", modele: "libyens", nom: "1re ligne de Libyens", devant: 0, droite: -172, consignes: [["flanc", "face"]] },
        { code: "g1", modele: "gaulois", nom: "1re bande de Gaulois", devant: 0, droite: -100 },
        { code: "i1", modele: "iberes", nom: "Ligne d'Ibères", devant: 0, droite: -24, general: true },
        { code: "g2", modele: "gaulois", nom: "2e bande de Gaulois", devant: 0, droite: 52 },
        { code: "g3", modele: "gaulois", nom: "3e bande de Gaulois", devant: -50, droite: -24, consignes: [["voisine", "soutenir"]] },
        { code: "l2", modele: "libyens", nom: "2e ligne de Libyens", devant: 0, droite: 124, consignes: [["flanc", "face"]] },
        { code: "b1", modele: "baleares", nom: "Troupe de Baléares", devant: 60, droite: -70, consignes: [["approche", "replier"]] },
        { code: "u1", modele: "lusitaniens", nom: "Troupe de Lusitaniens", devant: 60, droite: 20, consignes: [["approche", "replier"]] },
        { code: "j1", modele: "lanceurs", nom: "Troupe de lanceurs", devant: 60, droite: 100, consignes: [["approche", "replier"]] },
        { code: "c1", modele: "celtiberes", nom: "Troupe de cavaliers gaulois", devant: -20, droite: -278 },
        { code: "n1", modele: "numides", nom: "1re troupe de Numides", devant: -10, droite: 290, consignes: [["approche", "replier"]] },
        { code: "n2", modele: "numides", nom: "2e troupe de Numides", devant: -55, droite: 285 },
      ],
    },
    zama: {
      nom: "Zama", quoi: "Octobre 202, trois lignes et les éléphants devant tout le monde. Les vétérans d'Italie attendent, loin derrière.",
      profil: { e1: [0, 1], e2: [0, 1], r1: [2, 1], r2: [1, 1], g1: [1, 1], m1: [1, 0], b1: [3, 0], k1: [0, 2], k2: [0, 2], l1: [1, 1], v1: [4, 2], v2: [4, 2], p1: [0, 2], n1: [1, 0] },
      bataille: [
        { code: "e1", modele: "elephants", nom: "1re ligne d'éléphants", devant: 82, droite: -70 },
        { code: "e2", modele: "elephants", nom: "2e ligne d'éléphants", devant: 82, droite: 70 },
        { code: "r1", modele: "ligures", nom: "1re ligne de Ligures", devant: 0, droite: -106 },
        { code: "g1", modele: "gaulois", nom: "Bande de Gaulois", devant: 0, droite: -24 },
        { code: "r2", modele: "ligures", nom: "2e ligne de Ligures", devant: 0, droite: 58 },
        { code: "m1", modele: "maures", nom: "Troupe de Maures", devant: 32, droite: -70, consignes: [["approche", "replier"]] },
        { code: "b1", modele: "baleares", nom: "Troupe de Baléares", devant: 32, droite: 60, consignes: [["approche", "replier"]] },
        { code: "k1", modele: "citoyens", nom: "1re ligne de citoyens", devant: -58, droite: -76, consignes: [["voisine", "soutenir"]] },
        { code: "k2", modele: "citoyens", nom: "2e ligne de citoyens", devant: -58, droite: 38, consignes: [["voisine", "soutenir"]] },
        { code: "l1", modele: "libyens", nom: "Ligne de Libyens", devant: -58, droite: -20, consignes: [["voisine", "soutenir"]] },
        { code: "v1", modele: "libyens", nom: "1re ligne des vétérans d'Italie", devant: -128, droite: -56, general: true, consignes: [["flanc", "face"]] },
        { code: "v2", modele: "libyens", nom: "2e ligne des vétérans d'Italie", devant: -128, droite: 18, consignes: [["flanc", "face"]] },
        { code: "p1", modele: "puniques", nom: "Troupe de cavaliers de Carthage", devant: -20, droite: 200 },
        { code: "n1", modele: "numides", nom: "Troupe de Numides", devant: -20, droite: -240, consignes: [["approche", "replier"]] },
      ],
    },
  },
};
