// L'emblème de chaque troupe : une silhouette qu'on reconnaît sans lire. Carré de 24.
// Chaque trait dit un fait : le bouclier, l'arme ou la monture de ces hommes-là.
// p : plein ; c : creux, à la couleur du fond ; t : trait, avec son épaisseur.

const CHEVAL = "M9.5 22.5c0-4 1-6 2.8-7.8l-4.3 1.6c-1.1.4-2.3-.1-2.8-1.1l-.6-1.6 5.2-6.3.4-4 3.2 2.5C18 6.7 21 10.5 21 15.5v7z";
const SCUTUM = "M3.5 1.5C8 .3 16 .3 20.5 1.5v21c-4.5 1.2-12.5 1.2-17 0z";
const CROISSANT = "M3 5.5A9.5 9.5 0 1 0 21 5.5A11.5 8.5 0 0 1 3 5.5z";
const romain = (n) => Array.from({ length: n }, (_, i) => `M${12 + (i - (n - 1) / 2) * 3.8} 7v10`).join("") + `M${11.4 - n * 1.6} 7h${n * 3.2 + 1.2}M${11.4 - n * 1.6} 17h${n * 3.2 + 1.2}`;

export const EMBLEMES = {
  // Grecs
  hoplites: [["p", "M12 6c5 0 7.5 3 7.5 7.5 0 4-1.5 7-3 9h-3.3v-7l1.3-2.7h-5l1.3 2.7v7H7.5c-1.5-2-3-5-3-9C4.5 9 7 6 12 6z"], ["p", "M3 6.5C5 1.5 9 .5 12 .5s7 1 9 6c-3-2.3-6-2.8-9-2.8S6 4.2 3 6.5z"]],
  epilectes: [["p", "M12 .8a11.2 11.2 0 1 0 0 22.4a11.2 11.2 0 1 0 0-22.4z"], ["c", "M12 3.5l1.8 5.2 5-2.3-2.3 5L21 12l-4.5.600 2.3 5-5-2.3L12 20.5l-1.8-5.2-5 2.3 2.3-5L3 12l4.5-.6-2.3-5 5 2.3z"]],
  spartiates: [["p", "M12 .8a11.2 11.2 0 1 0 0 22.4a11.2 11.2 0 1 0 0-22.4z"], ["ct", "M6.2 18.2L12 5.2l5.8 13", 3.2]],
  peltastes: [["p", CROISSANT], ["t", "M12 .8v9", 2.4], ["p", "M12-.5l2.4 4.5H9.6z"]],
  psiloi: [["t", "M4.5 21L18 5.6M19.5 21L6 5.6", 2.6], ["p", "M20.6 2.6l-1.5 5-3.4-3zM3.4 2.6l4.9 2-3.4 3z"]],
  hippeis: [["p", CHEVAL], ["t", "M3 23L3 5", 2.2], ["p", "M3 .5l2 5H1z"]],
  // Rome : le grand bouclier porte le numéro de la ligne.
  velites: [["p", "M3.5 1l5 4.5h7l5-4.5.800 9.5-3.8 5.5L15 22.5H9L6.5 16 2.7 10.5z"], ["c", "M7 10.5l3.5 1.2-1 2zM17 10.5l-3.5 1.2 1 2zM10.5 18h3L12 20z"]],
  hastati: [["p", SCUTUM], ["ct", romain(1), 2.2]],
  principes: [["p", SCUTUM], ["ct", romain(2), 2]],
  triarii: [["p", SCUTUM], ["ct", romain(3), 1.8]],
  equites: [["p", CHEVAL], ["c", "M17.5 12a6.3 6.3 0 1 0 0 12.6a6.3 6.3 0 1 0 0-12.6z"], ["p", "M17.5 13.6a4.7 4.7 0 1 0 0 9.4a4.7 4.7 0 1 0 0-9.4z"], ["c", "M17.5 16.8a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3z"]],
  // Perse
  sparabara: [["p", "M10 2h12v20.5H10z"], ["ct", "M14 2v20.5M18 2v20.5M10 7h12M10 12.2h12M10 17.4h12", 1.3], ["t", "M7.5 2.5C.5 7 .5 17 7.5 21.5", 2.4]],
  immortels: [["p", "M12 1c4.5 0 6.5 2.6 6.5 5.3 0 2.4-1.7 3.7-1.7 5.7s1.7 3.3 1.7 5.7c0 2.7-2 5.3-6.5 5.3s-6.5-2.6-6.5-5.3c0-2.4 1.7-3.7 1.7-5.7S5.5 8.7 5.5 6.3C5.5 3.6 7.5 1 12 1z"], ["c", "M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z"], ["t", "M22 1v22", 1.8], ["p", "M22 20.5a1.9 1.9 0 1 0 0 3.5a1.9 1.9 0 1 0 0-3.5z"]],
  takabara: [["p", "M5.5 21A9.5 9.5 0 1 1 18.5 21A8.5 11 0 1 0 5.5 21z"], ["t", "M12 23V9", 2.4], ["p", "M12 5.5l2.6 5H9.4z"]],
  asabari: [["p", CHEVAL], ["t", "M5.5 1C-.5 6-.5 18 3.5 23", 2.1], ["t", "M5.5 1L3.5 23", 1.1]],
  // Carthage
  libyens: [["p", "M12 11.5l8.5 11.5h-17z"], ["t", "M3.5 10.5h17", 2.6], ["t", "M3.5 10.5V7M20.5 10.5V7", 2.2], ["p", "M12 1a3.9 3.9 0 1 0 0 7.8a3.9 3.9 0 1 0 0-7.8z"]],
  gaulois: [["p", "M12 .5c5 2.5 7.5 7 7.5 11.5s-2.5 9-7.5 11.5C7 21 4.5 16.5 4.5 12S7 3 12 .5z"], ["ct", "M12 3v18", 1.7], ["c", "M12 7.5c1.8 1.2 2.6 2.8 2.6 4.5s-.8 3.3-2.6 4.5c-1.8-1.2-2.6-2.8-2.6-4.5s.8-3.3 2.6-4.5z"]],
  iberes: [["p", "M20.5.500c1.5 6-1 9.5-5 12.5l-6 4.3-2.6-3.3C11 10.5 11 4 20.5.500z"], ["t", "M8 15.8l-3 2.7c-1.5 1.5-1.5 3.5.500 4 1.5.300 3-.7 3-2.2", 2.3]],
  baleares: [["t", "M4 22C1 12 6 4 13 3.5M8.5 22C13 18 19 14 18.5 8", 2.1], ["p", "M16.3 1.2a4.3 4.3 0 1 0 0 8.6a4.3 4.3 0 1 0 0-8.6z"], ["c", "M16.3 4a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3z"]],
  lanceurs: [["t", "M3 21L19 5M8.5 22.5L22 9", 2.2], ["p", "M22.5 1l-1.8 5.7-3.7-3.7z"], ["p", "M8 1.5a5.8 5.8 0 1 0 0 11.6a5.8 5.8 0 1 0 0-11.6z"], ["c", "M8 5.5a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 1 0 0-3.6z"]],
  numides: [["p", CHEVAL], ["t", "M1.5 12L7.5.800M1.2 21L5 14", 1.9]],
  celtiberes: [["p", CHEVAL], ["c", "M17 9.5c4.3 2 5.8 4.7 5.8 7.3S21.3 22.5 17 24.5c-4.3-2-5.8-5.1-5.8-7.7S12.7 11.5 17 9.5z"], ["p", "M17 11.7c3 1.6 4 3.3 4 5.2s-1 3.7-4 5.3c-3-1.6-4-3.4-4-5.3s1-3.6 4-5.2z"], ["ct", "M17 13v8", 1.3]],
  elephants: [["p", "M8 3c5-3 12-1 13.5 4.5.800 3-.5 6-3 7.5l-2 7.5h-4.2l-.8-5.5c-2.5.500-4 0-4.5-1.5-1 3-.5 5.5-3 7-1.3.800-2.8-.2-2.2-1.5C3.5 18 2 9 8 3z"], ["ct", "M12.5 6.5c4-1.5 6.5 1 5 5.5-1 2.5-4 2.5-5 .5", 1.5], ["c", "M7.5 8.2a1.1 1.1 0 1 0 0 2.2a1.1 1.1 0 1 0 0-2.2z"], ["t", "M7 15.5c-1 1.5-3 2-5 1.2", 1.6]],
};

const chemins = new Map();
/** Dessine l'emblème d'une troupe. `fond` est la couleur de la plaque, pour les creux. */
export function dessinerEmbleme(ctx, modele, x, y, taille, couleur, fond) {
  if (!chemins.has(modele)) chemins.set(modele, EMBLEMES[modele].map(([k, d, l]) => [k, new Path2D(d), l]));
  ctx.save();
  ctx.translate(x - taille / 2, y - taille / 2); ctx.scale(taille / 24, taille / 24);
  ctx.lineCap = ctx.lineJoin = "round";
  for (const [k, d, l] of chemins.get(modele)) {
    const teinte = k[0] === "c" ? fond : couleur;
    if (l) { ctx.strokeStyle = teinte; ctx.lineWidth = l; ctx.stroke(d); } else { ctx.fillStyle = teinte; ctx.fill(d); }
  }
  ctx.restore();
}

export const svgEmbleme = (modele) => `<svg viewBox="0 0 24 24" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${EMBLEMES[modele].map(([k, d, l]) => {
  const teinte = k[0] === "c" ? "var(--fond-embleme, #17100d)" : "currentColor";
  return l ? `<path d="${d}" fill="none" stroke="${teinte}" stroke-width="${l}"/>` : `<path d="${d}" fill="${teinte}"/>`;
}).join("")}</svg>`;
