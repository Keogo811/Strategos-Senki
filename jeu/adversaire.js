// Le lien entre la partie et Ia. Si le fil ne marche pas, elle réfléchit ici, plus lentement.
import { creerIa, FORCES } from "../ia/regles.js";
import { etatConnu } from "../moteur/vision.js";

/**
 * `doctrine` : la manière d'un général (voir generaux/index.js), ou rien. `eleve` : pour les forces qui ont
 * appris, { qui: "io" ou "ia", generation, poids } ; `poids` vient de l'école de ce navigateur.
 */
export function creerAdversaire({ carte, relief, effets, force, camp = "ia", doctrine = null, eleve = null }) {
  const graine = (Math.random() * 4294967296) >>> 0, attentes = new Map();
  let fil = null, secours = null, numero = 0;
  const panne = (e) => {
    console.warn("Ia réfléchit sans fil séparé :", e?.message ?? e);
    fil?.terminate(); fil = null;
    secours ??= creerIa({ camp, force: FORCES[force].apprend ? "stratege" : force, graine, doctrine });
    for (const { etat, tenir } of attentes.values()) tenir(secours.penser({ ...etat, relief }));
    attentes.clear();
  };
  try {
    fil = new Worker(new URL("./fil-ia.js", import.meta.url), { type: "module" });
    fil.onmessage = ({ data }) => { attentes.get(data.numero)?.tenir(data); attentes.delete(data.numero); };
    fil.onerror = panne;
    fil.postMessage({ nouvelle: true, carte, camp, force, graine, doctrine, eleve });
  } catch (e) { panne(e); }
  return {
    /** Rend une promesse : { ordres, consignes, plan }. */
    penser(complet) {
      const { relief: _, ...etat } = etatConnu(complet, camp, effets);
      if (!fil) return Promise.resolve(secours.penser({ ...etat, relief }));
      return new Promise((tenir) => { attentes.set(++numero, { etat, tenir }); fil.postMessage({ numero, etat }); });
    },
    arreter() { fil?.terminate(); fil = null; attentes.clear(); },
  };
}
