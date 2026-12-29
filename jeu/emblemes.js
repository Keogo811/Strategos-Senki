// L'enseigne de chaque troupe, dans un carré de 48. La plaque a la forme de l'équipement :
// bouclier rond des hoplites, grand bouclier cintré des Romains, bouclier « violon » des
// Immortels… Les légers portent un losange ou un croissant, les archers un carré, les
// cavaliers un fanion. Le blason dit le reste : on reconnaît la troupe sans lire.
//
// Un calque = [couleur, chemin, épaisseur de trait]. Couleurs : o blanc, d or, p plaque du camp,
// s camp sombre, n noir.

const PLAQUES = {
  ronde: "M24 2.500a21.500 21.500 0 1 0 0 43a21.500 21.500 0 1 0 0-43z",
  scutum: "M8.500 4.500C17 1.800 31 1.800 39.500 4.500C42 17 42 31 39.500 43.500C31 46.200 17 46.200 8.500 43.500C6 31 6 17 8.500 4.500z",
  ovale: "M24 1.500C34 5 41 14 41 24S34 43 24 46.500C14 43 7 34 7 24S14 5 24 1.500z",
  violon: "M24 1.500C35 1.500 42.500 7.500 42.500 14.500C42.500 19.500 38.500 21.500 38.500 24S42.500 28.500 42.500 33.500C42.500 40.500 35 46.500 24 46.500S5.500 40.500 5.500 33.500C5.500 28.500 9.500 26.500 9.500 24S5.500 19.500 5.500 14.500C5.500 7.500 13 1.500 24 1.500z",
  croissant: "M11.500 2.500C5 5.500 1.500 12 1.500 19.500C1.500 35 12 45.500 24 45.500S46.500 35 46.500 19.500C46.500 12 43 5.500 36.500 2.500C35.500 10 30.500 14 24 14S12.500 10 11.500 2.500z",
  losange: "M24 .500L47.500 24L24 47.500L.500 24z",
  carre: "M3.500 3.500H44.500V44.500H3.500z",
  fanion: "M1.500 4.500H46.500L38 24L46.500 43.500H1.500z",
};
const GENERIQUES = { lourde: "ronde", legere: "losange", archers: "carre", cavalerie: "fanion" };

const rayons = (n, r0, r1, larg, x = 24, y = 24) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2, b = Math.PI / n * larg, p = (r, t) => `${(x + Math.cos(t) * r).toFixed(2)} ${(y + Math.sin(t) * r).toFixed(2)}`;
  return `M${p(r0, a - b)}L${p(r1, a)}L${p(r0, a + b)}z`;
}).join("");
const rond = (x, y, r) => `M${x} ${y - r}a${r} ${r} 0 1 0 0 ${2 * r}a${r} ${r} 0 1 0 0-${2 * r}z`;

// Une tête de cheval, tournée vers la droite, crinière au vent.
const CHEVAL = [["o", "M19 6L23.500 11C29 12.500 33 18 37.500 24.500C39.300 27.300 38.600 30.300 36 31.700C33.800 32.800 31.700 32.100 30 30.400L26.500 29C25 29.600 24.300 31 24.800 33.200C25.600 36.500 27.500 39 28.500 41.500H8.500C8 31.500 9 22 13 15.500C14.300 13.300 16 11.500 17.500 10.500z"],
  ["d", "M17.200 10.200C9.500 13.500 4 24 5 38.500L9.300 34.500L8.700 29.500L12 27.500L11.300 22.500L14.600 20.500L14.800 16L18.800 14.500z"], ["n", rond(25, 18.300, 1.700)]];
const BRIDE = ["p", "M32.500 19.500L27.800 28.600L16.500 21", 2];
const AILES = "M22 14.500C17 14.500 12.500 12.500 10.500 8.500C15 9.500 18.500 9 22 7.500zM26 14.500C31 14.500 35.500 12.500 37.500 8.500C33 9.500 29.500 9 26 7.500zM22 33.500C17 33.500 12.500 35.500 10.500 39.500C15 38.500 18.500 39 22 40.500zM26 33.500C31 33.500 35.500 35.500 37.500 39.500C33 38.500 29.500 39 26 40.500z";
const romain = (n) => {
  const l = n === 1 ? 5.4 : n === 2 ? 4.600 : 4.200, pas = 7, x0 = 24 - ((n - 1) * pas) / 2, bord = ((n - 1) * pas + l) / 2 + 2.6;
  return [["d", AILES], ["o", `M${24 - bord} 15.500H${24 + bord}V19H${24 - bord}zM${24 - bord} 29H${24 + bord}V32.500H${24 - bord}z` + Array.from({ length: n }, (_, i) => `M${x0 + i * pas - l / 2} 17H${x0 + i * pas + l / 2}V31H${x0 + i * pas - l / 2}z`).join("")]];
};
const javelot = (x0, y0, x1, y1, l = 3) => {
  const a = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(a), s = Math.sin(a), p = (d, k) => `${(x1 + c * d - s * k).toFixed(2)} ${(y1 + s * d + c * k).toFixed(2)}`;
  return [["o", `M${x0} ${y0}L${x1} ${y1}`, l], ["d", `M${p(9.500, 0)}L${p(-1.500, 4.300)}L${p(1, 0)}L${p(-1.500, -4.300)}z`]];
};

/** Trois bras qui tournent : le motif gaulois. */
const triskele = (x, y, k) => [0, 1, 2].map((i) => {
  const a = (i * Math.PI * 2) / 3, c = Math.cos(a) * k, s = Math.sin(a) * k, p = (u, v) => `${(x + u * c - v * s).toFixed(2)} ${(y + u * s + v * c).toFixed(2)}`;
  return `M${p(0, 0)}C${p(-1, -6)} ${p(3, -11.5)} ${p(8, -10)}C${p(12, -8.5)} ${p(10.5, -3.5)} ${p(6.8, -5)}`;
}).join("");

const BLASONS = {
  // Grecs
  hoplites: ["ronde", [["d", "M9.500 18.500C10.500 8 17 4.800 24 4.800S37.500 8 38.500 18.500C34 12.300 29 10.800 24 10.800S14 12.300 9.500 18.500z"], ["o", "M24 13C32 13 36.300 18.500 36.300 25.500C36.300 32 33.500 37.500 30.700 41L25.900 38.500V30.500H22.100V38.500L17.300 41C14.500 37.500 11.700 32 11.700 25.500C11.700 18.500 16 13 24 13z"], ["n", "M14 25.300C16 21.800 20.700 22.400 22.600 26.600C20 29.300 15.700 28.900 14 25.300zM34 25.300C32 21.800 27.300 22.400 25.400 26.600C28 29.300 32.300 28.900 34 25.300z"]]],
  epilectes: ["ronde", [["d", rayons(12, 9, 19, 0.72)], ["o", rond(24, 24, 8.300)], ["p", rond(24, 24, 3.200)]]],
  spartiates: ["ronde", [["o", "M24 7.500L38.500 38.500H31.500L24 21.500L16.500 38.500H9.500z"], ["d", rond(24, 33.500, 2.600)]]],
  peltastes: ["croissant", [["o", "M5.500 24.500C9 18.800 17 18.800 20.500 24.500C17 30.200 9 30.200 5.500 24.500zM27.500 24.500C31 18.800 39 18.800 42.500 24.500C39 30.200 31 30.200 27.500 24.500z"], ["n", rond(13, 24.500, 2.900) + rond(35, 24.500, 2.900)], ["d", "M24 27.500L28 36L24 42.500L20 36z"], ["d", "M7 17.500C10.500 13.500 16 13.500 19.500 17M41 17.500C37.500 13.500 32 13.500 28.500 17", 2.200]]],
  psiloi: ["losange", [...javelot(13, 35, 31, 17), ...javelot(35, 35, 17, 17)]],
  hippeis: ["fanion", [...CHEVAL, BRIDE]],
  // Rome : le grand bouclier ailé, au numéro de la ligne.
  velites: ["losange", [["o", "M12.500 11.500L20.300 16.500H27.700L35.500 11.500L37.500 23.500L31.500 30L28.500 39.500H19.500L16.500 30L10.500 23.500z"], ["d", "M14.800 15.500L18.800 18.300L14.600 22zM33.200 15.500L29.200 18.300L33.400 22z"], ["n", "M15.800 24.500L21.700 26.400L20.300 29.300zM32.200 24.500L26.300 26.400L27.700 29.300zM21 35.500H27L24 39.200z"]]],
  hastati: ["scutum", romain(1)], principes: ["scutum", romain(2)], triarii: ["scutum", romain(3)],
  equites: ["fanion", [...CHEVAL, BRIDE, ["n", rond(31, 33.500, 9.700)], ["d", rond(31, 33.500, 8)], ["p", rond(31, 33.500, 5.300)], ["o", rond(31, 33.500, 2.200)]]],
  // Perse
  sparabara: ["carre", [["s", "M4 14L14 4M4 24L24 4M4 34L34 4M4 44L44 4M14 44L44 14M24 44L44 24M34 44L44 34", 1.800], ["o", "M17 7C38 13 38 35 17 41", 4], ["o", "M17 7L11.500 24L17 41", 1.600], ["n", "M9 24H34", 5.500], ["d", "M9 24H34", 3], ["d", "M43 24L31.500 18V30z"]]],
  immortels: ["violon", [["d", rond(24, 24, 6)], ["p", rond(24, 24, 2.600)], ["o", "M21 15C18 10.500 13.500 8.500 9.500 9.500C10.500 13 13.500 16.500 19 17.500zM27 15C30 10.500 34.500 8.500 38.500 9.500C37.500 13 34.500 16.500 29 17.500zM21 33C18 37.500 13.500 39.500 9.500 38.500C10.500 35 13.500 31.500 19 30.500zM27 33C30 37.500 34.500 39.500 38.500 38.500C37.500 35 34.500 31.500 29 30.500z"], ["o", "M24 5.500V14M24 34V42.500", 3]]],
  takabara: ["croissant", [["o", "M24 41.500V18", 3.600], ["d", "M22 17.500C15 14.500 9.500 18 8.500 25C13 22 18 23 22 26.500zM26 17.500H36.500L39.500 22L36.500 26.500H26z"]]],
  asabari: ["fanion", [...CHEVAL, BRIDE, ["n", "M30.500 13C43.500 19 43.500 34 30.500 41", 5.500], ["d", "M30.500 13C41.500 19.500 41.500 34 30.500 41", 3.200], ["o", "M30.500 13V41", 1.500]]],
  // Carthage
  libyens: ["ronde", [["o", "M24 20.500L35.500 39H12.500z"], ["d", "M10.500 14.500V19.500H37.500V14.500", 3.600], ["o", rond(24, 11.500, 5.600)]]],
  gaulois: ["ovale", [["o", triskele(24, 24, 1.180), 3.400], ["d", rond(24, 24, 3.400)], ["d", "M24 5.500V8.500M24 39.500V42.500", 3.200]]],
  iberes: ["ovale", [["o", "M33.500 8.500C36.500 17 32.500 24 26 29.500L20.500 34.200L16.300 29.700C22.500 24 22.800 15.500 33.500 8.500z"], ["d", "M22 35.500L15 28.500", 3.400], ["d", "M18 32.500L14.500 36C12.500 38.500 15.500 41.500 18.500 39.500", 3]]],
  baleares: ["losange", [["o", "M25.500 7.500L13.500 27.500M25.500 7.500L34.500 27.500", 2.600], ["o", "M13.500 27C16 39 32 39 34.500 27", 4.200], ["d", rond(24, 26.500, 6.300)]]],
  lanceurs: ["losange", [...javelot(12, 34, 30, 16), ...javelot(20, 41, 36, 25), ["n", rond(18.500, 21, 8.700)], ["d", rond(18.500, 21, 7.200)], ["p", rond(18.500, 21, 4.700)], ["o", rond(18.500, 21, 2)]]],
  numides: ["fanion", [CHEVAL[0], ["n", CHEVAL[1][1]], CHEVAL[2], ["n", "M4 25L31 39.500", 5.500], ["d", "M4 25L31 39.500", 2.800], ["d", "M39.500 43.500L28 42.500L32 35z"]]],
  celtiberes: ["fanion", [...CHEVAL, BRIDE, ["n", "M31 20C39 24 39 38 31 43C23 38 23 24 31 20z"], ["d", "M31 22.500C36.500 26 36.500 37 31 40.500C25.500 37 25.500 26 31 22.500z"], ["p", "M31 24V39", 2.200], ["o", rond(31, 31.500, 2.400)]]],
};
export const EMBLEMES = BLASONS;
/** La forme de la plaque d'une troupe, même neutre. */
const plaqueDe = (u) => PLAQUES[BLASONS[u.modele]?.[0] ?? GENERIQUES[u.type]];

const chemins = new Map();
const chemin = (d) => { if (!chemins.has(d)) chemins.set(d, new Path2D(d)); return chemins.get(d); };
const NOIR = "#17100d", OS = "#fff4d6", OR = "#f4c24a";

/** Dessine l'enseigne d'une troupe à l'écran. `cadre` : l'épaisseur et la couleur du bord. */
export function dessinerEnseigneDe(ctx, u, x, y, taille, camp, { bord = camp.casque, epais = 3, noir = 7, fond = camp.plaque, blason = true } = {}) {
  const p = chemin(plaqueDe(u)), couleurs = { o: OS, d: OR, p: fond, s: camp.cimier, n: NOIR };
  ctx.save();
  ctx.translate(x - taille / 2, y - taille / 2); ctx.scale(taille / 48, taille / 48);
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = NOIR; ctx.lineWidth = noir + epais; ctx.stroke(p);
  ctx.strokeStyle = bord; ctx.lineWidth = epais; ctx.stroke(p);
  ctx.fillStyle = fond; ctx.fill(p);
  if (blason) for (const [c, d, l] of BLASONS[u.modele]?.[1] ?? []) {
    if (l) { ctx.strokeStyle = couleurs[c]; ctx.lineWidth = l; ctx.stroke(chemin(d)); } else { ctx.fillStyle = couleurs[c]; ctx.fill(chemin(d)); }
  }
  ctx.restore();
}

/** La même enseigne pour les menus. Les couleurs du camp viennent du style : --plaque, --sombre, --bord. */
export function svgEmbleme(modele) {
  const [forme, blason] = BLASONS[modele], couleurs = { o: OS, d: OR, p: "var(--plaque, #b81d18)", s: "var(--sombre, #8e1410)", n: NOIR };
  // Une petite marge : le contour déborde de la plaque.
  return `<svg class="embleme" viewBox="-3 -3 54 54" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><path d="${PLAQUES[forme]}" fill="${couleurs.p}" stroke="${NOIR}" stroke-width="6.500"/><path d="${PLAQUES[forme]}" fill="${couleurs.p}" stroke="var(--bord, #f6cf83)" stroke-width="2.600"/>${blason.map(([c, d, l]) => (l ? `<path d="${d}" fill="none" stroke="${couleurs[c]}" stroke-width="${l}"/>` : `<path d="${d}" fill="${couleurs[c]}"/>`)).join("")}</svg>`;
}

/** Le tracé de la plaque et le blason en SVG, pour qui veut les poser ailleurs (la frise du menu). */
export function plaqueEtBlason(modele, camp) {
  const [forme, blason] = BLASONS[modele], couleurs = { o: OS, d: OR, p: camp.plaque, s: camp.cimier, n: NOIR };
  return [PLAQUES[forme], blason.map(([c, d, l]) => (l ? `<path d="${d}" fill="none" stroke="${couleurs[c]}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="${d}" fill="${couleurs[c]}"/>`)).join("")];
}
