// Les Germains : des Cimbres (102 av. J.-C.) à Arminius (9 ap. J.-C.). Peu de fer, presque pas d'armures,
// et une armée rangée par familles. Tout ce qu'on sait d'eux vient de leurs ennemis, surtout de Tacite,
// qui les admirait pour faire honte à Rome. Sources et doutes : voir SOURCES.md.
const flanc = [["flanc", "face"]], esquive = [["approche", "replier"]], fonce = [["recule", "charger"]], soutien = [["voisine", "soutenir"]];

export const GERMAINS = {
  nom: "Germains", culture: "gaule",
  epoque: "vers 9 ap. J.-C.",
  devise: "Peu de fer, beaucoup d'arbres. Rome a pris tout le reste, et s'est arrêtée là.",
  modeles: {
    framees: {
      type: "lourde", nom: "Guerriers à la framée", quoi: "Une lance courte au fer étroit, qui pique ou qui se lance, et un bouclier peint. Pas de casque, pas de cuirasse : le frère et le cousin à côté.", hommes: 460, rangs: 8, ecartFile: 1.25, ecartRang: 1.4, bouclier: "oval",
      marche: 1.36, course: 2.85, elan: 0.58, serree: true,
      corps: 0.9, protection: 0.7, masse: 1.12, poids: 0.8, essoufflement: 0.0031, poursuite: 0.033, trempe: 0.98, tenue: 1.12,
      tir: { arme: "javelots", coups: 3, portee: 26, touche: 0.012, trouble: 0.013, cadence: 9 },
    },
    cherusques: {
      type: "lourde", nom: "Longues lances chérusques", quoi: "Le peuple d'Arminius. Des lances énormes pour tenir un légionnaire à distance. Entre les arbres, elles s'accrochent partout.", hommes: 440, rangs: 9, ecartFile: 1.15, ecartRang: 1.25, bouclier: "oval",
      marche: 1.3, course: 2.6, elan: 0.5, serree: true, pointes: 2.7,
      corps: 0.76, protection: 0.74, masse: 1.14, poids: 0.9, essoufflement: 0.0035, poursuite: 0.027, trempe: 0.96, tenue: 1.28,
    },
    chattes: {
      type: "lourde", nom: "Ligne de Chattes", quoi: "« Les autres vont au combat, les Chattes vont à la guerre. » Ils gardent leur rang, portent leurs vivres, et ne se coupent les cheveux qu'après avoir tué.", hommes: 440, rangs: 8, ecartFile: 1.12, ecartRang: 1.25, bouclier: "oval",
      marche: 1.34, course: 2.5, elan: 0.46, serree: true,
      corps: 1, protection: 0.8, masse: 1.1, poids: 0.98, essoufflement: 0.0028, poursuite: 0.022, trempe: 0.72, tenue: 0.86, reaction: 0.8,
    },
    sueves: {
      type: "lourde", nom: "Suèves", quoi: "Le plus grand peuple de Germanie. Ils se battent par familles, serrés comme une phalange, et chantent avant de charger.", hommes: 460, rangs: 9, ecartFile: 1.05, ecartRang: 1.2, bouclier: "oval",
      marche: 1.34, course: 2.75, elan: 0.52, serree: true,
      corps: 1.02, protection: 0.84, masse: 1.18, poids: 0.88, essoufflement: 0.0033, poursuite: 0.03, trempe: 0.92,
    },
    comites: {
      type: "lourde", nom: "Suite du chef", quoi: "Ses compagnons de table. Il leur donne un cheval, une épée romaine, de la viande. Survivre à son chef est une honte pour toute la vie.", hommes: 260, rangs: 6, ecartFile: 1.15, ecartRang: 1.3, bouclier: "rond",
      marche: 1.34, course: 2.7, elan: 0.52, serree: true,
      corps: 1.15, protection: 1, masse: 1.12, poids: 1.05, essoufflement: 0.0028, poursuite: 0.026, trempe: 0.46, reaction: 0.8,
    },
    centcoureurs: {
      type: "legere", nom: "Les cent de chaque canton", quoi: "Cent garçons choisis dans chaque canton, parmi les plus rapides. Ils courent au milieu des chevaux et arrivent en même temps qu'eux.", hommes: 240, rangs: 5, ecartFile: 1.6, ecartRang: 1.8, bouclier: "rond",
      marche: 1.6, course: 3.8, elan: 0.96, serree: false,
      corps: 0.74, protection: 0.56, masse: 0.6, poids: 0.45, essoufflement: 0.0011, poursuite: 0.055, trempe: 0.8, reaction: 0.78,
      tir: { arme: "javelots", coups: 5, portee: 30, touche: 0.0135, trouble: 0.014, cadence: 12 },
    },
    haries: {
      type: "lourde", nom: "Ligne de Haries", quoi: "Boucliers noirs, corps peints en noir, et la nuit la plus noire. Tacite dit qu'une armée de fantômes n'aurait pas fait plus peur.", hommes: 320, rangs: 6, ecartFile: 1.3, ecartRang: 1.4, bouclier: "oval",
      marche: 1.44, course: 3.05, elan: 0.66, serree: true,
      corps: 1.04, protection: 0.72, masse: 1.16, poids: 0.82, essoufflement: 0.0031, poursuite: 0.036, trempe: 0.74, tenue: 1.12,
    },
    ambrons: {
      type: "lourde", nom: "Ligne d'Ambrons", quoi: "Ils avancent en mesure, frappent leurs boucliers et crient leur propre nom. Pas de course folle : un mur qui marche et qui chante.", hommes: 460, rangs: 10, ecartFile: 1.1, ecartRang: 1.22, bouclier: "oval",
      marche: 1.28, course: 2.4, elan: 0.42, serree: true,
      corps: 0.95, protection: 0.82, masse: 1.22, poids: 0.94, essoufflement: 0.0036, poursuite: 0.026, trempe: 0.9, tenue: 0.98,
    },
    cavaliersgermains: {
      type: "cavalerie", nom: "Troupe de cavaliers germains", quoi: "Chaque cavalier a son fantassin, qui court accroché à la crinière. Une selle leur ferait honte. César les paie pour qu'ils soient de son côté.", hommes: 190, rangs: 5, ecartFile: 1.7, ecartRang: 3, bouclier: "oval",
      marche: 2.8, course: 6.3, elan: 0.88, serree: true, montee: true,
      corps: 1.16, protection: 0.84, masse: 1.18, poids: 0.72, essoufflement: 0.0012, poursuite: 0.075, trempe: 0.72,
    },
    tencteres: {
      type: "cavalerie", nom: "Cavaliers tenctères", quoi: "Les enfants y jouent à cheval, les vieux aussi. Huit cents d'entre eux ont mis en fuite cinq mille cavaliers de César.", hommes: 180, rangs: 4, ecartFile: 1.8, ecartRang: 3.1, bouclier: "oval",
      marche: 3, course: 6.7, elan: 0.96, serree: false, montee: true,
      corps: 1.04, protection: 0.74, masse: 1.04, poids: 0.68, essoufflement: 0.001, poursuite: 0.088, trempe: 0.64, reaction: 0.72,
    },
    cimbres: {
      type: "cavalerie", nom: "Cavaliers cimbres", quoi: "Des casques en gueule de bête, avec des plumes dessus pour paraître plus grands. Cuirasse de fer, bouclier blanc, et une épée très lourde.", hommes: 200, rangs: 6, ecartFile: 1.65, ecartRang: 3.2, bouclier: "oval",
      marche: 2.65, course: 6, elan: 0.8, serree: true, montee: true,
      corps: 1.12, protection: 1.1, masse: 1.5, poids: 0.96, essoufflement: 0.0018, poursuite: 0.062, trempe: 0.8,
      tir: { arme: "javelots", coups: 2, portee: 24, touche: 0.012, trouble: 0.014, cadence: 12 },
    },
  },
  profil: { h1: [2, 1], h2: [2, 1], b1: [1, 0], m1: [1, 0], x1: [3, 1], x2: [2, 1], r1: [4, 2], j1: [2, 0], j2: [2, 0], c1: [3, 1], c2: [2, 1] },
  bataille: [
    { code: "m1", modele: "framees", nom: "Ligne de guerriers marses", devant: 0, droite: -172, consignes: flanc },
    { code: "x1", modele: "chattes", nom: "1re ligne de Chattes", devant: 0, droite: -98, consignes: flanc },
    { code: "h1", modele: "cherusques", nom: "1re ligne de Chérusques", devant: 0, droite: -30, consignes: fonce },
    { code: "h2", modele: "cherusques", nom: "2e ligne de Chérusques", devant: 0, droite: 34, consignes: fonce },
    { code: "b1", modele: "framees", nom: "Ligne de guerriers bructères", devant: 0, droite: 106, consignes: flanc },
    { code: "x2", modele: "chattes", nom: "2e ligne de Chattes", devant: -58, droite: -60, consignes: soutien },
    { code: "r1", modele: "comites", nom: "Suite d'Arminius", devant: -58, droite: 28, general: true, consignes: soutien },
    { code: "j1", modele: "centcoureurs", nom: "1re troupe des cent coureurs", devant: 46, droite: -110, consignes: esquive },
    { code: "j2", modele: "centcoureurs", nom: "2e troupe des cent coureurs", devant: 34, droite: 190, consignes: esquive },
    { code: "c1", modele: "tencteres", nom: "Troupe de cavaliers tenctères", devant: -10, droite: 262 },
    { code: "c2", modele: "cavaliersgermains", nom: "Troupe de cavaliers chérusques", devant: -10, droite: -262 },
  ],
  armees: {
    arminius: { nom: "Le soulèvement d'Arminius", quoi: "9 ap. J.-C. Quatre peuples qui se détestent, réunis par un homme qui a appris la guerre chez les Romains." },
    arioviste: {
      nom: "Les Germains d'Arioviste", quoi: "58 av. J.-C. Des familles serrées bouclier contre bouclier, et des cavaliers que même César préfère acheter.",
      profil: { s1: [2, 1], s2: [2, 0], s3: [2, 1], s4: [1, 0], r1: [4, 2], j1: [2, 0], j2: [1, 0], c1: [3, 1], c2: [3, 1], c3: [2, 1] },
      bataille: [
        ...[-1.5, -0.5, 0.5, 1.5].map((i, n) => ({ code: `s${n + 1}`, modele: n === 0 ? "framees" : "sueves", nom: ["Ligne de Harudes", "Ligne de Marcomans", "Ligne de Triboques", "Ligne de Némètes"][n], devant: 0, droite: i * 66 - (n ? 0 : 8), consignes: n === 0 || n === 3 ? flanc : fonce })),
        { code: "r1", modele: "comites", nom: "Suite d'Arioviste", devant: -56, droite: 0, general: true, consignes: soutien },
        { code: "j1", modele: "centcoureurs", nom: "1re troupe de coureurs", devant: 46, droite: -90, consignes: esquive },
        { code: "j2", modele: "centcoureurs", nom: "2e troupe de coureurs", devant: 46, droite: 90, consignes: esquive },
        { code: "c1", modele: "cavaliersgermains", nom: "1re troupe de cavaliers", devant: -8, droite: -205 },
        { code: "c2", modele: "cavaliersgermains", nom: "2e troupe de cavaliers", devant: -8, droite: 205 },
        { code: "c3", modele: "cavaliersgermains", nom: "3e troupe de cavaliers", devant: -48, droite: 205 },
      ],
    },
    marbod: {
      nom: "Le royaume de Marbod", quoi: "6 ap. J.-C. Un roi élevé à Rome, une armée exercée presque comme une légion, et des alliés qui attaquent la nuit.",
      profil: { s1: [3, 1], s2: [3, 1], s3: [2, 1], n1: [3, 1], n2: [3, 1], x1: [2, 1], r1: [4, 3], j1: [2, 1], c1: [3, 2], c2: [2, 1] },
      bataille: [
        ...[-1, 0, 1].map((i, n) => ({ code: `s${n + 1}`, modele: "sueves", nom: `${n + 1}${n ? "e" : "re"} ligne de Marcomans`, devant: 0, droite: i * 64, consignes: n === 1 ? fonce : flanc })),
        { code: "n1", modele: "haries", nom: "1re ligne de Haries", devant: 0, droite: -140, consignes: fonce },
        { code: "n2", modele: "haries", nom: "2e ligne de Haries", devant: 0, droite: 140, consignes: fonce },
        { code: "x1", modele: "framees", nom: "Ligne de guerriers semnons", devant: -58, droite: -44, consignes: soutien },
        { code: "r1", modele: "comites", nom: "Garde de Marbod", devant: -58, droite: 44, general: true, consignes: soutien },
        { code: "j1", modele: "centcoureurs", nom: "Troupe des cent coureurs", devant: 46, droite: 0, consignes: esquive },
        { code: "c1", modele: "cavaliersgermains", nom: "1re troupe de cavaliers marcomans", devant: -10, droite: 222 },
        { code: "c2", modele: "cavaliersgermains", nom: "2e troupe de cavaliers marcomans", devant: -10, droite: -222 },
      ],
    },
    cimbres: {
      nom: "Cimbres, Teutons et Ambrons", quoi: "102 av. J.-C. Trois peuples en marche depuis dix ans, avec les enfants et les chariots. Ils ont déjà détruit cinq armées romaines.",
      profil: { a1: [2, 1], a2: [2, 1], t1: [2, 0], t2: [2, 0], t3: [1, 0], r1: [4, 2], j1: [1, 0], c1: [3, 2], c2: [3, 2] },
      bataille: [
        { code: "a1", modele: "ambrons", nom: "1re ligne d'Ambrons", devant: 0, droite: -28, consignes: fonce },
        { code: "a2", modele: "ambrons", nom: "2e ligne d'Ambrons", devant: 0, droite: 30, consignes: fonce },
        { code: "t1", modele: "framees", nom: "1re ligne de Teutons", devant: 0, droite: -98, consignes: flanc },
        { code: "t2", modele: "framees", nom: "2e ligne de Teutons", devant: 0, droite: 100, consignes: flanc },
        { code: "t3", modele: "framees", nom: "3e ligne de Teutons", devant: -58, droite: -44, consignes: soutien },
        { code: "r1", modele: "comites", nom: "Garde du roi Teutobod", devant: -58, droite: 34, general: true, consignes: soutien },
        { code: "j1", modele: "centcoureurs", nom: "Troupe de jeunes coureurs", devant: 46, droite: 0, consignes: esquive },
        { code: "c1", modele: "cimbres", nom: "1re troupe de cavaliers cimbres", devant: -8, droite: 200 },
        { code: "c2", modele: "cimbres", nom: "2e troupe de cavaliers cimbres", devant: -8, droite: -200 },
      ],
    },
  },
};
