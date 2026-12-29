// Les icônes du jeu, dessinées pour lui, dans un carré de 24. `plein` se remplit (un tracé dans un
// autre fait un trou), `trait` se trace. Des armes, des boucliers, un rouleau : rien qui sorte de l'époque.
export const ICONES = {
  // Troupes
  lourde: { plein: "M10 5.2a6.8 6.8 0 1 0 0 13.6a6.8 6.8 0 1 0 0-13.6zM20 .8l2 4.6h-4z", trait: "M20 4v18.5" },
  legere: { plein: "M20.6 2.6l-1.5 5-3.4-3zM3.4 2.6l4.9 2-3.4 3z", trait: "M4.5 21L18 5.6M19.5 21L6 5.6" },
  archers: { plein: "M23 12l-5.5-3.4v6.8z", trait: "M8 2c8 4 8 16 0 20M8 2L5 12l3 10M2 12h16" },
  cavalerie: { plein: "M8.5 22c0-4.2 1-6.2 3-8.2l-4.4 1.7c-1.2.5-2.5 0-3-1.1l-.7-1.7L8.8 6.7 9.2 2.5l3.4 2.6C17.2 6 20.5 10 20.5 15.2V22z", trait: "" },
  // Ordres
  marcher: { plein: "M1.500 4L13 12L1.500 20L5.500 12zM11.500 4L23 12L11.500 20L15.500 12z", trait: "" },
  charger: { plein: "M23.700 12L12.500 5L15 10.300H8.500V13.700H15L12.500 19z", trait: "M2 12H4.500M2.500 6.500H8.500M2.500 17.500H8.500" },
  tenir: { plein: "M4.500 1.800C9 .200 15 .200 19.500 1.800C21 8 21 16 19.500 22.200C15 23.800 9 23.800 4.500 22.200C3 16 3 8 4.500 1.800zM10.900 3.500H13.100V7H10.900zM10.900 17H13.100V20.500H10.900zM12 8.200a3.800 3.800 0 1 0 0 7.600a3.800 3.800 0 1 0 0-7.600zM12 10.200a1.800 1.800 0 1 0 0 3.600a1.800 1.800 0 1 0 0-3.600z", trait: "" },
  harceler: { plein: "M23.200 .800L21 10L13.900 3z", trait: "M5.500 18.500L17.500 6.500M2 12.500L7 7.500M11.500 22L16.500 17" },
  replier: { plein: "M.300 9.200L11.500 2L8.800 9.200L11.500 16.400z", trait: "M9 9.200H15A6.300 6.300 0 0 1 21.300 15.500V21.500" },
  // Événements
  fuite: { plein: "M10.800 1.400A10.800 10.800 0 0 0 7.800 21.900L10.800 15.400L6.800 11.900L11.800 7.200zM14.800 1.600A10.800 10.800 0 0 1 12.300 22.700L15.600 15.400L11.700 11.900L16.700 7.200z", trait: "" },
  percee: { plein: "M23.700 12L13.500 4.500V9.300H.500V14.700H13.500V19.500zM7.500 .500H11.500V6.800H7.500zM7.500 17.200H11.500V23.500H7.500z", trait: "" },
  flanc: { plein: "M1.500 8.500H10.500V22.500H1.500zM6 .800L10 6.500H2zM12 15.500L19 9.800V13.300H23.700V17.700H19V21.200z", trait: "" },
  brisee: { plein: "M23.800 13.200L15.200 14.900L18 6.700z", trait: "M2.300 21.700L10.200 13.800M9.700 7.400L16.500 10.300M14 17L16.500 19.500M6.500 9L4 6.500" },
  choc: { plein: "M23.200 .800L21.600 6.200L9.200 18.600L5.400 14.800L17.800 2.400zM.800 .800L2.400 6.200L7 10.800L10.800 7L6.200 2.400zM17 13.200L18.600 14.800L14.800 18.600L13.200 17z", trait: "M3.400 13.600L10.400 20.600M6 18L2.600 21.400M20.600 13.600L13.600 20.600M18 18L21.400 21.400" },
  rallie: { plein: "M7 2.800C11.500 0 14.500 6 23 3L19.500 8.300L23 13.600C14.500 16.600 11.500 10.600 7 13.400z", trait: "M4.500 1.500V22.500" },
  general: { plein: "M12 1.5l3.2 6.7 7.3 1-5.3 5.1 1.3 7.3-6.5-3.5-6.5 3.5 1.3-7.3L1.5 9.2l7.3-1z", trait: "" },
  chefmort: { plein: "M12 1.5l3.2 6.7 7.3 1-5.3 5.1.2 1.1L6.700 5.800l2.100-.4zM4.900 8.700L1.5 9.200l5.300 5.100-1.300 7.300L12 18.100l6.500 3.500-.5-2.900z", trait: "M2 2.5L22 22" },
  releve: { plein: "M.800 7L9 1.300L7 7L9 12.700zM23.200 17L15 11.300L17 17L15 22.700z", trait: "M8 7H20.500M16 17H3.500" },
  consigne: { plein: "M2 1.200H22V6H2zM2 18H22V22.800H2z", trait: "M5 6V18M19 6V18M8.800 11.800L11 14L15.200 9.600" },
  camp: { plein: "M12 3.500L23.300 22H15.800L12 14.800L8.200 22H.700zM12 .200L17.500 1.700L12 3.400z", trait: "" },
  // Situations et actions des consignes
  approche: { plein: "M.800 4.500L10.500 12L.800 19.500L3.800 12z", trait: "M13 7L17 12L13 17M20.500 3.500V20.500" },
  voisine: { plein: "M4 3h7v13l-3.5 5L4 16z", trait: "M16.5 21V11M13 14.5L16.5 11l3.5 3.5" },
  courage: { plein: "M12.500 .600C13.500 6 19.800 9 19.800 15.500C19.800 20.200 16.500 23.400 12 23.400S4.200 20.200 4.200 15.500C4.200 12 6.300 9.300 8 7.200C8.300 9.300 9.200 10.700 10.500 11.200C10 7.500 10.500 3.500 12.500 .600zM12.200 14C10 16 9 17.300 9 18.900A3.100 3.100 0 0 0 15.200 18.900C15.200 17.300 14.400 16 12.200 14z", trait: "" },
  rangs: { plein: "M3 4h5v5H3zM16 2.5h5v5h-5zM9.5 11h5v5h-5zM2.5 17h5v5h-5zM17.5 15.5h5v5h-5z", trait: "" },
  recule: { plein: "M.500 12L11 5.500L8.500 12L11 18.500z", trait: "M9 12H15.500M20 3.500V20.500" },
  face: { plein: "M21.5 3.5v8h-8z", trait: "M19 10a8 8 0 1 0 1 6" },
  soutenir: { plein: "M2 3.500C5 2.300 9 2.300 12 3.500C13 9 13 15 12 20.500C9 21.700 5 21.700 2 20.500C1 15 1 9 2 3.500zM7 9.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5z", trait: "M15 4.300C17 3.700 19 3.700 21.300 4.500C22.300 9.500 22.300 14.500 21.300 19.500C19 20.300 17 20.300 15 19.700" },
  relever: { plein: "M.800 7L9 1.300L7 7L9 12.700zM23.200 17L15 11.300L17 17L15 22.700z", trait: "M8 7H20.500M16 17H3.500" },
  consignes: { plein: "M2 1.200H22V6H2zM2 18H22V22.800H2z", trait: "M5 6V18M19 6V18M9.500 10H14.500M9.500 14H14.500" },
  // Outils
  retour: { plein: "", trait: "M14.5 4.5L6.5 12l8 7.5" },
  replier_liste: { plein: "", trait: "M5 15.5l7-7 7 7" },
  musique: { plein: "M9 17.5a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0zM22 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0z", trait: "M8 17.5V5l13-2.5V15" },
  reglages: { plein: "", trait: "M3 6h9M17 6h4M3 12h3M11 12h10M3 18h11M19 18h2M14.5 3.5v5M8.5 9.5v5M16.5 15.5v5" },
  son: { plein: "M3 9h4l6-5v16l-6-5H3z", trait: "M16.5 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13" },
  muet: { plein: "M3 9h4l6-5v16l-6-5H3z", trait: "M16.5 9.5l5 5M21.5 9.5l-5 5" },
  gauche: { plein: "M3 10.5l1-7 5.5 4.5z", trait: "M6 8.5a8 8 0 1 1-1.5 7" },
  droite: { plein: "M21 10.5l-1-7-5.5 4.5z", trait: "M18 8.5a8 8 0 1 0 1.5 7" },
};
ICONES.perdue = { plein: "M12 .800C5.600 .800 1.800 5.200 1.800 10.600C1.800 14.200 3.600 16.500 6.300 17.800V23H17.700V17.800C20.400 16.500 22.200 14.200 22.200 10.600C22.200 5.200 18.400 .800 12 .800zM7.800 8.300a2.700 2.700 0 1 0 0 5.400a2.700 2.700 0 1 0 0-5.400zM16.200 8.300a2.700 2.700 0 1 0 0 5.400a2.700 2.700 0 1 0 0-5.400zM12 13.500L13.700 16.800H10.300zM9.500 19.500H10.700V23H9.500zM13.300 19.500H14.500V23H13.300z", trait: "" };
ICONES.nouvelle = ICONES.camp;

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
  ctx.fill(c.plein, "evenodd");
  ctx.stroke(c.trait);
  ctx.restore();
}

export const svgIcone = (nom) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[nom].plein}" fill="currentColor" fill-rule="evenodd"/><path d="${ICONES[nom].trait}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
