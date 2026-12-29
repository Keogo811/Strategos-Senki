// Fil séparé : la peinture dure deux à trois secondes et ne doit pas geler le jeu.
import { creerRelief } from "../moteur/relief.js";
import { enTailles, peindreRelief } from "./peinture.js";

let relief = null, cle = null;
onmessage = ({ data: { carte, angle } }) => {
  const nouvelle = JSON.stringify(carte);
  if (nouvelle !== cle) { relief = creerRelief(carte); cle = nouvelle; }
  const tailles = enTailles(peindreRelief(relief, angle));
  postMessage({ angle, tailles, cle: carte.cle, graine: carte.graine }, tailles);
};
