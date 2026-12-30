// L'observateur : ce que pense chaque général pendant que tu regardes, et ce que le coup d'œil
// croit de l'issue. Rien ici ne change la bataille.
import { chargerCerveaux } from "../ia/cerveaux.js";
import { PLANS, sansMurs } from "../ia/regles.js";
import { GENERAUX } from "../generaux/index.js";
import { leCarnet, retenir } from "./carnet.js";
import { svgPortrait } from "./visages.js";

const $ = (id) => document.getElementById(id), pct = (v) => `${Math.round(100 * v)} %`;
const majuscule = (t) => (t ? t[0].toUpperCase() + t.slice(1) : "");
let oeil = null;
chargerCerveaux().then((c) => { oeil = c.oeil; }).catch(() => { /* sans réseau, pas de jauge */ });

export function brancherRegard(laPartie, { changer, choisir }) {
  $("regard").addEventListener("click", (e) => {
    const b = e.target.closest("button"), p = laPartie();
    if (!b || !p?.spectateur) return;
    choisir();
    if (b.dataset.faire === "auto") { p.auto = !p.auto; changer(p.auto); }
    if (b.dataset.faire === "rever") rever(p, changer);
  });
}

/** L'avis du coup d'œil, gardé pour chaque tour : la courbe raconte la bataille. */
function noter(p) {
  p.avis ??= [];
  if (oeil && p.phase !== "film" && p.avis[p.etat.tour] === undefined) p.avis[p.etat.tour] = p.etat.fin?.vainqueur ? (p.etat.fin.vainqueur === "io" ? 1 : 0) : oeil.juger(p.etat, "io");
  return p.avis;
}

const L = 268, H = 92;
function jauge(avis, tour, noms) {
  const l = avis.slice(0, tour + 1).map((v, i) => [i, v]).filter(([, v]) => v !== undefined);
  if (!l.length) return "";
  const n = Math.max(8, tour), X = (i) => (i / n) * L, Y = (v) => 4 + (1 - v) * (H - 8), [dx, dv] = l.at(-1), trait = l.map(([i, v], k) => `${k ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("");
  const mene = dv >= 0.5 ? "io" : "ia", force = Math.max(dv, 1 - dv);
  return `<h3>Qui va gagner ?</h3><p class="mene">${force < 0.56 ? "Personne ne le sait encore." : `${noms[mene]}, à ${pct(force)}.`}</p>
    <svg viewBox="0 0 ${L} ${H}" role="img" aria-label="Chances ${noms.io} tour après tour"><rect width="${L}" height="${H / 2}" class="haut"/><rect y="${H / 2}" width="${L}" height="${H / 2}" class="bas"/><line x1="0" x2="${L}" y1="${H / 2}" y2="${H / 2}"/><path d="${trait}"/><circle cx="${X(dx)}" cy="${Y(dv)}" r="5"/></svg>
    <p class="note">Au-dessus du trait, ${noms.io} mène. L'avis est celui d'un réseau de neurones : il se trompe une fois sur cinq.</p>`;
}

function general(p, camp, noms, tour) {
  const cle = p.generaux[camp], qui = p.cerveaux[camp], pense = (p.pensees[tour] ?? p.pensees[tour - 1])?.[camp], nom = cle ? GENERAUX[cle].nom : noms[camp];
  const chances = pense?.chances && [...(p.etat.ouvrages?.some((o) => o.camp === camp) ? pense.chances : sansMurs(pense.chances)).entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  return `<section class="${camp}"><header>${svgPortrait(cle ?? noms[camp].toLowerCase())}<div><b>${nom}</b><span>${qui}</span></div></header>
    <p class="projet">${pense ? majuscule(pense.plan) : "Regarde le terrain."}</p>
    ${chances ? `<ol>${chances.map(([i, v]) => `<li style="--v:${(100 * v).toFixed(1)}%"><span>${PLANS[i].nom}</span><b>${pct(v)}</b></li>`).join("")}</ol>` : ""}</section>`;
}

export function mettreAJourRegard(p, noms) {
  const b = $("regard");
  b.hidden = !p.spectateur;
  if (b.hidden) return;
  const avis = noter(p), film = p.phase === "film", tour = film ? p.etat.tour - 1 : p.etat.tour, vu = p.etat.fin && !film;
  const cle = `${tour}|${film}|${p.auto}|${p.pensees[tour] ? 1 : 0}|${avis.length}|${p.reves ? JSON.stringify(p.reves) : ""}`;
  if (b.dataset.cle === cle) return;
  b.dataset.cle = cle;
  b.innerHTML = `${general(p, "io", noms, tour)}${jauge(avis, tour, noms)}${general(p, "ia", noms, tour)}
    ${vu ? reves(p) : `<button type="button" data-faire="auto" aria-pressed="${p.auto}">${p.auto ? "Attendre entre les tours" : "Enchaîner les tours"}</button>`}`;
}

// ---------- Après la bataille, chacun rêve de ce qu'il aurait dû faire ----------
const NOMS = { io: "Io", ia: "Ia" };
function reves(p) {
  const r = p.reves;
  if (!r) return Object.values(p.eleves ?? {}).some(Boolean) ? '<button type="button" data-faire="rever">Les laisser rêver de cette bataille</button>' : "";
  if (r.panne) return `<p>Ils n'arrivent pas à dormir : ${r.panne}</p>`;
  if (!r.dits) return `<p><b>Ils rêvent.</b> ${r.fait ?? 0} moment${(r.fait ?? 0) > 1 ? "s" : ""} sur ${r.sur}…</p>`;
  return `<h3>Ce qu'ils ont compris</h3><ul>${r.dits.map((d) => `<li class="${d.qui}"><b>${NOMS[d.qui]}, tour ${d.tour + 1}.</b> ${d.gain < 0.02 ? "« Je referais pareil. »" : `« J'aurais dû ${enVerbe(d.mieux)}. »`}</li>`).join("")}</ul><p class="note">C'est retenu : leur réseau vient de changer un peu, ici, sur ton ordinateur.</p>`;
}
const VERBES = { "toute la ligne à l'assaut": "lancer toute la ligne", "aile gauche massée": "masser l'aile gauche", "aile droite massée": "masser l'aile droite", "le centre cède, les ailes se ferment": "laisser le centre céder et fermer les ailes", "assaut, et la cavalerie sur les flancs": "attaquer, et envoyer la cavalerie sur les flancs", "le camp ennemi d'abord": "aller piller son camp d'abord", "les ailes d'abord, le centre attend": "commencer par les ailes", "fixer la ligne, et la cavalerie sur leur général": "fixer la ligne et chercher leur général" };
const enVerbe = (plan) => VERBES[plan] ?? plan;

function rever(p, changer) {
  if (p.reves) return;
  const moments = [], n = p.journal.length;
  // Trois moments par élève : au début, au milieu, et juste avant que ça bascule.
  for (const camp of ["io", "ia"]) if (p.eleves[camp]) for (const i of new Set([0, Math.floor(n * 0.4), Math.floor(n * 0.7)])) if (p.journal[i]) { const { relief: _, ...etat } = p.journal[i].avant; moments.push({ camp, qui: p.eleves[camp], etat, tour: i }); }
  p.reves = { fait: 0, sur: moments.length };
  const fil = new Worker(new URL("./fil-ecole.js", import.meta.url), { type: "module" });
  const finir = (x) => { fil.terminate(); p.reves = x; changer(); };
  fil.onmessage = ({ data }) => {
    if (data.panne) finir({ panne: data.panne });
    else if (data.reve) { p.reves = { ...p.reves, ...data.reve }; changer(); }
    else if (data.revu) { retenir(data.poids, data.revu.length); finir({ dits: data.revu }); }
  };
  fil.onerror = (e) => finir({ panne: e.message });
  fil.postMessage({ poids: leCarnet().poids, revoir: { carte: p.etat.relief.carte, moments } });
}
