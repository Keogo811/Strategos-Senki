// Les signes d'un fait marquant : un médaillon qui surgit à l'endroit où ça se passe.
import { dessinerIcone } from "./icones.js";
import { BON, EVENEMENTS } from "./textes.js";
import { NOIR, OS } from "./dessin-unites.js";

const DUREE = 2.8; // secondes réelles, quelle que soit la vitesse du film

export function dessinerSignes(ctx, vue, nouvelles, t, rythme, camp, gauche = 300) {
  const places = [];
  for (const e of nouvelles) {
    const age = (t - e.t) / rythme;
    if (age < 0 || age > DUREE || !(e.type in EVENEMENTS) || e.type === "javelots" || e.type === "assaut" || e.type === "moment") continue;
    let [x, y] = vue.versEcran(e.x, e.y);
    // Hors de l'écran, le signe reste au bord : on sait de quel côté regarder.
    x = Math.max(gauche + 85, Math.min(vue.largeur - 60, x));
    y = Math.max(90, Math.min(vue.hauteur - 170, y));
    // Deux faits au même endroit s'empilent au lieu de se cacher.
    while (places.some(([a, b]) => Math.abs(a - x) < 70 && Math.abs(b - y) < 52)) y -= 54;
    places.push([x, y]);

    const bon = BON.has(e.type) === (e.camp === camp);
    const couleur = e.type === "choc" ? OS : bon ? "#ffc81f" : "#ff4326";
    const arrivee = Math.min(1, age / 0.22), depart = Math.min(1, (DUREE - age) / 0.5);
    const taille = (e.type === "choc" || e.type === "consigne" ? 14 : 24) * (1 + 0.7 * (1 - arrivee));
    ctx.save();
    ctx.globalAlpha = depart;
    // Une onde sur le sol : l'œil est attiré même s'il regardait ailleurs.
    const onde = Math.min(1, age / 0.9);
    if (onde < 1 && e.type !== "consigne") {
      ctx.beginPath(); ctx.arc(x, y, taille + onde * 62, 0, 7);
      ctx.strokeStyle = couleur; ctx.lineWidth = 5 * (1 - onde); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x, y, taille, 0, 7);
    ctx.strokeStyle = NOIR; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = couleur; ctx.fill();
    dessinerIcone(ctx, e.type, x, y, taille * 1.25, NOIR);
    const { titre } = EVENEMENTS[e.type];
    if (titre) {
      ctx.font = "700 21px Cardo, Georgia, serif";
      ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.lineJoin = "round";
      ctx.strokeStyle = NOIR; ctx.lineWidth = 6; ctx.strokeText(titre, x, y + taille + 4);
      ctx.fillStyle = couleur; ctx.fillText(titre, x, y + taille + 4);
    }
    ctx.restore();
  }
}
