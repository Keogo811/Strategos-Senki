// Le temps qu'il fait, par-dessus la carte : la pluie, la neige, la poussière. À l'écran, pas au sol.
import { hasardCase } from "../moteur/bruit.js";

/** Rend vrai si ça bouge : il faut alors redessiner sans cesse. */
export function dessinerCiel(ctx, vue, cle, temps, { calme = false } = {}) {
  if (!cle || cle === "clair" || cle === "brouillard") return false;
  const L = vue.largeur, H = vue.hauteur, t = calme ? 0 : temps;
  ctx.save();
  if (cle === "pluie") {
    ctx.fillStyle = "rgba(38,48,62,.2)"; ctx.fillRect(0, 0, L, H);
    ctx.strokeStyle = "rgba(214,226,238,.3)"; ctx.lineWidth = 1.1; ctx.beginPath();
    for (let i = 0; i < 260; i++) {
      const v = 1.25 + hasardCase(i, 1, 9) * 0.7, y = ((hasardCase(i, 2, 9) + t * v) % 1) * (H + 80) - 60, x = ((hasardCase(i, 3, 9) * 1.2 - (y / H) * 0.1) % 1.2) * L;
      ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 24 + 22 * hasardCase(i, 4, 9));
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(214,226,238,.22)"; ctx.beginPath(); // les gouttes au sol
    for (let i = 0; i < 70; i++) { const p = (t * 1.8 + hasardCase(i, 5, 9)) % 1, k = Math.floor(t * 1.8 + hasardCase(i, 5, 9)), x = hasardCase(i, k, 10) * L, y = hasardCase(i, k, 11) * H; ctx.moveTo(x + p * 7, y); ctx.ellipse(x, y, p * 7, p * 3.4, 0, 0, 6.3); }
    ctx.stroke();
  } else if (cle === "neige") {
    ctx.fillStyle = "rgba(214,226,240,.1)"; ctx.fillRect(0, 0, L, H);
    ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.beginPath();
    for (let i = 0; i < 230; i++) {
      const v = 0.05 + hasardCase(i, 1, 9) * 0.08, r = 0.9 + hasardCase(i, 4, 9) * 2, y = ((hasardCase(i, 2, 9) + t * v) % 1) * (H + 20) - 10, x = ((hasardCase(i, 3, 9) + Math.sin(t * 0.5 + i) * 0.012 + t * 0.014) % 1) * L;
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.3);
    }
    ctx.fill();
  } else if (cle === "vent") {
    ctx.fillStyle = "rgba(206,172,112,.13)"; ctx.fillRect(0, 0, L, H);
    for (let i = 0; i < 9; i++) {
      const y = hasardCase(i, 1, 9) * H, r = 150 + hasardCase(i, 2, 9) * 190, x = ((hasardCase(i, 3, 9) + t * (0.05 + 0.05 * hasardCase(i, 4, 9))) % 1) * (L + 2 * r) - r, g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, "rgba(222,190,130,.24)"); g.addColorStop(1, "rgba(222,190,130,0)");
      ctx.save(); ctx.translate(x, y); ctx.scale(1.9, 0.6); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
    }
    ctx.strokeStyle = "rgba(240,216,164,.32)"; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 80; i++) { const x = ((hasardCase(i, 5, 9) + t * (0.35 + 0.3 * hasardCase(i, 6, 9))) % 1) * (L + 80) - 40, y = hasardCase(i, 7, 9) * H + Math.sin(t + i) * 8; ctx.moveTo(x, y); ctx.lineTo(x + 14 + 20 * hasardCase(i, 8, 9), y - 1); }
    ctx.stroke();
  } else if (cle === "chaleur") {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,214,130,.17)"); g.addColorStop(1, "rgba(255,190,100,.05)"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);
    ctx.restore(); return false;
  }
  ctx.restore();
  return !calme;
}
