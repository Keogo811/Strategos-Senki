// Ia, avec des règles écrites. Elle ne lit jamais les ordres d'Io, et ne connaît que ce que
// ses troupes voient. Elle fait comme un bon officier : imaginer quelques plans, se demander
// ce que l'autre ferait, jouer chaque plan dans sa tête, et garder celui qui finit le mieux.
import { angleCourt, borner, distance } from "../moteur/geometrie.js";
import { copierOrdre, jouerTour } from "../moteur/bataille.js";
import { nouveauxFaits } from "../moteur/qualite.js";
import { fiche } from "../moteur/unites.js";
import { contournerMurs, creerObstacles, OUVRAGES } from "../moteur/ouvrages.js";

const vaillante = (u) => !u.fuite && !u.perdue;
const elephants = (u) => fiche(u).effroi === "elephants";
const pieton = (u) => (u.type === "lourde" || u.type === "archers") && !elephants(u);
const proche = (u, liste) => liste.reduce((m, e) => (!m || distance(u, e) < distance(u, m) ? e : m), null);
const moyenne = (l, f) => l.reduce((s, x) => s + f(x), 0) / (l.length || 1);

/**
 * Un plan tient en quelques mots :
 * rythme : "assaut", "avancer" (jusqu'à portée), "attendre" ou "monter" (vers la hauteur la plus proche) ;
 * axe : l'aile qui attaque pendant que le reste se refuse ; ceder : le centre recule exprès ;
 * cavalerie : "cavaliers", "flanc", "garde", "camp" ou "coin" (droit sur leur général, dès que les lignes se tiennent) ;
 * refuser : les ailes attaquent, le centre attend (Scipion à Ilipa) ;
 * elephants : "tard" (gardés jusqu'à ce que les lignes se tiennent, comme Pyrrhus) ;
 * defense : rester derrière ses ouvrages.
 */
export const PLANS = [
  { nom: "toute la ligne à l'assaut", rythme: "assaut", cavalerie: "cavaliers" },
  { nom: "avancer jusqu'à portée", rythme: "avancer", cavalerie: "cavaliers" },
  { nom: "attendre de pied ferme", rythme: "attendre", cavalerie: "garde" },
  { nom: "assaut, et la cavalerie sur les flancs", rythme: "assaut", cavalerie: "flanc" },
  { nom: "aile gauche massée", rythme: "assaut", axe: "gauche", cavalerie: "cavaliers" },
  { nom: "aile droite massée", rythme: "assaut", axe: "droite", cavalerie: "cavaliers" },
  { nom: "le centre cède, les ailes se ferment", rythme: "assaut", ceder: true, cavalerie: "cavaliers" },
  { nom: "prendre la hauteur", rythme: "monter", cavalerie: "garde" },
  { nom: "attendre, la cavalerie d'abord", rythme: "attendre", cavalerie: "cavaliers" },
  { nom: "fixer de face, frapper de côté", rythme: "avancer", cavalerie: "flanc" },
  { nom: "le camp ennemi d'abord", rythme: "avancer", cavalerie: "camp" },
  { nom: "percer au centre", rythme: "assaut", axe: "centre", cavalerie: "garde" },
  { nom: "les ailes d'abord, le centre attend", rythme: "assaut", refuser: true, cavalerie: "cavaliers" },
  { nom: "fixer la ligne, et la cavalerie sur leur général", rythme: "avancer", axe: "droite", cavalerie: "coin" },
  { nom: "tenir les ouvrages", rythme: "attendre", cavalerie: "garde", defense: true },
];

/** Les ordres d'un camp pour un plan donné. Sert aussi à deviner ceux de l'autre. */
export function appliquerPlan(etat, camp, plan) {
  const ordres = new Map(), ennemis = etat.unites.filter((u) => u.camp !== camp && vaillante(u)), miennes = etat.unites.filter((u) => u.camp === camp && vaillante(u) && !detachee(u));
  const campAdverse = etat.camps?.[camp === "io" ? "ia" : "io"], monCamp = etat.camps?.[camp];
  if (!miennes.length) return ordres;

  /** Une troupe envoyée au loin fait ce pour quoi on l'a envoyée, tant que personne ne vient la voir. */
  function detachee(u) {
    if (!(u.route || u.poste) || u.engage || ennemis.some((e) => distance(u, e) < 150)) return false;
    if (u.poste) { ordres.set(u.id, { type: "tenir" }); return true; }
    const fin = u.route[u.route.length - 1], but = u.ordre?.chemin?.[u.ordre.chemin.length - 1];
    if (!but || Math.hypot(but[0] - fin[0], but[1] - fin[1]) > 5) {
      // Elle a dû se battre en chemin : elle reprend sa route là où elle en était.
      const ici = u.route.reduce((m, p, i) => (Math.hypot(p[0] - u.x, p[1] - u.y) < Math.hypot(u.route[m][0] - u.x, u.route[m][1] - u.y) ? i : m), 0);
      ordres.set(u.id, { type: "marcher", chemin: u.route.slice(Math.min(ici + 1, u.route.length - 1)).map((p) => [...p]) });
    }
    return true;
  }
  const ligne = miennes.filter(pieton), base = ligne.length ? ligne : miennes, pietons = ennemis.filter(pieton), cibles = pietons.length ? pietons : ennemis;
  const gx = moyenne(base, (u) => u.x), gy = moyenne(base, (u) => u.y);
  // Le front : de mon armée vers la leur, ou vers leur camp si je ne vois personne.
  const but = cibles.length ? { x: moyenne(cibles, (u) => u.x), y: moyenne(cibles, (u) => u.y) } : campAdverse ?? { x: gx + Math.cos(miennes[0].cap) * 300, y: gy + Math.sin(miennes[0].cap) * 300 };
  const n = Math.hypot(but.x - gx, but.y - gy) || 1, ax = (but.x - gx) / n, ay = (but.y - gy) / n, front = Math.atan2(ay, ax);
  const devant = (v) => (v.x - gx) * ax + (v.y - gy) * ay, droite = (v) => -(v.x - gx) * ay + (v.y - gy) * ax;
  const aller = (u, dx, dy, type = "marcher", cap = front) => ({ type, chemin: [[borner(u.x + dx, 30, 1570), borner(u.y + dy, 30, 970)]], cap });
  const menace = (rayon) => (u) => ennemis.some((e) => distance(u, e) < rayon);

  // Mon camp est-il en danger ? Une troupe rentre le garder, pas toute l'armée.
  let garde = null;
  if (monCamp && !monCamp.pris) {
    const voleur = ennemis.find((e) => distance(e, monCamp) < 260 && !miennes.some((u) => distance(u, monCamp) < 90));
    if (voleur) garde = proche(monCamp, miennes.filter((u) => !u.engage && !u.general));
    if (garde) ordres.set(garde.id, distance(garde, voleur) < 170 ? { type: "charger", cible: voleur.id } : { type: "marcher", chemin: [[monCamp.x, monCamp.y]] });
  }

  // Première et deuxième lignes : une ligne derrière une autre est une réserve.
  const lourdes = miennes.filter((u) => u.type === "lourde" && !elephants(u));
  const reserve = new Set(lourdes.filter((u) => lourdes.some((v) => v !== u && devant(v) - devant(u) > 28 && Math.abs(droite(v) - droite(u)) < (u.front + v.front) / 2 && distance(u, v) < 190)).map((u) => u.id));
  const premieres = lourdes.filter((u) => !reserve.has(u.id)).sort((a, b) => droite(a) - droite(b));
  const rang = new Map(premieres.map((u, i) => [u.id, premieres.length > 1 ? i / (premieres.length - 1) : 0.5])); // 0 : ma gauche, 1 : ma droite
  const attaque = (u) => {
    const r = rang.get(u.id) ?? 0.5;
    if (plan.axe === "gauche") return r < 0.45;
    if (plan.axe === "droite") return r > 0.55;
    if (plan.axe === "centre") return r > 0.2 && r < 0.8;
    if (plan.ceder) return r <= 0.2 || r >= 0.8;
    if (plan.refuser) return r <= 0.31 || r >= 0.69;
    return true;
  };
  // La tête de ligne ne court pas seule : on avance à peu près de front.
  // Quand une aile attaque, elle ne compte que les siens : le bélier n'attend pas ceux qui restent.
  const avance = premieres.filter(attaque).map(devant).sort((a, b) => a - b), mediane = avance[avance.length >> 1] ?? 0;

  const prises = new Map(); // combien des miens visent déjà cette troupe
  const viser = (u, liste) => {
    let choix = null, min = Infinity;
    for (const e of liste) {
      const vuDe = Math.abs(angleCourt(Math.atan2(u.y - e.y, u.x - e.x) - e.cap));
      const cout = distance(u, e) + 75 * (prises.get(e.id) ?? 0) + 0.5 * Math.abs(droite(e) - droite(u)) - (vuDe > 1.1 ? 70 : 0) - (e.engage ? 25 : 0) - (e.general ? 45 : 0);
      if (cout < min) { min = cout; choix = e; }
    }
    if (choix) prises.set(choix.id, (prises.get(choix.id) ?? 0) + 1);
    return choix;
  };

  for (const u of [...premieres, ...miennes.filter((v) => !rang.has(v.id))]) {
    if (ordres.has(u.id)) continue;
    const f = fiche(u), tir = f.tir;
    if (u.engage) {
      // Au contact, une seule question : tenir, ou se sauver tant qu'on le peut encore ?
      if (u.engage.cote === "front" && u.type !== "cavalerie" && (plan.ceder && !attaque(u) ? u.moral < 0.8 : u.moral < 0.42 && reserve.size)) ordres.set(u.id, aller(u, -ax * 70, -ay * 70, "replier"));
      continue;
    }
    if (elephants(u)) {
      // Des éléphants ne gardent pas une ligne : ils y font un trou. Et la cavalerie d'en face les craint.
      const chevaux = proche(u, ennemis.filter((e) => e.type === "cavalerie" && distance(u, e) < 260 && !fiche(e).habitue.includes("elephants")));
      const c = chevaux ?? viser(u, cibles);
      if (!c) ordres.set(u.id, aller(u, ax * 130, ay * 130));
      else if (plan.elephants === "tard" && !chevaux && !miennes.some((v) => v.engage && pieton(v))) ordres.set(u.id, { type: "tenir" });
      else if (plan.rythme === "attendre" && distance(u, c) > 240) ordres.set(u.id, { type: "tenir" });
      else ordres.set(u.id, { type: distance(u, c) < 190 ? "charger" : "marcher", cible: c.id });
      continue;
    }
    if (u.type === "archers") {
      const c = viser(u, cibles);
      if (!c) { ordres.set(u.id, aller(u, ax * 130, ay * 130)); continue; }
      const d = distance(u, c);
      if (!u.coups || (d < 55 && c.engage)) ordres.set(u.id, plan.rythme === "attendre" && !c.engage ? { type: "tenir" } : { type: "charger", cible: c.id });
      else if (d > tir.portee * 0.82 && plan.rythme !== "attendre") ordres.set(u.id, aller(u, ((c.x - u.x) / d) * (d - tir.portee * 0.76), ((c.y - u.y) / d) * (d - tir.portee * 0.76), "marcher", Math.atan2(c.y - u.y, c.x - u.x)));
      else ordres.set(u.id, { type: "tenir" });
      continue;
    }
    if (u.type === "legere") {
      // Les javelots d'abord sur les éléphants : c'est ce qui les rend fous.
      const c = (u.coups && f.tir?.arme === "javelots" && proche(u, ennemis.filter((e) => elephants(e) && distance(u, e) < 300))) || proche(u, ennemis);
      if (u.coups && c) ordres.set(u.id, { type: "harceler", cible: c.id });
      else if (!u.coups && monCamp && !monCamp.pris && distance(u, monCamp) < 420) ordres.set(u.id, { type: "marcher", chemin: [[monCamp.x + 20 * Math.sign(droite(u)), monCamp.y + 25]] });
      else if (c) {
        const fuyard = etat.unites.find((e) => e.camp !== camp && e.fuite && !e.perdue && distance(u, e) < 220);
        ordres.set(u.id, fuyard ? { type: "charger", cible: fuyard.id } : aller(u, -ax * Math.max(20, devant(u) - mediane + 60), -ay * Math.max(20, devant(u) - mediane + 60)));
      } else ordres.set(u.id, aller(u, ax * 110, ay * 110));
      continue;
    }
    if (u.type === "cavalerie") { ordres.set(u.id, ordreCavalier(u)); continue; }

    if (reserve.has(u.id)) {
      // La réserve : soutenir qui flanche, boucher un trou, sinon suivre à distance.
      const faible = lourdes.find((v) => v !== u && v.engage && (v.moral < 0.5 || v.engage.cote !== "front") && distance(u, v) < 200);
      const percee = ennemis.find((e) => pieton(e) && distance(u, e) < 110 && !e.engage), chef = u.general && !faible && !percee;
      if (faible && !u.general) ordres.set(u.id, { type: "charger", cible: faible.engage.contre });
      else if (percee) ordres.set(u.id, { type: "charger", cible: percee.id });
      else {
        const guide = proche(u, premieres);
        if (guide && plan.rythme !== "attendre" && !(chef && guide.engage)) ordres.set(u.id, { type: "marcher", suivre: guide.id });
        else ordres.set(u.id, { type: "tenir" });
      }
      continue;
    }
    const c = viser(u, cibles);
    if (!c) { ordres.set(u.id, aller(u, ax * 130, ay * 130)); continue; }
    const d = distance(u, c);
    if (!attaque(u)) {
      // L'aile refusée : elle ne fuit pas, elle se fait attendre.
      ordres.set(u.id, d < 95 && !plan.ceder ? aller(u, -ax * 60, -ay * 60, "replier") : { type: "tenir" });
    } else if (plan.rythme === "attendre") ordres.set(u.id, d < 75 ? { type: "charger", cible: c.id } : Math.abs(angleCourt(Math.atan2(c.y - u.y, c.x - u.x) - u.cap)) > 0.5 ? { type: "marcher", cap: Math.atan2(c.y - u.y, c.x - u.x) } : { type: "tenir" });
    else if (plan.rythme === "monter" && etat.relief) ordres.set(u.id, d < 90 ? { type: "charger", cible: c.id } : hauteur(u));
    else if (devant(u) - mediane > 45 && d > 120) ordres.set(u.id, { type: "tenir" });
    else if (plan.rythme === "avancer") ordres.set(u.id, d < 80 ? { type: "charger", cible: c.id } : aller(u, ax * Math.min(170, d - 75), ay * Math.min(170, d - 75)));
    else ordres.set(u.id, { type: d < 210 ? "charger" : "marcher", cible: c.id });
  }
  return etat.ouvrages?.length ? selonLesMurs(etat, camp, ordres, plan) : ordres;

  /** Toute la ligne se décale ensemble vers le sol le plus haut des environs. */
  function hauteur(u) {
    if (!hauteur.pas) {
      let mieux = [0, 0], max = moyenne(premieres, (v) => etat.relief.altitude(v.x, v.y)) + 2;
      for (let k = 0; k < 12; k++) for (const r of [70, 140, 220]) {
        const dx = Math.cos((k * Math.PI) / 6) * r, dy = Math.sin((k * Math.PI) / 6) * r;
        const h = moyenne(premieres, (v) => etat.relief.altitude(borner(v.x + dx, 30, 1570), borner(v.y + dy, 30, 970))) - r * 0.012;
        if (h > max) { max = h; mieux = [dx, dy]; }
      }
      hauteur.pas = mieux;
    }
    const [dx, dy] = hauteur.pas;
    return dx || dy ? aller(u, dx, dy) : { type: "tenir" };
  }

  function ordreCavalier(u) {
    const f = fiche(u), cavaliers = ennemis.filter((e) => e.type === "cavalerie"), c = proche(u, cavaliers), tireur = Boolean(f.tir && u.coups);
    const fuyard = etat.unites.find((e) => e.camp !== camp && e.fuite && !e.perdue && distance(u, e) < 160);
    if (plan.cavalerie === "camp" && campAdverse && !campAdverse.pris && !u.general && !(c && distance(u, c) < 170)) {
      const pillard = proche(campAdverse, miennes.filter((v) => v.type === "cavalerie"));
      if (pillard === u) return { type: "marcher", chemin: contourner(u, campAdverse) };
    }
    if (plan.cavalerie === "coin" && f.serree && droite(u) * (plan.axe === "gauche" ? -1 : 1) > 0) {
      // Alexandre : attendre que les lignes se tiennent, puis entrer par le premier trou, droit sur le chef.
      const chef = ennemis.find((e) => e.general), tenus = premieres.filter((v) => v.engage).length;
      const prise = proche(u, ennemis.filter((e) => pieton(e) && e.engage && Math.abs(angleCourt(Math.atan2(u.y - e.y, u.x - e.x) - e.cap)) > 0.9));
      if (tenus && chef && distance(u, chef) < 330 && !ennemis.some((e) => e !== chef && fiche(e).serree && !e.engage && Math.abs(droite(e) - (droite(u) + droite(chef)) / 2) < 45 && devant(e) > devant(u) && devant(e) < devant(chef))) return { type: "charger", cible: chef.id };
      if (tenus && prise && distance(u, prise) < 380) return { type: "charger", cible: prise.id };
    }
    // On n'attaque pas des cavaliers collés à leur infanterie : c'est elle qu'on aurait sur le côté.
    const couverts = c && !c.engage && distance(u, c) > 70 && ennemis.some((e) => e.type === "lourde" && !e.engage && distance(e, c) < 85);
    if (c && !couverts && distance(u, c) < (plan.cavalerie === "garde" ? 210 : 430)) return tireur && !f.serree ? { type: "harceler", cible: c.id } : { type: distance(u, c) < 300 ? "charger" : "marcher", cible: c.id };
    const offerts = ennemis.filter((e) => e.engage && Math.abs(angleCourt(Math.atan2(u.y - e.y, u.x - e.x) - e.cap)) > 1.15 && distance(u, e) < 420);
    if (offerts.length) return { type: "charger", cible: proche(u, offerts).id };
    if (tireur && proche(u, cibles) && plan.cavalerie !== "garde") return { type: "harceler", cible: proche(u, cibles).id };
    const legers = ennemis.filter((e) => e.type === "legere" && distance(u, e) < 260);
    if (legers.length && plan.cavalerie !== "garde") return { type: "charger", cible: proche(u, legers).id };
    if (fuyard && !cibles.some((e) => e.engage)) return { type: "charger", cible: fuyard.id };
    if (plan.cavalerie === "garde" || !cibles.length) {
      // Rester à l'aile, un peu en retrait, prête à contre-charger.
      const cote = Math.sign(droite(u)) || 1, bord = Math.max(...base.map((v) => Math.abs(droite(v)) + v.front / 2)) + u.front / 2 + 14;
      const x = gx + ax * (mediane - 25) - ay * cote * bord, y = gy + ay * (mediane - 25) + ax * cote * bord;
      return distance(u, { x, y }) < 25 ? { type: "tenir" } : { type: "marcher", chemin: [[borner(x, 30, 1570), borner(y, 30, 970)]], cap: front };
    }
    return { type: "marcher", chemin: contourner(u, proche(u, cibles)) };
  }

  /** Par le large, puis dans le dos. */
  function contourner(u, c) {
    const cote = Math.sign(droite(u)) || 1, large = Math.max(...cibles.map((e) => cote * droite(e) + e.front / 2), 0) + 120;
    const point = (av, lat) => [borner(gx + ax * av - ay * lat, 30, 1570), borner(gy + ay * av + ax * lat, 30, 970)];
    const loin = devant(c);
    return devant(u) < loin - 40 ? [point(loin - 40, cote * large), point(loin + 90, cote * large * 0.7), [c.x, c.y]] : [[c.x, c.y]];
  }
}

/**
 * Devant des ouvrages, un plan de plaine ne suffit plus. L'attaquant cherche un passage, sinon il va au
 * tronçon le plus abîmé ; ses cavaliers attendent. Le défenseur ne sort pas de chez lui pour charger.
 */
function selonLesMurs(etat, camp, ordres, plan) {
  const monde = creerObstacles(etat.ouvrages), leurs = monde.murs.filter((o) => o.debout && o.camp !== camp);
  const trouver = (id) => etat.unites.find((u) => u.id === id);
  for (const [id, o] of ordres) {
    const u = trouver(id), c = o.cible != null ? trouver(o.cible) : null, but = c ?? (o.chemin && { x: o.chemin[o.chemin.length - 1][0], y: o.chemin[o.chemin.length - 1][1] });
    if (!u || !but || u.engage) continue;
    const mur = monde.entre(u, but);
    if (mur && mur.camp === camp) {
      // Mon mur est entre nous. On n'ouvre pas la porte, sauf pour frapper quelqu'un qui tourne déjà le dos.
      if (!plan.defense && plan.rythme === "assaut" && c?.fuite) continue;
      const appuyer = c && c.bute && !fiche(u).montee, d = Math.hypot(mur.x - u.x, mur.y - u.y) || 1, pas = Math.max(0, d - u.profondeur / 2 - 0.6);
      ordres.set(id, appuyer && pas > 4 ? { type: "marcher", chemin: [[u.x + ((mur.x - u.x) / d) * pas, u.y + ((mur.y - u.y) / d) * pas]], cap: Math.atan2(c.y - u.y, c.x - u.x) } : { type: "tenir" });
      continue;
    }
    if (!leurs.some((m) => m === mur || (Math.abs(m.x - u.x) < 700 && croiseMur(u, but, m)))) continue;
    const route = contournerMurs(monde, camp, u, but);
    if (route && route.length > 1) { ordres.set(id, { type: "marcher", chemin: route.map(([x, y]) => [borner(x, 30, 1570), borner(y, 30, 970)]) }); continue; }
    if (route || !leurs.length) continue;
    if (fiche(u).montee) { ordres.set(id, Math.hypot(but.x - u.x, but.y - u.y) < 260 ? { type: "tenir" } : { type: "marcher", chemin: [[u.x + (but.x - u.x) * 0.3, u.y + (but.y - u.y) * 0.3]] }); continue; }
    // Aucun passage : l'endroit le plus facile, sans oublier la distance. Un trou commencé vaut mieux que deux.
    const faible = leurs.reduce((m, w) => { const cout = distance(u, w) + Math.log10(1 + w.solidite) * 60 + (OUVRAGES[w.type].mur ? 200 : 0) - 160 * (1 - w.solidite / (w.max || 1)); return !m || cout < m.cout ? { w, cout } : m; }, null).w;
    const tireur = fiche(u).tir && u.coups && !fiche(u).serree, d = distance(u, faible) || 1;
    if (tireur) { const p = fiche(u).tir.portee * 0.75; ordres.set(id, d < p + 10 ? { type: "tenir" } : { type: "marcher", chemin: [[u.x + ((faible.x - u.x) / d) * (d - p), u.y + ((faible.y - u.y) / d) * (d - p)]] }); continue; }
    const pousse = OUVRAGES[faible.type].mur && proche(u, etat.ouvrages.filter((w) => w.debout && w.camp === camp && OUVRAGES[w.type].avance && !w.posee));
    // On ne prend pas une muraille à la main : on pousse les machines, et on attend la brèche.
    if (pousse) ordres.set(id, distance(u, pousse) < 45 ? { type: "tenir" } : { type: "marcher", chemin: [[pousse.x - ((faible.x - u.x) / d) * 30, pousse.y - ((faible.y - u.y) / d) * 30]], cap: Math.atan2(faible.y - u.y, faible.x - u.x) });
    else ordres.set(id, { type: d < 160 ? "charger" : "marcher", chemin: [[borner(faible.x + ((faible.x - u.x) / d) * 40, 30, 1570), borner(faible.y + ((faible.y - u.y) / d) * 40, 30, 970)]] });
  }
  return ordres;
}
const croiseMur = (a, b, m) => { const c = (x, y, X, Y, p, q) => (X - x) * (q - y) - (Y - y) * (p - x); return c(m.x1, m.y1, m.x2, m.y2, a.x, a.y) > 0 !== c(m.x1, m.y1, m.x2, m.y2, b.x, b.y) > 0 && c(a.x, a.y, b.x, b.y, m.x1, m.y1) > 0 !== c(a.x, a.y, b.x, b.y, m.x2, m.y2) > 0; };

/** Ce qu'Ia sait d'une troupe ennemie : ce qu'on voit d'en face. Ni ses ordres, ni son courage exact. */
function estimer(u) {
  const rangs = u.cohesion ?? 1;
  return { ...u, moral: u.fuite ? 0.1 : borner(0.35 + 0.6 * rangs - (1 - u.effectif / u.initial), 0.2, 0.95), fatigue: Math.min(0.6, u.fatigue), rupture: 0.25, consignes: [], ordre: null, attente: null, reflexe: null };
}

/** Une copie pour rêver : rien de ce qui s'y passe ne touche la vraie bataille. */
export function rever(etat, camp, dureeTour, graine) {
  return {
    ...etat, dureeTour, grain: graine, rapports: [], pouls: new Map(), contacts: new Map(), brouillard: false, leger: true, moments: [], ouvrages: etat.ouvrages?.map((o) => ({ ...o })),
    camps: etat.camps && Object.fromEntries(Object.entries(etat.camps).map(([k, c]) => [k, { ...c }])),
    unites: etat.unites.map((u) => { const v = u.camp === camp ? { ...u, consignes: u.consignes.map((c) => ({ ...c })), ordre: copierOrdre(u.ordre), attente: null, reflexe: null } : estimer(u); v.faits = nouveauxFaits(); return v; }),
  };
}

/**
 * Où met-elle son général ? Trois idées qui se défendent : derrière, au centre, pour que les ordres
 * arrivent vite ; avec l'élite, là où ça se décide ; ou avec la meilleure cavalerie, comme Pélopidas.
 */
export function choisirGeneral(etat, camp, hasard = 0) {
  const miennes = etat.unites.filter((u) => u.camp === camp), cx = moyenne(miennes, (u) => u.x), cy = moyenne(miennes, (u) => u.y);
  const lourdes = miennes.filter(pieton), meilleur = (l, note) => l.reduce((m, u) => (!m || note(u) > note(m) ? u : m), null);
  const recul = (u) => (camp === "io" ? -1 : 1) * (u.x - cx); // plus grand : plus loin de l'ennemi
  const centre = meilleur(lourdes, (u) => recul(u) * 0.8 - distance(u, { x: cx, y: cy }));
  const elite = meilleur(lourdes, (u) => (2 - fiche(u).trempe) * fiche(u).corps * 100 - distance(u, { x: cx, y: cy }) * 0.05);
  const cavaliers = meilleur(miennes.filter((u) => u.type === "cavalerie"), (u) => fiche(u).corps + fiche(u).masse);
  // Les Parthes n'ont pas de fantassins : leur général est à cheval, forcément.
  return (hasard < 0.5 ? centre : hasard < 0.88 ? elite : cavaliers ?? centre) ?? cavaliers ?? miennes[0];
}

/** Avant la bataille : glisser toute l'armée vers le meilleur sol de sa zone. */
export function seDeployer(etat, camp) {
  const { relief, places } = etat, miennes = etat.unites.filter((u) => u.camp === camp);
  if (!relief || !miennes.length) return;
  const [x0, y0, x1, y1] = places[camp].zone, xs = miennes.map((u) => u.x), ys = miennes.map((u) => u.y);
  let mieux = { note: -Infinity };
  for (let dx = -140; dx <= 140; dx += 35) for (let dy = -210; dy <= 210; dy += 35) {
    if (Math.min(...xs) + dx < x0 || Math.max(...xs) + dx > x1 || Math.min(...ys) + dy < y0 + 30 || Math.max(...ys) + dy > y1 - 30) continue;
    let note = -Math.hypot(dx, dy) * 0.012;
    for (const u of miennes) {
      const x = u.x + dx, y = u.y + dy;
      if (relief.bordEau(x, y) < 25) note -= 12;
      note += (relief.altitude(x, y) * 0.35 - 40 * relief.pente(x, y) - (fiche(u).serree ? 5 * relief.foret(x, y) + 7 * relief.marais(x, y) : 0)) / miennes.length;
    }
    if (note > mieux.note) mieux = { note, dx, dy };
  }
  if (mieux.dx || mieux.dy) for (const u of miennes) { u.x = u.px = u.x + mieux.dx; u.y = u.py = u.y + mieux.dy; }
}

/** Qui est le mieux parti ? De 0 (perdu) à 1 (gagné). `avecFin` : compter la victoire elle-même. */
export function evaluer(etat, camp, avecFin = true) {
  const s = { io: 0.001, ia: 0.001 };
  for (const u of etat.unites) {
    if (u.perdue) continue;
    const vie = 0.45 + 0.55 * (u.effectif / u.initial), etatHommes = (0.25 + 0.75 * u.moral) * (0.8 + 0.2 * u.cohesion) * (0.85 + 0.15 * (1 - u.fatigue));
    let v = fiche(u).poids * (u.initial / fiche(u).hommes) * vie * (u.fuite ? (u.cerne ? 0.02 : 0.12) : etatHommes);
    if (u.engage?.cote === "flanc") v *= 0.85;
    if (u.engage?.cote === "dos") v *= 0.7;
    s[u.camp] += v;
  }
  let note = s[camp] / (s.io + s.ia);
  if (etat.camps?.io) { const autre = camp === "io" ? "ia" : "io"; note += 0.07 * ((etat.camps[autre].pris ? 1 : 0.4 * etat.camps[autre].prise) - (etat.camps[camp].pris ? 1 : 0.4 * etat.camps[camp].prise)); }
  if (etat.siege) {
    // Chaque heure passée derrière un mur est une petite victoire ; chaque brèche, une petite défaite.
    const murs = etat.ouvrages.filter((o) => OUVRAGES[o.type].bloque && o.camp === etat.siege), tombe = murs.length ? murs.reduce((s, o) => s + (o.debout ? 1 - o.solidite / o.max : 1), 0) / murs.length : 1;
    note += (camp === etat.siege ? 1 : -1) * (0.1 * (etat.temps / etat.jour) - 0.35 * Math.min(0.3, tombe));
  }
  // Celui qui doit tenir jusqu'au soir gagne un peu à chaque heure.
  else if (etat.tenir) note += (camp === etat.tenir ? 0.1 : -0.1) * (etat.temps / etat.jour);
  if (avecFin && etat.fin) note += etat.fin.vainqueur === camp ? 0.3 : -0.3;
  return note;
}

// Trois forces, un seul cerveau. Imaginer douze plans au lieu de six, et les rejouer plus loin, coûtait
// quatre fois plus et ne gagnait pas plus : 9 victoires sur 20. Voir docs/equilibrage.md.
// hesitation : ce qui brouille son jugement ; oubli : la part des troupes laissées sans nouvel ordre.
export const FORCES = {
  apprentie: { nom: "Novice", texte: "En face, on change d'avis et on oublie des troupes.", plans: 0, oubli: 0.2 },
  rivale: { nom: "Adversaire", texte: "En face, on imagine quatre plans, mais on hésite.", plans: 4, hesitation: 0.12, oubli: 0.1 },
  stratege: { nom: "Stratège", texte: "En face, on imagine six plans, et trois réponses à chacun.", plans: 6, hesitation: 0.02, oubli: 0 },
  // Ces deux-là ont appris en se battant l'un contre l'autre (voir entrainement/ et docs/cours-reseau.md).
  eleve: { nom: "Élève", texte: "En face, un réseau de neurones joue comme il a appris. Il ne réfléchit pas : il sent.", plans: 0, oubli: 0, seul: true, apprend: true },
  maitre: { nom: "Maître", texte: "L'instinct propose, l'imagination essaie, et un deuxième réseau juge.", plans: 6, hesitation: 0.01, oubli: 0, apprend: true },
};
/** Sans mur à tenir, « tenir les ouvrages » et « attendre de pied ferme » sont le même plan : on additionne leurs chances. */
export const sansMurs = (p) => { const q = Float32Array.from(p); q[2] += q[14]; q[14] = 0; return q; };
/** Un juge qui a appris, corrigé d'un quart par les règles écrites : il ne se laisse pas endormir par un camp pillé. */
export const juge = (oeil) => (e, camp) => (e.fin ? (e.fin.vainqueur === camp ? 1.2 : e.fin.vainqueur ? -0.2 : 0.35) : 0.75 * oeil.juger(e, camp) + 0.25 * evaluer(e, camp));
const PAS_REVE = 120; // secondes entre deux ordres, dans sa tête
// Ce que l'autre pourrait faire : l'assaut, l'approche, l'attente. Avec l'assaut seul, elle attendait
// toujours, et perdait contre quiconque avançait sans charger.
const REPONSES = [PLANS[0], PLANS[1], PLANS[2]];

/**
 * Une adversaire pour toute une bataille. Elle se souvient de ce qu'elle a vu disparaître.
 * `penser(etatConnu)` rend { ordres, consignes, plan }.
 */
export function creerIa({ camp = "ia", force = "rivale", graine = 1, doctrine = null, noteur = null, instinct = null, instinctAdverse = null } = {}) {
  const { plans, hesitation = 0, oubli, seul = false } = FORCES[force], memoire = new Map(), autre = camp === "io" ? "ia" : "io";
  // `noteur` : qui juge la fin d'un rêve. Les règles écrites, ou un réseau qui a appris (voir reseau.js).
  const juger = noteur ?? evaluer;
  let grain = graine >>> 0, dernier = null, chances = null;
  /** Les plans du plus au moins probable, selon ce qu'un instinct a appris (voir reseau.js). */
  const dInstinct = (qui, etat, c) => { const p = qui.devant(etat, c); return { p, ordre: [...p.keys()].sort((a, b) => p[b] - p[a]).map((i) => PLANS[i]) }; };
  const hasard = () => { grain = (Math.imul(grain, 1664525) + 1013904223) >>> 0; return grain / 4294967296; };

  function penser(connu) {
    // Les ennemis hors de vue restent là où on les a vus, pendant deux tours.
    const vus = new Set(connu.unites.filter((u) => u.camp !== camp).map((u) => u.id));
    for (const u of connu.unites) if (u.camp !== camp) memoire.set(u.id, { u: { ...u }, tour: connu.tour });
    const souvenirs = [...memoire.values()].filter((m) => !vus.has(m.u.id) && connu.tour - m.tour <= 2 && !m.u.fuite && !m.u.perdue).map((m) => m.u);
    const etat = { ...connu, unites: [...connu.unites, ...souvenirs] };
    const intuition = instinct && dInstinct(instinct, etat, camp);
    chances = intuition ? Array.from(intuition.p) : null;
    // L'élève joue comme il a appris, sans rien imaginer : on voit son instinct tout nu.
    if (seul && intuition) {
      if (dernier && etat.tour % 3) return rendre(etat, dernier, null);
      let x = hasard(), i = 0;
      const vif = intuition.p.map((v) => v ** 1.6), s = vif.reduce((a, v) => a + v, 0);
      while (i < vif.length - 1 && (x -= vif[i] / s) > 0) i++;
      return rendre(etat, PLANS[i], null);
    }
    // Novice : un plan au hasard, et une fois sur trois il en change.
    if (!plans) return rendre(etat, dernier && hasard() < 0.65 ? dernier : PLANS[Math.floor(hasard() * PLANS.length)], null);
    // On essaie toujours le plan en cours : changer d'avis à chaque tour épuise une armée.
    // Dans une vraie bataille, le plan du vrai général est toujours sur la table.
    // Un général historique pense d'abord à ce qu'il a toujours fait (voir generaux/).
    const murs = etat.ouvrages?.some((o) => o.camp === camp && o.debout && OUVRAGES[o.type].bloque) ? PLANS[14] : null;
    // Avec un instinct, on n'essaie que ce qu'il souffle, et on prête à l'autre ce que son instinct lui soufflerait.
    const suite = intuition ? intuition.ordre.slice(0, plans) : [PLANS[0], PLANS[2], PLANS[3], PLANS[1], PLANS[6], PLANS[4], PLANS[5]];
    const candidats = [...new Set([dernier, connu.places?.[camp]?.plan, murs, ...(doctrine?.plans ?? []), ...suite])].filter(Boolean).slice(0, plans);
    const duree = connu.tour === 0 ? 1200 : 480; // la première décision se rêve plus loin
    const reponses = instinct ? [...new Set([...dInstinct(instinctAdverse ?? instinct, etat, autre).ordre.slice(0, 2), PLANS[0], PLANS[1]])].slice(0, 3) : REPONSES;
    const noter = (p) => {
      const vues = reponses.map((reponse, r) => {
        const reve = rever(etat, camp, PAS_REVE, 1000 + r * 77 + connu.tour);
        // Quelques minutes d'avance : chacun suit son plan et l'adapte à ce qu'il voit.
        for (let k = 0; k < duree / PAS_REVE && !reve.fin; k++) jouerTour(reve, new Map([...appliquerPlan(reve, camp, p), ...appliquerPlan(reve, autre, reponse)]));
        return juger(reve, camp);
      });
      return { p, nom: p.nom, note: 0.7 * moyenne(vues, (v) => v) + 0.3 * Math.min(...vues) + (p === dernier ? 0.035 : 0) + (doctrine?.plans.includes(p) ? doctrine.foi ?? 0.03 : 0) + (intuition && PLANS.includes(p) ? 0.12 * intuition.p[PLANS.indexOf(p)] : 0) + hasard() * hesitation };
    };
    const notes = candidats.map(noter).sort((x, y) => y.note - x.note);
    return rendre(etat, notes[0].p, notes);
  }

  function rendre(etat, plan, notes) {
    dernier = plan;
    const consignes = new Map();
    if (etat.tour === 0) for (const u of etat.unites) {
      if (u.camp !== camp || u.consignes.length) continue;
      const c = u.type === "legere" ? [["approche", "replier"]] : u.type === "cavalerie" ? [["recule", "charger"]] : [["flanc", "face"]];
      consignes.set(u.id, c.map(([si, alors]) => ({ si, alors, faite: false })));
    }
    const ordres = appliquerPlan(etat, camp, plan);
    if (etat.tour) for (const id of [...ordres.keys()]) if (hasard() < oubli) ordres.delete(id);
    return { ordres, consignes, plan: plan.nom, notes, chances };
  }
  return { penser, get plan() { return dernier?.nom ?? null; } };
}
