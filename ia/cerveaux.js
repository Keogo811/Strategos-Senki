// Va chercher les réseaux entraînés, une seule fois. `lire(nom)` rend le contenu d'un fichier de poids :
// fetch dans le navigateur, readFile dans Node.
import { CoupDoeil, Instinct } from "./reseau.js";

const parFetch = (nom) => fetch(new URL(`./poids/${nom}.json`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(`${nom} : ${r.status}`); return r.json(); });
let garde = null;

/** Rend { oeil, instinct(qui, generation?), generations, histoire, avec }. */
export function chargerCerveaux(lire = parFetch) {
  return (garde ??= Promise.all([lire("coup-d-oeil"), lire("instincts")]).then(([o, i]) => { const oeil = new CoupDoeil(o); return {
    oeil, noteOeil: o.note, histoire: i.histoire, avec: i.avec, generations: i.io.map((x) => x.generation), poids: i,
    /** Toujours une copie neuve : l'école peut la corriger sans abîmer celle du jeu. */
    instinct: (qui, generation = Infinity) => new Instinct(i[qui].reduce((m, x) => (x.generation <= generation ? x : m), i[qui][0]), oeil),
  }; }).catch((e) => { garde = null; throw e; }));
}
