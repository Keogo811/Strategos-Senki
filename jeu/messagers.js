// Les messagers : un cavalier part du général et porte l'ordre à la troupe. On voit le chemin
// et le temps avant de décider, puis on le voit galoper pendant le film.
import { generalDe } from "../moteur/general.js";
import { VITESSE_MESSAGER } from "../moteur/grades.js";
import { NOIR, OS } from "./dessin-unites.js";
import { dessinerIcone } from "./icones.js";
import { ORDRES } from "./textes.js";

const OR = "#ffc81f";

/** Ce qui part au début d'un tour : un messager par ordre nouveau. Avant le premier tour, personne. */
export function partir(etat, camp, brouillons, delai) {
  const chef = generalDe(etat, camp);
  if (etat.tour === 0 || !chef) return [];
  return [...brouillons].flatMap(([id, ordre]) => {
    const u = etat.unites.find((v) => v.id === id);
    if (!ordre || !u || u.fuite || u.perdue || u === chef) return [];
    const total = delai(u), route = Math.min(total, Math.hypot(chef.x - u.x, chef.y - u.y) / VITESSE_MESSAGER);
    return [{ id, type: ordre.type, x: chef.x, y: chef.y, route, total }];
  });
}

function piece(ctx, x, y, r, icone, couleur) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.strokeStyle = NOIR; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = couleur; ctx.fill();
  dessinerIcone(ctx, icone, x, y, r * 1.35, NOIR);
}

function route(ctx, x0, y0, x1, y1, defile) {
  ctx.lineCap = "round"; ctx.lineDashOffset = -defile;
  for (const [c, l] of [["rgba(23,16,13,.72)", 5.5], [OR, 2.6]]) { ctx.setLineDash([2, 9]); ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  ctx.setLineDash([]);
}

/** Pendant qu'on planifie : de l'étoile à chaque troupe choisie, et le temps qu'il faudra. */
export function dessinerRoutes(ctx, vue, partie) {
  const chef = generalDe(partie.etat, partie.camp), l = partie.choisies.filter((u) => u !== chef && !u.fuite && !u.perdue);
  if (partie.etat.tour === 0 || !chef || chef.fuite || chef.perdue || !l.length) return;
  const [x0, y0] = vue.versEcran(chef.x, chef.y);
  ctx.save();
  for (const u of l) route(ctx, x0, y0, ...vue.versEcran(u.x, u.y), 0);
  if (l.length <= 5) for (const u of l) {
    const [x1, y1] = vue.versEcran(u.x, u.y), x = x0 + (x1 - x0) * 0.55, y = y0 + (y1 - y0) * 0.55, texte = `${Math.round(partie.delai(u))} s`;
    ctx.font = "700 19px Cardo, Georgia, serif";
    const large = ctx.measureText(texte).width;
    ctx.fillStyle = "rgba(23,16,13,.94)"; ctx.beginPath(); ctx.roundRect(x - 15, y - 15, large + 45, 30, 15); ctx.fill();
    piece(ctx, x, y, 11, "cavalerie", OR);
    ctx.fillStyle = OS; ctx.textBaseline = "middle"; ctx.fillText(texte, x + 18, y + 1);
  }
  ctx.restore();
}

/** Pendant le film : les cavaliers galopent, puis la troupe reçoit son ordre. */
export function dessinerCavaliers(ctx, vue, messages, poses, t, rythme) {
  if (!messages?.length) return;
  ctx.save();
  for (const m of messages) {
    const u = poses.find((v) => v.id === m.id);
    if (!u || u.perdue) continue;
    const [x1, y1] = vue.versEcran(u.x, u.y);
    if (t < m.route) {
      const k = t / m.route, [x0, y0] = vue.versEcran(m.x, m.y), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      ctx.globalAlpha = 0.6; route(ctx, x, y, x1, y1, t * 2); ctx.globalAlpha = 1;
      piece(ctx, x, y + Math.sin(t * 2.6) * 1.5, 11, "cavalerie", OR);
    }
    // L'ordre arrive : son signe s'élève au-dessus de la troupe.
    const age = (t - m.total) / rythme;
    if (age >= 0 && age < 1.7) {
      ctx.globalAlpha = Math.min(1, (1.7 - age) / 0.5);
      if (age < 0.7) { ctx.beginPath(); ctx.arc(x1, y1, 14 + age * 50, 0, 7); ctx.strokeStyle = OR; ctx.lineWidth = 5 * (1 - age / 0.7); ctx.stroke(); }
      piece(ctx, x1, y1 - Math.min(1, age / 0.25) * 6, 15, m.type, ORDRES[m.type].couleur);
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}
