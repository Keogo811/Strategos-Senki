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
    // Les troupes suivantes ne sont pas dans une légion : voir `armees`, plus bas.
    allies: {
      ...LIGNE, nom: "Infanterie alliée", quoi: "Latins, Samnites, Campaniens : les peuples d'Italie doivent à Rome autant de fantassins qu'elle en lève. Armés comme elle.", hommes: 420,
      corps: 0.96, protection: 1.02, masse: 0.96, poids: 0.85, essoufflement: 0.0028, poursuite: 0.019, trempe: 1.02, tir: PILUM,
    },
    extraordinarii: {
      ...LIGNE, nom: "Extraordinarii", quoi: "Un allié sur cinq, choisi parmi les meilleurs. Ils campent près du consul et marchent en tête.", hommes: 336, marche: 1.36, course: 2.6, elan: 0.46,
      corps: 1.08, protection: 1.1, masse: 1, poids: 1, essoufflement: 0.0025, poursuite: 0.02, trempe: 0.74, tir: PILUM,
    },
    volones: {
      ...LIGNE, nom: "Volones", quoi: "Huit mille esclaves achetés par l'État après Cannes, à une question près : veux-tu te battre ? Au bout, la liberté.", hommes: 420, tenue: 1.25, reaction: 1.15,
      corps: 0.88, protection: 0.96, masse: 1, poids: 0.8, essoufflement: 0.003, poursuite: 0.022, trempe: 0.9, tir: { ...PILUM, touche: 0.0135 },
    },
    siciliens: {
      type: "legere", nom: "Archers de Hiéron", quoi: "Le roi de Syracuse envoie à Rome des archers et des frondeurs, pour répondre aux Baléares et aux Maures d'Hannibal.", hommes: 160, rangs: 4, ecartFile: 1.8, ecartRang: 2, bouclier: "aucun",
      marche: 1.45, course: 3, elan: 0.75, serree: false,
      corps: 0.36, protection: 0.45, masse: 0.28, poids: 0.28, essoufflement: 0.0016, poursuite: 0.03, trempe: 1.05,
      tir: { arme: "fleches", coups: 24, portee: 145, touche: 0.0044, trouble: 0.0052, cadence: 11 },
    },
    cavaliersallies: {
      type: "cavalerie", nom: "Cavaliers alliés", quoi: "Trois fois plus nombreux que les cavaliers romains. Les Campaniens passent pour les meilleurs d'Italie.", hommes: 220, rangs: 5, ecartFile: 1.6, ecartRang: 3.2,
      marche: 2.85, course: 6.4, elan: 0.82, serree: true, montee: true,
      corps: 0.84, protection: 0.78, masse: 1.12, poids: 0.55, essoufflement: 0.0015, poursuite: 0.066, trempe: 1,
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
  // D'autres armées de la même guerre. La première, « la légion », est celle du dessus.
  armees: {
    legion: { nom: "La légion", quoi: "Une légion de Polybe, trois lignes de citoyens qui se relèvent." },
    consul: {
      nom: "Armée de consul", quoi: "Une demi-légion au centre, les alliés aux ailes, l'élite en réserve, et des archers venus de Sicile.",
      profil: { h1: [0, 1], h2: [1, 1], p1: [2, 2], p2: [2, 1], t1: [3, 2], a1: [1, 1], a2: [1, 1], x1: [3, 2], v1: [0, 0], v2: [1, 0], s1: [2, 1], c1: [1, 2], k1: [2, 1], k2: [1, 1] },
      bataille: [
        { code: "a1", modele: "allies", nom: "1re ligne d'alliés", devant: 0, droite: -156, consignes: [["flanc", "face"]] },
        { code: "h1", modele: "hastati", nom: "1re ligne de hastati", devant: 0, droite: -52, consignes: [["courage", "relever"]] },
        { code: "h2", modele: "hastati", nom: "2e ligne de hastati", devant: 0, droite: 52, consignes: [["courage", "relever"]] },
        { code: "a2", modele: "allies", nom: "2e ligne d'alliés", devant: 0, droite: 156, consignes: [["flanc", "face"]] },
        { code: "p1", modele: "principes", nom: "1re ligne de principes", devant: -62, droite: -26, general: true, consignes: [["releve", "soutenir"], ["courage", "relever"]] },
        { code: "p2", modele: "principes", nom: "2e ligne de principes", devant: -62, droite: 78, consignes: [["releve", "soutenir"], ["courage", "relever"]] },
        { code: "x1", modele: "extraordinarii", nom: "Ligne des extraordinarii", devant: -62, droite: -130, consignes: [["voisine", "soutenir"], ["flanc", "face"]] },
        { code: "t1", modele: "triarii", nom: "Ligne de triarii", devant: -122, droite: 20, consignes: [["releve", "soutenir"], ["flanc", "face"]] },
        { code: "v1", modele: "velites", nom: "1re troupe de vélites", devant: 46, droite: -100, consignes: [["approche", "replier"]] },
        { code: "v2", modele: "velites", nom: "2e troupe de vélites", devant: 46, droite: 100, consignes: [["approche", "replier"]] },
        { code: "s1", modele: "siciliens", nom: "Troupe de Hiéron", devant: 52, droite: 0, consignes: [["approche", "replier"]] },
        { code: "c1", modele: "equites", nom: "Troupe d'equites", devant: -10, droite: 262 },
        { code: "k1", modele: "cavaliersallies", nom: "1re troupe de cavaliers alliés", devant: -10, droite: -250 },
        { code: "k2", modele: "cavaliersallies", nom: "2e troupe de cavaliers alliés", devant: -50, droite: 262 },
      ],
    },
    volones: {
      nom: "L'armée des esclaves", quoi: "Gracchus à Bénévent, 214. Une tête d'ennemi contre la liberté : ils n'ont rien à perdre, et tout à apprendre.",
      profil: { o1: [1, 0], o2: [1, 0], o3: [1, 1], o4: [1, 0], o5: [1, 0], a1: [1, 1], a2: [1, 1], t1: [3, 2], v1: [1, 0], v2: [0, 0], c1: [1, 1], c2: [1, 2] },
      bataille: [
        { code: "a1", modele: "allies", nom: "1re ligne d'alliés", devant: 0, droite: -160, consignes: [["flanc", "face"]] },
        ...[-0.5, 0.5].map((i, n) => ({ code: `o${n + 1}`, modele: "volones", nom: `${n + 1}${n ? "e" : "re"} ligne de volones`, devant: 0, droite: i * 104, consignes: [["courage", "relever"], ["recule", "charger"]] })),
        { code: "a2", modele: "allies", nom: "2e ligne d'alliés", devant: 0, droite: 160, consignes: [["flanc", "face"]] },
        ...[-1, 0, 1].map((i, n) => ({ code: `o${n + 3}`, modele: "volones", nom: `${n + 3}e ligne de volones`, devant: -62, droite: i * 104, general: i === 0, consignes: [["releve", "soutenir"], ["recule", "charger"]] })),
        { code: "t1", modele: "triarii", nom: "Ligne de triarii", devant: -122, droite: 0, consignes: [["releve", "soutenir"], ["flanc", "face"]] },
        { code: "v1", modele: "velites", nom: "1re troupe de vélites", devant: 46, droite: -80, consignes: [["approche", "replier"]] },
        { code: "v2", modele: "velites", nom: "2e troupe de vélites", devant: 46, droite: 80, consignes: [["approche", "replier"]] },
        { code: "c1", modele: "cavaliersallies", nom: "Troupe de cavaliers alliés", devant: -10, droite: -260 },
        { code: "c2", modele: "equites", nom: "Troupe d'equites", devant: -10, droite: 255 },
      ],
    },
  },
};
