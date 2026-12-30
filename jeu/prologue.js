// L'écran d'avant : deux visages face à face, et ce qu'ils se disent pendant qu'on peint la carte.
import { Decor } from "./decors.js";
import { svgPortrait } from "./visages.js";

const $ = (id) => document.getElementById(id);
let courant = null, fond = null;

/**
 * `texte` : l'échange. `nommer` : traduit celui qui parle en io, ia ou récit.
 * `decor` : ce qu'on voit derrière eux (voir decors.js).
 * `pied` : une ligne sous le bouton, pour un lien vers les livres.
 * `pret` : une promesse, tenue quand la carte est peinte. `suite` : appelée au clic.
 */
export function prologue({ titre, lieu = "", texte, nommer, decor = "camp", pret = Promise.resolve(), bouton, suite, pied = "" }) {
  const p = $("prologue"), liste = p.querySelector("ol"), b = p.querySelector("button");
  const moi = (courant = { fini: false });
  p.querySelector(".io").innerHTML = svgPortrait("io", { rond: false });
  p.querySelector(".ia").innerHTML = svgPortrait("ia", { rond: false });
  p.querySelector("h2").textContent = titre;
  p.querySelector(".lieu").textContent = lieu;
  liste.replaceChildren();
  p.querySelector(".pied-livre").innerHTML = pied;
  p.hidden = false; p.classList.remove("part");
  fond ??= new Decor(p);
  fond.montrer(decor);
  p.dataset.voix = "";
  let i = 0, minuterie = 0, peinte = false;
  const montrer = () => {
    clearTimeout(minuterie);
    if (moi !== courant || i >= texte.length) { p.dataset.voix = ""; return; }
    const [qui, phrase] = texte[i++], nom = nommer(qui), li = document.createElement("li");
    li.className = nom || "recit";
    li.textContent = phrase;
    liste.append(li);
    p.dataset.voix = nom || "";
    minuterie = setTimeout(montrer, 1100 + phrase.length * 42);
  };
  const partir = () => {
    if (moi.fini || !peinte) return;
    moi.fini = true; courant = null;
    clearTimeout(minuterie);
    removeEventListener("keydown", touche);
    p.classList.add("part");
    setTimeout(() => { if (!courant) { p.hidden = true; fond.arreter(); } }, 600);
    suite();
  };
  // Un clic fait avancer le dialogue ; le bouton ou Entrée le quittent.
  const touche = (e) => { if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); partir(); } else if (e.key === " ") { e.preventDefault(); montrer(); } };
  addEventListener("keydown", touche);
  p.onclick = (e) => (e.target === b ? partir() : e.target.closest("a") ? null : montrer());
  b.disabled = true; b.textContent = "On dresse la carte…";
  pret.then(() => { if (moi !== courant) return; peinte = true; b.disabled = false; b.textContent = bouton; b.focus({ preventScroll: true }); });
  minuterie = setTimeout(montrer, 500);
}
