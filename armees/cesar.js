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
  },
  profil: { a1: [2, 1], a2: [3, 1], a3: [2, 1], x1: [4, 2], b1: [3, 1], b2: [3, 1], c1: [3, 1], g1: [3, 1], k1: [2, 1], s1: [2, 1], f1: [2, 1] },
  bataille: [
    ...ligne("a", "de tête", 0, [-104, 0, 104]),
    ...ligne("b", "de deuxième ligne", -62, [-52, 52]),
    { code: "x1", modele: "dixieme", nom: "Dixième légion", devant: 0, droite: 206, general: true, consignes: [["voisine", "soutenir"], ["flanc", "face"]] },
    { code: "c1", modele: "legionnaires", nom: "Cohorte de réserve", devant: -120, droite: 60, consignes: [["flanc", "face"], ["releve", "soutenir"]] },
    { code: "s1", modele: "cretois", nom: "Troupe d'archers crétois", devant: 46, droite: -70, consignes: esquive },
    { code: "f1", modele: "baleares", nom: "Troupe de frondeurs", devant: 46, droite: 70, consignes: esquive },
    { code: "g1", modele: "cavaliersgermains", nom: "Troupe de cavaliers germains", devant: -10, droite: 300 },
    { code: "k1", modele: "noblesgaulois", nom: "Troupe de cavaliers gaulois alliés", devant: -10, droite: -225 },
  ],
  armees: {
    gaules: { nom: "L'armée des Gaules", quoi: "Six cohortes, la Dixième à droite, et des Germains que César a engagés." },
    pharsale: {
      nom: "César à Pharsale", quoi: "48. Deux fois moins d'hommes que Pompée, presque pas de cavaliers. Et une quatrième ligne que personne ne voit.",
      profil: { a1: [3, 1], a2: [3, 1], a3: [3, 1], x1: [4, 2], b1: [3, 1], b2: [3, 1], q1: [4, 1], s1: [2, 1], g1: [3, 1] },
      bataille: [
        ...ligne("a", "de tête", 0, [-104, 0, 104]),
        ...ligne("b", "de deuxième ligne", -62, [-52, 52]),
        { code: "x1", modele: "dixieme", nom: "Dixième légion", devant: 0, droite: 206, general: true, consignes: flanc },
        { code: "q1", modele: "dixieme", nom: "Ligne cachée", devant: -96, droite: 230, consignes: [["approche", "charger"], ["flanc", "face"]] },
        { code: "s1", modele: "cretois", nom: "Troupe d'archers", devant: 46, droite: 0, consignes: esquive },
        { code: "g1", modele: "cavaliersgermains", nom: "Troupe de cavaliers germains", devant: -10, droite: 300 },
      ],
    },
    pompee: {
      nom: "L'armée du Sénat", quoi: "Pompée. Plus d'hommes, sept mille cavaliers, des archers de tout l'Orient. Beaucoup n'ont jamais combattu.",
      profil: { a1: [1, 1], a2: [2, 2], a3: [1, 1], a4: [1, 1], b1: [1, 1], b2: [1, 1], b3: [0, 1], s1: [1, 1], s2: [1, 1], f1: [1, 1], k1: [1, 3], k2: [1, 2], k3: [1, 1] },
      bataille: [
        ...ligne("a", "de tête", 0, [-156, -52, 52, 156]).map((t, i) => ({ ...t, general: i === 1 })),
        ...ligne("b", "de deuxième ligne", -62, [-104, 0, 104]),
        { code: "s1", modele: "cretois", nom: "1re troupe d'archers", devant: 30, droite: -240, consignes: esquive },
        { code: "s2", modele: "cretois", nom: "2e troupe d'archers", devant: 46, droite: 60, consignes: esquive },
        { code: "f1", modele: "rhodiens", nom: "Troupe de frondeurs", devant: 46, droite: -70, consignes: esquive },
        { code: "k1", modele: "equites", nom: "Troupe des jeunes nobles de Rome", devant: -10, droite: -300 },
        { code: "k2", modele: "noblesgaulois", nom: "Troupe de cavaliers galates", devant: -40, droite: -330 },
        { code: "k3", modele: "thessaliens", nom: "Troupe de cavaliers thraces", devant: 20, droite: -340 },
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
