// Ce qu'Ia bâtit avant une bataille libre : trois idées simples, une seule par bataille.
// Elle a le même temps de travail que l'autre camp, et les mêmes interdits.
import { construire, numeroter, OUVRAGES, travailDe } from "../moteur/ouvrages.js";
import { fiche } from "../moteur/unites.js";

/** Chaque idée rend une liste d'ouvrages, du plus utile au moins utile : on s'arrête quand le temps manque. */
const IDEES = {
  // Un mur devant le centre, percé de passages : l'ennemi se bat par-dessus, les siens sortent quand ils veulent.
  mur: ({ a, b, avant }) => { const l = []; for (let y = (a + b) / 2, i = 0; i < 9; i++) { const d = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 58; if (y + d > a - 30 && y + d < b + 30) l.push(["palissade", [avant + 34, y + d - 24], [avant + 34, y + d + 24]]); } l.push(["scorpion", [avant - 16, (a + b) / 2 - 40]], ["scorpion", [avant - 16, (a + b) / 2 + 40]], ["fosse", [avant + 46, a], [avant + 46, b]]); return l; },
  // Les ailes gardées par le sol lui-même : la cavalerie d'en face devra faire le tour.
  ailes: ({ a, b, avant }) => [["fosse", [avant + 18, a - 95], [avant + 18, a - 15]], ["fosse", [avant + 18, b + 15], [avant + 18, b + 95]], ["lys", [avant + 70, a - 45]], ["lys", [avant + 70, b + 45]], ["barricade", [avant + 4, a - 95], [avant + 4, a - 20]], ["barricade", [avant + 4, b + 20], [avant + 4, b + 95]], ["tour", [avant - 45, (a + b) / 2]]],
  // Rien qui se voie : des trous dans l'herbe, et des machines derrière.
  pieges: ({ a, b, avant }) => [["lys", [avant + 85, (a + b) / 2 - 60]], ["lys", [avant + 85, (a + b) / 2 + 60]], ["scorpion", [avant - 14, a + 20]], ["scorpion", [avant - 14, b - 20]], ["lys", [avant + 85, (a + b) / 2]], ["lys", [avant + 60, a - 20]], ["lys", [avant + 60, b + 20]], ["baliste", [avant - 40, (a + b) / 2]]],
};

/** Contre un mur : ce qu'on pousse, et ce qui couvre ceux qui poussent. Jamais tiré au sort. */
const SIEGE = ({ a, b, avant }) => { const m = (a + b) / 2; return [["belier", [avant + 24, m]], ["tourmobile", [avant + 26, m - 90]], ["scorpion", [avant + 60, m + 40]], ["baliste", [avant + 10, m + 80]], ["belier", [avant + 24, m + 120]], ["tourmobile", [avant + 26, m + 170]], ["scorpion", [avant + 60, m - 40]], ["baliste", [avant + 10, m - 150]], ["scorpion", [avant + 60, m + 150]]]; };

/** Ajoute les ouvrages d'un camp à la bataille, avant le premier tour. `sort` entre 0 et 1 choisit l'idée ; "siege" : des machines. */
export function batirSeul(etat, camp, travail, sort = 0.5) {
  const place = etat.places[camp], c = Math.cos(place.cap ?? 0), s = Math.sin(place.cap ?? 0), lignes = etat.unites.filter((u) => u.camp === camp && !u.attendu && fiche(u).serree && !fiche(u).montee);
  if (!lignes.length || !travail) return 0;
  const f = (u) => u.x * c + u.y * s, l = (u) => -u.x * s + u.y * c, avant = Math.max(...lignes.map(f)), a = Math.min(...lignes.map((u) => l(u) - u.front / 2)), b = Math.max(...lignes.map((u) => l(u) + u.front / 2));
  const cles = Object.keys(IDEES), r = etat.relief, neufs = [];
  let reste = travail;
  for (const [type, ...points] of (sort === "siege" ? SIEGE : IDEES[cles[Math.min(cles.length - 1, Math.floor(sort * cles.length))]])({ a, b, avant })) {
    const p = points.map(([u, v]) => [u * c - v * s, u * s + v * c]), cout = travailDe(type, p);
    if (cout > reste || p.some(([x, y]) => x < 20 || y < 20 || x > (r?.largeur ?? 1600) - 20 || y > (r?.hauteur ?? 1000) - 20 || (r && r.bordEau(x, y) < 8))) continue;
    reste -= cout;
    neufs.push(...construire(type, camp, p, OUVRAGES[type].forme === "point" ? { cap: place.cap ?? 0 } : {}));
  }
  etat.ouvrages = numeroter([...etat.ouvrages, ...neufs]);
  return travail - reste;
}
