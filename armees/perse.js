// L'armée perse vers 480 av. J.-C., au temps de Xerxès. Une partie seulement : les
// effectifs donnés par Hérodote sont jugés impossibles par les historiens.
// Nos récits sont presque tous grecs : voir SOURCES.md pour les doutes.

// Au corps à corps, Hérodote les juge égaux par le courage et la force, mais sans armure, et moins
// exercés que les hoplites (9.62-63) : c'est ce que disent `corps` et `protection`.
const ARC = { arme: "fleches", coups: 24, portee: 150, touche: 0.0025, trouble: 0.0052, cadence: 11 };

export const PERSE = {
  nom: "Perse",
  epoque: "vers 480 av. J.-C.",
  devise: "Un mur d'osier, une pluie de flèches, des cavaliers partout. Fragile au corps à corps.",
  modeles: {
    sparabara: {
      type: "archers", nom: "Sparabara", quoi: "Un rang de grands boucliers d'osier, et derrière, des archers sur neuf rangs.", hommes: 480, rangs: 10, ecartFile: 1.1, ecartRang: 1.2,
      marche: 1.3, course: 2.4, elan: 0.45, serree: true, bouclier: "osier", mur: true,
      corps: 0.68, protection: 0.6, masse: 0.75, poids: 0.85, essoufflement: 0.0024, poursuite: 0.02, tir: ARC,
    },
    immortels: {
      type: "archers", nom: "Immortels", quoi: "La garde du Roi, dix mille hommes toujours remplacés. Lance, arc et étoffes précieuses.", hommes: 500, rangs: 10, ecartFile: 1.05, ecartRang: 1.2,
      marche: 1.3, course: 2.5, elan: 0.5, serree: true, bouclier: "osier", mur: true,
      corps: 0.88, protection: 0.76, masse: 0.85, poids: 1, essoufflement: 0.0022, poursuite: 0.022, trempe: 0.7,
      tir: { ...ARC, touche: 0.0027 },
    },
    takabara: {
      type: "legere", nom: "Takabara", quoi: "De l'infanterie mobile : bouclier en croissant, lance courte ou hache.", hommes: 300, rangs: 5, ecartFile: 1.5, ecartRang: 1.8,
      marche: 1.45, course: 3, elan: 0.75, serree: false, bouclier: "croissant",
      corps: 0.6, protection: 0.55, masse: 0.45, poids: 0.4, essoufflement: 0.0017, poursuite: 0.045,
      tir: { arme: "javelots", coups: 3, portee: 30, touche: 0.012, trouble: 0.012, cadence: 15 },
    },
    asabari: {
      type: "cavalerie", nom: "Asabari", quoi: "Les cavaliers perses : arc et javelots. Ils tirent, tournent, reviennent.", hommes: 200, rangs: 4, ecartFile: 1.9, ecartRang: 3.4,
      marche: 3.1, course: 6.6, elan: 0.9, serree: false, montee: true, bouclier: "aucun",
      corps: 0.78, protection: 0.7, masse: 1.05, poids: 0.55, essoufflement: 0.0014, poursuite: 0.075,
      tir: { arme: "fleches", coups: 14, portee: 60, touche: 0.0045, trouble: 0.0065, cadence: 12 },
    },
    // Les peuples de l'Empire. Ils ne sont pas dans l'armée de base : voir `armees`, plus bas.
    melophores: {
      type: "lourde", nom: "Porteurs de grenades", quoi: "Mille lanciers choisis, une grenade d'or au talon de la lance. Ils marchent juste devant le Roi.", hommes: 320, rangs: 8, ecartFile: 1.05, ecartRang: 1.25,
      marche: 1.28, course: 2.45, elan: 0.45, serree: true, bouclier: "osier",
      corps: 0.98, protection: 0.9, masse: 0.95, poids: 1.1, essoufflement: 0.0024, poursuite: 0.02, trempe: 0.6,
    },
    saces: {
      type: "archers", nom: "Saces", quoi: "Des Scythes d'Asie au bonnet pointu et raide. Un arc, un poignard, et une hache pour le reste.", hommes: 360, rangs: 8, ecartFile: 1.15, ecartRang: 1.25,
      marche: 1.38, course: 2.7, elan: 0.55, serree: true, bouclier: "croissant",
      corps: 0.78, protection: 0.57, masse: 0.85, poids: 0.85, essoufflement: 0.0023, poursuite: 0.03, trempe: 0.84, tir: { ...ARC, coups: 18, portee: 140, touche: 0.0027 },
    },
    assyriens: {
      type: "lourde", nom: "Assyriens", quoi: "Des casques de bronze tressé que les Grecs ne savent pas décrire, des cuirasses de lin et des massues cloutées de fer.", hommes: 420, rangs: 8, ecartFile: 1.1, ecartRang: 1.3,
      marche: 1.25, course: 2.35, elan: 0.42, serree: true,
      corps: 0.88, protection: 0.94, masse: 1.06, poids: 0.95, essoufflement: 0.0029, poursuite: 0.02, trempe: 1,
    },
    indiens: {
      type: "archers", nom: "Indiens", quoi: "Vêtus de coton, avec des arcs et des flèches de roseau à pointe de fer. Venus du bout du monde connu.", hommes: 360, rangs: 8, ecartFile: 1.2, ecartRang: 1.25,
      marche: 1.35, course: 2.8, elan: 0.6, serree: true, bouclier: "aucun",
      corps: 0.48, protection: 0.42, masse: 0.6, poids: 0.7, essoufflement: 0.0021, poursuite: 0.025, trempe: 1.08, tir: { ...ARC, coups: 28, portee: 160, touche: 0.0031, trouble: 0.0056 },
    },
    ioniens: {
      type: "lourde", nom: "Hoplites d'Ionie", quoi: "Des Grecs d'Asie et des Lydiens, armés comme ceux d'en face. Les Perses comptent sur eux, sans trop leur tourner le dos.", hommes: 440, rangs: 8, ecartFile: 0.95, ecartRang: 1.25,
      marche: 1.2, course: 2.2, elan: 0.35, serree: true,
      corps: 0.95, protection: 1.1, masse: 1.02, poids: 1, essoufflement: 0.0032, poursuite: 0.014, trempe: 1.15, derive: 0.035,
    },
    cavalierssaces: {
      type: "cavalerie", nom: "Cavaliers saces", quoi: "Nés à cheval dans la steppe. Une pluie de flèches au galop, puis la hache quand l'ennemi se débande.", hommes: 200, rangs: 4, ecartFile: 2, ecartRang: 3.5,
      marche: 3.2, course: 7, elan: 1, serree: false, montee: true, bouclier: "aucun",
      corps: 0.76, protection: 0.64, masse: 0.95, poids: 0.6, essoufflement: 0.0011, poursuite: 0.088, trempe: 0.82,
      tir: { arme: "fleches", coups: 20, portee: 72, touche: 0.0052, trouble: 0.0068, cadence: 11 },
    },
    sagartiens: {
      type: "cavalerie", nom: "Sagartiens", quoi: "Des nomades presque sans armes : un poignard, et un lasso de cuir tressé. Ils attrapent l'homme ou le cheval, et tirent.", hommes: 180, rangs: 4, ecartFile: 2.1, ecartRang: 3.5,
      marche: 3.2, course: 7.1, elan: 1, serree: false, montee: true, bouclier: "aucun",
      corps: 0.82, protection: 0.6, masse: 0.85, poids: 0.45, essoufflement: 0.0011, poursuite: 0.115, trempe: 1,
    },
    chameliers: {
      type: "cavalerie", nom: "Chameliers arabes", quoi: "Des archers à dos de chameau. Les chevaux ne supportent ni leur vue, ni leur odeur : les Perses les placent en dernier.", hommes: 150, rangs: 4, ecartFile: 2.2, ecartRang: 3.6,
      marche: 2.4, course: 5.2, elan: 0.7, serree: false, montee: true, bouclier: "aucun", effroi: "chameaux",
      corps: 0.62, protection: 0.62, masse: 1, poids: 0.5, essoufflement: 0.0011, poursuite: 0.05, trempe: 1.05,
      tir: { arme: "fleches", coups: 20, portee: 80, touche: 0.0045, trouble: 0.006, cadence: 12 },
    },
  },
  // [expérience, matériel]. La garde est toujours au complet et la mieux équipée (Hérodote 7.83).
  profil: { s1: [1, 1], s2: [2, 1], s3: [1, 1], s4: [0, 1], i1: [3, 3], t1: [1, 0], t2: [0, 0], a1: [2, 1], a2: [1, 1], a3: [2, 2], a4: [1, 1] },
  bataille: [
    ...[-2, -1, 1, 2].map((i, n) => ({ code: `s${n + 1}`, modele: "sparabara", nom: `${n + 1}${n ? "e" : "re"} ligne de sparabara`, devant: 0, droite: i * 64 })),
    { code: "i1", modele: "immortels", nom: "Garde des Immortels", devant: 0, droite: 0, general: true, consignes: [["voisine", "soutenir"]] },
    ...[-1, 1].map((i, n) => ({ code: `t${n + 1}`, modele: "takabara", nom: `${n + 1}${n ? "e" : "re"} troupe de takabara`, devant: 40, droite: i * 95, consignes: [["approche", "replier"]] })),
    { code: "a1", modele: "asabari", nom: "1re troupe d'asabari", devant: 10, droite: -205, consignes: [["approche", "replier"]] },
    { code: "a2", modele: "asabari", nom: "2e troupe d'asabari", devant: -35, droite: -215 },
    { code: "a3", modele: "asabari", nom: "3e troupe d'asabari", devant: 10, droite: 205, consignes: [["approche", "replier"]] },
    { code: "a4", modele: "asabari", nom: "4e troupe d'asabari", devant: -35, droite: 215 },
  ],
  // D'autres visages de la même armée. La première, « les Perses », est celle du dessus.
  armees: {
    perses: { nom: "Les Perses", quoi: "Le noyau de l'armée : les murs d'osier, la garde, et quatre troupes de cavaliers." },
    peuples: {
      nom: "Les peuples de l'Empire", quoi: "Dix langues et dix façons de se battre. Les chameliers ferment la marche, loin des chevaux.",
      profil: { m1: [2, 1], s1: [1, 1], y1: [1, 2], y2: [1, 1], d1: [1, 1], k1: [3, 1], o1: [1, 1], t1: [1, 0], z1: [3, 1], g1: [2, 0], x1: [1, 1], a1: [2, 1] },
      bataille: [
        { code: "o1", modele: "ioniens", nom: "Ligne d'Ionie", devant: 0, droite: -212, consignes: [["flanc", "face"]] },
        { code: "y1", modele: "assyriens", nom: "1re ligne d'Assyriens", devant: 0, droite: -150 },
        { code: "s1", modele: "sparabara", nom: "Ligne de Mèdes", devant: 0, droite: -88 },
        { code: "m1", modele: "immortels", nom: "Garde des Immortels", devant: 0, droite: -26, general: true, consignes: [["voisine", "soutenir"]] },
        { code: "y2", modele: "assyriens", nom: "2e ligne d'Assyriens", devant: 0, droite: 36 },
        { code: "d1", modele: "indiens", nom: "Ligne d'Indiens", devant: 0, droite: 98 },
        { code: "k1", modele: "saces", nom: "Ligne de Saces", devant: 0, droite: 158, consignes: [["flanc", "face"]] },
        { code: "t1", modele: "takabara", nom: "Troupe de takabara", devant: 42, droite: -30, consignes: [["approche", "replier"]] },
        { code: "z1", modele: "cavalierssaces", nom: "Troupe de cavaliers saces", devant: 10, droite: 245, consignes: [["approche", "replier"]] },
        { code: "g1", modele: "sagartiens", nom: "Troupe de Sagartiens", devant: -38, droite: 250 },
        { code: "a1", modele: "asabari", nom: "Troupe d'asabari", devant: 10, droite: -305, consignes: [["approche", "replier"]] },
        { code: "x1", modele: "chameliers", nom: "Troupe de chameliers", devant: -110, droite: -120 },
      ],
    },
    garde: {
      nom: "La garde du Roi", quoi: "Peu de monde, mais les meilleurs : les grenades d'or, les Immortels, et des cavaliers de la steppe.",
      profil: { l1: [4, 3], i1: [3, 3], i2: [3, 3], i3: [3, 2], s1: [2, 1], s2: [2, 1], t1: [1, 1], t2: [1, 1], a1: [3, 2], a2: [2, 2], z1: [3, 1] },
      bataille: [
        { code: "s1", modele: "sparabara", nom: "1re ligne de sparabara", devant: 0, droite: -128 },
        { code: "i1", modele: "immortels", nom: "1re ligne d'Immortels", devant: 0, droite: -66, consignes: [["voisine", "soutenir"]] },
        { code: "l1", modele: "melophores", nom: "Garde aux grenades d'or", devant: 0, droite: -12, general: true, consignes: [["voisine", "soutenir"]] },
        { code: "i2", modele: "immortels", nom: "2e ligne d'Immortels", devant: 0, droite: 42, consignes: [["voisine", "soutenir"]] },
        { code: "s2", modele: "sparabara", nom: "2e ligne de sparabara", devant: 0, droite: 104 },
        { code: "i3", modele: "immortels", nom: "3e ligne d'Immortels", devant: -56, droite: -12, consignes: [["voisine", "soutenir"]] },
        ...[-1, 1].map((i, n) => ({ code: `t${n + 1}`, modele: "takabara", nom: `${n + 1}${n ? "e" : "re"} troupe de takabara`, devant: 40, droite: i * 80 - 12, consignes: [["approche", "replier"]] })),
        { code: "a1", modele: "asabari", nom: "1re troupe d'asabari", devant: 10, droite: -215, consignes: [["approche", "replier"]] },
        { code: "a2", modele: "asabari", nom: "2e troupe d'asabari", devant: -35, droite: -225 },
        { code: "z1", modele: "cavalierssaces", nom: "Troupe de cavaliers saces", devant: 10, droite: 198, consignes: [["approche", "replier"]] },
      ],
    },
  },
};
