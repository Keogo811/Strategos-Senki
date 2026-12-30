// Les Parthes vers 53 av. J.-C. : une armée presque sans fantassins. Des archers à cheval qui ne s'approchent
// jamais, et mille cavaliers en armure qui attendent que l'ennemi se défasse.
// Sources et doutes : voir SOURCES.md.
const esquive = [["approche", "replier"]];

export const PARTHES = {
  nom: "Parthes", culture: "perse",
  epoque: "vers 53 av. J.-C.",
  devise: "Ils fuient en tirant. Le jour où tu les rattrapes, c'est qu'ils l'ont voulu.",
  modeles: {
    archersmontes: {
      type: "cavalerie", nom: "Archers à cheval", quoi: "Un arc composé, un cheval des steppes, et l'art de tirer en s'enfuyant. Des chameaux chargés de flèches les suivent.", hommes: 210, rangs: 4, ecartFile: 2.2, ecartRang: 3.4, bouclier: "aucun", habitue: ["chameaux"],
      marche: 3.2, course: 7.1, elan: 1, serree: false, montee: true,
      corps: 0.42, protection: 0.56, masse: 0.7, poids: 0.55, essoufflement: 0.001, poursuite: 0.08, trempe: 0.95, reaction: 0.8,
      tir: { arme: "fleches", coups: 45, portee: 135, touche: 0.0058, trouble: 0.0062, cadence: 9 },
    },
    cataphractes: {
      type: "cavalerie", nom: "Troupe de cataphractaires", quoi: "L'homme et le cheval sous des écailles de fer. Une lance de quatre mètres tenue à deux mains. On les entend avant de les voir.", hommes: 200, rangs: 5, ecartFile: 1.6, ecartRang: 3, bouclier: "aucun", habitue: ["chameaux"],
      marche: 2.3, course: 5.3, elan: 0.6, serree: true, montee: true,
      corps: 1.3, protection: 1.5, masse: 1.9, poids: 1.2, essoufflement: 0.0027, poursuite: 0.05, trempe: 0.68,
    },
    dahes: {
      type: "cavalerie", nom: "Dahes et Sakas", quoi: "Les cousins restés dans la steppe. Pas d'armure du tout, un petit cheval increvable, un arc et une lance. Ils ne lâchent jamais ceux qui courent.", hommes: 180, rangs: 4, ecartFile: 2.3, ecartRang: 3.4, bouclier: "aucun", habitue: ["chameaux"],
      marche: 3.4, course: 7.6, elan: 1.05, serree: false, montee: true,
      corps: 0.64, protection: 0.46, masse: 0.82, poids: 0.45, essoufflement: 0.0008, poursuite: 0.105, trempe: 0.88, reaction: 0.72,
      tir: { arme: "fleches", coups: 26, portee: 112, touche: 0.0056, trouble: 0.006, cadence: 8 },
    },
    armeniens: {
      type: "cavalerie", nom: "Cavaliers d'Arménie", quoi: "Dix mille cavaliers en armure, avait promis leur roi à Crassus. Crassus a pris une autre route, et quelques mois plus tard ils étaient dans l'autre camp.", hommes: 210, rangs: 5, ecartFile: 1.6, ecartRang: 3.1, bouclier: "aucun",
      marche: 2.6, course: 6, elan: 0.76, serree: true, montee: true,
      corps: 1.12, protection: 1.18, masse: 1.56, poids: 0.96, essoufflement: 0.002, poursuite: 0.06, trempe: 0.86,
    },
    chameauxcuirasses: {
      type: "cavalerie", nom: "Chameaux cuirassés", quoi: "Une bête de sept cents kilos sous des écailles de fer, et l'odeur en plus. On frappe d'en haut. Mais ses pieds sont mous, et les Romains sèment des clous.", hommes: 120, rangs: 4, ecartFile: 2.1, ecartRang: 3.5, bouclier: "aucun", effroi: "chameaux", habitue: ["chameaux"],
      marche: 2, course: 4.6, elan: 0.55, serree: true, montee: true,
      corps: 1.4, protection: 1.55, masse: 2.1, poids: 1.1, essoufflement: 0.0026, poursuite: 0.045, trempe: 0.9, tenue: 1.4,
    },
    archersapied: {
      type: "legere", nom: "Archers à pied", quoi: "Les seuls Parthes sans cheval, et on ne s'en vante pas. Dion Cassius dit qu'on y met les plus faibles, mais que tous savent tirer.", hommes: 280, rangs: 5, ecartFile: 1.7, ecartRang: 1.9, bouclier: "aucun",
      marche: 1.4, course: 2.9, elan: 0.72, serree: false,
      corps: 0.3, protection: 0.44, masse: 0.28, poids: 0.32, essoufflement: 0.0017, poursuite: 0.026, trempe: 1.3,
      tir: { arme: "fleches", coups: 34, portee: 145, touche: 0.0046, trouble: 0.0056, cadence: 10 },
    },
  },
  profil: { a1: [3, 1], a2: [2, 1], a3: [2, 1], a4: [2, 1], a5: [2, 1], a6: [3, 1], k1: [3, 3], k2: [3, 2], h1: [2, 1] },
  bataille: [
    ...[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i, n) => ({ code: `a${n + 1}`, modele: n % 5 ? "archersmontes" : "dahes", nom: n % 5 ? `${n}${n > 1 ? "e" : "re"} troupe d'archers à cheval` : `Troupe de Sakas de ${n ? "droite" : "gauche"}`, devant: 30 - Math.abs(i) * 6, droite: i * 125, consignes: esquive })),
    { code: "k1", modele: "cataphractes", nom: "Troupe de cataphractaires du Suréna", devant: -60, droite: 50, general: true },
    { code: "k2", modele: "cataphractes", nom: "2e troupe de cataphractaires", devant: -60, droite: -60 },
    { code: "h1", modele: "chameliers", nom: "Colonne des chameaux", devant: -130, droite: 0, consignes: esquive },
  ],
  armees: {
    surena: { nom: "L'armée du Suréna", quoi: "Dix mille cavaliers contre quarante mille Romains. C'est lui qui a gagné." },
    pacorus: {
      nom: "Pacorus, le fils du roi", quoi: "Gindaros, 38. Trop d'armures, pas assez d'arcs. Il charge en montant, et Rome tient enfin sa revanche.",
      profil: { k1: [3, 3], k2: [3, 2], k3: [2, 2], v1: [2, 2], a1: [2, 1], a2: [2, 1], a3: [2, 1], d1: [2, 1], f1: [0, 0], f2: [0, 0] },
      bataille: [
        ...[-1, 0, 1].map((i, n) => ({ code: `k${n + 1}`, modele: "cataphractes", nom: `${n + 1}${n ? "e" : "re"} troupe de cataphractaires`, devant: 0, droite: i * 78, general: n === 1 })),
        { code: "v1", modele: "armeniens", nom: "Troupe de cavaliers d'Arménie", devant: 0, droite: 164 },
        { code: "a1", modele: "archersmontes", nom: "1re troupe d'archers à cheval", devant: 14, droite: -170, consignes: esquive },
        { code: "a2", modele: "archersmontes", nom: "2e troupe d'archers à cheval", devant: -40, droite: -250, consignes: esquive },
        { code: "a3", modele: "archersmontes", nom: "3e troupe d'archers à cheval", devant: -40, droite: 262, consignes: esquive },
        { code: "d1", modele: "dahes", nom: "Troupe de Dahes", devant: -90, droite: 180, consignes: [["recule", "charger"]] },
        { code: "f1", modele: "archersapied", nom: "1re troupe d'archers à pied", devant: -60, droite: -70, consignes: esquive },
        { code: "f2", modele: "archersapied", nom: "2e troupe d'archers à pied", devant: -60, droite: 50, consignes: esquive },
      ],
    },
    nisibe: {
      nom: "Artaban à Nisibe", quoi: "217 ap. J.-C. Trois jours, la dernière grande bataille entre les deux empires. Des chameaux en armure, et des morts si hauts qu'on ne passe plus.",
      profil: { m1: [2, 3], m2: [2, 3], k1: [3, 3], k2: [3, 3], a1: [3, 1], a2: [2, 1], a3: [2, 1], a4: [3, 1], f1: [1, 1], h1: [2, 1] },
      bataille: [
        { code: "m1", modele: "chameauxcuirasses", nom: "1re troupe de chameaux cuirassés", devant: 0, droite: -46 },
        { code: "m2", modele: "chameauxcuirasses", nom: "2e troupe de chameaux cuirassés", devant: 0, droite: 46 },
        { code: "k1", modele: "cataphractes", nom: "Garde du roi des rois", devant: -50, droite: 0, general: true },
        { code: "k2", modele: "cataphractes", nom: "Troupe de cataphractaires", devant: 0, droite: 130 },
        ...[-2, -1, 1, 2].map((i, n) => ({ code: `a${n + 1}`, modele: "archersmontes", nom: `${n + 1}${n ? "e" : "re"} troupe d'archers à cheval`, devant: 26, droite: i * 118 - (i < 0 ? 0 : -64), consignes: esquive })),
        { code: "f1", modele: "archersapied", nom: "Troupe d'archers à pied", devant: -60, droite: -110, consignes: esquive },
        { code: "h1", modele: "chameliers", nom: "Colonne des chameaux de charge", devant: -130, droite: 0, consignes: esquive },
      ],
    },
  },
};
