// Deux services pour la campagne, dans un fil séparé : dire les chances d'une bataille, et la jouer
// sans toi quand tu la confies à tes officiers. Les règles sont exactement celles du jeu.
import { chargerCerveaux } from "../ia/cerveaux.js";
import { evaluer } from "../ia/regles.js";
import { monter, resoudre } from "../campagnes/resoudre.js";

onmessage = async ({ data: { numero, estimer, bataille, graine, general } }) => {
  try {
    if (!estimer) return postMessage({ numero, resultat: resoudre(bataille, graine, general) });
    const etat = monter(bataille, 1), oeil = await chargerCerveaux().then((c) => c.oeil, () => null);
    postMessage({ numero, chance: oeil ? oeil.juger(etat, "io") : evaluer(etat, "io") });
  } catch (e) { postMessage({ numero, panne: e.message }); }
};
