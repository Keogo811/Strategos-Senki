// Rome vers 50 av. J.-C. : plus de vélites ni de triarii. Tous les soldats se ressemblent, l'État paie
// leurs armes, et ils restent vingt ans. L'unité est la cohorte. Sources et doutes : voir SOURCES.md.
const COHORTE = { type: "lourde", rangs: 6, ecartFile: 1.3, ecartRang: 1.35, marche: 1.34, course: 2.55, elan: 0.44, serree: true, intervalles: true, bouclier: "scutum", tir: { arme: "javelots", coups: 2, portee: 20, touche: 0.0165, trouble: 0.018, cadence: 10 } };
const flanc = [["flanc", "face"]], releve = [["courage", "relever"]], prend = [["releve", "soutenir"], ["courage", "relever"]], esquive = [["approche", "replier"]];
const ligne = (code, nom, devant, places, plus = {}) => places.map((droite, n) => ({ code: `${code}${n + 1}`, modele: "legionnaires", nom: `${n + 1}${n ? "e" : "re"} cohorte ${nom}`, devant, droite, consignes: devant < 0 ? prend : releve, ...plus }));

export const CESAR = {
  nom: "Rome de César", culture: "rome",
  epoque: "vers 50 av. J.-C.",
  devise: "Des soldats de métier. Ils se battent le jour, et la nuit ils construisent.",
  modeles: {
    legionnaires: {
      ...COHORTE, nom: "Légionnaires", quoi: "Cotte de mailles, grand bouclier, deux javelots, un glaive, et une pelle. Ils creusent autant qu'ils se battent.", hommes: 440,
      corps: 1.04, protection: 1.12, masse: 1, poids: 1, essoufflement: 0.0026, poursuite: 0.02, trempe: 0.84, tenue: 0.85, reaction: 0.85,
    },
    dixieme: {
      ...COHORTE, nom: "Dixième légion", quoi: "Celle à qui César fait confiance quand les autres ont peur. Il l'a dit devant tout le monde, et elle ne l'a jamais oublié.", hommes: 420,
      corps: 1.1, protection: 1.14, masse: 1.04, poids: 1.15, essoufflement: 0.0023, poursuite: 0.022, trempe: 0.58, tenue: 0.72, reaction: 0.7,
    },
    alouettes: {
      ...COHORTE, nom: "Alouettes", quoi: "La Cinquième, levée par César chez les Gaulois, à ses frais. Des plumes au casque et un entraînement romain. Elle demandera un jour à se battre contre des éléphants.", hommes: 430,
      corps: 1.08, protection: 1.06, masse: 1.12, poids: 1.05, essoufflement: 0.0028, poursuite: 0.026, trempe: 0.7, tenue: 0.95, elan: 0.5, reaction: 0.9,
    },
    evocati: {
      ...COHORTE, nom: "Rappelés", quoi: "Ils ont fini leur service et sont revenus quand on les a appelés par leur nom. Plus de vingt ans de guerre dans les genoux.", hommes: 240,
      marche: 1.24, course: 2.15, elan: 0.38,
      corps: 1.24, protection: 1.16, masse: 1, poids: 1.05, essoufflement: 0.0033, poursuite: 0.015, trempe: 0.42, tenue: 0.68, reaction: 0.62,
    },
    antesignani: {
      type: "legere", nom: "Antesignani", quoi: "« Ceux qui vont devant les enseignes. » De jeunes légionnaires allégés, que César exerce à se battre au milieu des chevaux.", hommes: 240, rangs: 4, ecartFile: 1.6, ecartRang: 1.8, bouclier: "rond",
      marche: 1.5, course: 3.3, elan: 0.8, serree: false,
      corps: 0.96, protection: 0.82, masse: 0.8, poids: 0.62, essoufflement: 0.0016, poursuite: 0.04, trempe: 0.64, reaction: 0.7,
      tir: { arme: "javelots", coups: 5, portee: 28, touche: 0.0155, trouble: 0.016, cadence: 12 },
    },
    itureens: {
      type: "legere", nom: "Archers d'Iturée", quoi: "Des montagnards du Liban, brigands en temps de paix. Cicéron se plaint de les voir en armes sur le forum. Leurs arcs en bois d'if sont célèbres.", hommes: 180, rangs: 4, ecartFile: 1.8, ecartRang: 2, bouclier: "aucun",
      marche: 1.46, course: 3.1, elan: 0.8, serree: false,
      corps: 0.4, protection: 0.42, masse: 0.28, poids: 0.28, essoufflement: 0.0015, poursuite: 0.034, trempe: 1.05,
      tir: { arme: "fleches", coups: 28, portee: 168, touche: 0.0049, trouble: 0.0055, cadence: 10 },
    },
  },
  profil: { a1: [2, 1], a2: [3, 1], a3: [2, 1], x1: [4, 2], b1: [3, 1], b2: [3, 1], c1: [2, 1], v1: [3, 1], g1: [3, 1], k1: [2, 1], s1: [2, 1], f1: [2, 1] },
  bataille: [
    ...ligne("a", "de tête", 0, [-104, 0, 104]),
    ...ligne("b", "de deuxième ligne", -62, [-52, 52]),
    { code: "x1", modele: "dixieme", nom: "Dixième légion", devant: 0, droite: 206, general: true, consignes: [["voisine", "soutenir"], ["flanc", "face"]] },
    { code: "c1", modele: "alouettes", nom: "Cohorte des Alouettes", devant: -120, droite: 60, consignes: [["flanc", "face"], ["releve", "soutenir"]] },
    { code: "v1", modele: "antesignani", nom: "Troupe d'antesignani", devant: 34, droite: 262, consignes: [["voisine", "soutenir"]] },
    { code: "s1", modele: "cretois", nom: "Troupe d'archers crétois", devant: 46, droite: -70, consignes: esquive },
    { code: "f1", modele: "baleares", nom: "Troupe de frondeurs", devant: 46, droite: 70, consignes: esquive },
    { code: "g1", modele: "cavaliersgermains", nom: "Troupe de cavaliers germains", devant: -10, droite: 300 },
    { code: "k1", modele: "noblesgaulois", nom: "Troupe de cavaliers gaulois alliés", devant: -10, droite: -225 },
  ],
  armees: {
    gaules: { nom: "L'armée des Gaules", quoi: "La Dixième à droite, les Alouettes en réserve, et des Germains que César a engagés, avec ses jeunes au milieu des chevaux." },
    pharsale: {
      nom: "César à Pharsale", quoi: "48. Deux fois moins d'hommes que Pompée, presque pas de cavaliers. Et une quatrième ligne que personne ne voit.",
      profil: { a1: [3, 1], a2: [3, 1], a3: [3, 1], x1: [4, 2], b1: [3, 1], b2: [3, 1], q1: [4, 1], v1: [3, 1], s1: [2, 1], g1: [3, 1] },
      bataille: [
        ...ligne("a", "de tête", 0, [-104, 0, 104]),
        ...ligne("b", "de deuxième ligne", -62, [-52, 52]),
        { code: "x1", modele: "dixieme", nom: "Dixième légion", devant: 0, droite: 206, general: true, consignes: flanc },
        { code: "q1", modele: "dixieme", nom: "Ligne cachée", devant: -96, droite: 230, consignes: [["approche", "charger"], ["flanc", "face"]] },
        { code: "v1", modele: "antesignani", nom: "Troupe d'antesignani", devant: 36, droite: 268, consignes: [["voisine", "soutenir"]] },
        { code: "s1", modele: "cretois", nom: "Troupe d'archers", devant: 46, droite: 0, consignes: esquive },
        { code: "g1", modele: "cavaliersgermains", nom: "Troupe de cavaliers germains", devant: -10, droite: 300 },
      ],
    },
    pompee: {
      nom: "L'armée du Sénat", quoi: "Pompée. Plus d'hommes, sept mille cavaliers, des archers de tout l'Orient. Beaucoup n'ont jamais combattu.",
      profil: { a1: [1, 1], a2: [2, 2], a3: [1, 1], a4: [1, 1], b1: [1, 1], b2: [1, 1], b3: [0, 1], e1: [4, 2], s1: [1, 1], s2: [2, 1], f1: [1, 1], k1: [1, 3], k2: [1, 2], k3: [1, 1] },
      bataille: [
        ...ligne("a", "de tête", 0, [-156, -52, 52, 156]).map((t, i) => ({ ...t, general: i === 1 })),
        ...ligne("b", "de deuxième ligne", -62, [-104, 0, 104]),
        { code: "s1", modele: "cretois", nom: "Troupe d'archers crétois", devant: 30, droite: -240, consignes: esquive },
        { code: "s2", modele: "itureens", nom: "Troupe d'archers d'Iturée", devant: 46, droite: 60, consignes: esquive },
        { code: "e1", modele: "evocati", nom: "Cohorte des rappelés", devant: 0, droite: 232, consignes: flanc },
        { code: "f1", modele: "rhodiens", nom: "Troupe de frondeurs", devant: 46, droite: -70, consignes: esquive },
        { code: "k1", modele: "equites", nom: "Troupe des jeunes nobles de Rome", devant: -10, droite: -300 },
        { code: "k2", modele: "noblesgaulois", nom: "Troupe de cavaliers galates", devant: -40, droite: -330 },
        { code: "k3", modele: "thessaliens", nom: "Troupe de cavaliers thraces", devant: 20, droite: -340 },
      ],
    },
    afrique: {
      nom: "César en Afrique", quoi: "Thapsus, 46. Les derniers amis de Pompée ont soixante éléphants. César met les Alouettes juste en face.",
      profil: { a1: [2, 1], a2: [1, 1], a3: [2, 1], x1: [4, 1], l1: [3, 1], l2: [3, 1], b1: [1, 1], e1: [4, 1], v1: [3, 1], s1: [2, 1], f1: [2, 1], k1: [2, 1] },
      bataille: [
        ...ligne("a", "de tête", 0, [-104, 0, 104]),
        { code: "l1", modele: "alouettes", nom: "1re cohorte des Alouettes", devant: 0, droite: -206, consignes: flanc },
        { code: "x1", modele: "dixieme", nom: "Dixième légion", devant: 0, droite: 206, general: true, consignes: flanc },
        { code: "l2", modele: "alouettes", nom: "2e cohorte des Alouettes", devant: -62, droite: -150, consignes: [["voisine", "soutenir"], ["flanc", "face"]] },
        { code: "b1", modele: "legionnaires", nom: "Cohorte de recrues", devant: -62, droite: 0, consignes: prend },
        { code: "e1", modele: "evocati", nom: "Cohorte des rappelés", devant: -62, droite: 120, consignes: [["voisine", "soutenir"], ["flanc", "face"]] },
        { code: "v1", modele: "antesignani", nom: "Troupe d'antesignani", devant: 38, droite: -270, consignes: esquive },
        { code: "s1", modele: "itureens", nom: "Troupe d'archers d'Iturée", devant: 46, droite: -90, consignes: esquive },
        { code: "f1", modele: "baleares", nom: "Troupe de frondeurs", devant: 46, droite: 90, consignes: esquive },
        { code: "k1", modele: "cavaliersgermains", nom: "Troupe de cavaliers germains", devant: -10, droite: 300 },
      ],
    },
    marius: {
      nom: "Marius contre les Cimbres", quoi: "102. On a ouvert l'armée aux pauvres, supprimé les vélites, et chacun porte sa maison sur son dos. On les appelle les mules de Marius.",
      profil: { a1: [3, 1], a2: [3, 1], a3: [3, 1], a4: [3, 1], b1: [3, 1], b2: [3, 1], c1: [3, 1], m1: [3, 1], s1: [1, 1], k1: [1, 1], k2: [1, 1] },
      bataille: [
        ...ligne("a", "de tête", 0, [-156, -52, 52, 156]),
        ...ligne("b", "de deuxième ligne", -62, [-52, 52]).map((t, i) => ({ ...t, general: i === 1 })),
        { code: "c1", modele: "legionnaires", nom: "Cohorte de Marcellus", devant: -120, droite: 0, consignes: [["flanc", "face"], ["releve", "soutenir"]] },
        { code: "m1", modele: "ligures", nom: "Troupe d'alliés ligures", devant: 44, droite: 0, consignes: esquive },
        { code: "s1", modele: "siciliens", nom: "Troupe d'archers", devant: 46, droite: -110, consignes: esquive },
        { code: "k1", modele: "equites", nom: "Troupe d'equites", devant: -10, droite: 262 },
        { code: "k2", modele: "cavaliersallies", nom: "Troupe de cavaliers alliés", devant: -10, droite: -262 },
      ],
    },
    crassus: {
      nom: "L'armée de Crassus", quoi: "53. Sept légions dans le désert, pour l'or et la gloire d'un seul homme. Presque aucun moyen de répondre à des flèches.",
      profil: { a1: [1, 1], a2: [2, 1], a3: [1, 1], a4: [1, 1], b1: [2, 1], b2: [1, 1], b3: [1, 1], v1: [1, 0], v2: [1, 0], k1: [3, 1], k2: [1, 1] },
      bataille: [
        ...ligne("a", "de tête", 0, [-156, -52, 52, 156]),
        ...ligne("b", "de deuxième ligne", -62, [-104, 0, 104]).map((t, i) => ({ ...t, general: i === 1 })),
        { code: "v1", modele: "siciliens", nom: "1re troupe d'archers", devant: 46, droite: -90, consignes: esquive },
        { code: "v2", modele: "siciliens", nom: "2e troupe d'archers", devant: 46, droite: 90, consignes: esquive },
        { code: "k1", modele: "noblesgaulois", nom: "Troupe des Gaulois de Publius", devant: -10, droite: 270 },
        { code: "k2", modele: "equites", nom: "Troupe d'equites", devant: -10, droite: -270 },
      ],
    },
  },
};
