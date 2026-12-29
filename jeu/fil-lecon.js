// La leçon rejoue le tour décisif des dizaines de fois : on le fait dans un fil séparé.
import { preparerLecon } from "../ia/lecon.js";
import { creerRelief } from "../moteur/relief.js";

onmessage = ({ data: { carte, journal, camp, gagne } }) => {
  const relief = creerRelief(carte);
  for (const e of journal) { e.avant.relief = relief; e.apres.relief = relief; }
  postMessage(preparerLecon(journal, camp, gagne));
};
