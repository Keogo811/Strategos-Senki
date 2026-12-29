// La première bataille, pas à pas. Une idée à la fois, au moment où elle sert, et toujours un
// geste à faire plutôt qu'un texte à lire. Rien n'est bloqué : on peut jouer autrement, ou arrêter.
import { svgPortrait } from "./visages.js";

const $ = (id) => document.getElementById(id);
const moi = (p, code) => p.unite(`io-${code}`);
const choisie = (p, code) => p.selection.has(`io-${code}`);
const ordre = (p, code) => p.brouillons.get(`io-${code}`);
const debout = (p, code) => !moi(p, code).fuite && !moi(p, code).perdue;

/**
 * quand : la phase, et le tour. texte : deux ou trois phrases courtes ; peut lire la partie.
 * montre : des troupes (« io-h1 ») ou des boutons (« #lancer ») à faire briller. vers : un point de la carte.
 * fait : l'étape est finie quand c'est vrai. Sans `fait`, un bouton « Suivant ».
 */
export const LECONS = [
  { quand: ["deploiement"], texte: () => "Ton armée est à gauche, la mienne à droite. <b>Clique sur ta ligne du centre.</b>", montre: () => ["io-h2"], fait: (p) => choisie(p, "h2") },
  { quand: ["deploiement"], texte: () => "L'étoile, c'est toi : tu es avec ces hommes. Ta présence leur donne du courage, et <b>tous tes ordres partent d'ici</b>. Retiens-le.", montre: () => ["io-h2"] },
  { quand: ["deploiement"], texte: () => "Ils sont bien rangés. <b>Commence la bataille.</b>", montre: () => ["#lancer"], fait: (p) => p.phase !== "deploiement" },

  { quand: ["plan", 0], texte: () => "Avant le premier pas, tout le monde connaît ton plan : <b>ce tour-ci, tes ordres partent aussitôt.</b> Profites-en, ça ne durera pas." },
  { quand: ["plan", 0], texte: (p) => (choisie(p, "h2") ? "Maintenant, <b>clic droit sur le sol</b>, là où tu vois la flèche. Ils y marcheront." : "Clique sur ta ligne du centre."), montre: (p) => (choisie(p, "h2") ? [] : ["io-h2"]), vers: (p) => choisie(p, "h2") && [moi(p, "h2").x + 130, moi(p, "h2").y], fait: (p) => ordre(p, "h2")?.chemin },
  { quand: ["plan", 0], texte: (p) => (!choisie(p, "c1") ? "En bas, mes frondeurs sont seuls. <b>Choisis ta cavalerie.</b>" : p.type !== "charger" ? "Prends l'ordre <b>Charger</b>." : "Et <b>clic droit sur mes frondeurs</b>."),
    montre: (p) => (!choisie(p, "c1") ? ["io-c1"] : p.type !== "charger" ? ['#ordres [data-type="charger"]'] : ["ia-s1"]), fait: (p) => ordre(p, "c1")?.cible != null },
  { quand: ["plan", 0], texte: (p) => (!choisie(p, "h1") ? "Une troupe peut aussi décider seule, si tu l'as prévenue. <b>Choisis ta ligne de gauche.</b>" : $("panneau-consignes").hidden ? "Ouvre les <b>Consignes</b>." : "Clique sur <b>Garder le flanc</b> : attaquée de côté, elle fera face sans t'attendre."),
    montre: (p) => (!choisie(p, "h1") ? ["io-h1"] : $("panneau-consignes").hidden ? ["#ouvrir-consignes"] : ["#pretes button"]), fait: (p) => p.consignesDe(moi(p, "h1")).length > 0 },
  { quand: ["plan", 0], texte: () => "Ton plan est prêt. <b>Lance le tour</b> : tu ne pourras plus rien changer, seulement regarder.", montre: () => ["#lancer"], fait: (p) => p.phase === "film" },
  { quand: ["film", 1], texte: () => "Je joue en même temps que toi, et je n'ai pas vu tes ordres.", fait: (p) => p.phase === "plan" },

  { quand: ["plan", 1], texte: (p) => (!debout(p, "c1") ? "À partir de maintenant, un cavalier porte chaque ordre. <b>Choisis une troupe</b> et regarde." : "Ta cavalerie est loin de toi, maintenant. <b>Choisis-la</b>, et regarde le chemin du messager."),
    montre: (p) => (debout(p, "c1") ? ["io-c1"] : ["io-h1", "io-h3"]), fait: (p) => (debout(p, "c1") ? choisie(p, "c1") : p.choisies.some((u) => !u.general)) },
  { quand: ["plan", 1], texte: (p) => { const u = p.choisies.find((v) => !v.general) ?? moi(p, "h1"); return `<b>${Math.round(p.delai(u))} secondes</b> avant qu'elle reçoive un nouvel ordre. Plus une troupe est loin de toi, plus elle attend. Jusque-là, elle suit l'ancien.`; }, montre: () => [] },
  { quand: ["plan", 1], texte: () => "Voilà pourquoi un bon plan vaut mieux que dix ordres : prévois avant le premier tour, laisse des consignes, et place ton général près de l'endroit qui compte." },
  { quand: ["plan", 1], texte: (p) => (!debout(p, "c1") || moi(p, "c1").engage ? "Donne tes ordres, puis <b>lance le tour</b>." : ordre(p, "c1")?.cible ? "Bien vu : <b>par-derrière</b>, on fait bien plus peur que de face. Lance le tour."
    : !choisie(p, "c1") ? "Ta cavalerie est derrière mes lignes : personne ne la regarde. <b>Choisis-la.</b>" : p.type !== "charger" ? "Ta cavalerie est derrière mes lignes : personne ne la regarde. Prends l'ordre <b>Charger</b>." : "Et <b>clic droit sur ma ligne</b> la plus proche."),
    montre: (p) => (!debout(p, "c1") || moi(p, "c1").engage || ordre(p, "c1")?.cible ? ["#lancer"] : !choisie(p, "c1") ? ["io-c1"] : p.type !== "charger" ? ['#ordres [data-type="charger"]'] : ["ia-h3"]), fait: (p) => p.phase === "film" },
  { quand: ["film", 2], texte: (p) => (p.film.messages?.length ? "Ton cavalier galope. Quand il arrive, la troupe obéit, pas avant." : "Tes troupes suivent leurs anciens ordres."), fait: (p) => p.phase === "plan" },

  { quand: ["plan", 2], texte: () => "Regarde les barres sous les enseignes : c'est le <b>courage</b>. Une troupe ne se bat pas jusqu'au dernier homme. Elle prend peur, elle fuit, et c'est là qu'on meurt le plus." },
  { quand: ["plan", 2], texte: () => "Tu sais l'essentiel. Finis cette bataille <b>sans moi</b> : je vais jouer pour de bon.", bouton: "À moi de jouer" },
];

export class Ecole {
  /** `finir` est appelé quand la leçon est terminée ou arrêtée. */
  constructor(partie, { maitre, finir }) {
    this.partie = partie; this.i = 0; this.maitre = maitre; this.finir = finir; this.cle = ""; this.vus = [];
    const b = $("ecole");
    b.querySelector(".visage").innerHTML = svgPortrait(maitre.toLowerCase());
    b.querySelector(".suite").onclick = () => this.suivante();
    b.querySelector(".arreter").onclick = () => this.arreter();
    b.hidden = false;
  }

  get lecon() { return LECONS[this.i]; }
  /** Est-ce le moment de cette étape ? Sinon elle attend, ou elle est dépassée. */
  moment({ quand: [phase, tour] }) {
    const p = this.partie, rang = (ph, t) => (ph === "deploiement" ? -1 : t * 2 + (ph === "film" ? -1 : 0)); // plan 0 : 0, film 1 : 1, plan 1 : 2…
    return Math.sign(rang(p.phase, p.etat.tour) - rang(phase, tour));
  }

  suivante() { this.i++; this.cle = ""; if (this.i >= LECONS.length) this.arreter(); else this.mettreAJour(); }

  /** `sue` : la leçon compte comme apprise. Quitter la bataille au milieu ne compte pas. */
  arreter(sue = true) {
    if (!this.partie) return;
    $("ecole").hidden = true; this.briller([]);
    this.partie.montres = null; this.partie = null;
    if (sue) this.finir();
  }

  /** À chaque image : la bonne étape, son texte, et ce qui doit briller. */
  mettreAJour() {
    const p = this.partie;
    if (!p) return;
    if (p.etat.fin && p.phase === "plan") return this.arreter();
    // Une étape faite, ou dont le moment est passé, laisse la place à la suivante.
    while (this.lecon && (this.moment(this.lecon) > 0 || (this.moment(this.lecon) === 0 && this.lecon.fait?.(p)))) { this.i++; this.cle = ""; }
    if (!this.lecon) return this.arreter();
    const l = this.lecon, b = $("ecole"), tot = this.moment(l) < 0;
    b.hidden = tot;
    if (tot) { this.briller([]); p.montres = null; return; }
    const texte = l.texte(p), cles = l.montre?.(p) ?? [];
    if (this.cle !== this.i + texte) {
      this.cle = this.i + texte;
      b.querySelector("p").innerHTML = texte;
      const s = b.querySelector(".suite"); s.hidden = Boolean(l.fait); s.textContent = l.bouton ?? "Suivant";
      b.querySelector(".pas").innerHTML = LECONS.map((_, k) => `<i${k <= this.i ? ' class="vu"' : ""}></i>`).join("");
      b.classList.remove("neuf"); void b.offsetWidth; b.classList.add("neuf");
    }
    this.briller(cles.filter((c) => c[0] === "#"));
    p.montres = { troupes: cles.filter((c) => c[0] !== "#"), vers: l.vers?.(p) || null };
  }

  briller(selecteurs) {
    const cibles = selecteurs.map((s) => document.querySelector(s)).filter(Boolean);
    for (const e of this.vus) if (!cibles.includes(e)) e.classList.remove("montre");
    for (const e of cibles) e.classList.add("montre");
    this.vus = cibles;
  }
}

/** Sur la carte : un anneau qui bat autour de ce qu'il faut toucher. */
export function dessinerMontres(ctx, vue, montres, places, maintenant) {
  if (!montres) return;
  const k = (maintenant / 1100) % 1, anneau = (x, y, r) => {
    for (const [dk, l] of [[0, 4], [0.5, 4]]) { const f = (k + dk) % 1; ctx.globalAlpha = 1 - f; ctx.strokeStyle = "#17100d"; ctx.lineWidth = l + 4; ctx.beginPath(); ctx.arc(x, y, r + f * 24, 0, 7); ctx.stroke(); ctx.strokeStyle = "#fff4d6"; ctx.lineWidth = l; ctx.stroke(); }
    ctx.globalAlpha = 1;
  };
  ctx.save();
  for (const id of montres.troupes) { const p = places.get(id); if (p) anneau(p.x, p.y, 21); }
  if (montres.vers) {
    const [x, y] = vue.versEcran(...montres.vers), b = Math.abs(Math.sin(maintenant / 260)) * 10;
    anneau(x, y, 9);
    ctx.fillStyle = "#fff4d6"; ctx.strokeStyle = "#17100d"; ctx.lineWidth = 4; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(x, y - 6 - b); ctx.lineTo(x - 11, y - 26 - b); ctx.lineTo(x - 4, y - 26 - b); ctx.lineTo(x - 4, y - 46 - b); ctx.lineTo(x + 4, y - 46 - b); ctx.lineTo(x + 4, y - 26 - b); ctx.lineTo(x + 11, y - 26 - b); ctx.closePath(); ctx.stroke(); ctx.fill();
  }
  ctx.restore();
}
