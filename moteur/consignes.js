// Les ordres donnés d'avance : SI telle situation, ALORS telle action. Deux par troupe.
// Une troupe ne réagit qu'à ce qu'elle peut voir, et le temps que ses officiers crient.

import { angleCourt, distance } from "./geometrie.js";
import { fiche } from "./unites.js";

export const MAX_CONSIGNES = 2;
export const DELAI_OFFICIERS = 8; // secondes

const vaillante = (u) => !u.fuite && !u.perdue;
const bord = (u, v) => distance(u, v) - (u.profondeur + v.profondeur) / 2;
const ecartFace = (u, v) => Math.abs(angleCourt(Math.atan2(v.y - u.y, v.x - u.x) - u.cap));

function voisins(u, monde, amis, rayon, garder = () => true) {
  return monde.unites
    .filter((v) => v !== u && !v.perdue && (v.camp === u.camp) === amis && distance(u, v) < rayon && garder(v) && (amis || !monde.voit || monde.voit(u, v)))
    .sort((a, b) => distance(u, a) - distance(u, b));
}
const ennemis = (u, monde, rayon) => voisins(u, monde, false, rayon, vaillante);
// Des cavaliers inquiètent de plus loin que des fantassins : ils arrivent plus vite.
const surLeFlanc = (u, monde) => ennemis(u, monde, 240).find((v) => ecartFace(u, v) > 1.05 && (fiche(v).montee || distance(u, v) < 130));
const devantRelevee = (u, monde) => voisins(u, monde, true, 130, (v) => v.ordre?.releve && ecartFace(u, v) < 1.3)[0];

export const SITUATIONS = {
  approche: { nom: "l'ennemi approche", test: (u, monde) => ennemis(u, monde, 260).some((v) => bord(u, v) < 70) },
  flanc: { nom: "le flanc est menacé", test: (u, monde) => Boolean(surLeFlanc(u, monde)) },
  voisine: { nom: "une voisine s'enfuit", test: (u, monde) => voisins(u, monde, true, 130, (v) => v.fuite).length > 0 },
  courage: { nom: "le courage baisse", test: (u) => u.moral < 0.55 },
  rangs: { nom: "les rangs flottent", test: (u) => u.cohesion < 0.6 },
  recule: { nom: "l'ennemi s'enfuit", test: (u, monde) => voisins(u, monde, false, 120, (v) => v.fuite).length > 0 },
  releve: { nom: "la ligne de devant se relève", intervalles: true, test: (u, monde) => Boolean(devantRelevee(u, monde)) },
};

const reculer = (u, d) => [[u.x - Math.cos(u.cap) * d, u.y - Math.sin(u.cap) * d]];

export const ACTIONS = {
  tenir: { nom: "tenir", ordre: () => ({ type: "tenir" }) },
  charger: { nom: "charger le plus proche", ordre: (u, monde) => { const [v] = ennemis(u, monde, 400); return v ? { type: "charger", cible: v.id } : null; } },
  replier: { nom: "se replier", ordre: (u) => ({ type: "replier", chemin: reculer(u, 90) }) },
  face: {
    nom: "se tourner vers la menace",
    ordre: (u, monde) => { const v = surLeFlanc(u, monde) ?? ennemis(u, monde, 200)[0]; return v ? { type: "marcher", cap: Math.atan2(v.y - u.y, v.x - u.x) } : null; },
  },
  soutenir: {
    nom: "secourir la troupe voisine",
    ordre: (u, monde) => {
      const amie = devantRelevee(u, monde) ?? voisins(u, monde, true, 220, (v) => v.engage && vaillante(v))[0];
      const contre = amie && (amie.engage?.contre ?? ennemis(amie, monde, 200)[0]?.id);
      return contre ? { type: "charger", cible: contre } : null;
    },
  },
  relever: {
    nom: "passer derrière la ligne suivante", intervalles: true,
    ordre: (u) => ({ type: "replier", releve: true, chemin: reculer(u, 125) }),
  },
};

/** Ce que cette troupe sait faire : la relève demande des intervalles, comme chez les Romains. */
export const possibles = (table, u) => Object.entries(table).filter(([, v]) => !v.intervalles || fiche(u).intervalles);

/** Première consigne dont la situation est arrivée. Chacune ne sert qu'une fois. */
export function consigneDeclenchee(u, monde) {
  for (const c of u.consignes) {
    if (c.faite || !SITUATIONS[c.si] || !ACTIONS[c.alors] || !SITUATIONS[c.si].test(u, monde)) continue;
    const ordre = ACTIONS[c.alors].ordre(u, monde);
    if (!ordre) continue;
    c.faite = true;
    return { consigne: c, ordre };
  }
  return null;
}
