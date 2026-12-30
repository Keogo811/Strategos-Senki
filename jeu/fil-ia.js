// Ia réfléchit dans un fil séparé, pendant que tu regardes le film ou que tu donnes tes ordres.
// Elle reçoit seulement ce que son camp voit : jamais tes ordres.
import { chargerCerveaux } from "../ia/cerveaux.js";
import { creerIa, FORCES, juge } from "../ia/regles.js";
import { Instinct } from "../ia/reseau.js";
import { creerRelief } from "../moteur/relief.js";

let ia = null, relief = null;

/** Une adversaire qui a appris a besoin de ses poids. S'ils manquent, elle joue comme un Stratège. */
async function preparer(data) {
  if (!FORCES[data.force].apprend) return creerIa(data);
  try {
    const c = await chargerCerveaux(), { qui = "ia", generation, poids } = data.eleve ?? {}, autre = qui === "io" ? "ia" : "io";
    return creerIa({ ...data, instinct: poids ? new Instinct(poids, c.oeil) : c.instinct(qui, generation), instinctAdverse: c.instinct(autre), noteur: data.force === "maitre" ? juge(c.oeil) : null });
  } catch (e) { console.warn("Réseaux introuvables :", e.message); return creerIa({ ...data, force: "stratege" }); }
}

onmessage = async ({ data }) => {
  if (data.nouvelle) { relief = creerRelief(data.carte); ia = preparer(data); return; }
  const cerveau = await ia, debut = performance.now(), r = cerveau.penser({ ...data.etat, relief });
  postMessage({ numero: data.numero, ...r, duree: performance.now() - debut });
};
