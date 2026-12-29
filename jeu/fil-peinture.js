// Fil séparé : la peinture dure deux à trois secondes et ne doit pas geler le jeu.
import { creerRelief } from "../moteur/relief.js";
import { enTailles, peindreRelief } from "./peinture.js";

let relief = null;
onmessage = ({ data: { graine, angle } }) => {
  relief ??= creerRelief(graine == null ? {} : { graine });
  const tailles = enTailles(peindreRelief(relief, angle));
  postMessage({ angle, tailles }, tailles);
};
