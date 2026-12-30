// La leçon après la bataille. Quatre temps : le fait, la cause, l'essai, l'histoire.
// Pas d'opinion : on cherche le tour où tout a basculé, puis on le rejoue avec un autre ordre,
// plusieurs fois, avant d'affirmer quoi que ce soit.
import { angleCourt, distance } from "../moteur/geometrie.js";
import { copierOrdre, jouerTour, photographier } from "../moteur/bataille.js";
import { sujet } from "../moteur/combat.js";
import { fiche } from "../moteur/unites.js";
import { evaluer } from "./regles.js";

export const ESSAIS = 8; // nombre de fois où l'on rejoue chaque idée
const vaillante = (u) => !u.fuite && !u.perdue;
const minuscule = (t) => t.charAt(0).toLowerCase() + t.slice(1);

/** Ce que chaque cause veut dire, et la vraie bataille qui lui ressemble. */
export const CAUSES = {
  flanc: { titre: "Un flanc ouvert", regle: "Un bouclier ne couvre que devant. Une ligne prise de côté ne peut ni reculer ni se tourner.",
    histoire: "À Délion, en 424, l'aile victorieuse d'Athènes voit surgir deux escadrons sur son côté. Elle s'enfuit sans avoir été vaincue de face.", source: "Thucydide, 4.96" },
  poche: { titre: "Une poche sans issue", regle: "Une troupe entourée ne peut ni reculer, ni être relevée, ni fuir. Garde toujours un chemin derrière toi, et une réserve pour le rouvrir.",
    histoire: "À Cannes, en 216, les Romains entrent dans un centre qui cède. Quand la cavalerie d'Hannibal ferme l'arrière, il n'y a plus de sortie : la plupart meurent sur place.", source: "Polybe, 3.115-117" },
  seul: { titre: "Trop seule contre plusieurs", regle: "Deux troupes contre une ne tuent pas deux fois plus. Elles font peur deux fois plus vite.",
    histoire: "À Leuctres, en 371, Épaminondas met tout son poids contre une seule partie de la ligne spartiate. Le reste n'a pas le temps de venir.", source: "Xénophon, Helléniques, 6.4.12" },
  fatigue: { titre: "Des hommes à bout de souffle", regle: "Courir trop tôt, monter, traverser l'eau : tout se paie au moment du choc.",
    histoire: "À la Trébie, en 218, Hannibal fait traverser aux Romains une rivière glacée, à jeun. Ils arrivent en ligne, mais déjà vaincus par le froid.", source: "Polybe, 3.71-74" },
  reserve: { titre: "Une réserve qui regarde", regle: "Une troupe qui n'a pas combattu ne sert à rien le soir. La réserve gagne les batailles, à condition d'arriver.",
    histoire: "À Pharsale, en 48, César garde six cohortes cachées derrière sa ligne. Quand la cavalerie de Pompée charge, elles se lèvent et retournent la bataille.", source: "César, Guerre civile, 3.89 et 3.93" },
  brisee: { titre: "Une charge contre des lances", regle: "Un cheval refuse de se jeter sur une ligne en ordre. On charge un flanc, un dos, ou des hommes déjà en désordre.",
    histoire: "À Platées, en 479, la cavalerie perse harcèle les Mégariens pendant des heures. Mais quand elle s'approche trop de la ligne, elle perd son chef et recule.", source: "Hérodote, 9.20-23" },
  pente: { titre: "Se battre en montant", regle: "Celui d'en haut frappe plus fort et se fatigue moins. Prendre une hauteur, c'est bien. L'attaquer de face, c'est cher.",
    histoire: "À Délion, Pagondas range ses hommes derrière une crête et ne se montre qu'au dernier moment. Les Athéniens doivent venir à sa rencontre en montée.", source: "Thucydide, 4.93 et 4.96" },
  camp: { titre: "Un camp sans gardien", regle: "Un camp pris ne tue personne ce jour-là. Il ronge l'armée au tour suivant.",
    histoire: "À Coronée, en 394, on couronne déjà Agésilas quand on lui apprend que les Thébains sont dans ses bagages. Il doit se retourner et tout recommencer.", source: "Xénophon, Helléniques, 4.3.18" },
  general: { titre: "Un général trop près du bronze", regle: "Quand le chef recule, tout le monde le voit, et ses ordres n'arrivent plus.",
    histoire: "À Platées, les Perses tiennent tant que Mardonios est vivant, sur son cheval blanc. Quand il tombe, ils cèdent.", source: "Hérodote, 9.63" },
  tir: { titre: "Rester sous les flèches", regle: "Les flèches tuent peu. Elles défont les rangs. Il faut s'abriter ou traverser vite, jamais attendre.",
    histoire: "À Marathon, en 490, les Athéniens traversent la zone des archers en courant. Les Perses les croient fous.", source: "Hérodote, 6.112" },
  usure: { titre: "Un combat de face, sans appui", regle: "De face, à forces égales, c'est le courage qui décide, et un peu la chance. Un bon général évite cette question.",
    histoire: "Végèce conseille de ne livrer bataille que si l'occasion est belle, ou si l'on n'a plus le choix.", source: "Végèce, 3.26" },
};

/** Les tours où la balance a le plus penché contre `camp`, du plus lourd au plus léger. */
export const tournants = (journal, camp) => journal
  .map((e, i) => ({ i, chute: evaluer(e.avant, camp, false) - evaluer(e.apres, camp, false) }))
  .sort((a, b) => b.chute - a.chute);

/** Pourquoi cette troupe a-t-elle cédé ? On lit les faits du tour, dans l'ordre d'importance. */
function causeDe(u, entree, apres) {
  const faits = entree.evenements.filter((e) => e.id === u.id), avant = entree.avant.unites;
  const contre = avant.filter((v) => v.camp !== u.camp && vaillante(v) && distance(u, v) < 130);
  if (faits.some((e) => e.type === "poche")) return "poche";
  if (faits.some((e) => e.type === "brisee")) return "brisee";
  if (faits.some((e) => e.type === "flanc") || /prise (de flanc|à revers)/.test(faits.find((e) => e.type === "fuite")?.texte ?? "")) return "flanc";
  if (u.fatigue > 0.6 || apres.fatigue > 0.75) return "fatigue";
  const h = entree.avant.relief, ennemi = contre.sort((a, b) => distance(u, a) - distance(u, b))[0];
  if (h && ennemi && h.altitude(ennemi.x, ennemi.y) - h.altitude(u.x, u.y) > 4) return "pente";
  if (contre.length >= 2 && !avant.some((v) => v !== u && v.camp === u.camp && vaillante(v) && distance(u, v) < 90)) return "seul";
  if (entree.lancers.filter((l) => l.vers === u.id && l.arme !== "javelots").length >= 6) return "tir";
  return "usure";
}

/** Les idées à essayer pour cette troupe, à ce moment-là. */
function idees(entree, u, cause) {
  const avant = entree.avant, amis = avant.unites.filter((v) => v.camp === u.camp && v.id !== u.id && vaillante(v)), l = [];
  const ennemis = avant.unites.filter((v) => v.camp !== u.camp && vaillante(v)).sort((a, b) => distance(u, a) - distance(u, b));
  const cote = ennemis.find((v) => Math.abs(angleCourt(Math.atan2(v.y - u.y, v.x - u.x) - u.cap)) > 1 && distance(u, v) < 380) ?? ennemis[1] ?? ennemis[0];
  const nom = minuscule(sujet(u)), recul = [[u.x - Math.cos(u.cap) * 90, u.y - Math.sin(u.cap) * 90]];
  const donner = (texte, ...ordres) => l.push({ texte, ordres: new Map(ordres) });
  donner(`${nom} tient sur place`, [u.id, { type: "tenir" }]);
  donner(`${nom} se replie de cent pas`, [u.id, { type: "replier", chemin: recul }]);
  if (cote) donner(`${nom} se tourne vers la menace`, [u.id, { type: "marcher", cap: Math.atan2(cote.y - u.y, cote.x - u.x) }]);
  if (ennemis[0] && cause !== "brisee") donner(`${nom} charge la première`, [u.id, { type: "charger", cible: ennemis[0].id }]);
  // Une troupe qui ne se battait pas, assez proche pour arriver à temps.
  const libres = amis.filter((v) => !v.engage && distance(u, v) < 420).sort((a, b) => distance(u, a) - distance(u, b));
  for (const v of libres.filter((x) => x.type !== "legere").slice(0, 2)) if (cote) donner(`${minuscule(sujet(v))} vient à son secours`, [v.id, { type: "charger", cible: cote.id }]);
  const cavalier = libres.find((v) => v.type === "cavalerie");
  if (cavalier && ennemis[0]) donner(`${minuscule(sujet(cavalier))} frappe l'ennemi de côté`, [cavalier.id, { type: "charger", cible: ennemis[0].id }]);
  return l.filter((x, i) => l.findIndex((y) => y.texte === x.texte) === i);
}

const PAS = 2; // on regarde la fin du tour, et le tour d'après
/** Rejoue ce tour et le suivant, avec des ordres changés et un autre hasard. Rend la note de `camp`. */
function rejouer(journal, i, camp, changements, grain) {
  const e = photographier(journal[i].avant);
  if (grain != null) e.grain = grain;
  for (let k = 0; k < PAS && !e.fin; k++) {
    const { ordres, consignes } = journal[i + k] ?? { ordres: new Map(), consignes: new Map() }, melange = new Map(ordres);
    // Les ordres changés restent valables au tour suivant : sinon l'ancien ordre reviendrait aussitôt.
    for (const [id, o] of changements) { if (k === 0) melange.set(id, copierOrdre(o)); else melange.delete(id); }
    jouerTour(e, melange, consignes);
  }
  return evaluer(e, camp, false);
}

/**
 * Construit la leçon. `journal` : [{ avant, ordres, consignes, evenements, lancers, apres }].
 * `camp` : celui à qui l'on parle. `gagne` : a-t-il gagné ?
 * On regarde les trois pires tours, et on garde celui où un autre ordre changeait vraiment les choses.
 */
export function preparerLecon(journal, camp, gagne) {
  if (!journal.length) return null;
  const autre = camp === "io" ? "ia" : "io", perdant = gagne ? autre : camp, l = [];
  for (const t of tournants(journal, perdant).slice(0, 3)) {
    if (l.length && t.chute < 0.015) break;
    l.push(analyser(journal, t, camp, perdant));
    if (l.at(-1).essai?.net) return l.at(-1);
  }
  return l[0];
}

function analyser(journal, t, camp, perdant) {
  const entree = journal[t.i], apres = new Map(entree.apres.unites.map((u) => [u.id, u]));
  // Ceux qui ont cédé pendant ce tour : la première à fuir compte plus que les autres, qui suivent.
  const fuites = entree.evenements.filter((e) => (e.type === "fuite" || e.type === "brisee") && e.camp === perdant).sort((a, b) => a.t - b.t);
  const campPris = entree.evenements.find((e) => (e.type === "camp" || e.type === "nouvelle") && e.camp === perdant), general = entree.evenements.find((e) => (e.type === "general" || e.type === "chefmort") && e.camp === perdant);
  const lourde = fuites.find((e) => fiche(entree.avant.unites.find((u) => u.id === e.id)).poids > 0.5) ?? fuites[0];
  const u = lourde ? entree.avant.unites.find((x) => x.id === lourde.id) : [...entree.avant.unites].filter((x) => x.camp === perdant && vaillante(x)).sort((a, b) => (apres.get(a.id).moral - a.moral) - (apres.get(b.id).moral - b.moral))[0];
  let cause = campPris ? "camp" : u ? causeDe(u, entree, apres.get(u.id)) : "usure";
  if (general && general.id === u?.id && cause === "usure") cause = "general";
  // Des troupes fraîches et jamais engagées pendant que la ligne cède : c'est souvent là qu'est la vraie faute.
  const oisives = entree.apres.unites.filter((x) => x.camp === perdant && vaillante(x) && x.faits.combat < 5 && fiche(x).poids >= 0.5 && x.type !== "archers");
  if (cause === "usure" && oisives.length >= 2) cause = "reserve";

  const n = entree.avant.tour + 1;
  const fait = campPris && cause === "camp" ? `Tour ${n} : le camp est tombé.`
    : lourde ? `Tour ${n} : ${minuscule(sujet(u))} a cédé${fuites.length > 1 ? `, et ${fuites.length - 1} autre${fuites.length > 2 ? "s" : ""} troupe${fuites.length > 2 ? "s" : ""} avec elle` : ""}.`
    : `Tour ${n} : ${minuscule(sujet(u))} a perdu courage, sans fuir encore.`;
  const lecon = { tour: n, i: t.i, camp: perdant, mienne: perdant === camp, unite: u?.id ?? null, cause, fait, ...CAUSES[cause], oisives: cause === "reserve" ? oisives.map((x) => x.nom) : [], essai: null };
  // Dans un siège, ou quand le camp est tout l'enjeu, le perdre n'est pas un malus : c'est la fin.
  if (cause === "camp" && entree.avant.siege === perdant) lecon.regle = "Ici, tout se jouait à cet endroit. On peut gagner partout ailleurs et perdre quand même, si personne n'y est resté.";
  if (!u) return lecon;

  // L'essai : chaque idée est rejouée avec plusieurs hasards, comparée aux vrais ordres avec les mêmes.
  const grains = Array.from({ length: ESSAIS }, (_, k) => 7919 * (k + 1) + n), temoin = grains.map((g) => rejouer(journal, t.i, perdant, new Map(), g));
  let mieux = null;
  const essais = idees(entree, u, cause);
  for (const idee of essais) {
    const notes = grains.map((g) => rejouer(journal, t.i, perdant, idee.ordres, g)), ecarts = notes.map((v, k) => v - temoin[k]);
    const gain = ecarts.reduce((s, v) => s + v, 0) / ESSAIS, mieuxQue = ecarts.filter((v) => v > 0.01).length;
    if (!mieux || gain > mieux.gain) mieux = { texte: idee.texte, ordres: idee.ordres, gain, mieuxQue };
  }
  // Prudence : il faut un vrai gain, et presque à chaque fois.
  const net = mieux && mieux.gain > 0.02 && mieux.mieuxQue >= Math.ceil(ESSAIS * 0.7);
  lecon.essai = { net, essayes: essais.length, fois: ESSAIS, ...(mieux && { texte: mieux.texte, ordres: mieux.ordres, gain: mieux.gain, mieuxQue: mieux.mieuxQue }) };
  return lecon;
}

/** Le film du tour décisif, tel qu'il a eu lieu, ou avec l'autre choix. */
export function filmer(journal, lecon, avecEssai) {
  const e = photographier(journal[lecon.i].avant), { ordres, consignes } = journal[lecon.i], m = new Map(ordres);
  if (avecEssai) for (const [id, o] of lecon.essai.ordres) m.set(id, copierOrdre(o));
  return { film: jouerTour(e, m, consignes), etat: e };
}
