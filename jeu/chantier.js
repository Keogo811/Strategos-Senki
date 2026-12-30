// Avant la bataille, on bâtit : un choix d'ouvrages, un temps de travail, et l'on trace sur la carte.
import { OUVRAGES, travailDe } from "../moteur/ouvrages.js";
import { vignette } from "./dessin-ouvrages.js";

const $ = (id) => document.getElementById(id);
const heures = (n) => `${n} h`;

export function brancherChantier(laPartie, changer) {
  $("chantier").addEventListener("click", (e) => {
    const b = e.target.closest("button"), p = laPartie();
    if (!b || !p.chantier) return;
    b.blur();
    if (b.dataset.ouvrage) p.chantier.type = p.chantier.type === b.dataset.ouvrage ? null : b.dataset.ouvrage;
    else if (b.id === "defaire") p.defaire(p.etat.ouvrages.filter((o) => o.lot).at(-1));
    if (p.chantier.type) p.selection.clear();
    changer();
  });
  $("chantier").addEventListener("pointerover", (e) => { const b = e.target.closest("[data-ouvrage]"); dire(laPartie(), b?.dataset.ouvrage); });
  $("chantier").addEventListener("pointerleave", () => dire(laPartie()));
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
