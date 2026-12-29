// Les icônes du jeu, dessinées pour lui, dans un carré de 24. `plein` se remplit, `trait` se trace.
const ICONES = {
  // Troupes
  lourde: { plein: "M10 5.2a6.8 6.8 0 1 0 0 13.6a6.8 6.8 0 1 0 0-13.6zM20 .8l2 4.6h-4z", trait: "M20 4v18.5" },
  legere: { plein: "M20.6 2.6l-1.5 5-3.4-3zM3.4 2.6l4.9 2-3.4 3z", trait: "M4.5 21L18 5.6M19.5 21L6 5.6" },
  archers: { plein: "M23 12l-5.5-3.4v6.8z", trait: "M8 2c8 4 8 16 0 20M8 2L5 12l3 10M2 12h16" },
  cavalerie: { plein: "M8.5 22c0-4.2 1-6.2 3-8.2l-4.4 1.7c-1.2.5-2.5 0-3-1.1l-.7-1.7L8.8 6.7 9.2 2.5l3.4 2.6C17.2 6 20.5 10 20.5 15.2V22z", trait: "" },
  // Ordres
  marcher: { plein: "", trait: "M4.5 5l7 7-7 7M12.5 5l7 7-7 7" },
  charger: { plein: "M23 12l-9-6v3.8H5v4.4h9V18z", trait: "M1.5 6.5h6M1.5 17.5h6" },
  tenir: { plein: "M12 1.5l8.5 3v6.7c0 5.3-3.5 9-8.5 11.3-5-2.3-8.5-6-8.5-11.3V4.5z", trait: "" },
  harceler: { plein: "M22.5 13.8l-6.5-1.4 4-4.3z", trait: "M2.5 15.5C6 6.5 13 4.5 18.5 10M4 20.5h2.5M10.7 20.5h2.5M17.5 20.5h2.5" },
  replier: { plein: "M1.5 9.5l8-5.5v11z", trait: "M21 20v-4.5a6 6 0 0 0-6-6H8" },
  // Événements
  fuite: { plein: "M10.2 1.8L2.8 4.5v6.7c0 5 3 8.6 7 11l1.6-6.3-3-4 3.2-4zM14.4 2.6l6.9 2.3v6.3c0 4.9-2.7 8.3-6.9 10.7l1.5-6-3-4 3.2-4z", trait: "" },
  percee: { plein: "M23 12l-8.5-6v3.6H2v4.8h12.5V18z", trait: "M17 1.5v4M17 18.5v4" },
  flanc: { plein: "M3 10.5h9.5V22H3zM14 16l5.2-4.5v3h4v3h-4v3zM6 1.5h3.5l-.6 6H6.6z", trait: "" },
  brisee: { plein: "M8.5 1l1.4 4.2-3.3-1zM15 1l1.4 4.2-3.3-1zM21.5 1l1.4 4.2-3.3-1z", trait: "M8 4.5L3 22M14.5 4.5L9.5 22M21 4.5L16 22" },
  choc: { plein: "M1.5 4.5L11 12l-9.5 7.5zM22.5 4.5L13 12l9.5 7.5z", trait: "" },
  rallie: { plein: "M7.5 2.5H21l-3.5 5 3.5 5H7.5z", trait: "M6 1.5v21" },
  general: { plein: "M12 1.5l3.2 6.7 7.3 1-5.3 5.1 1.3 7.3-6.5-3.5-6.5 3.5 1.3-7.3L1.5 9.2l7.3-1z", trait: "" },
  releve: { plein: "M1.5 7l6-4.5v9zM22.5 17l-6-4.5v9z", trait: "M7 7h13.5M17 17H3.5" },
  consigne: { plein: "", trait: "M5 3h14v18H5zM8.5 12.5l2.5 2.5 4.5-6" },
  // Outils
  son: { plein: "M3 9h4l6-5v16l-6-5H3z", trait: "M16.5 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13" },
  muet: { plein: "M3 9h4l6-5v16l-6-5H3z", trait: "M16.5 9.5l5 5M21.5 9.5l-5 5" },
  gauche: { plein: "M3 10.5l1-7 5.5 4.5z", trait: "M6 8.5a8 8 0 1 1-1.5 7" },
  droite: { plein: "M21 10.5l-1-7-5.5 4.5z", trait: "M18 8.5a8 8 0 1 0 1.5 7" },
};
ICONES.perdue = ICONES.fuite;

const chemins = new Map();

/** Dessine une icône centrée en (x, y), à l'écran. */
export function dessinerIcone(ctx, nom, x, y, taille, couleur) {
  if (!chemins.has(nom)) chemins.set(nom, { plein: new Path2D(ICONES[nom].plein), trait: new Path2D(ICONES[nom].trait) });
  const c = chemins.get(nom);
  ctx.save();
  ctx.translate(x - taille / 2, y - taille / 2);
  ctx.scale(taille / 24, taille / 24);
  ctx.fillStyle = ctx.strokeStyle = couleur;
  ctx.lineWidth = 2.6;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.fill(c.plein);
  ctx.stroke(c.trait);
  ctx.restore();
}

export const svgIcone = (nom) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[nom].plein}" fill="currentColor"/><path d="${ICONES[nom].trait}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
