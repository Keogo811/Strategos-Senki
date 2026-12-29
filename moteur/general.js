// Le général est un homme, avec une troupe. Dans la tête des jumeaux, c'est l'un d'eux.
// Il peut se placer avec n'importe qui. Là où il est, on tient mieux et les ordres partent
// de près. Mais il risque sa vie : dans nos sept batailles historiques, un chef meurt à chaque fois.
// Origine de chaque règle : SOURCES.md.

export const GENERAL = {
  peur: 0.5,              // la troupe qui le voit perd courage deux fois moins vite
  rupture: 0.08,          // et craque plus tard
  ardeur: 2,              // elle reprend courage deux fois plus vite
  calme: 12,              // secondes sans ennemi proche avant de se reformer (60 pour les autres)
  distance: 85,           // mètres : ce qu'il appelle « loin de l'ennemi » (170 pour les autres)
  ralliement: 0.1,        // chance par seconde de se reformer
  ralliements: 4,         // autant de fois au plus
  risque: 1.4,            // au premier rang, il est plus exposé qu'un homme pris au hasard
  deuil: 0.15,            // courage perdu par toute l'armée quand il tombe
  deuilDesSiens: 0.12,    // et en plus, par ceux qui l'ont vu tomber
  lieutenant: 75,         // secondes de plus pour chaque ordre : quelqu'un d'autre commande
};

/** Met le général avec cette troupe, et plus avec aucune autre. Seulement avant la bataille. */
export function nommerGeneral(etat, u) {
  if (etat.tour > 0 || u.perdue) return false;
  for (const v of etat.unites) if (v.camp === u.camp) v.general = v === u;
  return true;
}

export const generalDe = (etat, camp) => etat.unites.find((u) => u.camp === camp && u.general) ?? null;
export const generalMort = (etat, camp) => Boolean(etat.chefsMorts?.[camp]);

/** Quand `n` hommes tombent dans sa troupe, est-il parmi eux ? `reste` : ceux encore debout. */
export const chanceDeTomber = (n, reste) => 1 - (reste / (reste + n)) ** GENERAL.risque;
