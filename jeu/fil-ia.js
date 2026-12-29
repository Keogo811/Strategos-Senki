// Ia réfléchit dans un fil séparé, pendant que tu regardes le film ou que tu donnes tes ordres.
// Elle reçoit seulement ce que son camp voit : jamais tes ordres.
import { creerIa } from "../ia/regles.js";
import { creerRelief } from "../moteur/relief.js";

let ia = null, relief = null;
onmessage = ({ data }) => {
  if (data.nouvelle) { relief = creerRelief(data.carte); ia = creerIa(data); return; }
  const debut = performance.now(), r = ia.penser({ ...data.etat, relief });
  postMessage({ numero: data.numero, ...r, duree: performance.now() - debut });
};
