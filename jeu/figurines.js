// Les hommes vus du ciel. Une figurine = 10 hommes. Chaque troupe a son casque, son bouclier
// et son arme : on la reconnaît sans lire. Dessinées une fois par taille, puis recopiées.
// Repère : l'homme est au centre, il regarde vers les x, sa main droite est vers les y.
// L'unité est le rayon de la figurine.
import { hasardCase } from "../moteur/bruit.js";
import { epaisseur } from "../moteur/unites.js";

const BRONZE = "#d9a441", FER = "#aeb0ad", BOIS = "#d8b377", ENCRE = "#1a110d", PEAU = "#c98f63", PEAU_SOMBRE = "#8a5a3a", LIN = "#eadfc2";
// `rayon` : taille en mètres sur la carte. `rangs` : rangs dessinés.
const FIGURINES = {
  lourde: { rayon: 1.95, rangs: 3, tete: "corinthien", bouclier: "aspis", arme: "lance", tunique: LIN },
  legere: { rayon: 1.5, rangs: 3, tete: "cheveux", bouclier: "aucun", arme: "javelots", tunique: "clair" },
  cavalerie: { rayon: 1.75, rangs: 2, tete: "petase", bouclier: "aucun", arme: "lance", tunique: "clair", cheval: true },

  hoplites: { rayon: 1.95, rangs: 3, tete: "corinthien", bouclier: "aspis", arme: "lance", tunique: LIN },
  epilectes: { rayon: 2, rangs: 3, tete: "corinthien", bouclier: "aspis", motif: "soleil", arme: "lance", tunique: "manteau", cape: true },
  spartiates: { rayon: 1.98, rangs: 3, tete: "corinthien", bouclier: "aspis", motif: "lambda", arme: "lance", tunique: "manteau", cape: true },
  peltastes: { rayon: 1.65, rangs: 3, tete: "bonnet", bouclier: "croissant", arme: "javelots", tunique: "clair" },
  psiloi: { rayon: 1.45, rangs: 3, tete: "cheveux", bouclier: "aucun", arme: "javelots", tunique: "clair" },
  hippeis: { rayon: 1.75, rangs: 2, tete: "petase", bouclier: "aucun", arme: "lance", tunique: "clair", cape: true, cheval: true },

  velites: { rayon: 1.6, rangs: 3, tete: "loup", bouclier: "rond", arme: "javelots", tunique: "clair" },
  hastati: { rayon: 1.85, rangs: 3, tete: "plumes", bouclier: "scutum", arme: "glaive", tunique: LIN },
  principes: { rayon: 1.9, rangs: 3, tete: "plumes", bouclier: "scutum", motif: "ailes", arme: "glaive", tunique: "clair", armure: FER },
  triarii: { rayon: 1.95, rangs: 2, tete: "crin", bouclier: "scutum", motif: "ailes", arme: "lance", tunique: "manteau", armure: FER },
  equites: { rayon: 1.75, rangs: 2, tete: "crin", bouclier: "rond", arme: "lance", tunique: LIN, armure: FER, cheval: true },

  sparabara: { rayon: 1.65, rangs: 4, tete: "tiare", bouclier: "aucun", arme: "arc", tunique: "clair" },
  immortels: { rayon: 1.7, rangs: 4, tete: "tiare", bouclier: "violon", arme: "lance", tunique: "or", carquois: true },
  takabara: { rayon: 1.65, rangs: 3, tete: "tiare", bouclier: "croissant", arme: "lance", tunique: "clair" },
  asabari: { rayon: 1.75, rangs: 2, tete: "tiare", bouclier: "aucun", arme: "arc", tunique: "or", cheval: true, tapis: true },

  libyens: { rayon: 1.95, rangs: 3, tete: "thrace", bouclier: "aspis", motif: "tanit", arme: "lance", tunique: LIN, armure: FER, peau: PEAU_SOMBRE },
  gaulois: { rayon: 1.95, rangs: 3, tete: "blond", bouclier: "oval", arme: "epee", tunique: "peau" },
  iberes: { rayon: 1.85, rangs: 3, tete: "bonnet", bouclier: "oval", arme: "falcata", tunique: "lin borde" },
  baleares: { rayon: 1.45, rangs: 3, tete: "cheveux", bouclier: "aucun", arme: "fronde", tunique: "clair" },
  lanceurs: { rayon: 1.55, rangs: 3, tete: "cheveux", bouclier: "rond", arme: "javelots", tunique: "clair", peau: PEAU_SOMBRE },
  numides: { rayon: 1.7, rangs: 2, tete: "tresses", bouclier: "rond", arme: "javelots", tunique: LIN, peau: PEAU_SOMBRE, cheval: true, petit: true },
  celtiberes: { rayon: 1.8, rangs: 2, tete: "crin", bouclier: "oval", arme: "lance", tunique: "manteau", cape: true, cheval: true },
};
export const figurine = (u) => FIGURINES[u.modele] ?? FIGURINES[u.type];

const ellipse = (c, x, y, rx, ry, couleur, contour = 0.1, angle = 0) => {
  c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, 7); c.fillStyle = couleur; c.fill();
  if (contour) { c.strokeStyle = ENCRE; c.lineWidth = contour; c.stroke(); }
};
const trait = (c, points, couleur, l) => {
  c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineCap = c.lineJoin = "round"; c.strokeStyle = couleur; c.lineWidth = l; c.stroke();
};
const forme = (c, d, couleur, contour = 0.1) => {
  const p = new Path2D(d); c.fillStyle = couleur; c.fill(p);
  if (contour) { c.strokeStyle = ENCRE; c.lineWidth = contour; c.lineJoin = "round"; c.stroke(p); }
};
/** Une arme d'hast : le bois, cerné de sombre, et le fer au bout. */
function hampe(c, x0, x1, y, fer = 0.34, l = 0.13) {
  trait(c, [[x0, y], [x1, y]], ENCRE, l + 0.12); trait(c, [[x0, y], [x1, y]], BOIS, l);
  forme(c, `M${x1 - 0.05} ${y - 0.16}L${x1 + fer * 1.5} ${y}L${x1 - 0.05} ${y + 0.16}z`, "#eceae0", 0.08);
}

const BOUCLIERS = {
  aspis(c, f, camp, x) {
    ellipse(c, x, -0.32, 0.98, 1.02, BRONZE, 0.13);
    ellipse(c, x, -0.32, 0.8, 0.84, camp.manteau, 0.06);
    if (f.motif === "soleil") for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; trait(c, [[x + Math.cos(a) * 0.2, -0.32 + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.62, -0.32 + Math.sin(a) * 0.62]], "#fff1c4", 0.14); }
    else if (f.motif === "tanit") { forme(c, `M${x + 0.02} -0.32L${x - 0.55} -0.72V0.08z`, "#fff1c4", 0); ellipse(c, x + 0.36, -0.32, 0.18, 0.18, "#fff1c4", 0); trait(c, [[x + 0.08, -0.8], [x + 0.08, 0.16]], "#fff1c4", 0.12); }
    else if (f.motif === "lambda") trait(c, [[x - 0.45, -0.72], [x + 0.5, -0.32], [x - 0.45, 0.08]], "#fff1c4", 0.2);
    else ellipse(c, x, -0.32, 0.27, 0.27, BRONZE, 0.05);
  },
  rond(c, f, camp, x) { ellipse(c, x, -0.42, 0.62, 0.64, BRONZE, 0.12); ellipse(c, x, -0.42, 0.47, 0.49, camp.manteau, 0); ellipse(c, x, -0.42, 0.16, 0.16, BRONZE, 0.05); },
  scutum(c, f, camp, x) {
    // Vu d'en haut, le bouclier cintré est un arc épais devant l'homme.
    forme(c, `M${x + 0.02} -1.2C${x + 0.62} -0.8 ${x + 0.62} 0.42 ${x + 0.02} 0.82L${x - 0.3} 0.68C${x + 0.16} 0.3 ${x + 0.16} -0.68 ${x - 0.3} -1.06z`, camp.manteau, 0.12);
    trait(c, [[x + 0.02, -1.13], [x + 0.36, -0.6], [x + 0.4, -0.19], [x + 0.36, 0.22], [x + 0.02, 0.75]], camp.casque, 0.12);
    if (f.motif) { trait(c, [[x + 0.1, -0.7], [x + 0.22, -0.4]], "#fff1c4", 0.1); trait(c, [[x + 0.1, 0.32], [x + 0.22, 0.02]], "#fff1c4", 0.1); }
    ellipse(c, x + 0.3, -0.19, 0.2, 0.24, FER, 0.08);
  },
  croissant(c, f, camp, x) {
    forme(c, `M${x - 0.35} -1.18C${x + 0.75} -1.25 ${x + 0.95} 0.35 ${x + 0.1} 0.62C${x + 0.38} 0.1 ${x + 0.3} -0.72 ${x - 0.35} -1.18z`, camp.manteau, 0.11);
    trait(c, [[x + 0.06, -1.02], [x + 0.5, -0.6], [x + 0.5, 0], [x + 0.28, 0.42]], camp.casque, 0.1);
  },
  violon(c, f, camp, x) {
    forme(c, `M${x} -1.2C${x + 0.75} -1.3 ${x + 0.8} -0.6 ${x + 0.42} -0.32C${x + 0.8} -0.04 ${x + 0.75} 0.66 ${x} 0.56C${x - 0.42} 0.4 ${x - 0.42} -0.02 ${x - 0.1} -0.32C${x - 0.42} -0.62 ${x - 0.42} -1.05 ${x} -1.2z`, camp.manteau, 0.12);
    ellipse(c, x + 0.16, -0.32, 0.2, 0.22, BRONZE, 0.06);
  },
  oval(c, f, camp, x) {
    ellipse(c, x + 0.1, -0.35, 0.42, 1.12, camp.manteau, 0.12);
    trait(c, [[x + 0.1, -1.3], [x + 0.1, 0.6]], camp.casque, 0.12);
    ellipse(c, x + 0.12, -0.35, 0.2, 0.3, BRONZE, 0.07);
  },
  aucun() {},
};

const TETES = {
  corinthien(c, f, camp) {
    ellipse(c, 0, 0, 0.44, 0.4, BRONZE, 0.1);
    ellipse(c, -0.2, 0, 0.72, 0.17, camp.cimier, 0.09); trait(c, [[-0.8, 0], [0.42, 0]], ENCRE, 0.05);
  },
  thrace(c, f, camp) { ellipse(c, 0, 0, 0.43, 0.4, FER, 0.1); ellipse(c, -0.05, 0, 0.26, 0.15, camp.cimier, 0.07); },
  plumes(c, f, camp) {
    ellipse(c, 0, 0, 0.42, 0.39, BRONZE, 0.1);
    for (const y of [-0.24, 0, 0.24]) { trait(c, [[-0.02, y * 0.5], [-0.5, y * 1.5]], ENCRE, 0.22); trait(c, [[-0.02, y * 0.5], [-0.5, y * 1.5]], camp.cimier, 0.13); }
  },
  crin(c, f, camp) {
    ellipse(c, 0, 0, 0.43, 0.4, f.cheval ? FER : BRONZE, 0.1);
    trait(c, [[0.05, 0], [-0.85, 0.05]], ENCRE, 0.3); trait(c, [[0.05, 0], [-0.85, 0.05]], camp.cimier, 0.19);
  },
  loup(c) {
    ellipse(c, -0.4, 0, 0.42, 0.34, "#6f665a", 0.09); // la peau tombe dans le dos
    forme(c, "M.52 0L.2 -.36L-.05 -.62L-.16 -.34C-.5 -.2-.5 .2-.16 .34L-.05 .62L.2 .36z", "#9b9184", 0.09);
  },
  tiare(c, f) {
    ellipse(c, -0.1, 0, 0.5, 0.42, "#f0dca4", 0.1);
    trait(c, [[0.1, -0.24], [-0.5, -0.12]], "#b98f45", 0.08); trait(c, [[0.1, 0.24], [-0.5, 0.12]], "#b98f45", 0.08);
    ellipse(c, 0.26, 0, 0.18, 0.24, f.peau ?? PEAU, 0);
  },
  bonnet(c) { ellipse(c, 0, 0, 0.42, 0.38, "#8c5a33", 0.1); ellipse(c, -0.12, 0, 0.2, 0.18, "#b07a48", 0); },
  petase(c, f, camp) { ellipse(c, 0, 0, 0.62, 0.6, "#c9a266", 0.1); ellipse(c, 0, 0, 0.3, 0.28, camp.cimier, 0.07); },
  cheveux(c, f) { ellipse(c, 0, 0, 0.38, 0.35, "#3b2417", 0.09); ellipse(c, 0.22, 0, 0.15, 0.2, f.peau ?? PEAU, 0); },
  blond(c) { ellipse(c, 0, 0, 0.4, 0.36, "#d9b25f", 0.09); for (const y of [-0.22, 0, 0.22]) trait(c, [[0, y * 0.6], [-0.55, y * 1.3]], "#e8cd86", 0.15); },
  tresses(c, f) { ellipse(c, 0, 0, 0.37, 0.34, "#1e120c", 0.08); for (const y of [-0.22, 0, 0.22]) trait(c, [[0, y * 0.7], [-0.5, y * 1.3]], "#1e120c", 0.12); ellipse(c, 0.22, 0, 0.13, 0.18, f.peau ?? PEAU, 0); },
};

const ROBES = [["#5a3620", "#2b1810"], ["#7a4c2a", "#35201a"], ["#3c2a22", "#171010"], ["#97866f", "#54483b"]];

/** `pose` : 0 et 1 pour la marche, 2 pour le coup porté, 3 pour la fuite sans bouclier. */
function dessinerHomme(c, f, camp, pose, variante) {
  const pas = pose === 1 ? 1 : pose === 0 ? -1 : 0.4, frappe = pose === 2, fuit = pose === 3;
  const peau = f.peau ?? PEAU;
  const teintes = { clair: camp.clair, manteau: camp.manteau, or: camp.dore, peau, "lin borde": LIN };
  const tunique = teintes[f.tunique] ?? f.tunique;
  c.save();
  c.rotate((variante - 1.5) * 0.075);
  if (f.cheval) {
    const [robe, crin] = ROBES[(variante + (f.petit ? 2 : 0)) % 4], k = f.petit ? 0.88 : 1;
    c.save(); c.scale(k, k);
    for (const [x, y, s] of [[1, -0.42, 1], [1, 0.42, -1], [-1.15, -0.42, -1], [-1.15, 0.42, 1]]) trait(c, [[x, y * 0.8], [x + 0.42 * pas * s, y]], crin, 0.24);
    trait(c, [[-1.6, 0], [-2.35, 0.16 * pas]], ENCRE, 0.42); trait(c, [[-1.6, 0], [-2.35, 0.16 * pas]], crin, 0.3);
    forme(c, "M1.35 -.5C.7 -.72-.9 -.78-1.5 -.55C-1.95 -.35-1.95 .35-1.5 .55C-.9 .78 .7 .72 1.35 .5C1.75 .4 2 .32 2.35 .27C2.75 .22 3 .12 3 0C3 -.12 2.75 -.22 2.35 -.27C2 -.32 1.75 -.4 1.35 -.5z", robe, 0.12);
    trait(c, [[1.1, 0], [2.2, 0]], crin, 0.2);
    for (const y of [-0.2, 0.2]) trait(c, [[2.25, y], [2.12, y * 1.7]], robe, 0.14);
    if (f.tapis) { forme(c, "M.6 -.66L-.9 -.7V.7L.6 .66z", camp.manteau, 0.08); trait(c, [[0.5, -0.6], [0.5, 0.6]], camp.casque, 0.1); trait(c, [[-0.8, -0.62], [-0.8, 0.62]], camp.casque, 0.1); }
    c.restore();
    c.translate(-0.15, 0); c.scale(0.86, 0.86);
  } else {
    ellipse(c, 0.38 * pas, -0.3, 0.3, 0.14, peau, 0.07); ellipse(c, -0.38 * pas, 0.3, 0.3, 0.14, peau, 0.07);
  }
  if (f.cape && !fuit) forme(c, `M.1 -.72C-.5 -.9-1.15 -.6-1.2 ${0.1 * pas}C-1.15 .6-.5 .9 .1 .72z`, camp.manteau, 0.1);
  if (f.carquois) { trait(c, [[-0.55, -0.5], [-0.35, 0.5]], ENCRE, 0.36); trait(c, [[-0.55, -0.5], [-0.35, 0.5]], "#8d5c2e", 0.24); }
  ellipse(c, 0, 0, 0.45, 0.8, tunique, 0.11);
  if (f.armure) ellipse(c, -0.02, 0, 0.34, 0.6, f.armure, 0.06);
  if (f.tunique === "lin borde") trait(c, [[0.24, -0.6], [0.32, 0], [0.24, 0.6]], camp.manteau, 0.13);

  // Le bras droit et l'arme.
  const main = frappe ? 0.95 : 0.35, y = 0.74;
  if (fuit) { trait(c, [[0, 0.65], [0.5, 0.95]], peau, 0.24); trait(c, [[0, -0.65], [0.5, -0.95]], peau, 0.24); }
  else {
    if (f.arme === "lance") hampe(c, (f.cheval ? -1.2 : -1.35) + main, (f.cheval ? 2.7 : 2.35) + main, y);
    trait(c, [[0, 0.62], [main, y]], ENCRE, 0.36); trait(c, [[0, 0.62], [main, y]], peau, 0.24);
    if (f.arme === "javelots") { if (!frappe) { hampe(c, -0.9, 1.35, y + 0.1, 0.24, 0.1); hampe(c, -1, 1.2, y - 0.14, 0.24, 0.1); } else hampe(c, 0.1, 2.3, y, 0.24, 0.1); }
    if (f.arme === "glaive") { trait(c, [[main, y], [main + 0.95, y - 0.06]], ENCRE, 0.26); trait(c, [[main + 0.12, y], [main + 0.95, y - 0.06]], "#e6e7e2", 0.15); }
    if (f.arme === "epee") { trait(c, [[main, y], [main + 1.35, y + (frappe ? -0.5 : 0.3)]], ENCRE, 0.28); trait(c, [[main + 0.15, y], [main + 1.35, y + (frappe ? -0.5 : 0.3)]], "#e6e7e2", 0.17); }
    if (f.arme === "falcata") { c.beginPath(); c.moveTo(main, y); c.quadraticCurveTo(main + 0.55, y + 0.32, main + 1.1, y - 0.12); c.lineCap = "round"; c.strokeStyle = ENCRE; c.lineWidth = 0.36; c.stroke(); c.strokeStyle = "#e6e7e2"; c.lineWidth = 0.22; c.stroke(); }
    if (f.arme === "arc") {
      trait(c, [[0, -0.62], [0.75, -0.2]], peau, 0.22);
      c.beginPath(); c.moveTo(0.35, -1.1); c.quadraticCurveTo(1.35, -0.1, 0.35, 0.9); c.lineCap = "round"; c.strokeStyle = ENCRE; c.lineWidth = 0.26; c.stroke(); c.strokeStyle = "#a8692f"; c.lineWidth = 0.15; c.stroke();
      trait(c, [[0.35, -1.1], [frappe ? -0.15 : 0.3, -0.1], [0.35, 0.9]], "#f5ecd2", 0.05);
      if (frappe) hampe(c, -0.1, 1.35, -0.1, 0.18, 0.06);
    }
    if (f.arme === "fronde") { c.beginPath(); if (frappe) c.ellipse(0.35, 0.75, 1.15, 0.8, 0, 0, 7); else { c.moveTo(0.35, y); c.quadraticCurveTo(0.2, 1.4, -0.5, 1.2); } c.strokeStyle = "#f0e3bd"; c.lineWidth = 0.09; c.stroke(); ellipse(c, frappe ? 1.45 : -0.5, frappe ? 0.6 : 1.2, 0.15, 0.13, "#cfc6b4", 0.07); }
    BOUCLIERS[f.bouclier](c, f, camp, frappe ? 0.72 : 0.5);
  }
  TETES[f.tete](c, f, camp);
  c.restore();
}

const PLANCHES = new Map(), TAILLES = [3, 4.5, 7, 11, 17, 26, 40], LARGE = 3.7; // demi-largeur, en rayons
/** Une petite image de la figurine, à la taille demandée ou juste au-dessus. */
function planche(u, f, camp, pose, variante, px) {
  const t = TAILLES.find((v) => v >= px * 0.92) ?? TAILLES.at(-1);
  const cle = `${u.modele}|${camp.manteau}|${pose}|${variante}|${t}`;
  let p = PLANCHES.get(cle);
  if (!p) {
    const cote = Math.ceil(t * LARGE * 2);
    p = new OffscreenCanvas(cote, cote);
    const c = p.getContext("2d");
    c.translate(cote / 2, cote / 2); c.scale(t, t);
    dessinerHomme(c, f, camp, pose, variante);
    PLANCHES.set(cle, p);
  }
  return p;
}

const numeros = new Map();
export function numero(id) {
  if (!numeros.has(id)) { let n = 7; for (const c of id) n = (Math.imul(n, 31) + c.charCodeAt(0)) | 0; numeros.set(id, n); }
  return numeros.get(id);
}
export const HOMMES_PAR_FIGURINE = 10;

/** Place chaque figurine dans la formation, en mètres : [devant, droite, rang, numéro]. */
export function placerHommes(u, temps) {
  const f = figurine(u), n = Math.ceil(u.effectif / HOMMES_PAR_FIGURINE), rangs = Math.max(1, Math.round(f.rangs * (u.rangs ? epaisseur(u) : 1)));
  const files = Math.ceil(n / rangs), g = numero(u.id);
  const desordre = u.fuite ? 0.55 + 0.5 * (1 - u.cohesion) : 1 - (u.cohesion ?? 1);
  // Dans la mêlée, les premiers rangs avancent et reculent ; à l'arrière, on attend.
  const pousse = u.engage?.melee ? 1.5 : u.engage ? 0.25 : 0, pas = Math.min(1, (u.vitesse ?? 0) / 1.2);
  const lache = u.type === "legere" ? 3.2 : u.type === "cavalerie" ? 1.6 : 0.7;
  const points = [];
  for (let i = 0; i < n; i++) {
    const file = i % files, rang = Math.floor(i / files), dernier = rang === Math.floor((n - 1) / files);
    const largeur = dernier ? n - rang * files : files;
    const h1 = hasardCase(i, 1, g) - 0.5, h2 = hasardCase(i, 2, g) - 0.5;
    const droite = ((file + 0.5) / files - 0.5) * u.front + (files - largeur) * 0.5 * (u.front / files) + h1 * (lache + desordre * 26);
    let devant = (0.5 - (rang + 0.5) / rangs) * u.profondeur + h2 * (lache * 0.9 + desordre * 34) + pas * 0.5 * Math.sin(temps * 2.4 + h1 * 9 + file * 0.35);
    if (pousse) devant += pousse * (1 - rang / rangs) * Math.sin(temps * 1.9 + file * 0.7 + h2 * 6);
    points.push([devant, droite, rang, i]);
  }
  return points;
}

/** Dessine toute la troupe. Le repère tourne avec elle : chaque homme est une simple copie d'image. */
export function dessinerHommes(ctx, vue, u, temps, camp, densite) {
  const f = figurine(u), points = placerHommes(u, temps), cap = u.cap + vue.angle;
  const r = Math.max(f.rayon, 1.75 / vue.zoom) , px = r * vue.zoom * densite, g = numero(u.id);
  ctx.save();
  ctx.translate(...vue.versEcran(u.x, u.y)); ctx.rotate(cap); ctx.scale(vue.zoom, vue.zoom);
  // L'ombre tombe toujours du même côté de l'écran.
  const ox = (0.75 * Math.cos(cap) + 0.65 * Math.sin(cap)) * r * 0.8, oy = (-0.75 * Math.sin(cap) + 0.65 * Math.cos(cap)) * r * 0.8;
  ctx.fillStyle = "rgba(18,13,10,.42)"; ctx.beginPath();
  const lx = r * (f.cheval ? 2 : 0.95), ly = r * (f.cheval ? 0.8 : 1.05);
  for (const [x, y] of points) { ctx.moveTo(x + ox + lx, y + oy); ctx.ellipse(x + ox, y + oy, lx, ly, 0, 0, 7); }
  ctx.fill();
  const bouge = (u.vitesse ?? 0) > 0.15, cadence = f.cheval || u.vitesse > 2 ? 1.6 : 0.9;
  // Du dernier rang au premier : les boucliers de devant couvrent ceux de derrière.
  for (let k = points.length - 1; k >= 0; k--) {
    const [x, y, rang, i] = points[k];
    let pose = bouge ? (Math.floor(temps * cadence + hasardCase(i, 3, g) * 2) & 1) : i & 1;
    if (u.fuite) pose = 3;
    else if ((u.engage?.melee && rang < 2) || (u.tire && rang < 3)) { if (Math.sin(temps * 2.3 + i * 2.1) > 0.15) pose = 2; }
    const image = planche(u, f, camp, pose, i & 3, px);
    ctx.drawImage(image, x - r * LARGE, y - r * LARGE, r * LARGE * 2, r * LARGE * 2);
  }
  ctx.restore();
}
