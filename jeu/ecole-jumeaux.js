// L'école des jumeaux : une page du menu. On y voit ce qu'Io et Ia ont appris, génération après
// génération, ce qu'ils feraient devant la même situation, et on peut les faire apprendre ici.
import { chargerCerveaux } from "../ia/cerveaux.js";
import { BUTS } from "../ia/recompense.js";
import { PLANS, sansMurs } from "../ia/regles.js";
import { Instinct, lireEntree } from "../ia/reseau.js";
import { CARTES } from "../cartes/index.js";
import { armees, planterCamps } from "../moteur/armees.js";
import { creerBataille } from "../moteur/bataille.js";
import { creerRelief } from "../moteur/relief.js";
import { inscrire, leCarnet, oublier, poidsDe } from "./carnet.js";
import { svgPortrait } from "./visages.js";

const $ = (id) => document.getElementById(id);
const COULEURS = { io: "#d9483d", ia: "#5b83dc" }, NOMS = { io: "Io", ia: "Ia" };
const SITUATIONS = {
  lances: { nom: "Lances contre lances", io: "grec/cite", ia: "grec/sparte", texte: "Deux armées de citoyens, la même façon de se battre." },
  piques: { nom: "Une légion devant des piques", io: "rome/consul", ia: "macedoine/philippe", texte: "De face, elles ne cassent pas. De côté, elles ne tournent pas." },
  chevaux: { nom: "Devant des archers à cheval", io: "cesar/crassus", ia: "parthes/surena", texte: "Ils ne s'arrêtent jamais assez longtemps pour qu'on les touche." },
  elephants: { nom: "Devant des éléphants", io: "rome/consul", ia: "carthage/zama", texte: "Il faut les laisser passer, ou les affoler." },
};
const pct = (v) => `${Math.round(100 * v)} %`;
const etat = { generation: Infinity, situation: "piques", fil: null, panne: null, derniere: null, vues: new Map(), survol: null };
let cerveaux = null, signaler = () => {}, regarder = () => {};

/** `regarder({ io, ia })` : lancer une bataille où les deux élèves se battent devant toi. */
export function brancherEcoleJumeaux({ jouer, regarder: r }) {
  signaler = jouer; regarder = r;
  const p = $("ecole-jumeaux");
  p.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { situation, faire } = b.dataset;
    if (situation) { etat.situation = situation; signaler("choisir"); }
    else if (faire === "regarder") return regarder({ generation: etat.generation, chezToi: Boolean(leCarnet().poids) && etat.generation === Infinity });
    else if (faire === "apprendre") { etat.fil ? arreterEcole() : commencerEcoleIci(); signaler("choisir"); }
    else if (faire === "oublier") { arreterEcole(); oublier(); etat.derniere = null; signaler("choisir"); }
    montrerEcole();
  });
  p.addEventListener("input", (e) => { if (e.target.id === "generation") { etat.generation = cerveaux.generations[Number(e.target.value)] === cerveaux.generations.at(-1) ? Infinity : cerveaux.generations[Number(e.target.value)]; montrerEcole(); } });
  p.addEventListener("pointermove", (e) => { const s = e.target.closest("svg[data-courbe]"); survoler(s, e); });
  p.addEventListener("pointerleave", () => survoler(null));
}

function commencerEcoleIci() {
  etat.panne = null;
  etat.fil = new Worker(new URL("./fil-ecole.js", import.meta.url), { type: "module" });
  etat.fil.onmessage = ({ data }) => {
    if (data.panne) { etat.panne = data.panne; arreterEcole(); }
    if (data.lecon) { inscrire(data.lecon, data.poids); etat.derniere = data; }
    if (!$("ecole-jumeaux").closest(".page").hidden) montrerEcole();
  };
  etat.fil.onerror = (e) => { etat.panne = e.message; arreterEcole(); montrerEcole(); };
  etat.fil.postMessage({ continuer: true, poids: leCarnet().poids });
}
export function arreterEcole() { etat.fil?.terminate(); etat.fil = null; }

/** Une situation de départ, lue une fois. */
function lireCas(cle) {
  if (!etat.vues.has(cle)) {
    const s = SITUATIONS[cle], relief = etat.relief ??= creerRelief(CARTES.plaine), places = planterCamps(relief);
    etat.vues.set(cle, lireEntree(creerBataille({ relief, places, unites: armees({ io: s.io, ia: s.ia }, places), graine: 1 }), "io", cerveaux.oeil));
  }
  return etat.vues.get(cle);
}

// ---------- Les dessins ----------
const L = 640, H = 250, G = 46, D = 58, B = 34, T = 14;
/** Deux lignes, une par jumeau. `points` : [{ x, io, ia, titre, tetu? }], en points gagnés sur un plan au hasard. */
function courbe(points, { nom, abscisse, marque = null }) {
  if (points.length < 2) return "";
  const xs = points.map((p) => p.x), x0 = Math.min(...xs), x1 = Math.max(...xs), X = (v) => G + ((v - x0) / (x1 - x0 || 1)) * (L - G - D), haut = 2 * Math.ceil(Math.max(2, ...points.flatMap((p) => [p.io, p.ia])) / 2 + 0.2), Y = (v) => T + (1 - (Math.max(-1, Math.min(haut, v)) + 1) / (haut + 1)) * (H - T - B);
  const ligne = (q, de = (p) => p) => points.map((p, i) => `${i ? "L" : "M"}${X(p.x).toFixed(1)} ${Y(de(p)[q]).toFixed(1)}`).join(""), fin = points.at(-1);
  let ya = Y(fin.io), yb = Y(fin.ia);
  if (Math.abs(ya - yb) < 20) { const m = (ya + yb) / 2, s = ya <= yb ? -1 : 1; ya = m + s * 10; yb = m - s * 10; }
  const traits = [0, haut / 2, haut].map((v) => `<line x1="${G}" x2="${L - D}" y1="${Y(v)}" y2="${Y(v)}" class="grille${v ? "" : " base"}"/><text x="${G - 8}" y="${Y(v) + 5}" text-anchor="end">${v ? `+${v}` : "0"}</text>`).join("");
  const pas = [x0, Math.round((x0 + x1) / 2), x1].map((v) => `<text x="${X(v)}" y="${H - 10}" text-anchor="middle">${v}</text>`).join("");
  return `<svg data-courbe="${nom}" viewBox="0 0 ${L} ${H}" role="img" aria-label="${abscisse}">${traits}${pas}
    ${marque == null ? "" : `<line x1="${X(marque)}" x2="${X(marque)}" y1="${T}" y2="${H - B}" class="marque"/>`}
    ${points[0].tetu ? ["io", "ia"].map((q) => `<path d="${ligne(q, (p) => p.tetu)}" fill="none" stroke="${COULEURS[q]}" stroke-width="1.4" stroke-dasharray="2 6" stroke-linecap="round"/>`).join("") : ""}
    ${["io", "ia"].map((q) => `<path d="${ligne(q)}" fill="none" stroke="${COULEURS[q]}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="${X(fin.x)}" cy="${Y(fin[q])}" r="5" fill="${COULEURS[q]}" stroke="#17100d" stroke-width="2"/>`).join("")}
    <text class="bout" x="${L - D + 14}" y="${ya + 6}">Io</text><text class="bout" x="${L - D + 14}" y="${yb + 6}">Ia</text>
    <g class="lu" hidden></g></svg>`;
}
const signe = (v) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(1).replace(".", ",")} point${Math.abs(v) >= 2 ? "s" : ""}`;
const courbes = {};
function survoler(svg, e) {
  for (const s of document.querySelectorAll("#ecole-jumeaux svg[data-courbe]")) if (s !== svg) s.querySelector(".lu").innerHTML = "";
  if (!svg) return;
  const pts = courbes[svg.dataset.courbe], r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * L, x0 = pts[0].x, x1 = pts.at(-1).x, X = (v) => G + ((v - x0) / (x1 - x0 || 1)) * (L - G - D);
  const p = pts.reduce((m, q) => (Math.abs(X(q.x) - x) < Math.abs(X(m.x) - x) ? q : m)), large = 190, gx = Math.min(L - D - large, Math.max(G, X(p.x) + 10));
  svg.querySelector(".lu").innerHTML = `<line x1="${X(p.x)}" x2="${X(p.x)}" y1="${T}" y2="${H - B}"/><rect x="${gx}" y="${T}" width="${large}" height="74"/><text x="${gx + 12}" y="${T + 22}">${p.titre}</text><text x="${gx + 12}" y="${T + 43}">Io : ${signe(p.io)}</text><text x="${gx + 12}" y="${T + 63}">Ia : ${signe(p.ia)}</text>`;
}

function plans(q, x) {
  const p = [...sansMurs(eleve(q).chances(x).p).entries()].sort((a, b) => b[1] - a[1]).slice(0, 5), max = Math.max(0.3, p[0][1]);
  return `<section class="avis ${q}"><header>${svgPortrait(q)}<div><b>${NOMS[q]}</b><span>${BUTS[q].but}</span></div></header><ol>${p.map(([i, v]) => `<li style="--v:${((100 * v) / max).toFixed(1)}%"><span>${PLANS[i].nom}</span><b>${pct(v)}</b></li>`).join("")}</ol></section>`;
}
const eleve = (q) => (etat.generation === Infinity && poidsDe(q) ? new Instinct(poidsDe(q), cerveaux.oeil) : cerveaux.instinct(q, etat.generation));
const gain = (l, q, de = "note") => 100 * (l[q][de] - l[q].hasard);

export async function montrerEcole() {
  const page = $("ecole-jumeaux");
  if (!cerveaux) {
    page.innerHTML = "<p>On ouvre les cahiers…</p>";
    try { cerveaux = await chargerCerveaux(); } catch (e) { page.innerHTML = `<p>Les poids des réseaux ne se chargent pas (${e.message}). Lance le jeu avec <kbd>npm start</kbd>.</p>`; return; }
  }
  const { histoire, generations, avec } = cerveaux, g = etat.generation === Infinity ? generations.at(-1) : etat.generation, c = leCarnet(), lisse = (i, q, de) => { const l = histoire.slice(Math.max(0, i - 3), i + 1); return l.reduce((s, h) => s + gain(h, q, de), 0) / l.length; };
  courbes.monde = histoire.map((h, i) => ({ x: h.lecons, io: lisse(i, "io"), ia: lisse(i, "ia"), tetu: { io: lisse(i, "io", "tetu"), ia: lisse(i, "ia", "tetu") }, titre: `Génération ${h.generation}, ${h.lecons} leçons` }));
  let n = 0;
  courbes.ici = c.courbe.filter((d) => d.n >= 5).map((d, i, l) => { n += d.n; const voisins = l.slice(Math.max(0, i - 3), i + 1), v = (q) => (100 * voisins.reduce((s, k) => s + k[q][0], 0)) / voisins.reduce((s, k) => s + k.n, 0); return { x: n, io: v("io"), ia: v("ia"), titre: `${n} leçons` }; });
  const marque = histoire.find((h) => h.generation === g)?.lecons ?? courbes.monde[0].x, s = SITUATIONS[etat.situation], x = lireCas(etat.situation), d = etat.derniere?.lecon;
  const html = `<div class="cahier">
    <p class="chapeau">Personne n'a dit à Io et Ia comment gagner. On arrête une bataille, ils imaginent la suite avec chacun des quinze plans, un réseau de neurones juge la fin de chaque rêve, et ils recommencent ailleurs. ${histoire.at(-1).lecons.toLocaleString("fr-FR")} leçons en tout, et ${(histoire.at(-1).lecons * 15).toLocaleString("fr-FR")} rêves au moins.</p>
    <h3>Ce qu'ils ont appris</h3>
    <figure>${courbe(courbes.monde, { nom: "monde", abscisse: "Progrès par nombre de leçons", marque })}<figcaption>Ce que vaut leur plan, sur des situations jamais vues. 0 : un plan au hasard. Un point : à peu près une chance de gagner de plus sur cent. En pointillé : quelqu'un qui jouerait toujours le même plan. En bas, le nombre de leçons.</figcaption></figure>
    <label class="curseur"><b>Génération ${g}</b><span>${g === 0 ? "Ils ne savent rien." : etat.generation === Infinity ? (c.poids ? "La dernière, avec ce qu'ils ont appris chez toi." : "La dernière.") : "Recule, et regarde-les hésiter."}</span><input type="range" id="generation" min="0" max="${generations.length - 1}" step="1" value="${generations.indexOf(g)}"></label>
    <h3>Ici, sur ton ordinateur</h3>
    <p>${c.lecons ? `${c.lecons} leçon${c.lecons > 1 ? "s" : ""} prise${c.lecons > 1 ? "s" : ""} chez toi.` : "Ils peuvent continuer d'apprendre pendant que tu fais autre chose dans le menu."} ${etat.fil ? "<b>Ils rêvent.</b> Une leçon prend quelques secondes." : ""} ${etat.panne ? `Arrêt : ${etat.panne}` : ""}</p>
    ${d ? `<p class="derniere">Dernière leçon, sur ${etat.derniere.carte ? `« ${etat.derniere.carte} »` : "une terre inconnue"}. Io pensait « ${PLANS[d.io.plan].nom} »${d.io.plan === d.io.mieux ? " : c'était le bon." : `, il fallait « ${PLANS[d.io.mieux].nom} ».`} Ia pensait « ${PLANS[d.ia.plan].nom} »${d.ia.plan === d.ia.mieux ? " : c'était le bon." : `, il fallait « ${PLANS[d.ia.mieux].nom} ».`}</p>` : ""}
    ${courbes.ici.length > 1 ? `<figure>${courbe(courbes.ici, { nom: "ici", abscisse: "Progrès chez toi" })}<figcaption>Les leçons prises chez toi. Il en faut des centaines pour voir une vraie différence.</figcaption></figure>` : ""}
    <p class="gestes"><button type="button" data-faire="apprendre">${etat.fil ? "Les laisser souffler" : "Les faire apprendre ici"}</button>${c.lecons ? '<button type="button" data-faire="oublier">Oublier ces leçons</button>' : ""}</p>
  </div><div class="cahier">
    <h3>Devant la même situation</h3>
    <nav class="onglets">${Object.entries(SITUATIONS).map(([k, v]) => `<button type="button" data-situation="${k}" aria-pressed="${k === etat.situation}">${v.nom}</button>`).join("")}</nav>
    <p>${s.texte} Voici ce que chacun ferait d'abord.</p>
    <div class="deux-avis">${plans("io", x)}${plans("ia", x)}</div>
    <p class="note">Même réseau, mêmes rêves. Seul le but change : Io compte ses hommes, Ia compte ceux d'en face. Entraîné avec ${avec.startsWith("mini") ? "mini_torch, un PyTorch miniature écrit pour ce jeu" : avec}.</p>
    <p><button type="button" class="majeur" data-faire="regarder">Les regarder se battre</button></p>
  </div>`;
  // On garde le curseur en main pendant qu'on le tire : on ne refait la page que si elle a changé.
  const tire = document.activeElement?.id === "generation";
  page.innerHTML = html;
  if (tire) $("generation").focus();
}
