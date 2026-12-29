// Range une armée sur le terrain, d'après sa fiche.
import { NATIONS } from "../armees/index.js";
import { creerUnite } from "./unites.js";

/** Bande de terrain où chaque camp se déploie, en mètres depuis l'ouest. */
export const ZONES = { io: [40, 640], ia: [960, 1560] };
const PLACES = { io: { x: 490, y: 405, cap: 0.16 }, ia: { x: 1090, y: 505, cap: 0.16 - Math.PI } };

function ranger(camp, bataille, { x, y, cap }) {
  const c = Math.cos(cap), s = Math.sin(cap);
  // `devant` et `droite` se lisent depuis le général : l'armée d'en face est un vrai miroir.
  return bataille.map(({ code, modele, nom, devant, droite, general = false, consignes = [] }) => {
    const u = creerUnite(`${camp}-${code}`, camp, modele, x + c * devant - s * droite, y + s * devant + c * droite, cap, nom);
    u.general = general;
    u.consignes = consignes.map(([si, alors]) => ({ si, alors, faite: false }));
    return u;
  });
}

/** Deux armées face à face. Par exemple : armees({ io: "grec", ia: "perse" }). */
export const armees = (choix) => ["io", "ia"].flatMap((camp) => ranger(camp, NATIONS[choix[camp]].bataille, PLACES[camp]));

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
