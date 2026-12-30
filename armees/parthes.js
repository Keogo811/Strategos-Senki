// Les Parthes vers 53 av. J.-C. : une armée sans fantassins. Des archers à cheval qui ne s'approchent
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
  },
  profil: { a1: [3, 1], a2: [2, 1], a3: [2, 1], a4: [2, 1], a5: [2, 1], a6: [3, 1], k1: [3, 3], k2: [3, 2], h1: [2, 1] },
  bataille: [
    ...[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i, n) => ({ code: `a${n + 1}`, modele: "archersmontes", nom: `${n + 1}${n ? "e" : "re"} troupe d'archers à cheval`, devant: 30 - Math.abs(i) * 6, droite: i * 125, consignes: esquive })),
    { code: "k1", modele: "cataphractes", nom: "Troupe de cataphractaires du Suréna", devant: -60, droite: 50, general: true },
    { code: "k2", modele: "cataphractes", nom: "2e troupe de cataphractaires", devant: -60, droite: -60 },
    { code: "h1", modele: "chameliers", nom: "Colonne des chameaux", devant: -130, droite: 0, consignes: esquive },
  ],
  armees: {
    surena: { nom: "L'armée du Suréna", quoi: "Dix mille cavaliers contre quarante mille Romains. C'est lui qui a gagné." },
  },
};
