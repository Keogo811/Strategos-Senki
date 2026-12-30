// L'armée de Pyrrhus, roi d'Épire, vers 280 av. J.-C. : des piques, des éléphants, et les Grecs d'Italie
// qui l'ont appelé à l'aide. Sources et doutes : voir SOURCES.md.
const flanc = [["flanc", "face"]], esquive = [["approche", "replier"]];

export const EPIRE = {
  nom: "Épire", culture: "grec",
  epoque: "vers 280 av. J.-C.",
  devise: "Le meilleur élève d'Alexandre. Il gagne toujours, et chaque victoire le ruine.",
  modeles: {
    molosses: {
      type: "lourde", nom: "Garde des Molosses", quoi: "Les hommes du roi, choisis dans son peuple. Pique, cuirasse de bronze, et la certitude de descendre d'Achille.", hommes: 400, rangs: 12, ecartFile: 0.98, ecartRang: 1, bouclier: "pelte",
      marche: 1.25, course: 2.1, elan: 0.34, serree: true, pointes: 3,
      corps: 0.88, protection: 1.12, masse: 1.12, poids: 1.15, essoufflement: 0.003, poursuite: 0.013, trempe: 0.66, tenue: 1.1,
    },
    tarentins: {
      type: "cavalerie", nom: "Troupe de cavaliers de Tarente", quoi: "Petit bouclier, javelots, et un art de tourner autour de l'ennemi que toute la Grèce copie.", hommes: 190, rangs: 4, ecartFile: 1.9, ecartRang: 3.3, bouclier: "rond",
      marche: 3.1, course: 6.9, elan: 0.95, serree: false, montee: true,
      corps: 0.66, protection: 0.66, masse: 0.85, poids: 0.5, essoufflement: 0.0012, poursuite: 0.08, trempe: 0.98,
      tir: { arme: "javelots", coups: 7, portee: 34, touche: 0.012, trouble: 0.012, cadence: 13 },
    },
    samnites: {
      type: "lourde", nom: "Samnites et Lucaniens", quoi: "Trois guerres perdues contre Rome, et l'envie d'une quatrième. Grand bouclier, javelot, une jambière à gauche.", hommes: 380, rangs: 6, ecartFile: 1.25, ecartRang: 1.4, bouclier: "oval",
      marche: 1.34, course: 2.6, elan: 0.46, serree: true,
      corps: 0.96, protection: 0.94, masse: 0.95, poids: 0.8, essoufflement: 0.0027, poursuite: 0.024, trempe: 0.95,
      tir: { arme: "javelots", coups: 2, portee: 22, touche: 0.0145, trouble: 0.016, cadence: 10 },
    },
    elephantsinde: {
      type: "lourde", nom: "Éléphants d'Inde", quoi: "Plus grands que ceux d'Afrique. Une tour en bois sur le dos, un cornac, deux ou trois tireurs. Les Romains n'en ont jamais vu.", hommes: 100, rangs: 10, ecartFile: 10, ecartRang: 0.85, groupe: 10, bouclier: "aucun",
      marche: 1.5, course: 4.1, elan: 0.55, serree: false, montee: true, effroi: "elephants",
      corps: 9, protection: 4, masse: 3.8, poids: 1, essoufflement: 0.0026, poursuite: 0.55, trempe: 1.75,
    },
    agema: {
      type: "cavalerie", nom: "Agéma du roi", quoi: "Deux mille cavaliers choisis. Ils n'ont pas de place dans la ligne : Pyrrhus les garde près de lui et court avec eux là où ça casse.", hommes: 200, rangs: 5, ecartFile: 1.6, ecartRang: 3.1, bouclier: "rond", habitue: ["elephants"],
      marche: 2.85, course: 6.6, elan: 0.9, serree: true, montee: true,
      corps: 1.06, protection: 0.92, masse: 1.36, poids: 0.92, essoufflement: 0.0014, poursuite: 0.064, trempe: 0.54, reaction: 0.6,
    },
    chaones: {
      type: "lourde", nom: "Élite des Chaoniens", quoi: "Le peuple du nord de l'Épire. À Sparte, Pyrrhus les envoie contourner le fossé avec les Gaulois. Épée courbe, bouclier rond, bon souffle.", hommes: 360, rangs: 8, ecartFile: 1.02, ecartRang: 1.2, bouclier: "rond",
      marche: 1.4, course: 2.75, elan: 0.5, serree: true,
      corps: 1.06, protection: 0.98, masse: 1.03, poids: 1, essoufflement: 0.0025, poursuite: 0.026, trempe: 0.76, tenue: 0.86, reaction: 0.86,
    },
    boucliersblancs: {
      type: "lourde", nom: "Boucliers blancs de Tarente", quoi: "Une ville riche qui préférait le théâtre. Pyrrhus a fermé les gymnases et mis une pique dans toutes les mains. Les boucliers sont magnifiques.", hommes: 460, rangs: 12, ecartFile: 0.97, ecartRang: 1, bouclier: "pelte",
      marche: 1.2, course: 1.95, elan: 0.3, serree: true, pointes: 3.1,
      corps: 0.74, protection: 1.04, masse: 1.08, poids: 0.95, essoufflement: 0.0035, poursuite: 0.012, trempe: 1.14, tenue: 1.4,
    },
    etoliens: {
      type: "legere", nom: "Étoliens et Acarnaniens", quoi: "Des mercenaires des montagnes d'en face. Trois ou quatre javelots, un bouclier léger, et aucune envie de rester en ligne.", hommes: 260, rangs: 5, ecartFile: 1.5, ecartRang: 1.8, bouclier: "croissant",
      marche: 1.52, course: 3.25, elan: 0.82, serree: false,
      corps: 0.72, protection: 0.66, masse: 0.6, poids: 0.5, essoufflement: 0.0014, poursuite: 0.044, trempe: 0.86, reaction: 0.85,
      tir: { arme: "javelots", coups: 6, portee: 33, touche: 0.0142, trouble: 0.015, cadence: 13 },
    },
  },
  profil: { m1: [4, 3], p1: [2, 1], p2: [2, 1], p3: [1, 1], s1: [1, 1], s2: [1, 1], h1: [0, 1], g1: [3, 2], e1: [2, 1], a1: [1, 1], c1: [2, 1], t1: [3, 1] },
  bataille: [
    { code: "s1", modele: "samnites", nom: "1re ligne de Samnites", devant: 0, droite: -152, consignes: flanc },
    ...[-1, 0].map((i, n) => ({ code: `p${n + 1}`, modele: "phalangites", nom: `${n + 1}${n ? "e" : "re"} phalange`, devant: 0, droite: i * 46 - 38 })),
    { code: "m1", modele: "molosses", nom: "Garde des Molosses", devant: 0, droite: 2, general: true, consignes: [["voisine", "soutenir"]] },
    { code: "p3", modele: "phalangites", nom: "3e phalange", devant: 0, droite: 44 },
    { code: "h1", modele: "boucliersblancs", nom: "Phalange blanche de Tarente", devant: 0, droite: 88, consignes: flanc },
    { code: "g1", modele: "agema", nom: "Garde à cheval du roi", devant: -96, droite: -10, consignes: [["voisine", "soutenir"]] },
    { code: "s2", modele: "samnites", nom: "2e ligne de Samnites", devant: -58, droite: 60, consignes: [["voisine", "soutenir"], ["flanc", "face"]] },
    { code: "e1", modele: "elephantsinde", nom: "Troupe d'éléphants", devant: -60, droite: -70 },
    { code: "a1", modele: "cretois", nom: "Troupe d'archers", devant: 48, droite: 0, consignes: esquive },
    { code: "c1", modele: "thessaliens", nom: "Troupe de Thessaliens", devant: -8, droite: 215 },
    { code: "t1", modele: "tarentins", nom: "Troupe de Tarentins", devant: 12, droite: -245, consignes: esquive },
  ],
  armees: {
    heraclee: { nom: "Pyrrhus en Italie", quoi: "Héraclée, 280. Une phalange au milieu, des alliés aux ailes, vingt éléphants pour la fin, et le roi à cheval là où ça casse." },
    ausculum: {
      nom: "La ligne mêlée", quoi: "Ausculum, 279. Pyrrhus a compris Rome : entre ses phalanges, il glisse des Italiens au grand bouclier pour plier sans casser.",
      profil: { s1: [2, 1], x1: [2, 1], m1: [4, 3], p2: [2, 1], s3: [1, 1], b1: [0, 1], p1: [2, 1], e1: [2, 1], k1: [2, 1], a1: [1, 1], g1: [3, 2], c1: [2, 1], t1: [3, 1] },
      bataille: [
        { code: "s1", modele: "samnites", nom: "Ligne de Samnites", devant: 0, droite: -178, consignes: flanc },
        { code: "x1", modele: "chaones", nom: "Ligne de Chaoniens", devant: 0, droite: -106 },
        { code: "m1", modele: "molosses", nom: "Garde des Molosses", devant: 0, droite: -56, general: true, consignes: [["voisine", "soutenir"]] },
        { code: "p2", modele: "phalangites", nom: "Phalange de Thesprôtes", devant: 0, droite: -16 },
        { code: "s3", modele: "samnites", nom: "Ligne de Bruttiens et de Lucaniens", devant: -4, droite: 48 },
        { code: "b1", modele: "boucliersblancs", nom: "Phalange blanche de Tarente", devant: 0, droite: 116 },
        { code: "p1", modele: "phalangites", nom: "Phalange de Macédoniens", devant: 0, droite: 160, consignes: flanc },
        { code: "e1", modele: "elephantsinde", nom: "Troupe d'éléphants", devant: -62, droite: 130 },
        { code: "g1", modele: "agema", nom: "Garde à cheval du roi", devant: -110, droite: 0, consignes: [["voisine", "soutenir"]] },
        { code: "k1", modele: "etoliens", nom: "Troupe d'Étoliens", devant: 46, droite: -110, consignes: esquive },
        { code: "a1", modele: "cretois", nom: "Troupe d'archers", devant: 48, droite: 70, consignes: esquive },
        { code: "c1", modele: "thessaliens", nom: "Troupe de Thessaliens", devant: -8, droite: 250 },
        { code: "t1", modele: "tarentins", nom: "Troupe de Tarentins", devant: 12, droite: -275, consignes: esquive },
      ],
    },
    peloponnese: {
      nom: "La marche sur Sparte", quoi: "272. La dernière campagne. Des Gaulois payés au mois, vingt-quatre éléphants, et un roi qui recommence toujours ailleurs.",
      profil: { q1: [2, 1], q2: [2, 1], x1: [3, 2], m1: [4, 3], p1: [2, 1], p2: [2, 1], e1: [2, 1], e2: [2, 1], k1: [2, 1], k2: [1, 1], g1: [4, 3], c1: [2, 1] },
      bataille: [
        { code: "q1", modele: "gaulois", nom: "1re bande de Gaulois", devant: 0, droite: -158, consignes: flanc },
        { code: "x1", modele: "chaones", nom: "Ligne de Chaoniens", devant: 0, droite: -90 },
        { code: "p1", modele: "phalangites", nom: "1re phalange", devant: 0, droite: -44 },
        { code: "m1", modele: "molosses", nom: "Garde des Molosses", devant: 0, droite: -4, general: true, consignes: [["voisine", "soutenir"]] },
        { code: "p2", modele: "phalangites", nom: "2e phalange", devant: 0, droite: 36 },
        { code: "q2", modele: "gaulois", nom: "2e bande de Gaulois", devant: 0, droite: 98, consignes: flanc },
        { code: "e1", modele: "elephantsinde", nom: "1re troupe d'éléphants", devant: -62, droite: -90 },
        { code: "e2", modele: "elephantsinde", nom: "2e troupe d'éléphants", devant: -62, droite: 90 },
        { code: "k1", modele: "etoliens", nom: "1re troupe d'Étoliens", devant: 46, droite: -100, consignes: esquive },
        { code: "k2", modele: "etoliens", nom: "2e troupe d'Étoliens", devant: 46, droite: 60, consignes: esquive },
        { code: "g1", modele: "agema", nom: "Garde à cheval du roi", devant: -8, droite: 200 },
        { code: "c1", modele: "tarentins", nom: "Troupe de cavaliers légers", devant: 8, droite: -245, consignes: esquive },
      ],
    },
  },
};
