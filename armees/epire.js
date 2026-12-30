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
  },
  profil: { m1: [4, 3], p1: [2, 1], p2: [2, 1], p3: [1, 1], s1: [1, 1], s2: [1, 1], h1: [0, 1], e1: [2, 1], a1: [1, 1], c1: [2, 1], t1: [3, 1], t2: [2, 1] },
  bataille: [
    { code: "s1", modele: "samnites", nom: "1re ligne de Samnites", devant: 0, droite: -152, consignes: flanc },
    ...[-1, 0].map((i, n) => ({ code: `p${n + 1}`, modele: "phalangites", nom: `${n + 1}${n ? "e" : "re"} phalange`, devant: 0, droite: i * 46 - 38 })),
    { code: "m1", modele: "molosses", nom: "Garde des Molosses", devant: 0, droite: 2, general: true, consignes: [["voisine", "soutenir"]] },
    { code: "p3", modele: "phalangites", nom: "3e phalange", devant: 0, droite: 44 },
    { code: "h1", modele: "hoplites", nom: "Ligne d'hoplites de Tarente", devant: 0, droite: 104, consignes: flanc },
    { code: "s2", modele: "samnites", nom: "2e ligne de Samnites", devant: -58, droite: 60, consignes: [["voisine", "soutenir"], ["flanc", "face"]] },
    { code: "e1", modele: "elephantsinde", nom: "Troupe d'éléphants", devant: -60, droite: -70 },
    { code: "a1", modele: "cretois", nom: "Troupe d'archers", devant: 48, droite: 0, consignes: esquive },
    { code: "c1", modele: "thessaliens", nom: "Troupe de Thessaliens", devant: -8, droite: 215 },
    { code: "t1", modele: "tarentins", nom: "1re troupe de Tarentins", devant: 12, droite: -245, consignes: esquive },
    { code: "t2", modele: "tarentins", nom: "2e troupe de Tarentins", devant: 12, droite: 260, consignes: esquive },
  ],
  armees: {
    heraclee: { nom: "Pyrrhus en Italie", quoi: "Héraclée, 280. Une phalange au milieu, des alliés aux ailes, et vingt éléphants gardés pour la fin." },
    ausculum: {
      nom: "La ligne mêlée", quoi: "Ausculum, 279. Pyrrhus a compris Rome : entre deux phalanges, il glisse des Italiens au grand bouclier pour plier sans casser.",
      profil: { m1: [4, 3], p1: [2, 1], p2: [2, 1], s1: [2, 1], s2: [2, 1], s3: [1, 1], e1: [2, 1], e2: [2, 1], a1: [1, 1], c1: [2, 1], t1: [3, 1] },
      bataille: [
        { code: "s1", modele: "samnites", nom: "1re ligne de Samnites", devant: 0, droite: -178, consignes: flanc },
        { code: "p1", modele: "phalangites", nom: "1re phalange", devant: 0, droite: -112 },
        { code: "s2", modele: "samnites", nom: "2e ligne de Samnites", devant: -6, droite: -46 },
        { code: "m1", modele: "molosses", nom: "Garde des Molosses", devant: 0, droite: 18, general: true, consignes: [["voisine", "soutenir"]] },
        { code: "s3", modele: "samnites", nom: "Ligne de Lucaniens", devant: -6, droite: 82 },
        { code: "p2", modele: "phalangites", nom: "2e phalange", devant: 0, droite: 148, consignes: flanc },
        { code: "e1", modele: "elephantsinde", nom: "1re troupe d'éléphants", devant: -62, droite: -120 },
        { code: "e2", modele: "elephantsinde", nom: "2e troupe d'éléphants", devant: -62, droite: 130 },
        { code: "a1", modele: "cretois", nom: "Troupe d'archers", devant: 48, droite: 20, consignes: esquive },
        { code: "c1", modele: "thessaliens", nom: "Troupe de Thessaliens", devant: -8, droite: 250 },
        { code: "t1", modele: "tarentins", nom: "Troupe de Tarentins", devant: 12, droite: -275, consignes: esquive },
      ],
    },
  },
};
