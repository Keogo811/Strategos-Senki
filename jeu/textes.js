// Tout ce que le jeu dit au joueur sur les ordres et l'état des troupes.

export const ORDRES = {
  marcher: {
    nom: "Avancer", resume: "au pas", couleur: "#fff4d6",
    effet: "La troupe marche en gardant ses rangs. Si elle touche l'ennemi, elle se bat, mais sans élan.",
    pour: "te placer, approcher, garder des forces.",
    prix: "arrive au contact sans le choc d'une charge.",
  },
  charger: {
    nom: "Charger", resume: "l'attaque", couleur: "#ff5a30",
    effet: "Clique sur un ennemi : la troupe marche vers lui, court sur la fin et le percute. S'il s'enfuit, elle le poursuit.",
    pour: "attaquer, surtout un flanc ou un dos.",
    prix: "essouffle et desserre les rangs. Sans cible, elle court tout le long du chemin.",
  },
  tenir: {
    nom: "Tenir", resume: "la défense", couleur: "#ffc81f",
    effet: "La troupe reste sur place, resserre ses rangs et reprend son souffle. Elle se bat si on l'attaque.",
    pour: "garder une hauteur, attendre, se reposer.",
    prix: "laisse l'initiative à l'autre.",
  },
  harceler: {
    nom: "Harceler", resume: "tir et esquive", couleur: "#d58cff",
    effet: "La troupe s'approche à portée, tire, puis s'écarte quand une ligne arrive.",
    pour: "désordonner une ligne avant le choc.",
    prix: "il faut des javelots ou des flèches, et ils s'épuisent.",
  },
  replier: {
    nom: "Se replier", resume: "la retraite", couleur: "#4fd6ff",
    effet: "La troupe recule lentement sans tourner le dos. Elle peut ainsi quitter un combat de face.",
    pour: "sauver une ligne usée, attirer l'ennemi.",
    prix: "lent, et impossible si elle est prise de côté.",
  },
};

export const EVENEMENTS = {
  fuite: { titre: "Fuite !" },
  percee: { titre: "Percée !" },
  flanc: { titre: "Pris de côté !" },
  brisee: { titre: "Charge brisée" },
  choc: { titre: "" },
  rallie: { titre: "Se reforme" },
  general: { titre: "Le général recule !" },
  chefmort: { titre: "Le général est mort" },
  releve: { titre: "Relève" },
  consigne: { titre: "" },
  perdue: { titre: "Partis" },
  poche: { titre: "Encerclés !" },
  effroi: { titre: "Chevaux affolés !" },
  aneantie: { titre: "Anéantis !" },
  debacle: { titre: "L'armée s'effondre !" },
  javelots: { titre: "" },
  assaut: { titre: "" },
  camp: { titre: "Camp pris !" },
  nouvelle: { titre: "Le camp est perdu !" },
  breche: { titre: "Brèche !" },
  ruine: { titre: "Détruit" },
  piege: { titre: "Un piège !" },
  moment: { titre: "" },
};
/** Un bon ou un mauvais fait, pour celui à qui il arrive. */
export const BON = new Set(["percee", "rallie", "choc", "moment"]);

/** Des consignes toutes prêtes, par sorte de troupe : un clic suffit. */
export const MODELES_CONSIGNES = {
  lourde: [["Garder le flanc", "flanc", "face"], ["Boucher le trou", "voisine", "soutenir"], ["Reculer avant de rompre", "courage", "replier"], ["Achever les fuyards", "recule", "charger"]],
  archers: [["Garder le flanc", "flanc", "face"], ["Boucher le trou", "voisine", "soutenir"], ["Reculer avant de rompre", "courage", "replier"], ["Tenir quoi qu'il arrive", "approche", "tenir"]],
  legere: [["Lancer, puis s'écarter", "approche", "replier"], ["Achever les fuyards", "recule", "charger"], ["Éviter le piège", "flanc", "replier"], ["Reculer avant de rompre", "courage", "replier"]],
  cavalerie: [["Contre-charger", "approche", "charger"], ["Achever les fuyards", "recule", "charger"], ["Éviter le piège", "flanc", "replier"], ["Secourir la ligne", "voisine", "soutenir"]],
};
export const CONSIGNES_ROMAINES = [["Se faire relever", "courage", "relever"], ["Prendre la relève", "releve", "soutenir"]];

/**
 * Un nombre d'hommes, à l'échelle de la bataille. Dans une vraie bataille, chaque soldat du simulateur
 * en représente plusieurs : on montre le vrai nombre, arrondi.
 */
export function hommes(n, echelle = 1) {
  const vrai = echelle === 1 ? n : Math.round((n * echelle) / 10) * 10;
  return vrai.toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0");
}

/** Combien ils sont : « 480 hommes », ou « 12 éléphants ». `m` : la fiche de la troupe. */
export const combien = (n, m, echelle = 1, u = {}) => (m.groupe > 1 ? `${reste(u, n, m, echelle)} ${m.nom.toLowerCase()}` : `${hommes(n, echelle)} hommes`);

/** Ce qu'il reste d'une troupe, en vrais hommes ou en vraies bêtes. `n` : l'effectif calculé. */
export const reste = (u, n, m, echelle = 1) => (u.vrais ? String(Math.ceil((u.vrais * n) / (u.initial || n || 1))) : hommes(Math.ceil(n / m.groupe), echelle));

const mot = (v, seuils) => seuils.find(([max]) => v <= max)[1];
export const COURAGE = (v) => mot(v, [[0.35, "prêts à fuir"], [0.6, "ébranlés"], [0.85, "inquiets"], [1, "résolus"]]);
export const RANGS = (v) => mot(v, [[0.4, "disloqués"], [0.75, "flottants"], [1, "serrés"]]);
export const SOUFFLE = (v) => mot(v, [[0.3, "à bout"], [0.6, "fatigués"], [0.85, "essoufflés"], [1, "reposés"]]);

/** Vert, or, rouge : la même échelle partout. */
export const teinte = (v) => (v > 0.6 ? "#a6d95f" : v > 0.35 ? "#ffc81f" : "#ff5a30");

/** Le mot qui résume une troupe, et sa gravité. */
export function resume(u) {
  if (u.fuite) return { texte: u.cerne ? "pris dans la poche" : "en fuite", valeur: 0 };
  if (u.cerne) return { texte: "encerclée, aucune issue", valeur: 0.05 };
  if (u.engage?.cote === "dos") return { texte: "prise à revers", valeur: 0.1 };
  if (u.engage?.cote === "flanc") return { texte: "prise de flanc", valeur: 0.2 };
  if (u.engage && u.serre > 0.45) return { texte: "trop serrés pour se battre", valeur: 0.25 };
  if (u.engage) return { texte: `au combat, ${COURAGE(u.moral)}`, valeur: u.moral };
  if (u.cohesion < 0.4) return { texte: "rangs disloqués", valeur: 0.3 };
  if (u.fatigue > 0.6) return { texte: "épuisée", valeur: 0.4 };
  return { texte: COURAGE(u.moral), valeur: u.moral };
}

const NOMS_PENTE = [[0.04, "terrain plat"], [0.1, "pente douce"], [0.2, "pente marquée"], [0.35, "pente raide"], [Infinity, "pente très raide"]];
export function decrireSol(relief, x, y) {
  if (relief.dansEau(x, y)) return relief.gue(x, y) > 0.5 ? "un gué, on passe" : "rivière profonde";
  const p = relief.pente(x, y);
  return `${relief.foret(x, y) > 0.5 ? "bois, " : ""}${mot(p, NOMS_PENTE)}, altitude ${Math.round(relief.altitude(x, y))} m`;
}
