// Le poste de commandement : tout ce qui est écrit autour de la carte. Lit la partie, ne la change pas.
import { fiche as caracteristiques } from "../moteur/unites.js";
import { JOUR } from "../moteur/bataille.js";
import { butDe, verdict } from "./verdict.js";
import { versLeLivre } from "./livres.js";
import { mur, MUNITIONS } from "../moteur/combat.js";
import { experienceGagnee, MATERIELS, NIVEAUX, niveauDe } from "../moteur/qualite.js";
import { NATIONS } from "../armees/index.js";
import { GENERAUX } from "../generaux/index.js";
import { svgPortrait } from "./visages.js";
import { CAMPS } from "./dessin-unites.js";
import { mettreAJourChantier } from "./chantier.js";
import { estimer } from "./realiste.js";
import { METEOS } from "../moteur/meteo.js";
import { consignesOuvertes, mettreAJourConsignes, phrase } from "./consignes.js";
import { EMBLEMES, svgEmbleme } from "./emblemes.js";
import { svgIcone } from "./icones.js";
import { reglages } from "./reglages.js";
import { BON, combien, COURAGE, hommes, ORDRES, RANGS, SOUFFLE, resume, teinte } from "./textes.js";

const $ = (id) => document.getElementById(id);
const ecrire = (el, texte) => { if (el.textContent !== texte) el.textContent = texte; };
const style = (el, cle, v) => { if (el.style.getPropertyValue(cle) !== v) el.style.setProperty(cle, v); };

export function construire(partie, noms, { choisir, ordonner, montrer, centrer, consigner, commander, conseiller }) {
  const c = CAMPS[partie.camp];
  for (const [k, v] of [["--couleur-camp", c.plaque], ["--plaque", c.plaque], ["--sombre", c.cimier], ["--bord", c.casque]]) document.documentElement.style.setProperty(k, v);
  $("titre-armee").textContent = `${noms[partie.camp]}, ${(partie.etat.places[partie.camp].nom ?? "").replace(/^L(?=[ea]s? |')/, "l") || NATIONS[partie.etat.nations[partie.camp]].nom}`;
  $("troupes").style.setProperty("--nombre", partie.etat.unites.filter((u) => partie.mienne(u)).length);
  $("troupes").replaceChildren(...partie.etat.unites.filter((u) => partie.mienne(u)).map((u) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.className = `troupe ${u.type}`;
    b.dataset.id = u.id;
    b.innerHTML = `<span class="jauge"><i></i></span><span class="blason">${u.modele in EMBLEMES ? svgEmbleme(u.modele) : svgIcone(u.type)}</span><span><b></b><span class="mot"></span></span><span class="prevues" title="Consignes données d'avance"></span><span class="consigne vide"></span>`;
    b.querySelector("b").textContent = u.nom;
    b.title = `${NIVEAUX[u.niveau].nom}, matériel ${MATERIELS[u.materiel].nom.toLowerCase()}`;
    if (u.niveau !== 1) b.querySelector(".blason").insertAdjacentHTML("beforeend", `<em class="galons${u.niveau ? "" : " neuf"}">${"<i></i>".repeat(Math.max(1, u.niveau - 1))}</em>`);
    b.addEventListener("click", (e) => { b.blur(); choisir(u, e.shiftKey); });
    b.addEventListener("dblclick", () => centrer(u.x, u.y));
    li.append(b);
    return li;
  }));
  const cle = partie.generaux?.io, conseil = $("demander");
  conseil.innerHTML = cle ? `<i>${svgPortrait(cle)}</i><span>Que ferait ${GENERAUX[cle].nom} ?</span>` : "";
  conseil.onclick = () => { conseil.blur(); conseiller(); };
  $("commander").onclick = () => { $("commander").blur(); commander(); };
  $("ordres").replaceChildren(...Object.entries(ORDRES).map(([type, o], i) => {
    const b = document.createElement("button");
    b.dataset.type = type;
    b.style.setProperty("--couleur-ordre", o.couleur);
    b.innerHTML = `<kbd>${i + 1}</kbd><span class="rond">${svgIcone(type)}</span><b>${o.nom}</b><small>${o.resume}</small>`;
    b.addEventListener("click", () => { b.blur(); ordonner(type); });
    for (const [evt, t] of [["pointerenter", type], ["focus", type], ["pointerleave", null], ["blur", null]]) b.addEventListener(evt, () => montrer(t));
    return b;
  }));
  const b = document.createElement("button");
  b.id = "ouvrir-consignes";
  b.innerHTML = `<kbd>6</kbd><span class="rond">${svgIcone("consignes")}</span><b>Consignes</b><small>si… alors…</small>`;
  b.addEventListener("click", () => { b.blur(); consigner(); });
  $("ordres").append(b);
}

export function montrerOrdre(type) {
  const f = $("fiche-ordre");
  f.hidden = !type;
  if (!type) return;
  const o = ORDRES[type];
  f.style.setProperty("--couleur-ordre", o.couleur);
  f.querySelector("h3").textContent = `${o.nom} : ${o.resume}`;
  f.querySelector(".effet").textContent = o.effet;
  f.querySelector(".pour").innerHTML = `<b>Pour</b> ${o.pour}`;
  f.querySelector(".prix").innerHTML = `<b>Mais</b> ${o.prix}`;
}

/** Le rappel des consignes dans la fiche : un clic ouvre le panneau. */
function consignes(partie) {
  const b = $("consignes"), choisies = partie.choisies.filter((u) => !u.fuite);
  b.hidden = partie.phase === "film" || !choisies.length || Boolean(partie.etat.fin);
  if (b.hidden) return;
  const listes = choisies.map((u) => partie.consignesDe(u)), pareilles = listes.every((l) => JSON.stringify(l) === JSON.stringify(listes[0]));
  const texte = !pareilles ? "Différentes selon la troupe." : listes[0].length ? listes[0].map((c) => `${phrase(c)}${c.faite ? " (déjà fait)" : ""}.`).join("\n") : "Rien de prévu. Clique pour préparer sa réaction.";
  ecrire(b.querySelector("span"), texte);
}

/** Le général : où il est, ce que ça change, et le bouton pour le déplacer avant la bataille. */
function general(partie, noms) {
  const b = $("commander"), [u] = partie.choisies, moi = noms[partie.camp];
  b.hidden = partie.choisies.length !== 1 || partie.phase === "film" || (partie.phase === "plan" && !u.general);
  if (b.hidden) return;
  b.disabled = u.general || partie.phase !== "deploiement";
  ecrire(b.querySelector("b"), u.general ? `${moi} commande d'ici` : `Mettre ${moi} avec cette troupe`);
  ecrire(b.querySelector("span"), u.general ? "Elle garde courage bien plus longtemps et se reforme vite. Les ordres partent d'ici. Si le général meurt, toute l'armée le paie." : "Elle tiendra bien mieux. Mais les ordres partiront d'ici, et un général peut mourir.");
}

function troupes(partie, poses) {
  for (const b of $("troupes").querySelectorAll(".troupe")) {
    const u = poses.find((v) => v.id === b.dataset.id);
    const r = u.attendu ? { texte: "pas encore là", valeur: 0 } : u.perdue ? { texte: u.aneantie ? "anéantie" : "a quitté la bataille", valeur: 0 } : resume(u);
    b.classList.toggle("fuite", Boolean(u.fuite));
    b.classList.toggle("perdue", Boolean(u.perdue));
    const choisie = String(partie.selection.has(u.id));
    if (b.getAttribute("aria-pressed") !== choisie) {
      b.setAttribute("aria-pressed", choisie);
      if (choisie === "true") requestAnimationFrame(() => b.scrollIntoView({ block: "nearest" }));
    }
    ecrire(b.querySelector(".mot"), r.texte);
    b.classList.toggle("chef", Boolean(u.general));
    style(b, "--teinte", teinte(r.valeur));
    style(b, "--valeur", `${Math.round((u.fuite || u.perdue ? 0 : u.moral) * 100)}%`);
    const o = !u.fuite && !u.perdue && partie.phase === "plan" ? partie.ordreDe(partie.unite(u.id)) : null;
    const c = b.querySelector(".consigne"), type = o?.type ?? "";
    if (c.dataset.type !== type) {
      c.dataset.type = type;
      c.innerHTML = type ? svgIcone(type) : "";
      c.className = `consigne${type ? "" : " vide"}`;
      c.title = type ? ORDRES[type].nom : "Sans ordre";
      if (type) c.style.setProperty("--couleur-ordre", ORDRES[type].couleur);
    }
    c.hidden = partie.phase !== "plan" || u.fuite || u.perdue;
    const prevues = partie.consignesDe(partie.unite(u.id)).filter((x) => !x.faite).length, p = b.querySelector(".prevues");
    if (p.dataset.n !== String(prevues)) { p.dataset.n = prevues; p.innerHTML = "<i></i>".repeat(prevues); }
    p.hidden = partie.phase === "film" || u.fuite || u.perdue;
  }
}

function fiche(partie, poses) {
  const choisies = poses.filter((u) => partie.selection.has(u.id) && !u.perdue), f = $("fiche");
  f.hidden = !choisies.length;
  if (!choisies.length) return;
  const moyenne = (cle) => choisies.reduce((s, u) => s + u[cle], 0) / choisies.length;
  const somme = (cle) => choisies.reduce((s, u) => s + u[cle], 0);
  const seul = choisies.length === 1 ? choisies[0] : null;
  ecrire(f.querySelector("h3"), seul ? seul.nom : `${choisies.length} troupes`);
  f.title = seul ? caracteristiques(seul).quoi ?? "" : "";
  const tir = seul && caracteristiques(seul).tir;
  const munitions = !tir ? "" : `, ${seul.coups ? `${seul.coups} volée${seul.coups > 1 ? "s" : ""} de ${MUNITIONS[tir.arme]}` : `plus de ${MUNITIONS[tir.arme]}`}`;
  const osier = seul && mur(seul) ? ", derrière le mur d'osier" : "";
  if (partie.realiste) ecrire(f.querySelector(".effectif"), `${estimer(somme("effectif") * (partie.etat.echelle ?? 1))}${seul?.rapporte ? `, d'après un cavalier parti il y a ${seul.rapporte} secondes` : ""}`);
  else ecrire(f.querySelector(".effectif"), `${seul ? combien(seul.effectif, caracteristiques(seul), partie.etat.echelle) : `${hommes(somme("effectif"), partie.etat.echelle)} hommes`} sur ${hommes(seul ? Math.ceil(seul.initial / caracteristiques(seul).groupe) : somme("initial"), partie.etat.echelle)}${munitions}${osier}`);
  const q = f.querySelector(".qualite");
  q.hidden = !seul;
  if (seul) ecrire(q, `${NIVEAUX[seul.niveau].nom}, matériel ${MATERIELS[seul.materiel].nom.toLowerCase()}${seul.rangs !== caracteristiques(seul).rangs ? `, ${seul.rangs} rangs` : ""}`);
  const delais = choisies.map((u) => partie.delai(partie.unite(u.id))), pire = Math.max(...delais);
  const m = f.querySelector(".messager");
  m.hidden = partie.phase !== "plan" || seul?.fuite;
  ecrire(m, partie.etat.tour === 0 ? "Plan de bataille : l'ordre est déjà connu." : seul?.engage ? "Au corps à corps : elle ne peut plus que tenir ou reculer." : `Ton messager arrive en ${Math.round(pire)} secondes.`);
  const souffle = 1 - moyenne("fatigue");
  const lignes = [[moyenne("moral"), COURAGE], [moyenne("cohesion"), RANGS], [souffle, SOUFFLE]];
  f.querySelectorAll("dd").forEach((dd, i) => {
    const [v, dire] = lignes[i];
    style(dd, "--teinte", teinte(v)); style(dd, "--valeur", `${Math.round(v * 100)}%`);
    ecrire(dd.querySelector("span"), dire(v));
  });
}

/** Une seule phrase : quoi faire maintenant. */
function conseil(partie) {
  const n = partie.selection.size;
  if (partie.etat.fin && partie.phase === "plan") return "";
  if (partie.phase === "deploiement") return partie.chantier?.type ? "" : n ? "<b>Clic droit</b> : placer ici. <b>Clic droit glissé</b> : aligner. <b>G</b> : y mettre le général." : `<b>Ton but</b> : ${butDe(partie.etat, partie.camp, partie.bataille)}. Place ton armée : <b>clique</b> sur une troupe, ou entoure-en plusieurs.`;
  if (partie.phase === "film") return "";
  const reste = Math.round(((partie.etat.jour ?? JOUR) - partie.etat.temps) / 60);
  if (!n && reste <= 24) return `<b>Le jour baisse.</b> Il reste ${reste} minutes avant la nuit.`;
  if (!n) {
    const libres = partie.etat.unites.filter((u) => partie.mienne(u) && !u.fuite && !u.perdue && !partie.ordreDe(u)).length;
    if (partie.realiste && partie.etat.tour === 1) return "<b>Ce qui est pâle, tu ne le vois pas.</b> Un cavalier te l'a raconté, et il a mis du temps à venir.";
    return libres ? `<b>${libres} troupe${libres > 1 ? "s" : ""} sans ordre.</b> Clique sur une troupe pour la commander.` : "Tous tes ordres sont donnés. <b>Lance le tour.</b>";
  }
  if (partie.type === "charger") return "<b>Clic droit sur un ennemi</b> pour l'attaquer.";
  if (partie.type === "harceler") return "<b>Clic droit sur un ennemi</b> pour le harceler de loin.";
  if (partie.type === "tenir") return "La troupe tient sa position.";
  // Tant qu'on n'a rien tracé, on rappelle ce que coûte un ordre tardif.
  const attente = Math.round(Math.max(0, ...partie.choisies.map((u) => partie.delai(u))));
  return `<b>Clic droit</b> : y aller. <b>Clic droit glissé</b> : dessiner le chemin.${attente ? ` L'ordre arrivera en <b>${attente} s</b>.` : ""}`;
}

function nouvelles(partie, noms, centrer) {
  const { film, etat, phase, camp } = partie, boite = $("nouvelles");
  const faits = !film || phase === "deploiement" ? [] : film.nouvelles.filter((e) => e.type !== "choc" && e.type !== "assaut" && (phase === "plan" || e.t <= film.t));
  const rapports = phase === "plan" ? etat.rapports.filter((r) => r.camp === camp) : [];
  const liste = phase === "film" ? faits.slice(-5) : faits;
  const total = liste.length + rapports.length;
  boite.hidden = !total;
  const deplie = reglages.nouvelles;
  if (boite.dataset.deplie !== String(deplie)) { boite.dataset.deplie = deplie; $("replier-nouvelles").setAttribute("aria-expanded", String(deplie)); $("replier-nouvelles").querySelector("i").innerHTML = svgIcone("replier_liste"); }
  ecrire(boite.querySelector("h2"), `${film?.titre ?? `Tour ${etat.tour}`}${deplie ? "" : `, ${total} nouvelle${total > 1 ? "s" : ""}`}`);
  const cle = `${etat.tour}|${phase}|${rapports.length}|${liste.length}|${liste[0]?.t}|${liste.at(-1)?.t}`;
  if (boite.dataset.cle === cle) return;
  boite.dataset.cle = cle;
  boite.querySelector("ol").replaceChildren(
    ...rapports.map((r) => {
      const li = document.createElement("li");
      li.innerHTML = '<div class="rapport"><span class="pastille">!</span><span></span></div>';
      li.querySelector("span:last-child").textContent = `Ordre ignoré. ${r.texte}`;
      return li;
    }),
    ...liste.map((e) => {
      const li = document.createElement("li"), b = document.createElement("button");
      if (BON.has(e.type) === (e.camp === camp)) b.className = "bon";
      b.innerHTML = `<span class="pastille">${svgIcone(e.type === "javelots" ? "harceler" : e.type)}</span><span></span>`;
      b.lastChild.textContent = `${noms[e.camp]} : ${e.texte.charAt(0).toLowerCase()}${e.texte.slice(1)}.`;
      b.title = "Montrer sur la carte";
      b.addEventListener("click", () => { b.blur(); centrer(e.x, e.y); });
      li.append(b);
      return li;
    }),
  );
  if (phase === "film") boite.scrollTop = boite.scrollHeight;
}

function fin(partie, noms) {
  const { etat, phase } = partie, montrer = Boolean(etat.fin) && phase === "plan";
  $("fin").hidden = !montrer;
  if (!montrer) return false;
  const pertes = (c) => etat.unites.filter((u) => u.camp === c).reduce((s, u) => s + u.initial - u.effectif, 0);
  const autre = partie.camp === "io" ? "ia" : "io";
  const dit = verdict(etat.fin, partie.camp, noms, { siege: etat.siege, tenir: etat.tenir, bataille: partie.bataille, spectateur: partie.spectateur });
  ecrire($("fin").querySelector("h2"), dit.titre);
  $("fin").querySelector(".raison").hidden = !dit.raison; ecrire($("fin").querySelector(".raison"), dit.raison);
  const v = $("fin").querySelector(".vrai"), b = partie.bataille;
  v.hidden = !b;
  if (b) { ecrire(v.querySelector("h3"), b.uchronie ? "Ce que raconte le livre" : "Ce qui s'est vraiment passé"); v.querySelector(".livre").innerHTML = b.uchronie ? versLeLivre(b.uchronie.lien, `Lire ${b.uchronie.livre}`) : ""; ecrire(v.querySelector(".recit"), b.recit); ecrire(v.querySelector(".lecon"), b.lecon); ecrire(v.querySelector(".source"), b.source); }
  ecrire($("fin").querySelector(".bilan"), partie.spectateur ? `En ${etat.fin.tour} tour${etat.fin.tour > 1 ? "s" : ""}, ${noms.io} a perdu ${hommes(pertes("io"), etat.echelle)} hommes, et ${noms.ia} ${hommes(pertes("ia"), etat.echelle)}.` : `En ${etat.fin.tour} tour${etat.fin.tour > 1 ? "s" : ""}, tu as perdu ${hommes(pertes(partie.camp), etat.echelle)} hommes, et ${noms[autre]} ${hommes(pertes(autre), etat.echelle)}.`);
  if ($("bilan-troupes").dataset.cle !== String(etat.grain)) { $("bilan-troupes").dataset.cle = etat.grain; bilanTroupes(partie); }
  montrerLecon(partie);
  return true;
}

/** La leçon : le fait, la cause, l'essai, l'histoire. Deux boutons pour voir de ses yeux. */
function montrerLecon(partie) {
  const b = $("lecon"), l = partie.lecon;
  b.hidden = !l;
  const cle = !l ? "" : l === "attente" ? "attente" : `${l.tour}|${l.cause}`;
  if (b.dataset.cle === cle) return;
  b.dataset.cle = cle;
  if (!l) return;
  if (l === "attente") { b.innerHTML = "<h3>La leçon</h3><p>On rejoue le tour décisif, encore et encore…</p>"; return; }
  const e = l.essai, qui = l.mienne ? "Ta" : "Sa", phrase = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const essai = !e ? "" : e.net
    ? `${phrase(e.texte)} : rejoué ${e.fois} fois avec cet ordre, c'était mieux ${e.mieuxQue} fois. C'est l'idée qui changeait le plus, sur ${e.essayes} essayées.`
    : `On a rejoué ce tour ${e.fois} fois avec ${e.essayes} autres ordres. Aucun ne changeait vraiment les choses. ${l.mienne ? "Ce n'est pas là que tu as perdu : c'est avant, dans le plan." : "Ta position était déjà gagnante."}`;
  b.innerHTML = `<h3>La leçon : ${l.titre.toLowerCase()}</h3>
    <dl><div><dt>Le fait</dt><dd>${l.fait}</dd></div>
    <div><dt>La cause</dt><dd>${l.regle}${l.oisives.length ? ` ${qui} réserve n'a presque pas combattu : ${l.oisives.slice(0, 3).join(", ")}.` : ""}</dd></div>
    <div><dt>L'essai</dt><dd>${essai}</dd></div>
    <div><dt>L'histoire</dt><dd>${l.histoire} <i>${l.source}</i></dd></div></dl>
    <p class="voir"><button type="button" data-voir="vrai">Revoir ce tour</button>${e?.net ? '<button type="button" data-voir="essai">Voir l\'autre choix</button>' : ""}</p>`;
}

/** Ce que chaque troupe a fait et appris. Servira à la campagne ; ici, c'est un hommage. */
function bilanTroupes(partie) {
  const l = partie.etat.unites.filter((u) => partie.mienne(u)).map((u) => ({ u, gain: experienceGagnee(u) })).sort((a, b) => b.gain.total - a.gain.total);
  const minutes = (s) => (s >= 60 ? `${Math.round(s / 60)} min` : s ? "moins d'1 min" : "—");
  $("bilan-troupes").innerHTML = `<h3>Tes troupes</h3><table><thead><tr><th></th><th>Restent</th><th>Ennemis tués</th><th>Au combat</th><th>Sous pression</th><th>Expérience</th></tr></thead><tbody>${l.map(({ u, gain }, i) => {
    const monte = niveauDe(u.experience + gain.total) > u.niveau;
    return `<tr class="${i < 3 && gain.total ? "cite" : ""}"><td><i>${u.modele in EMBLEMES ? svgEmbleme(u.modele) : ""}</i>${u.nom}</td><td>${hommes(Math.ceil(u.effectif / caracteristiques(u).groupe), partie.etat.echelle)} / ${hommes(Math.ceil(u.initial / caracteristiques(u).groupe), partie.etat.echelle)}</td><td>${hommes(u.faits.tues, partie.etat.echelle)}</td><td>${minutes(u.faits.combat)}</td><td>${minutes(u.faits.tenu)}</td><td>+${gain.total}${monte ? ` <b>${NIVEAUX[niveauDe(u.experience + gain.total)].nom}</b>` : ""}</td></tr>`;
  }).join("")}</tbody></table>`;
}

function anecdote(partie) {
  const a = partie.phase === "film" ? null : partie.anecdote, b = $("histoire");
  b.hidden = !a;
  if (!a || b.dataset.titre === a.titre) return;
  b.dataset.titre = a.titre;
  b.querySelector("h2").textContent = a.titre;
  b.querySelector(".recit").textContent = a.texte;
  b.querySelector(".source").textContent = a.source;
}

/** Un moment d'histoire : ce qui s'est passé ce jour-là, et qui le raconte. */
function instant(partie, noms) {
  const m = partie.phase === "film" ? partie.instant : null, b = $("instant");
  b.hidden = !m;
  if (!m || b.dataset.titre === m.titre) return;
  b.dataset.titre = m.titre;
  b.style.setProperty("--qui", CAMPS[m.camp].plaque);
  b.innerHTML = `<h2>${m.titre}</h2><p>${m.texte}</p><footer>${m.source}</footer>`;
}

/** Le temps qu'il fait, s'il change quelque chose. */
function temps(partie) {
  const m = METEOS[partie.etat.meteo?.cle], b = $("meteo");
  b.hidden = !m || m === METEOS.clair;
  if (b.hidden) return;
  const pour = partie.etat.meteo.pour;
  ecrire(b, `${m.nom}${pour ? (pour === partie.camp ? ", dans ton dos" : ", dans tes yeux") : ""}`); b.title = m.texte;
}

export function mettreAJour(partie, noms, poses, { vue, sons, centrer }) {
  const { phase, etat, film } = partie, plan = phase === "plan", enFilm = phase === "film";
  const finie = fin(partie, noms), enCampagne = Boolean(partie.bataille?.campagne);
  ecrire($("recommencer"), enCampagne ? "Reprendre la campagne" : "Revenir au menu");
  ecrire($("quitter"), enCampagne ? "Revenir à la campagne" : "Revenir à l'accueil");
  troupes(partie, poses);
  fiche(partie, poses);
  general(partie, noms);
  consignes(partie);
  mettreAJourConsignes(partie);
  nouvelles(partie, noms, centrer);
  anecdote(partie);
  instant(partie, noms);
  temps(partie);
  mettreAJourChantier(partie);
  const c = conseil(partie);
  $("conseil").hidden = !c || partie.spectateur || consignesOuvertes() || Boolean(partie.ecole?.partie);
  if ($("conseil").dataset.texte !== c) { $("conseil").dataset.texte = c; $("conseil").innerHTML = c; }
  $("ordres").hidden = !plan || finie || partie.spectateur;
  if (!plan) $("fiche-ordre").hidden = true;
  for (const b of $("ordres").children) b.setAttribute("aria-pressed", String(b.dataset.type ? b.dataset.type === partie.type : consignesOuvertes()));
  $("film").hidden = !enFilm;
  $("lancer").hidden = enFilm || finie || (partie.spectateur && partie.auto);
  $("lancer").disabled = partie.enAttente;
  ecrire($("lancer"), partie.enAttente ? `${noms[partie.camp === "io" ? "ia" : "io"]} réfléchit…` : partie.spectateur ? "Tour suivant" : plan ? `Lancer le tour ${etat.tour + 1}` : "Commencer la bataille");
  $("revoir").hidden = !plan || !film;
  $("demander").hidden = partie.spectateur || !plan || finie || !partie.generaux?.io;
  $("demander").disabled = Boolean(partie.conseil);
  if (enFilm) {
    ecrire($("pause"), partie.pause ? "Reprendre" : "Pause");
    ecrire($("vitesse"), `Vitesse × ${partie.rythme}`);
    $("moment").value = film.t / partie.dureeFilm;
  }
  $("boussole").firstElementChild.style.transform = `rotate(${vue.angle + etat.relief.nord}rad)`;
  if ($("enseignes").dataset.etat !== reglages.enseignes) { $("enseignes").dataset.etat = reglages.enseignes; $("enseignes").innerHTML = svgIcone("rallie"); }
  const m = String(reglages.musique);
  if ($("musique").dataset.etat !== m) { $("musique").dataset.etat = m; $("musique").innerHTML = svgIcone("musique"); }
  const son = sons.muet ? "muet" : "son";
  if ($("son").dataset.etat !== son) { $("son").dataset.etat = son; $("son").innerHTML = svgIcone(son); }
}
