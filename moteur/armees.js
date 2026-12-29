// Range une armée sur le terrain, d'après sa fiche.
import { NATIONS } from "../armees/index.js";
import { creerUnite } from "./unites.js";

/** Où chaque camp se déploie : [x min, y min, x max, y max], et de quel côté il s'enfuit. */
export const PLACES = {
  io: { zone: [40, 40, 640, 960], fuite: [-1, 0], camp: [130, 350], x: 490, y: 405, cap: 0.16 },
  ia: { zone: [960, 40, 1560, 960], fuite: [1, 0], camp: [1450, 560], x: 1090, y: 505, cap: 0.16 - Math.PI },
};

function ranger(camp, bataille, { x, y, cap }) {
  const c = Math.cos(cap), s = Math.sin(cap);
  // `devant` et `droite` se lisent depuis le général : l'armée d'en face est un vrai miroir.
  return bataille.map(({ code, modele, nom, devant, droite, tourne = 0, general = false, consignes = [], ...plus }) => {
    const u = creerUnite(`${camp}-${code}`, camp, modele, x + c * devant - s * droite, y + s * devant + c * droite, cap + tourne, nom, plus);
    u.general = general;
    u.consignes = consignes.map(([si, alors]) => ({ si, alors, faite: false }));
    return u;
  });
}

/** Deux armées face à face. Par exemple : armees({ io: "grec", ia: "perse" }).
 * `qualite` : { io: { niveau, materiel }, ia: … }, pour des recrues ou des vétérans. */
export const armees = (choix, places = PLACES, qualite = {}) => ["io", "ia"].flatMap((camp) => ranger(camp, NATIONS[choix[camp]].bataille.map((t) => ({ ...t, ...qualite[camp] })), places[camp]));

/** Personne ne se déploie dans l'eau : on glisse vers le sol sec le plus proche. */
export function assecher(unites, relief, places = PLACES) {
  if (!relief) return unites;
  for (const u of unites) {
    const [x0, y0, x1, y1] = places[u.camp].zone;
    for (let r = 0; r < 400 && relief.bordEau(u.x, u.y) < 16; r += 10) {
      for (let k = 0; k < 12; k++) {
        const x = u.x + Math.cos((k * Math.PI) / 6) * r, y = u.y + Math.sin((k * Math.PI) / 6) * r;
        if (x > x0 && x < x1 && y > y0 && y < y1 && relief.bordEau(x, y) >= 16) { u.x = x; u.y = y; break; }
      }
    }
  }
  return unites;
}

/** Un camp se plante au sec, à découvert et à peu près à plat. On cherche près de l'endroit prévu. */
export function planterCamps(relief, places = PLACES) {
  if (!relief) return places;
  const sortie = {};
  for (const [c, p] of Object.entries(places)) {
    if (!p.camp) { sortie[c] = p; continue; }
    let mieux = null;
    for (let dx = -150; dx <= 150; dx += 25) for (let dy = -200; dy <= 200; dy += 25) {
      const x = p.camp[0] + dx, y = p.camp[1] + dy;
      if (x < 70 || y < 70 || x > relief.largeur - 70 || y > relief.hauteur - 70 || relief.bordEau(x, y) < 55 || relief.foret(x, y) > 0.2 || relief.marais(x, y) > 0.2) continue;
      const note = Math.hypot(dx, dy) / 60 + relief.pente(x, y) * 30;
      if (!mieux || note < mieux.note) mieux = { x, y, note };
    }
    sortie[c] = { ...p, camp: mieux ? [mieux.x, mieux.y] : p.camp };
  }
  return sortie;
}

/** Une vraie bataille (voir batailles/). `mien` : 0 ou 1, l'armée que commande le joueur, toujours nommée io. */
export function armeesBataille(b, mien = 0) {
  const places = { io: b.camps[mien], ia: b.camps[1 - mien] };
  return { places, unites: ["io", "ia"].flatMap((camp) => ranger(camp, places[camp].bataille, places[camp])) };
}

/** Deux armées d'essai identiques, pour les tests. */
export function armeesEssai() {
  const ordinal = ["Première", "Deuxième", "Troisième", "Quatrième", "Cinquième", "Sixième"];
  const bataille = [
    ...Array.from({ length: 6 }, (_, i) => ({ code: `l${i + 1}`, modele: "lourde", nom: `${ordinal[i]} ligne lourde`, devant: 0, droite: -160 + i * 64, general: i === 3 })),
    ...Array.from({ length: 3 }, (_, i) => ({ code: `v${i + 1}`, modele: "legere", nom: `${ordinal[i]} troupe légère`, devant: 38, droite: -120 + i * 120 })),
    { code: "c1", modele: "cavalerie", nom: "Cavalerie de gauche", devant: -8, droite: -238 },
    { code: "c2", modele: "cavalerie", nom: "Cavalerie de droite", devant: -8, droite: 238 },
  ];
  return ["io", "ia"].flatMap((camp) => ranger(camp, bataille, PLACES[camp]));
}
