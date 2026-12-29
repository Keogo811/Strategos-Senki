// La République romaine vers 216 av. J.-C., au temps de Cannes : une légion.
// Effectifs d'après Polybe, livre 6 : 1200 vélites, 1200 hastati, 1200 principes,
// 600 triarii, 300 cavaliers. Sources et doutes : voir SOURCES.md.

const LIGNE = { type: "lourde", rangs: 6, ecartFile: 1.35, ecartRang: 1.4, marche: 1.3, course: 2.4, elan: 0.4, serree: true, intervalles: true, bouclier: "scutum" };
const PILUM = { arme: "javelots", coups: 2, portee: 20, touche: 0.016, trouble: 0.018, cadence: 10 };

export const ROME = {
  nom: "Rome",
  epoque: "vers 216 av. J.-C.",
  devise: "Trois lignes qui se relèvent. La patience d'une armée qui a toujours des réserves.",
  modeles: {
    velites: {
      type: "legere", nom: "Vélites", quoi: "Les plus jeunes et les plus pauvres. Une peau de loup sur le casque, sept javelots à la main.", hommes: 300, rangs: 5, ecartFile: 1.6, ecartRang: 2,
      marche: 1.45, course: 3.1, elan: 0.75, serree: false, bouclier: "croissant",
      corps: 0.48, protection: 0.58, masse: 0.35, poids: 0.3, essoufflement: 0.0016, poursuite: 0.035, trempe: 1.1,
      tir: { arme: "javelots", coups: 7, portee: 32, touche: 0.0125, trouble: 0.013, cadence: 14 },
    },
    hastati: {
      ...LIGNE, nom: "Hastati", quoi: "La première ligne : des hommes jeunes, deux javelots lourds, puis le glaive.", hommes: 400,
      corps: 0.93, protection: 1.05, masse: 0.95, poids: 0.85, essoufflement: 0.0028, poursuite: 0.018, trempe: 1.05, tir: PILUM,
    },
    principes: {
      ...LIGNE, nom: "Principes", quoi: "La deuxième ligne : des hommes dans la force de l'âge, mieux équipés.", hommes: 400,
      corps: 1, protection: 1.08, masse: 0.95, poids: 0.95, essoufflement: 0.0028, poursuite: 0.018, trempe: 0.92, tir: PILUM,
    },
    triarii: {
      ...LIGNE, nom: "Triarii", quoi: "La dernière ligne : des vétérans à la lance, un genou en terre jusqu'au moment décisif.", hommes: 300, rangs: 3, ecartFile: 1.05, ecartRang: 1.5,
      corps: 1.05, protection: 1.12, masse: 1, poids: 0.8, essoufflement: 0.003, poursuite: 0.014, trempe: 0.7,
    },
    equites: {
      type: "cavalerie", nom: "Equites", quoi: "Les cavaliers romains : les fils des grandes familles. Ils mettent volontiers pied à terre.", hommes: 150, rangs: 4, ecartFile: 1.6, ecartRang: 3.2,
      marche: 2.8, course: 6.2, elan: 0.8, serree: true, montee: true,
      corps: 0.85, protection: 0.82, masse: 1.15, poids: 0.5, essoufflement: 0.0016, poursuite: 0.06,
    },
  },
  // [expérience, matériel]. Les trois lignes sont rangées par âge (Polybe 6.21) : les plus jeunes devant,
  // les plus vieux derrière. L'armement suit la fortune (6.23).
  profil: { h1: [0, 1], h2: [1, 1], h3: [0, 1], p1: [2, 1], p2: [2, 2], p3: [1, 1], t1: [3, 2], t2: [3, 1], v1: [0, 0], v2: [1, 0], v3: [0, 0], v4: [0, 0], c1: [1, 2], c2: [0, 2] },
  bataille: [
    ...[-1, 0, 1].map((i, n) => ({ code: `h${n + 1}`, modele: "hastati", nom: `${n + 1}${n ? "e" : "re"} ligne de hastati`, devant: 0, droite: i * 104, consignes: [["courage", "relever"]] })),
    // En quinconce : chaque ligne couvre l'intervalle de celle de devant.
    ...[-1, 0, 1].map((i, n) => ({ code: `p${n + 1}`, modele: "principes", nom: `${n + 1}${n ? "e" : "re"} ligne de principes`, devant: -62, droite: i * 104 + 26, general: i === 0, consignes: [["releve", "soutenir"], ["courage", "relever"]] })),
    ...[-1, 1].map((i, n) => ({ code: `t${n + 1}`, modele: "triarii", nom: `${n + 1}${n ? "e" : "re"} ligne de triarii`, devant: -122, droite: i * 75, consignes: [["releve", "soutenir"], ["flanc", "face"]] })),
    ...[-1.5, -0.5, 0.5, 1.5].map((i, n) => ({ code: `v${n + 1}`, modele: "velites", nom: `${n + 1}${n ? "e" : "re"} troupe de vélites`, devant: 46, droite: i * 100, consignes: [["approche", "replier"]] })),
    { code: "c1", modele: "equites", nom: "1re troupe d'equites", devant: -10, droite: -215 },
    { code: "c2", modele: "equites", nom: "2e troupe d'equites", devant: -10, droite: 215 },
  ],
};
