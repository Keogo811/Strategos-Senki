// Avant la bataille, on bâtit : un choix d'ouvrages, un temps de travail, et l'on trace sur la carte.
import { OUVRAGES, travailDe } from "../moteur/ouvrages.js";
import { vignette } from "./dessin-ouvrages.js";
import { svgIcone } from "./icones.js";

const $ = (id) => document.getElementById(id);
const heures = (n) => `${n} h`;

export function brancherChantier(laPartie, changer) {
  $("chantier").addEventListener("click", (e) => {
    const b = e.target.closest("button"), p = laPartie();
    if (!b || !p.chantier) return;
    b.blur();
    if (b.id === "plier-chantier") { plier(p); return changer(); }
    if (b.dataset.ouvrage) p.chantier.type = p.chantier.type === b.dataset.ouvrage ? null : b.dataset.ouvrage;
    else if (b.id === "defaire") p.defaire(p.etat.ouvrages.filter((o) => o.lot).at(-1));
    if (p.chantier.type) p.selection.clear();
    changer();
  });
  $("chantier").addEventListener("pointerover", (e) => { const b = e.target.closest("[data-ouvrage]"); dire(laPartie(), b?.dataset.ouvrage); });
  $("chantier").addEventListener("pointerleave", () => dire(laPartie()));
}

/** Rangé quand on le demande, dès qu'on choisit une troupe à placer, et quand il ne reste plus assez de temps. */
export function estPlie(p) {
  const c = p.chantier;
  if (p.selection.size && !c.type) c.plie = true;
  return c.plie ?? !c.trousse.some((t) => OUVRAGES[t].travail <= c.reste);
}
/** Ouvre ou range le menu. L'ouvrir lâche les troupes choisies : on fait une chose à la fois. */
export function plier(p) {
  if (!p.chantier || p.phase !== "deploiement") return;
  const ferme = !estPlie(p);
  p.chantier.plie = ferme;
  if (ferme) p.chantier.type = null; else p.selection.clear();
}

function dire(p, type = p.chantier?.type) {
  const t = $("chantier").querySelector(".sens"), m = OUVRAGES[type];
  const texte = m ? `${m.texte} ${m.forme === "ligne" ? "Appuie et tire pour tracer." : "Clique pour poser."}` : "Choisis un ouvrage, puis trace-le sur la carte. Clic droit dessus pour le défaire.";
  if (t.textContent !== texte) t.textContent = texte;
}

export function mettreAJourChantier(p) {
  const boite = $("chantier"), c = p.chantier;
  boite.hidden = !c || p.phase !== "deploiement";
  if (boite.hidden) return;
  const plie = estPlie(p), onglet = $("plier-chantier");
  boite.classList.toggle("plie", plie);
  onglet.setAttribute("aria-expanded", String(!plie));
  if (!onglet.firstElementChild.innerHTML) onglet.firstElementChild.innerHTML = svgIcone("batir");
  const [titre, suite] = plie ? ["Bâtir", `${heures(c.reste)} de travail`] : ["Placer mes troupes", "range ce menu"];
  if (onglet.children[1].textContent !== titre) onglet.children[1].textContent = titre;
  if (onglet.children[2].textContent !== suite) onglet.children[2].textContent = suite;
  if (boite.dataset.trousse !== c.trousse.join()) {
    boite.dataset.trousse = c.trousse.join();
    boite.querySelector(".pieces").innerHTML = c.trousse.map((t) => `<button type="button" data-ouvrage="${t}"><canvas width="112" height="76"></canvas><b>${OUVRAGES[t].nom}</b><small>${heures(OUVRAGES[t].travail)}${OUVRAGES[t].forme === "ligne" ? " les 26 m" : ""}</small></button>`).join("");
    for (const b of boite.querySelectorAll("[data-ouvrage]")) vignette(b.querySelector("canvas"), b.dataset.ouvrage);
    dire(p);
  }
  for (const b of boite.querySelectorAll("[data-ouvrage]")) { b.setAttribute("aria-pressed", String(b.dataset.ouvrage === c.type)); b.disabled = OUVRAGES[b.dataset.ouvrage].travail > c.reste; }
  boite.querySelector(".reste b").textContent = heures(c.reste);
  boite.querySelector(".reste i").style.setProperty("--v", `${(100 * c.reste) / c.travail}%`);
  $("defaire").hidden = !p.etat.ouvrages.some((o) => o.lot);
}

/** Ce que coûterait le tracé en cours, écrit près du pointeur. */
export function devis(p, type, points) {
  const non = p.empechement(type, points);
  return { texte: non ?? `${OUVRAGES[type].nom} : ${heures(travailDe(type, points))}`, bon: !non };
}
