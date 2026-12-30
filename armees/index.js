// Les armées jouables. Pour en ajouter une : un fichier de données, et une ligne ici.
import { CARTHAGE } from "./carthage.js";
import { GRECS } from "./grecs.js";
import { PERSE } from "./perse.js";
import { ROME } from "./rome.js";

export const NATIONS = { grec: GRECS, rome: ROME, perse: PERSE, carthage: CARTHAGE };

/**
 * Une armée précise. « grec » : l'armée de base ; « grec/sparte » : une de ses variantes.
 * La première variante d'une nation est toujours son armée de base.
 */
export function armeeDe(cle) {
  const [nation, nom] = cle.split("/"), n = NATIONS[nation], a = n.armees[nom] ?? Object.values(n.armees)[0];
  return { nation, nom: a.nom, quoi: a.quoi, bataille: a.bataille ?? n.bataille, profil: a.profil ?? n.profil };
}
/** Toutes les armées jouables : « grec/cite », « grec/sparte »… */
export const ARMEES = Object.entries(NATIONS).flatMap(([n, x]) => Object.keys(x.armees).map((a) => `${n}/${a}`));
