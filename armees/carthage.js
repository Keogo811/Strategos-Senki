// L'armée d'Hannibal vers 216 av. J.-C. : des peuples différents, chacun avec ses armes.
// Sources et doutes : voir SOURCES.md. Pas d'éléphants : il n'en avait plus à Cannes.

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
      corps: 0.6, protection: 0.58, masse: 0.8, poids: 0.5, essoufflement: 0.0011, poursuite: 0.09, trempe: 0.95,
      tir: { arme: "javelots", coups: 9, portee: 34, touche: 0.012, trouble: 0.012, cadence: 13 },
    },
    celtiberes: {
      type: "cavalerie", nom: "Cavaliers ibères et gaulois", quoi: "La cavalerie de choc d'Hannibal. Elle ne tourne pas autour de l'ennemi : elle entre dedans.", hommes: 220, rangs: 5, ecartFile: 1.6, ecartRang: 3.2, bouclier: "oval",
      marche: 2.8, course: 6.4, elan: 0.85, serree: true, montee: true,
      corps: 0.95, protection: 0.84, masse: 1.28, poids: 0.7, essoufflement: 0.0015, poursuite: 0.065, trempe: 0.9,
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
};
