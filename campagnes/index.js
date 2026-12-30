// Les campagnes, dans l'ordre où le menu les montre.
import { ALEXANDRE } from "./alexandre.js";
import { CESAR } from "./cesar.js";
import { HANNIBAL } from "./hannibal.js";

export const CAMPAGNES = { hannibal: HANNIBAL, cesar: CESAR, alexandre: ALEXANDRE };
/** Les bords des cartes peintes, en degrés, et leur taille en points : voir outils/cartes/peindre.py. */
export const CADRES = {
  hannibal: { ouest: -3.5, nord: 47.2, est: 19.6, sud: 36.4, l: 2700, h: 1693 },
  cesar: { ouest: -2.6, nord: 50, est: 8.6, sud: 42.6, l: 2500, h: 2391 },
  alexandre: { ouest: 18.6, nord: 42.6, est: 47.4, sud: 27.6, l: 2800, h: 1782 },
};
/** Où tombe un point du monde sur la carte peinte. */
export function placer(cadre, lon, lat) {
  const kx = cadre.l / (cadre.est - cadre.ouest), ky = cadre.h / (cadre.nord - cadre.sud);
  return { x: (lon - cadre.ouest) * kx, y: (cadre.nord - lat) * ky };
}
