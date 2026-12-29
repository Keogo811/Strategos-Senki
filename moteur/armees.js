// Deux armées d'essai identiques. Les armées historiques arrivent aux arcs 6 à 8.
import { creerUnite } from "./unites.js";

/** Bande de terrain où chaque camp se déploie, en mètres depuis l'ouest. */
export const ZONES = { io: [40, 640], ia: [960, 1560] };

export function armeeEssai(camp, { x, y, cap }) {
  const l = [];
  // `devant` et `droite` se lisent depuis le général : l'armée d'en face est un vrai miroir.
  const poser = (code, type, devant, droite, nom) => {
    const c = Math.cos(cap), s = Math.sin(cap);
    l.push(creerUnite(`${camp}-${code}`, camp, type, x + c * devant - s * droite, y + s * devant + c * droite, cap, nom));
  };
  const rangs = ["Première", "Deuxième", "Troisième", "Quatrième", "Cinquième", "Sixième"];
  for (let i = 0; i < 6; i++) poser(`l${i + 1}`, "lourde", 0, -160 + i * 64, `${rangs[i]} ligne lourde`);
  for (let i = 0; i < 3; i++) poser(`v${i + 1}`, "legere", 38, -120 + i * 120, `${rangs[i]} troupe légère`);
  l[3].general = true; // le général se tient au milieu de la ligne
  poser("c1", "cavalerie", -8, -238, "Cavalerie de gauche");
  poser("c2", "cavalerie", -8, 238, "Cavalerie de droite");
  return l;
}

export function armeesEssai() {
  return [
    ...armeeEssai("io", { x: 490, y: 405, cap: 0.16 }),
    ...armeeEssai("ia", { x: 1090, y: 505, cap: 0.16 - Math.PI }),
  ];
}
