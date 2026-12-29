// La même troupe peut valoir plus ou moins : ce qu'elle a vécu, et ce qu'elle porte.
// L'expérience ne donne pas de force magique. Elle calme la peur, garde les rangs, économise
// le souffle et fait comprendre les ordres plus vite. Le matériel protège, et il pèse.

/** `peur`, `tenue`, `souffle`, `reaction` : plus bas, c'est mieux. */
/** Points d'expérience nécessaires pour chaque niveau. Le niveau 1 est la troupe ordinaire. */
export const NIVEAUX = [
  { nom: "Recrues", seuil: 0, peur: 1.22, tenue: 1.3, souffle: 1.1, metier: 0.95, tir: 0.9, reaction: 1.35 },
  { nom: "Formés", seuil: 100, peur: 1, tenue: 1, souffle: 1, metier: 1, tir: 1, reaction: 1 },
  { nom: "Aguerris", seuil: 250, peur: 0.89, tenue: 0.86, souffle: 0.95, metier: 1.025, tir: 1.05, reaction: 0.85 },
  { nom: "Vétérans", seuil: 500, peur: 0.79, tenue: 0.74, souffle: 0.91, metier: 1.05, tir: 1.1, reaction: 0.7 },
  { nom: "Légende", seuil: 900, peur: 0.71, tenue: 0.65, souffle: 0.88, metier: 1.07, tir: 1.14, reaction: 0.6 },
];

export const MATERIELS = [
  { nom: "De fortune", protection: 0.87, armes: 0.95, poids: 0.95 },
  { nom: "Ordinaire", protection: 1, armes: 1, poids: 1 },
  { nom: "Soigné", protection: 1.07, armes: 1.02, poids: 1.025 },
  { nom: "De maître", protection: 1.14, armes: 1.045, poids: 1.06 },
];

export const niveauDe = (points) => { let n = 0; while (n + 1 < NIVEAUX.length && points >= NIVEAUX[n + 1].seuil) n++; return n; };

const memoire = new Map();
/** La fiche d'une troupe, corrigée par son niveau et son matériel. Gardée en mémoire : elle est lue sans cesse. */
export function ficheAjustee(cle, modele, niveau, materiel) {
  if (niveau === 1 && materiel === 1) return modele;
  const nom = `${cle}|${niveau}|${materiel}`;
  if (!memoire.has(nom)) {
    const n = NIVEAUX[niveau], m = MATERIELS[materiel];
    memoire.set(nom, {
      ...modele, trempe: modele.trempe * n.peur, tenue: modele.tenue * n.tenue, reaction: modele.reaction * n.reaction,
      corps: modele.corps * n.metier * m.armes, protection: modele.protection * m.protection, essoufflement: modele.essoufflement * n.souffle * m.poids,
      tir: modele.tir && { ...modele.tir, touche: modele.tir.touche * n.tir * m.armes },
    });
  }
  return memoire.get(nom);
}

/** Ce qu'on retient d'une troupe pendant la bataille. */
export const nouveauxFaits = () => ({ tues: 0, combat: 0, tenu: 0 });

/**
 * L'expérience gagnée, en trois parts : les ennemis tués, le temps passé au combat, et la
 * pression supportée sans fuir. Une troupe qui a fui apprend moins.
 */
export function experienceGagnee(u) {
  const { tues, combat, tenu } = u.faits, tir = (u.coupsDepart ?? 0) - (u.coups ?? 0);
  const presence = combat > 0 || tir > 0 ? 10 : 0;
  const parts = {
    tues: 40 * Math.min(1.5, tues / (u.initial * 0.1)),
    duree: presence + 30 * Math.min(1.5, combat / 900),
    tenu: 40 * Math.min(1.5, tenu / 240),
  };
  const k = u.fuite || u.perdue ? 0.5 : 1;
  for (const c of Object.keys(parts)) parts[c] = Math.round(parts[c] * k);
  return { ...parts, total: parts.tues + parts.duree + parts.tenu };
}

/**
 * Entre deux batailles (pour la future campagne) : la troupe garde ce qu'elle a appris, et les
 * remplaçants, qui n'ont rien vu, font baisser la moyenne.
 */
export function relever(u, { hommes = u.initial, recrues = 0 } = {}) {
  const points = u.experience + experienceGagnee(u).total, restants = u.effectif, venus = Math.max(0, hommes - restants);
  return { hommes: restants + venus, experience: Math.round((points * restants + recrues * venus) / Math.max(1, restants + venus)) };
}
