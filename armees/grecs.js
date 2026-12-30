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
    // Les troupes suivantes ne sont pas dans l'armée de base : voir `armees`, plus bas.
    skirites: {
      type: "lourde", nom: "Skirites", quoi: "Des montagnards d'Arcadie au service de Sparte. Les premiers à marcher, les derniers à partir, toujours à l'aile gauche.", hommes: 360, rangs: 8, ecartFile: 1, ecartRang: 1.25,
      marche: 1.32, course: 2.65, elan: 0.48, serree: true,
      corps: 1.02, protection: 1.04, masse: 0.98, poids: 0.85, essoufflement: 0.0025, poursuite: 0.02,
      derive: 0.02, trempe: 0.8,
    },
    sacre: {
      type: "lourde", nom: "Bataillon sacré", quoi: "Trois cents Thébains nourris par la cité, cent cinquante couples d'amants. Personne ne veut fuir sous les yeux de l'autre.", hommes: 300, rangs: 8, ecartFile: 0.95, ecartRang: 1.25,
      marche: 1.3, course: 2.5, elan: 0.5, serree: true,
      corps: 1.2, protection: 1.15, masse: 1.1, poids: 1.1, essoufflement: 0.0025, poursuite: 0.017,
      derive: 0.01, trempe: 0.52,
    },
    cretois: {
      type: "legere", nom: "Archers crétois", quoi: "Les meilleurs archers de Grèce, loués par toutes les cités. Un petit bouclier pour finir le travail de près.", hommes: 160, rangs: 4, ecartFile: 1.8, ecartRang: 2,
      marche: 1.45, course: 3, elan: 0.75, serree: false, bouclier: "croissant",
      corps: 0.45, protection: 0.5, masse: 0.3, poids: 0.3, essoufflement: 0.0016, poursuite: 0.03, trempe: 0.95,
      tir: { arme: "fleches", coups: 24, portee: 150, touche: 0.0048, trouble: 0.0055, cadence: 11 },
    },
    rhodiens: {
      type: "legere", nom: "Frondeurs de Rhodes", quoi: "Ils lancent des balles de plomb moulées, plus loin que les frondeurs perses et que bien des archers.", hommes: 200, rangs: 4, ecartFile: 2, ecartRang: 2.2, bouclier: "aucun",
      marche: 1.45, course: 3.1, elan: 0.8, serree: false,
      corps: 0.3, protection: 0.42, masse: 0.25, poids: 0.25, essoufflement: 0.0016, poursuite: 0.03, trempe: 1.15,
      tir: { arme: "pierres", coups: 30, portee: 140, touche: 0.0043, trouble: 0.006, cadence: 11 },
    },
    hamippes: {
      type: "legere", nom: "Hamippes", quoi: "Des coureurs qui se battent au milieu des cavaliers. Ils s'accrochent à la crinière, et frappent les chevaux d'en face.", hommes: 180, rangs: 4, ecartFile: 1.7, ecartRang: 2, bouclier: "rond",
      marche: 1.6, course: 3.8, elan: 0.95, serree: false,
      corps: 0.68, protection: 0.62, masse: 0.4, poids: 0.35, essoufflement: 0.0011, poursuite: 0.05, trempe: 0.92,
      tir: { arme: "javelots", coups: 4, portee: 30, touche: 0.0135, trouble: 0.014, cadence: 14 },
    },
    thessaliens: {
      type: "cavalerie", nom: "Cavaliers thessaliens", quoi: "La Thessalie est une plaine à chevaux, et ses cavaliers sont les meilleurs de Grèce. Ils frappent, se reforment et recommencent.", hommes: 220, rangs: 5, ecartFile: 1.6, ecartRang: 3.2,
      marche: 2.9, course: 6.7, elan: 0.85, serree: true, montee: true, bouclier: "aucun",
      corps: 0.9, protection: 0.78, masse: 1.2, poids: 0.65, essoufflement: 0.0013, poursuite: 0.08, trempe: 0.88,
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
  // D'autres armées grecques, à d'autres dates. La première, « la cité », est celle du dessus.
  armees: {
    cite: { nom: "Une cité", quoi: "Des citoyens en ligne, leur élite à droite, des lanceurs devant." },
    sparte: {
      nom: "Sparte", quoi: "Peu de Spartiates, mais ce sont des Spartiates. Les Skirites gardent la gauche, les alliés font le nombre.",
      profil: { k1: [3, 1], b1: [2, 1], s1: [3, 2], s2: [3, 2], s3: [3, 2], a1: [1, 1], a2: [1, 1], a3: [0, 1], i1: [0, 0], i2: [0, 0], c1: [0, 1], c2: [0, 1] },
      bataille: [
        { code: "k1", modele: "skirites", nom: "Ligne de Skirites", devant: 0, droite: -240, consignes: [["flanc", "face"]] },
        { code: "a1", modele: "hoplites", nom: "Ligne de Tégée", devant: 0, droite: -186, consignes: [["flanc", "face"]] },
        { code: "a2", modele: "hoplites", nom: "Ligne de Corinthe", devant: 0, droite: -123 },
        { code: "a3", modele: "hoplites", nom: "Ligne d'Arcadiens", devant: 0, droite: -60 },
        { code: "b1", modele: "hoplites", nom: "Ligne des périèques", devant: 0, droite: 3 },
        ...[0, 1, 2].map((i) => ({ code: `s${i + 1}`, modele: "spartiates", nom: `${i + 1}${i ? "e" : "re"} ligne de Spartiates`, devant: 0, droite: 62 + i * 51, general: i === 1, consignes: i === 2 ? [["flanc", "face"]] : [] })),
        { code: "i1", modele: "psiloi", nom: "1re troupe d'hilotes", devant: 44, droite: -120, consignes: [["approche", "replier"]] },
        { code: "i2", modele: "psiloi", nom: "2e troupe d'hilotes", devant: 44, droite: 70, consignes: [["approche", "replier"]] },
        { code: "c1", modele: "hippeis", nom: "1re troupe d'hippeis", devant: -14, droite: -320 },
        { code: "c2", modele: "hippeis", nom: "2e troupe d'hippeis", devant: -14, droite: 240 },
      ],
    },
    athenes: {
      nom: "Athènes en Sicile", quoi: "L'expédition de 415 : des archers de Crète, des frondeurs de Rhodes, et presque pas de chevaux.",
      profil: { h1: [2, 1], h2: [1, 1], h3: [1, 1], h4: [1, 2], h5: [2, 1], e1: [3, 2], x1: [3, 1], x2: [2, 1], r1: [3, 1], r2: [2, 1], p1: [2, 1], c1: [1, 1] },
      bataille: [
        ...["Ligne d'Argos", "1re ligne d'Athéniens", "2e ligne d'Athéniens", "3e ligne d'Athéniens", "Ligne de Mantinée"].map((nom, i) => ({ code: `h${i + 1}`, modele: "hoplites", nom, devant: 0, droite: -150 + i * 63, consignes: [["flanc", "face"]] })),
        { code: "e1", modele: "epilectes", nom: "Ligne d'élite", devant: 0, droite: 155, general: true, consignes: [["recule", "charger"]] },
        { code: "x1", modele: "cretois", nom: "1re troupe de Crétois", devant: 46, droite: -115, consignes: [["approche", "replier"]] },
        { code: "x2", modele: "cretois", nom: "2e troupe de Crétois", devant: 46, droite: 105, consignes: [["approche", "replier"]] },
        { code: "r1", modele: "rhodiens", nom: "1re troupe de Rhodiens", devant: 52, droite: -5, consignes: [["approche", "replier"]] },
        { code: "r2", modele: "rhodiens", nom: "2e troupe de Rhodiens", devant: -34, droite: 60, consignes: [["approche", "replier"]] },
        { code: "p1", modele: "peltastes", nom: "Troupe de peltastes", devant: -10, droite: -235, consignes: [["approche", "replier"]] },
        { code: "c1", modele: "hippeis", nom: "Troupe d'hippeis", devant: -14, droite: 240 },
      ],
    },
    thebes: {
      nom: "Thèbes", quoi: "Le temps d'Épaminondas : une gauche profonde menée par le Bataillon sacré, et des coureurs parmi les chevaux.",
      profil: { b1: [4, 2], t1: [2, 1], t2: [2, 1], h1: [1, 1], h2: [1, 1], h3: [0, 1], p1: [2, 1], m1: [2, 1], m2: [2, 1], y1: [3, 1], c1: [2, 1] },
      bataille: [
        { code: "b1", modele: "sacre", nom: "Troupe du Bataillon sacré", devant: 20, droite: -190, consignes: [["flanc", "face"]] },
        { code: "t1", modele: "hoplites", nom: "Colonne des Thébains", rangs: 24, hommes: 720, devant: -20, droite: -152, general: true },
        { code: "t2", modele: "hoplites", nom: "Ligne de Thébains", rangs: 16, hommes: 560, devant: -8, droite: -112 },
        ...["1re ligne de Béotiens", "2e ligne de Béotiens", "Ligne d'Arcadiens"].map((nom, i) => ({ code: `h${i + 1}`, modele: "hoplites", nom, devant: -14 - i * 14, droite: -62 + i * 63, consignes: [["approche", "replier"]] })),
        { code: "p1", modele: "peltastes", nom: "Troupe de peltastes", devant: 38, droite: 20, consignes: [["approche", "replier"]] },
        { code: "m1", modele: "hamippes", nom: "1re troupe d'hamippes", devant: 26, droite: -262 },
        { code: "m2", modele: "hamippes", nom: "2e troupe d'hamippes", devant: 0, droite: 150 },
        { code: "c1", modele: "hippeis", nom: "Troupe d'hippeis de Thèbes", devant: -10, droite: -268 },
        { code: "y1", modele: "thessaliens", nom: "Troupe de Thessaliens", devant: -40, droite: 178 },
      ],
    },
  },
};
