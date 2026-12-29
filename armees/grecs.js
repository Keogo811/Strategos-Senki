// Les Grecs vers 420 av. J.-C., au temps de Thucydide.
// Sources et doutes : voir SOURCES.md. `devant` et `droite` se lisent depuis le général.

export const GRECS = {
  nom: "Grecs",
  epoque: "vers 420 av. J.-C.",
  devise: "Un mur de boucliers. Lent, solide, difficile à manœuvrer.",
  modeles: {
    hoplites: {
      type: "lourde", nom: "Hoplites", quoi: "Des citoyens en ligne serrée : lance de deux mètres et grand bouclier rond.", hommes: 480, rangs: 8, ecartFile: 0.95, ecartRang: 1.25,
      marche: 1.2, course: 2.2, elan: 0.35, serree: true,
      corps: 1, protection: 1.15, masse: 1.05, poids: 1, essoufflement: 0.0032, poursuite: 0.014,
      trempe: 0.93, derive: 0.035, // chacun se cache derrière le bouclier de son voisin de droite
    },
    epilectes: {
      type: "lourde", nom: "Hoplites d'élite", quoi: "Des hoplites choisis, entraînés toute l'année aux frais de la cité.", hommes: 300, rangs: 8, ecartFile: 0.95, ecartRang: 1.25,
      marche: 1.25, course: 2.3, elan: 0.4, serree: true,
      corps: 1.15, protection: 1.15, masse: 1.05, poids: 0.8, essoufflement: 0.0026, poursuite: 0.016,
      derive: 0.015, trempe: 0.72,
    },
    spartiates: {
      type: "lourde", nom: "Spartiates", quoi: "Des hommes élevés pour la guerre depuis l'enfance. Ils marchent au son des flûtes et savent manœuvrer.", hommes: 384, rangs: 8, ecartFile: 0.95, ecartRang: 1.25,
      marche: 1.2, course: 2.2, elan: 0.35, serree: true,
      corps: 1.12, protection: 1.15, masse: 1.05, poids: 1.05, essoufflement: 0.0026, poursuite: 0.012,
      derive: 0.03, trempe: 0.66,
    },
    peltastes: {
      type: "legere", nom: "Peltastes", quoi: "Des lanceurs de javelots au bouclier en croissant, venus souvent de Thrace.", hommes: 240, rangs: 5, ecartFile: 1.5, ecartRang: 1.8,
      marche: 1.45, course: 3, elan: 0.75, serree: false, bouclier: "croissant",
      corps: 0.6, protection: 0.68, masse: 0.4, poids: 0.35, essoufflement: 0.0017, poursuite: 0.04,
      tir: { arme: "javelots", coups: 6, portee: 34, touche: 0.013, trouble: 0.014, cadence: 15 },
    },
    psiloi: {
      type: "legere", nom: "Psiloi", quoi: "Des hommes sans armure : javelots, pierres, bonnes jambes.", hommes: 240, rangs: 5, ecartFile: 1.9, ecartRang: 2.1,
      marche: 1.45, course: 3.2, elan: 0.8, serree: false, bouclier: "aucun",
      corps: 0.3, protection: 0.42, masse: 0.25, poids: 0.2, essoufflement: 0.0016, poursuite: 0.035, trempe: 1.35,
      tir: { arme: "javelots", coups: 8, portee: 30, touche: 0.011, trouble: 0.012, cadence: 14 },
    },
    hippeis: {
      type: "cavalerie", nom: "Hippeis", quoi: "Les cavaliers grecs : des citoyens assez riches pour nourrir un cheval. Ni selle fixe, ni étriers.", hommes: 180, rangs: 4, ecartFile: 1.6, ecartRang: 3.2,
      marche: 2.8, course: 6.3, elan: 0.8, serree: true, montee: true, bouclier: "aucun",
      corps: 0.75, protection: 0.7, masse: 1.05, poids: 0.55, essoufflement: 0.0016, poursuite: 0.07,
    },
  },
  // Ce que vaut chaque troupe d'ordinaire : [expérience, matériel]. Le citoyen paie son équipement :
  // tous n'ont pas le même.
  profil: { h1: [1, 1], h2: [0, 1], h3: [1, 2], h4: [2, 1], h5: [1, 1], h6: [0, 0], h7: [2, 2], e1: [3, 2], p1: [2, 1], p2: [1, 1], s1: [0, 0], c1: [1, 2], c2: [1, 1] },
  bataille: [
    ...[-4, -3, -2, -1, 0, 1, 2].map((i, n) => ({ code: `h${n + 1}`, modele: "hoplites", nom: `${n + 1}${n ? "e" : "re"} ligne d'hoplites`, devant: 0, droite: i * 63 + 5, consignes: [["flanc", "face"]] })),
    { code: "e1", modele: "epilectes", nom: "Ligne d'élite", devant: 0, droite: 183, general: true, consignes: [["recule", "charger"]] },
    { code: "p1", modele: "peltastes", nom: "1re troupe de peltastes", devant: 42, droite: -110, consignes: [["approche", "replier"]] },
    { code: "p2", modele: "peltastes", nom: "2e troupe de peltastes", devant: 42, droite: 90, consignes: [["approche", "replier"]] },
    { code: "s1", modele: "psiloi", nom: "Troupe de psiloi", devant: 44, droite: -10, consignes: [["approche", "replier"]] },
    { code: "c1", modele: "hippeis", nom: "1re troupe d'hippeis", devant: -12, droite: -325 },
    { code: "c2", modele: "hippeis", nom: "2e troupe d'hippeis", devant: -12, droite: 262 },
  ],
};
