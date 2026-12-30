// Les hommes vus du ciel. Un homme du moteur = un homme dessiné, à sa vraie place dans le rang.
// Chaque troupe a son casque, son bouclier et son arme : de près, on la reconnaît sans lire.
// Dessinés une fois par taille, puis recopiés : une armée de dix mille hommes tient sur la carte.
// Repère : l'homme est au centre, il regarde vers les x, sa main droite est vers les y.
// L'unité est le rayon de la figurine.
import { hasardCase } from "../moteur/bruit.js";
import { fiche } from "../moteur/unites.js";

const BRONZE = "#d9a441", FER = "#aeb0ad", BOIS = "#d8b377", ENCRE = "#1a110d", PEAU = "#c98f63", PEAU_SOMBRE = "#8a5a3a", LIN = "#eadfc2";
// `rayon` : la carrure, en unités de dessin ; `TAILLE` la ramène en mètres.
const FIGURINES = {
  lourde: { rayon: 1.95, tete: "corinthien", bouclier: "aspis", arme: "lance", tunique: LIN },
  legere: { rayon: 1.5, tete: "cheveux", bouclier: "aucun", arme: "javelots", tunique: "clair" },
  cavalerie: { rayon: 1.75, tete: "petase", bouclier: "aucun", arme: "lance", tunique: "clair", cheval: true },

  hoplites: { rayon: 1.95, tete: "corinthien", bouclier: "aspis", arme: "lance", tunique: LIN },
  epilectes: { rayon: 2, tete: "corinthien", bouclier: "aspis", motif: "soleil", arme: "lance", tunique: "manteau", cape: true },
  spartiates: { rayon: 1.98, tete: "corinthien", bouclier: "aspis", motif: "lambda", arme: "lance", tunique: "manteau", cape: true },
  peltastes: { rayon: 1.65, tete: "bonnet", bouclier: "croissant", arme: "javelots", tunique: "clair" },
  psiloi: { rayon: 1.45, tete: "cheveux", bouclier: "aucun", arme: "javelots", tunique: "clair" },
  hippeis: { rayon: 1.75, tete: "petase", bouclier: "aucun", arme: "lance", tunique: "clair", cape: true, cheval: true },

  skirites: { rayon: 1.9, tete: "pilos", bouclier: "aspis", motif: "bande", arme: "lance", tunique: "manteau" },
  sacre: { rayon: 1.98, tete: "beotien", bouclier: "aspis", motif: "massue", arme: "lance", tunique: LIN, cape: true },
  cretois: { rayon: 1.5, tete: "bandeau", bouclier: "aucun", arme: "arc", tunique: "clair", carquois: true },
  rhodiens: { rayon: 1.45, tete: "petase", bouclier: "aucun", arme: "fronde", tunique: LIN },
  hamippes: { rayon: 1.55, tete: "pilos", bouclier: "rond", arme: "javelots", tunique: "clair" },
  thessaliens: { rayon: 1.8, tete: "petase", bouclier: "aucun", arme: "javelots", tunique: "manteau", cape: true, cheval: true, robes: 1 },

  velites: { rayon: 1.6, tete: "loup", bouclier: "rond", arme: "javelots", tunique: "clair" },
  hastati: { rayon: 1.85, tete: "plumes", bouclier: "scutum", arme: "glaive", tunique: LIN },
  principes: { rayon: 1.9, tete: "plumes", bouclier: "scutum", motif: "ailes", arme: "glaive", tunique: "clair", armure: FER },
  triarii: { rayon: 1.95, tete: "crin", bouclier: "scutum", motif: "ailes", arme: "lance", tunique: "manteau", armure: FER },
  equites: { rayon: 1.75, tete: "crin", bouclier: "rond", arme: "lance", tunique: LIN, armure: FER, cheval: true },

  allies: { rayon: 1.87, tete: "attique", bouclier: "scutum", arme: "glaive", tunique: "#c9b48c" },
  extraordinarii: { rayon: 1.95, tete: "attique", bouclier: "scutum", motif: "ailes", arme: "glaive", tunique: "manteau", armure: BRONZE, cape: true },
  volones: { rayon: 1.82, tete: "pileus", bouclier: "scutum", arme: "glaive", tunique: "#a08a68" },
  siciliens: { rayon: 1.5, tete: "bandeau", bouclier: "aucun", arme: "arc", tunique: LIN, carquois: true },
  cavaliersallies: { rayon: 1.75, tete: "attique", bouclier: "rond", arme: "javelots", tunique: "clair", armure: BRONZE, cheval: true },

  sparabara: { rayon: 1.65, tete: "tiare", bouclier: "aucun", arme: "arc", tunique: "clair" },
  immortels: { rayon: 1.7, tete: "tiare", bouclier: "violon", arme: "lance", tunique: "or", carquois: true },
  takabara: { rayon: 1.65, tete: "tiare", bouclier: "croissant", arme: "lance", tunique: "clair" },
  asabari: { rayon: 1.75, tete: "tiare", bouclier: "aucun", arme: "arc", tunique: "or", cheval: true, tapis: true },

  melophores: { rayon: 1.8, tete: "tiare", bouclier: "violon", arme: "grenade", tunique: "or", cape: true },
  saces: { rayon: 1.72, tete: "pointu", bouclier: "croissant", arme: "hache", tunique: "manteau", carquois: true },
  assyriens: { rayon: 1.88, tete: "tresse", bouclier: "rond", arme: "massue", tunique: LIN },
  indiens: { rayon: 1.6, tete: "chignon", bouclier: "aucun", arme: "arc", tunique: "#f4efe2", peau: PEAU_SOMBRE },
  ioniens: { rayon: 1.93, tete: "chalcidien", bouclier: "aspis", motif: "vague", arme: "lance", tunique: "clair" },
  cavalierssaces: { rayon: 1.75, tete: "pointu", bouclier: "aucun", arme: "arc", tunique: "manteau", cheval: true, petit: true, tapis: true },
  sagartiens: { rayon: 1.72, tete: "bonnet", bouclier: "aucun", arme: "lasso", tunique: "#b9905e", cheval: true, petit: true },
  chameliers: { rayon: 1.8, tete: "turban", bouclier: "aucun", arme: "arc", tunique: LIN, peau: PEAU_SOMBRE, cheval: true, chameau: true },

  libyens: { rayon: 1.95, tete: "thrace", bouclier: "aspis", motif: "tanit", arme: "lance", tunique: LIN, armure: FER, peau: PEAU_SOMBRE },
  gaulois: { rayon: 1.95, tete: "blond", bouclier: "oval", arme: "epee", tunique: "peau" },
  iberes: { rayon: 1.85, tete: "bonnet", bouclier: "oval", arme: "falcata", tunique: "lin borde" },
  baleares: { rayon: 1.45, tete: "cheveux", bouclier: "aucun", arme: "fronde", tunique: "clair" },
  lanceurs: { rayon: 1.55, tete: "cheveux", bouclier: "rond", arme: "javelots", tunique: "clair", peau: PEAU_SOMBRE },
  numides: { rayon: 1.7, tete: "tresses", bouclier: "rond", arme: "javelots", tunique: LIN, peau: PEAU_SOMBRE, cheval: true, petit: true },
  celtiberes: { rayon: 1.8, tete: "crin", bouclier: "oval", arme: "lance", tunique: "manteau", cape: true, cheval: true },
  citoyens: { rayon: 1.95, tete: "thrace", bouclier: "aspis", motif: "blanc", arme: "lance", tunique: "manteau", armure: BRONZE },
  ligures: { rayon: 1.82, tete: "chevelu", bouclier: "oval", arme: "javelots", tunique: "#8d7350" },
  lusitaniens: { rayon: 1.6, tete: "bandeau", bouclier: "rond", arme: "falcata", tunique: "#3a302b" },
  maures: { rayon: 1.5, tete: "tresses", bouclier: "aucun", arme: "arc", tunique: LIN, peau: PEAU_SOMBRE },
  puniques: { rayon: 1.78, tete: "thrace", bouclier: "rond", arme: "lance", tunique: "manteau", armure: FER, cape: true, cheval: true },
  elephants: { rayon: 6.4, elephant: true, tete: "thrace", bouclier: "aucun", arme: "lance", tunique: "clair" },

  phalangites: { rayon: 1.75, tete: "phrygien", bouclier: "pelte", arme: "sarisse", tunique: LIN },
  hypaspistes: { rayon: 1.95, tete: "phrygien", bouclier: "aspis", motif: "soleil", arme: "lance", tunique: "manteau", armure: BRONZE, cape: true },
  compagnons: { rayon: 1.85, tete: "beotien", bouclier: "aucun", arme: "lance", tunique: "manteau", armure: LIN, cape: true, cheval: true, robes: 1, tapis: true },
  prodromoi: { rayon: 1.72, tete: "petase", bouclier: "aucun", arme: "sarisse", tunique: "clair", cheval: true },
  argyraspides: { rayon: 1.78, tete: "phrygien", bouclier: "pelte", fond: "#eef0ee", arme: "sarisse", tunique: "manteau", armure: "#cfd2d0" },
  chalcaspides: { rayon: 1.8, tete: "chalcidien", bouclier: "pelte", fond: "#e0ab45", arme: "sarisse", tunique: "manteau", armure: BRONZE },
  peltastesroyaux: { rayon: 1.85, tete: "chalcidien", bouclier: "pelte", arme: "lance", tunique: "or", armure: LIN, cape: true },
  thraces: { rayon: 1.92, tete: "thrace", bouclier: "oval", fond: "#f4efe2", arme: "rhomphaia", tunique: "#1f1917" },
  agrianes: { rayon: 1.55, tete: "bonnet", bouclier: "rond", arme: "javelots", tunique: "#8b6b4a" },
  molosses: { rayon: 1.82, tete: "phrygien", bouclier: "pelte", arme: "sarisse", tunique: "manteau", armure: BRONZE },
  agema: { rayon: 1.86, tete: "beotien", bouclier: "rond", arme: "lance", tunique: "or", armure: BRONZE, cape: true, cheval: true, robes: 1, tapis: true },
  chaones: { rayon: 1.92, tete: "pilos", bouclier: "aspis", motif: "bande", arme: "falcata", tunique: "manteau", armure: LIN },
  boucliersblancs: { rayon: 1.78, tete: "attique", bouclier: "pelte", fond: "#faf6ea", arme: "sarisse", tunique: "clair" },
  etoliens: { rayon: 1.62, tete: "petase", bouclier: "croissant", arme: "javelots", tunique: "#a08256" },
  tarentins: { rayon: 1.72, tete: "chalcidien", bouclier: "rond", arme: "javelots", tunique: "clair", cheval: true },
  samnites: { rayon: 1.85, tete: "plumes", bouclier: "oval", arme: "javelots", tunique: "manteau", armure: BRONZE },
  elephantsinde: { rayon: 7.1, elephant: true, tete: "thrace", bouclier: "aucun", arme: "lance", tunique: "clair", tour: true },

  guerriers: { rayon: 1.95, tete: "blond", bouclier: "oval", arme: "epee", tunique: "#7d6a45" },
  soldures: { rayon: 1.98, tete: "ailettes", bouclier: "oval", arme: "epee", tunique: "manteau", armure: FER, cape: true },
  noblesgaulois: { rayon: 1.82, tete: "ailettes", bouclier: "oval", arme: "lance", tunique: "manteau", armure: FER, cape: true, cheval: true },
  archersgaulois: { rayon: 1.5, tete: "chevelu", bouclier: "aucun", arme: "arc", tunique: "#8a7a52", carquois: true },
  gesates: { rayon: 1.95, tete: "blond", bouclier: "oval", arme: "epee", tunique: "peau" },
  chars: { rayon: 4.6, char: true, tete: "blond", bouclier: "oval", arme: "javelots", tunique: "manteau" },
  sueves: { rayon: 1.95, tete: "noeud", bouclier: "oval", arme: "lance", tunique: "#6d5a45" },
  cavaliersgermains: { rayon: 1.8, tete: "noeud", bouclier: "oval", arme: "lance", tunique: "#6d5a45", cheval: true, petit: true },
  framees: { rayon: 1.88, tete: "blond", bouclier: "oval", arme: "framee", tunique: "peau" },
  cherusques: { rayon: 1.92, tete: "chevelu", bouclier: "oval", arme: "sarisse", tunique: "#7a6a4a" },
  chattes: { rayon: 1.98, tete: "hirsute", bouclier: "oval", arme: "framee", tunique: "#5b4a38", carquois: true },
  comites: { rayon: 2, tete: "montefortino", bouclier: "rond", arme: "epee", tunique: "manteau", armure: FER, cape: true },
  centcoureurs: { rayon: 1.58, tete: "cheveux", bouclier: "rond", arme: "javelots", tunique: "peau" },
  haries: { rayon: 1.95, tete: "noir", bouclier: "oval", fond: "#1d1714", arme: "framee", tunique: "#241c18", peau: "#3a2f2a" },
  ambrons: { rayon: 1.98, tete: "blond", bouclier: "oval", arme: "epee", tunique: "#8a7a58" },
  tencteres: { rayon: 1.78, tete: "blond", bouclier: "oval", arme: "framee", tunique: "#8b7350", cheval: true, petit: true },
  cimbres: { rayon: 1.9, tete: "gueule", bouclier: "oval", fond: "#f1ead8", arme: "epee", tunique: "manteau", armure: FER, cheval: true, cape: true },

  legionnaires: { rayon: 1.9, tete: "montefortino", bouclier: "scutum", motif: "ailes", arme: "glaive", tunique: "manteau", armure: FER },
  alouettes: { rayon: 1.92, tete: "huppe", bouclier: "scutum", motif: "ailes", arme: "glaive", tunique: "clair", armure: FER },
  evocati: { rayon: 1.95, tete: "attique", bouclier: "scutum", motif: "ailes", arme: "glaive", tunique: "manteau", armure: "#c9ccc6", cape: true },
  antesignani: { rayon: 1.7, tete: "loup", bouclier: "rond", arme: "javelots", tunique: "manteau", armure: FER },
  itureens: { rayon: 1.5, tete: "turban", bouclier: "aucun", arme: "arc", tunique: "#b8a27a", carquois: true },
  dixieme: { rayon: 1.95, tete: "crin", bouclier: "scutum", motif: "ailes", arme: "glaive", tunique: "manteau", armure: FER, cape: true },

  archersmontes: { rayon: 1.72, tete: "tiare", bouclier: "aucun", arme: "arc", tunique: "or", cheval: true, petit: true, carquois: true },
  dahes: { rayon: 1.7, tete: "pointu", bouclier: "aucun", arme: "arc", tunique: "#8d5a34", cheval: true, petit: true, carquois: true, tapis: true },
  armeniens: { rayon: 1.9, tete: "tiare", bouclier: "aucun", arme: "lance", tunique: "manteau", armure: FER, cheval: true, caparacon: true, cape: true },
  chameauxcuirasses: { rayon: 1.98, tete: "ecailles", bouclier: "aucun", arme: "lance", tunique: FER, armure: "#8c9196", cheval: true, chameau: true, caparacon: true },
  archersapied: { rayon: 1.55, tete: "tiare", bouclier: "aucun", arme: "arc", tunique: LIN, carquois: true },
  cataphractes: { rayon: 1.95, tete: "ecailles", bouclier: "aucun", arme: "lance", tunique: FER, armure: "#8c9196", cheval: true, caparacon: true },
};
export const figurine = (u) => FIGURINES[u.modele] ?? FIGURINES[u.type];
const TAILLE = 0.3; // un hoplite et son bouclier : un peu plus d'un mètre de large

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
    else if (f.motif === "blanc") { ellipse(c, x, -0.32, 0.8, 0.84, "#f6efdf", 0.06); trait(c, [[x - 0.1, -0.32], [x + 0.42, -0.32]], camp.manteau, 0.12); for (const y of [-0.34, 0, 0.34]) trait(c, [[x + 0.02, -0.32], [x + 0.36 - Math.abs(y) * 0.5, -0.32 + y]], camp.manteau, 0.1); }
    else if (f.motif === "bande") { trait(c, [[x - 0.6, -0.32], [x + 0.6, -0.32]], "#fff1c4", 0.24); }
    else if (f.motif === "massue") { trait(c, [[x - 0.5, -0.62], [x + 0.45, -0.05]], "#fff1c4", 0.26); ellipse(c, x + 0.4, -0.08, 0.2, 0.2, "#fff1c4", 0); }
    else if (f.motif === "vague") trait(c, [[x - 0.2, -0.95], [x + 0.2, -0.65], [x - 0.2, -0.32], [x + 0.2, 0], [x - 0.2, 0.3]], "#fff1c4", 0.15);
    else if (f.motif === "lambda") trait(c, [[x - 0.45, -0.72], [x + 0.5, -0.32], [x - 0.45, 0.08]], "#fff1c4", 0.2);
    else ellipse(c, x, -0.32, 0.27, 0.27, BRONZE, 0.05);
  },
  rond(c, f, camp, x) { ellipse(c, x, -0.42, 0.62, 0.64, BRONZE, 0.12); ellipse(c, x, -0.42, 0.47, 0.49, f.fond ?? camp.manteau, 0); ellipse(c, x, -0.42, 0.16, 0.16, BRONZE, 0.05); },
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
    ellipse(c, x + 0.1, -0.35, 0.42, 1.12, f.fond ?? camp.manteau, 0.12);
    trait(c, [[x + 0.1, -1.3], [x + 0.1, 0.6]], camp.casque, 0.12);
    ellipse(c, x + 0.12, -0.35, 0.2, 0.3, BRONZE, 0.07);
  },
  pelte(c, f, camp, x) { ellipse(c, x - 0.05, -0.36, 0.7, 0.73, BRONZE, 0.12); ellipse(c, x - 0.05, -0.36, 0.54, 0.57, f.fond ?? camp.manteau, 0); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; trait(c, [[x - 0.05 + Math.cos(a) * 0.14, -0.36 + Math.sin(a) * 0.14], [x - 0.05 + Math.cos(a) * 0.42, -0.36 + Math.sin(a) * 0.42]], "#fff1c4", 0.08); } },
  aucun() {},
};

const TETES = {
  // Une huppe d'alouette : des plumes dressées vers l'arrière.
  huppe(c, f, camp) { ellipse(c, 0, 0, 0.42, 0.39, BRONZE, 0.1); for (const y of [-0.3, -0.1, 0.1, 0.3]) { trait(c, [[-0.05, y * 0.35], [-0.78, y * 1.1]], ENCRE, 0.2); trait(c, [[-0.05, y * 0.35], [-0.78, y * 1.1]], "#f3ead0", 0.12); } ellipse(c, 0.05, 0, 0.14, 0.14, camp.cimier, 0.05); },
  // Les Chattes ne se coupent ni les cheveux ni la barbe avant d'avoir tué.
  hirsute(c, f) { ellipse(c, -0.14, 0, 0.56, 0.5, "#8a5a2c", 0.1); for (const y of [-0.4, -0.2, 0, 0.2, 0.4]) trait(c, [[-0.1, y * 0.8], [-0.82, y * 1.35]], "#b98148", 0.16); ellipse(c, 0.26, 0, 0.14, 0.2, f.peau ?? PEAU, 0); trait(c, [[0.36, -0.12], [0.62, 0], [0.36, 0.12]], "#8a5a2c", 0.14); },
  noir(c) { ellipse(c, 0, 0, 0.4, 0.36, "#0f0b0a", 0.09); for (const y of [-0.22, 0, 0.22]) trait(c, [[0, y * 0.6], [-0.55, y * 1.3]], "#2c2320", 0.14); ellipse(c, 0.24, 0, 0.12, 0.17, "#4a3c35", 0); },
  // Plutarque : des casques en gueule de bête, avec des panaches en forme d'ailes.
  gueule(c, f, camp) { for (const y of [-0.2, 0.2]) { trait(c, [[-0.1, y], [-0.9, y * 3.1]], ENCRE, 0.24); trait(c, [[-0.1, y], [-0.9, y * 3.1]], camp.cimier, 0.15); } forme(c, "M.72 0L.34 -.34L-.1 -.44C-.52 -.36-.52 .36-.1 .44L.34 .34z", FER, 0.1); trait(c, [[0.3, -0.16], [0.66, 0], [0.3, 0.16]], ENCRE, 0.07); ellipse(c, 0.12, -0.18, 0.07, 0.07, "#f4c24a", 0); ellipse(c, 0.12, 0.18, 0.07, 0.07, "#f4c24a", 0); },
  phrygien(c, f, camp) { ellipse(c, 0, 0, 0.42, 0.38, BRONZE, 0.1); ellipse(c, 0.16, 0, 0.24, 0.16, "#f0c66a", 0.07); trait(c, [[-0.4, 0], [0.1, 0]], camp.cimier, 0.12); },
  ailettes(c, f, camp) { ellipse(c, 0, 0, 0.42, 0.38, FER, 0.1); trait(c, [[-0.05, -0.3], [-0.55, -0.62]], "#f2ead2", 0.16); trait(c, [[-0.05, 0.3], [-0.55, 0.62]], "#f2ead2", 0.16); ellipse(c, 0, 0, 0.13, 0.13, BRONZE, 0.05); },
  noeud(c) { ellipse(c, 0, 0, 0.4, 0.36, "#b98a45", 0.1); ellipse(c, -0.12, 0.32, 0.17, 0.15, "#d8a95c", 0.07); },
  montefortino(c, f, camp) { ellipse(c, 0, 0, 0.42, 0.39, BRONZE, 0.1); ellipse(c, -0.05, 0, 0.12, 0.12, camp.cimier, 0.05); trait(c, [[-0.36, -0.24], [-0.46, 0], [-0.36, 0.24]], BRONZE, 0.12); },
  ecailles(c) { ellipse(c, 0, 0, 0.42, 0.38, "#9aa0a4", 0.1); ellipse(c, -0.04, 0, 0.18, 0.16, "#d9dcdc", 0.06); },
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
  pilos(c, f, camp) { ellipse(c, 0, 0, 0.42, 0.42, BRONZE, 0.1); ellipse(c, 0, 0, 0.24, 0.24, "#f0c867", 0); ellipse(c, 0, 0, 0.09, 0.09, camp.cimier, 0.05); },
  beotien(c, f, camp) { ellipse(c, 0, 0, 0.6, 0.55, BRONZE, 0.1); ellipse(c, -0.02, 0, 0.36, 0.33, "#f0c867", 0.05); ellipse(c, -0.22, 0, 0.42, 0.12, camp.cimier, 0.07); },
  chalcidien(c, f, camp) { ellipse(c, 0, 0, 0.42, 0.4, FER, 0.1); ellipse(c, -0.2, 0, 0.68, 0.16, camp.cimier, 0.09); },
  attique(c, f, camp) { ellipse(c, 0, 0, 0.41, 0.4, BRONZE, 0.1); trait(c, [[0.3, -0.3], [0.38, 0], [0.3, 0.3]], "#8a5d1f", 0.09); ellipse(c, -0.08, 0, 0.3, 0.1, camp.cimier, 0.06); },
  pileus(c) { ellipse(c, 0, 0, 0.42, 0.4, "#f3ecdb", 0.1); ellipse(c, -0.04, 0, 0.2, 0.19, "#ffffff", 0); },
  pointu(c, f) { forme(c, "M.4 0C.4 .32 .1 .44-.12 .4L-1.02 .02L-.12-.4C.1-.44 .4-.32 .4 0z", "#c98b45", 0.1); ellipse(c, 0.24, 0, 0.17, 0.23, f.peau ?? PEAU, 0); trait(c, [[0.02, -0.38], [0.02, 0.38]], "#7a4c22", 0.1); },
  tresse(c) { ellipse(c, 0, 0, 0.44, 0.42, "#c08b34", 0.1); for (const r of [0.3, 0.17]) { c.beginPath(); c.ellipse(0, 0, r, r * 0.95, 0, 0, 7); c.strokeStyle = "#7a5217"; c.lineWidth = 0.07; c.stroke(); } },
  turban(c, f) { ellipse(c, 0, 0, 0.47, 0.44, "#f3ead6", 0.1); trait(c, [[-0.3, -0.24], [0.15, 0.3]], "#c9b891", 0.08); trait(c, [[-0.1, -0.36], [0.32, 0.16]], "#c9b891", 0.08); ellipse(c, 0.33, 0, 0.12, 0.2, f.peau ?? PEAU, 0); },
  chignon(c, f) { ellipse(c, 0, 0, 0.38, 0.35, "#1b120d", 0.09); ellipse(c, -0.3, 0, 0.2, 0.2, "#1b120d", 0.08); ellipse(c, 0.22, 0, 0.15, 0.2, f.peau ?? PEAU, 0); },
  bandeau(c, f, camp) { ellipse(c, 0, 0, 0.38, 0.35, "#2c1b12", 0.09); trait(c, [[0.12, -0.33], [0.2, 0], [0.12, 0.33]], camp.casque, 0.11); ellipse(c, 0.27, 0, 0.12, 0.17, f.peau ?? PEAU, 0); },
  chevelu(c, f) { ellipse(c, -0.08, 0, 0.46, 0.42, "#5b3a1f", 0.09); for (const y of [-0.28, 0, 0.28]) trait(c, [[-0.1, y * 0.7], [-0.6, y * 1.2]], "#7a5230", 0.14); ellipse(c, 0.24, 0, 0.14, 0.2, f.peau ?? PEAU, 0); },
  bonnet(c) { ellipse(c, 0, 0, 0.42, 0.38, "#8c5a33", 0.1); ellipse(c, -0.12, 0, 0.2, 0.18, "#b07a48", 0); },
  petase(c, f, camp) { ellipse(c, 0, 0, 0.62, 0.6, "#c9a266", 0.1); ellipse(c, 0, 0, 0.3, 0.28, camp.cimier, 0.07); },
  cheveux(c, f) { ellipse(c, 0, 0, 0.38, 0.35, "#3b2417", 0.09); ellipse(c, 0.22, 0, 0.15, 0.2, f.peau ?? PEAU, 0); },
  blond(c) { ellipse(c, 0, 0, 0.4, 0.36, "#d9b25f", 0.09); for (const y of [-0.22, 0, 0.22]) trait(c, [[0, y * 0.6], [-0.55, y * 1.3]], "#e8cd86", 0.15); },
  tresses(c, f) { ellipse(c, 0, 0, 0.37, 0.34, "#1e120c", 0.08); for (const y of [-0.22, 0, 0.22]) trait(c, [[0, y * 0.7], [-0.5, y * 1.3]], "#1e120c", 0.12); ellipse(c, 0.22, 0, 0.13, 0.18, f.peau ?? PEAU, 0); },
};

const ROBES = [["#5a3620", "#2b1810"], ["#7a4c2a", "#35201a"], ["#3c2a22", "#171010"], ["#97866f", "#54483b"]];

const SABLES = [["#c79a63", "#8f683c"], ["#b98a54", "#7d5a33"], ["#d8b27c", "#9c7446"], ["#a87a49", "#6d4c2c"]];
/** Un chameau : un cou long, une bosse, des pattes fines. Le cavalier est assis dessus. */
function dessinerChameau(c, camp, pas, variante) {
  const [robe, sombre] = SABLES[variante];
  for (const [x, y, s] of [[1.25, -0.4, 1], [1.25, 0.4, -1], [-1.3, -0.42, -1], [-1.3, 0.42, 1]]) { trait(c, [[x, y * 0.7], [x + 0.5 * pas * s, y]], ENCRE, 0.3); trait(c, [[x, y * 0.7], [x + 0.5 * pas * s, y]], sombre, 0.19); }
  trait(c, [[-1.8, 0], [-2.4, 0.14 * pas]], sombre, 0.16);
  forme(c, "M1.5-.42C.8-.72-.9-.74-1.6-.5C-2.05-.3-2.05 .3-1.6 .5C-.9 .74 .8 .72 1.5 .42C1.9 .36 2.3 .22 2.9 .2C3.3 .24 3.75 .18 3.75 0C3.75-.18 3.3-.24 2.9-.2C2.3-.22 1.9-.36 1.5-.42z", robe, 0.12);
  trait(c, [[1.4, 0], [2.8, 0]], sombre, 0.12);
  for (const y of [-0.16, 0.16]) trait(c, [[3, y], [2.85, y * 2]], sombre, 0.13);
  ellipse(c, -0.35, 0, 0.95, 0.62, camp.manteau, 0.1); ellipse(c, -0.35, 0, 0.7, 0.4, camp.clair, 0.05);
}
/** Un éléphant d'Afrique du Nord, petit, avec son cornac sur le cou et deux tireurs sur le dos. */
function dessinerElephant(c, camp, pose, variante) {
  const pas = pose === 1 ? 1 : pose === 0 ? -1 : 0.3, furieux = pose === 3, frappe = pose === 2, gris = ["#8b8580", "#7e7873", "#958f88", "#756f6b"][variante], ombre = "#5d5753", s = 0.62;
  c.save(); c.scale(s, s); c.rotate((variante - 1.5) * 0.06);
  for (const [x, y, k] of [[1.25, -0.95, 1], [1.25, 0.95, -1], [-1.5, -0.95, -1], [-1.5, 0.95, 1]]) ellipse(c, x + 0.35 * pas * k, y, 0.52, 0.4, ombre, 0.1);
  trait(c, [[-2.3, 0], [-3, 0.25 * pas]], ENCRE, 0.24); trait(c, [[-2.3, 0], [-3, 0.25 * pas]], ombre, 0.14);
  forme(c, "M1.7-1.02C.7-1.42-1.2-1.4-2.05-.95C-2.75-.5-2.75 .5-2.05 .95C-1.2 1.4 .7 1.42 1.7 1.02C2.1 .6 2.1-.6 1.7-1.02z", gris, 0.14);
  c.strokeStyle = ombre; c.lineWidth = 0.07; for (const x of [-1.4, -0.7]) { c.beginPath(); c.moveTo(x, -1.1); c.quadraticCurveTo(x - 0.2, 0, x, 1.1); c.stroke(); }
  const o = furieux || frappe ? 1.25 : 1; // les oreilles s'écartent quand il charge
  for (const y of [-1, 1]) forme(c, `M2.05 ${0.5 * y}C1.5 ${1.1 * y * o} .95 ${1.75 * y * o} 1.35 ${2.05 * y * o}C1.95 ${2.2 * y * o} 2.55 ${1.4 * y * o} 2.55 ${0.62 * y}z`, "#99928b", 0.12);
  const t = furieux ? 0.9 * (variante & 1 ? 1 : -1) : 0.35 * pas;
  c.lineCap = "round"; for (const [l, k] of [[0.62, ENCRE], [0.44, gris]]) { c.beginPath(); c.moveTo(3, 0); c.quadraticCurveTo(4.1, t * 0.4, frappe ? 4.9 : 4.5, t); c.strokeStyle = k; c.lineWidth = l; c.stroke(); }
  for (const y of [-1, 1]) { trait(c, [[2.95, 0.42 * y], [3.7, 0.66 * y], [4.15, 0.5 * y]], ENCRE, 0.28); trait(c, [[2.95, 0.42 * y], [3.7, 0.66 * y], [4.15, 0.5 * y]], "#fbf3dc", 0.17); }
  ellipse(c, 2.5, 0, 0.86, 0.76, gris, 0.13);
  forme(c, "M2.45-.42L3.2-.2V.2L2.45 .42z", camp.manteau, 0.07); ellipse(c, 2.72, 0, 0.16, 0.16, BRONZE, 0.05);
  // La housse, la couleur du camp, et les hommes.
  forme(c, "M.55-1.3L-1.45-1.3C-1.6-.5-1.6 .5-1.45 1.3L.55 1.3C.7 .5 .7-.5 .55-1.3z", camp.manteau, 0.12);
  for (const y of [-1.12, 1.12]) trait(c, [[0.45, y], [-1.38, y]], camp.casque, 0.13);
  if (!furieux || variante < 2) for (const [x, y, v] of [[-0.95, -0.42, 0], [-0.25, 0.42, 1]]) { c.save(); c.translate(x, y); c.scale(0.86, 0.86); hampe(c, frappe ? 0.2 : -0.7, frappe ? 1.9 : 1.2, 0.62, 0.3, 0.12); ellipse(c, 0, 0, 0.42, 0.62, v ? camp.clair : LIN, 0.1); trait(c, [[0, 0.5], [0.4, 0.62]], PEAU_SOMBRE, 0.2); ellipse(c, 0, 0, 0.3, 0.29, v ? FER : "#241711", 0.08); c.restore(); }
  ellipse(c, 1.55, 0, 0.3, 0.5, LIN, 0.1); ellipse(c, 1.6, 0, 0.25, 0.24, "#241711", 0.07); trait(c, [[1.65, 0.3], [2.2, 0.42]], BOIS, 0.09);
  c.restore();
}

/** `pose` : 0 et 1 pour la marche, 2 pour le coup porté, 3 pour la fuite sans bouclier. */
/** Un char de guerre : deux chevaux de front, un cocher assis, un noble debout derrière. */
function dessinerChar(c, f, camp, pose, variante) {
  c.save(); c.scale(0.42, 0.42);
  const pas = pose === 1 ? 1 : pose === 0 ? -1 : 0.4;
  trait(c, [[-1.6, 0], [2.2, 0]], ENCRE, 0.3); trait(c, [[-1.6, 0], [2.2, 0]], BOIS, 0.17);
  for (const y of [-0.85, 0.85]) {
    const [robe, crin] = ROBES[(variante + (y > 0 ? 1 : 0)) % 4];
    c.save(); c.translate(1.5, y);
    for (const [x, k, s] of [[0.9, -0.36, 1], [0.9, 0.36, -1], [-1, -0.36, -1], [-1, 0.36, 1]]) trait(c, [[x, k * 0.8], [x + 0.42 * pas * s, k]], crin, 0.22);
    forme(c, "M1.2 -.42C.6 -.6-.8 -.65-1.35 -.46C-1.75 -.3-1.75 .3-1.35 .46C-.8 .65 .6 .6 1.2 .42C1.6 .34 2 .26 2.3 .22C2.6 .18 2.7 .1 2.7 0C2.7 -.1 2.6 -.18 2.3 -.22C2 -.26 1.6 -.34 1.2 -.42z", robe, 0.12);
    trait(c, [[1, 0], [2, 0]], crin, 0.18); c.restore();
  }
  for (const y of [-1.15, 1.15]) { forme(c, `M-2.4 ${y - 0.13}H-.7V${y + 0.13}H-2.4z`, "#3b2614", 0.1); }
  forme(c, "M-2.3 -.95H-.75V.95H-2.3z", camp.manteau, 0.12); forme(c, "M-2.1 -.78H-.9V.78H-2.1z", "#a87a45", 0.08);
  c.restore();
  c.save(); c.translate(-0.42, 0.1); c.scale(0.4, 0.4); dessinerHomme(c, { ...f, char: false, cheval: false }, camp, pose === 3 ? 3 : 2, variante); c.restore();
  c.save(); c.translate(-0.24, -0.16); c.scale(0.34, 0.34); dessinerHomme(c, { tete: "chevelu", bouclier: "aucun", arme: "", tunique: "clair" }, camp, 0, variante); c.restore();
}

function dessinerHomme(c, f, camp, pose, variante) {
  const pas = pose === 1 ? 1 : pose === 0 ? -1 : 0.4, frappe = pose === 2, fuit = pose === 3;
  if (f.elephant) { dessinerElephant(c, camp, pose, variante); if (f.tour) { forme(c, "M-.62 -.34H.12V.34H-.62z", "#9a6a35", 0.05); trait(c, [[-0.62, -0.11], [0.12, -0.11]], "#5d3b1c", 0.025); trait(c, [[-0.62, 0.11], [0.12, 0.11]], "#5d3b1c", 0.025); for (const [x, y] of [[-0.42, -0.15], [-0.1, 0.14], [-0.38, 0.16]]) { ellipse(c, x, y, 0.1, 0.09, camp.clair, 0.025); ellipse(c, x, y, 0.055, 0.05, FER, 0.02); } } return; }
  if (f.char) return dessinerChar(c, f, camp, pose, variante);
  const peau = f.peau ?? PEAU;
  const teintes = { clair: camp.clair, manteau: camp.manteau, or: camp.dore, peau, "lin borde": LIN };
  const tunique = teintes[f.tunique] ?? f.tunique;
  c.save();
  c.rotate((variante - 1.5) * 0.075);
  if (f.chameau) { c.save(); c.scale(0.96, 0.96); dessinerChameau(c, camp, pas, variante); if (f.caparacon) { forme(c, "M1.9 -.4C.9 -.78-.9 -.8-1.7 -.55C-2.1 -.34-2.1 .34-1.7 .55C-.9 .8 .9 .78 1.9 .4z", "#a3a8ab", 0.1); for (let i = 0; i < 7; i++) trait(c, [[-1.6 + i * 0.52, -0.56], [-1.5 + i * 0.52, 0], [-1.6 + i * 0.52, 0.56]], "#6b7074", 0.07); ellipse(c, -0.35, 0, 0.6, 0.46, camp.manteau, 0.08); } c.restore(); c.translate(-0.3, 0); c.scale(0.84, 0.84); }
  else if (f.cheval) {
    const [robe, crin] = ROBES[(variante + (f.petit ? 2 : 0)) % 4], k = f.petit ? 0.88 : 1;
    c.save(); c.scale(k, k);
    for (const [x, y, s] of [[1, -0.42, 1], [1, 0.42, -1], [-1.15, -0.42, -1], [-1.15, 0.42, 1]]) trait(c, [[x, y * 0.8], [x + 0.42 * pas * s, y]], crin, 0.24);
    trait(c, [[-1.6, 0], [-2.35, 0.16 * pas]], ENCRE, 0.42); trait(c, [[-1.6, 0], [-2.35, 0.16 * pas]], crin, 0.3);
    forme(c, "M1.35 -.5C.7 -.72-.9 -.78-1.5 -.55C-1.95 -.35-1.95 .35-1.5 .55C-.9 .78 .7 .72 1.35 .5C1.75 .4 2 .32 2.35 .27C2.75 .22 3 .12 3 0C3 -.12 2.75 -.22 2.35 -.27C2 -.32 1.75 -.4 1.35 -.5z", robe, 0.12);
    trait(c, [[1.1, 0], [2.2, 0]], crin, 0.2);
    for (const y of [-0.2, 0.2]) trait(c, [[2.25, y], [2.12, y * 1.7]], robe, 0.14);
    if (f.caparacon) { forme(c, "M2.300 -.34C1.200 -.62 .4 -.74-1.500 -.66C-1.950 -.4-1.950 .4-1.500 .66C.4 .74 1.200 .62 2.300 .34C2.600 .2 2.600 -.2 2.300 -.34z", "#a3a8ab", 0.1); for (let i = 0; i < 6; i++) trait(c, [[-1.4 + i * 0.55, -0.56], [-1.3 + i * 0.55, 0], [-1.4 + i * 0.55, 0.56]], "#6b7074", 0.07); }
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
    if (f.arme === "sarisse") hampe(c, (f.cheval ? -1.2 : -0.9) + main * 0.5, 3.15 + main * 0.4, y, 0.3, 0.12);
    if (f.arme === "framee") hampe(c, (f.cheval ? -1 : -0.8) + main, (f.cheval ? 2 : 1.65) + main, y, 0.26, 0.11);
    if (f.arme === "lance") hampe(c, (f.cheval ? -1.2 : -1.35) + main, (f.cheval ? 2.7 : 2.35) + main, y);
    trait(c, [[0, 0.62], [main, y]], ENCRE, 0.36); trait(c, [[0, 0.62], [main, y]], peau, 0.24);
    if (f.arme === "javelots") { if (!frappe) { hampe(c, -0.9, 1.35, y + 0.1, 0.24, 0.1); hampe(c, -1, 1.2, y - 0.14, 0.24, 0.1); } else hampe(c, 0.1, 2.3, y, 0.24, 0.1); }
    if (f.arme === "glaive") { trait(c, [[main, y], [main + 0.95, y - 0.06]], ENCRE, 0.26); trait(c, [[main + 0.12, y], [main + 0.95, y - 0.06]], "#e6e7e2", 0.15); }
    if (f.arme === "rhomphaia") {
      const dy = frappe ? -0.75 : 0.12;
      trait(c, [[main - 0.7, y], [main + 0.35, y + dy * 0.3]], ENCRE, 0.24); trait(c, [[main - 0.7, y], [main + 0.35, y + dy * 0.3]], BOIS, 0.14);
      c.beginPath(); c.moveTo(main + 0.35, y + dy * 0.3); c.quadraticCurveTo(main + 1.1, y + dy * 0.55 + 0.1, main + 1.75, y + dy - 0.22); c.lineCap = "round"; c.strokeStyle = ENCRE; c.lineWidth = 0.32; c.stroke(); c.strokeStyle = "#e6e7e2"; c.lineWidth = 0.19; c.stroke();
    }
    if (f.arme === "epee") { trait(c, [[main, y], [main + 1.35, y + (frappe ? -0.5 : 0.3)]], ENCRE, 0.28); trait(c, [[main + 0.15, y], [main + 1.35, y + (frappe ? -0.5 : 0.3)]], "#e6e7e2", 0.17); }
    if (f.arme === "falcata") { c.beginPath(); c.moveTo(main, y); c.quadraticCurveTo(main + 0.55, y + 0.32, main + 1.1, y - 0.12); c.lineCap = "round"; c.strokeStyle = ENCRE; c.lineWidth = 0.36; c.stroke(); c.strokeStyle = "#e6e7e2"; c.lineWidth = 0.22; c.stroke(); }
    if (f.arme === "arc") {
      trait(c, [[0, -0.62], [0.75, -0.2]], peau, 0.22);
      c.beginPath(); c.moveTo(0.35, -1.1); c.quadraticCurveTo(1.35, -0.1, 0.35, 0.9); c.lineCap = "round"; c.strokeStyle = ENCRE; c.lineWidth = 0.26; c.stroke(); c.strokeStyle = "#a8692f"; c.lineWidth = 0.15; c.stroke();
      trait(c, [[0.35, -1.1], [frappe ? -0.15 : 0.3, -0.1], [0.35, 0.9]], "#f5ecd2", 0.05);
      if (frappe) hampe(c, -0.1, 1.35, -0.1, 0.18, 0.06);
    }
    if (f.arme === "grenade") { hampe(c, -1.35 + main, 2.3 + main, y); ellipse(c, -1.42 + main, y, 0.2, 0.2, "#f7cf57", 0.08); }
    if (f.arme === "massue") { trait(c, [[main - 0.1, y], [main + 1.25, y + (frappe ? -0.35 : 0.2)]], ENCRE, 0.42); trait(c, [[main - 0.1, y], [main + 1.25, y + (frappe ? -0.35 : 0.2)]], "#8a5c30", 0.28); for (const k of [0.75, 1, 1.22]) ellipse(c, main + k, y + (frappe ? -0.35 : 0.2) * (k / 1.3), 0.08, 0.08, "#e6e7e2", 0); }
    if (f.arme === "hache") { trait(c, [[main - 0.5, y], [main + 1.15, y]], ENCRE, 0.24); trait(c, [[main - 0.5, y], [main + 1.15, y]], BOIS, 0.13); forme(c, `M${main + 0.9} ${y - 0.42}L${main + 1.35} ${y - 0.3}V${y + 0.12}L${main + 0.9} ${y + 0.12}z`, "#e6e7e2", 0.08); }
    if (f.arme === "lasso") { c.lineCap = "round"; for (const [l, k] of [[0.2, ENCRE], [0.1, "#e9cf97"]]) { c.beginPath(); if (frappe) { c.moveTo(main, y); c.quadraticCurveTo(1.8, 1.3, 2.7, 0.5); c.ellipse(3.15, 0.35, 0.5, 0.36, 0, 2.8, 9); } else c.ellipse(0.35, 1.05, 0.52, 0.34, 0.2, 0, 7); c.strokeStyle = k; c.lineWidth = l; c.stroke(); } }
    if (f.arme === "fronde") { c.beginPath(); if (frappe) c.ellipse(0.35, 0.75, 1.15, 0.8, 0, 0, 7); else { c.moveTo(0.35, y); c.quadraticCurveTo(0.2, 1.4, -0.5, 1.2); } c.strokeStyle = "#f0e3bd"; c.lineWidth = 0.09; c.stroke(); ellipse(c, frappe ? 1.45 : -0.5, frappe ? 0.6 : 1.2, 0.15, 0.13, "#cfc6b4", 0.07); }
    BOUCLIERS[f.bouclier](c, f, camp, frappe ? 0.72 : 0.5);
  }
  TETES[f.tete](c, f, camp);
  c.restore();
}

/** Vu de très loin : un point sombre cerclé, la couleur du camp, l'éclat du casque. */
function dessinerPoint(c, f, camp, pose, variante) {
  const habit = pose === 3 || variante & 1 ? camp.clair : camp.manteau, metal = f.tete === "cheveux" || f.tete === "tresses" ? (f.peau ?? PEAU) : f.tete === "blond" ? "#e8cd86" : variante > 1 ? "#fff1c4" : camp.casque;
  if (f.elephant) { c.save(); c.scale(0.62, 0.62); ellipse(c, 0, 0, 3.3, 1.75, ENCRE, 0); ellipse(c, -0.3, 0, 2.4, 1.3, "#8b8580", 0); ellipse(c, 2.4, 0, 0.9, 1.5, "#99928b", 0); ellipse(c, -0.5, 0, 1.1, 1.3, pose === 3 ? "#756f6b" : camp.manteau, 0); ellipse(c, -0.5, 0, 0.5, 0.5, camp.casque, 0); c.restore(); return; }
  if (f.cheval) { ellipse(c, 0.2, 0, 2.5, 0.95, ENCRE, 0); ellipse(c, 0.2, 0, 2.1, 0.6, (f.chameau ? SABLES : ROBES)[variante][0], 0); ellipse(c, -0.2, 0, 0.8, 0.85, habit, 0); }
  else { ellipse(c, 0, 0, 1.02, 1.08, ENCRE, 0); ellipse(c, 0.05, 0, 0.82, 0.88, habit, 0); }
  ellipse(c, -0.1, 0, 0.46, 0.46, metal, 0);
}

const PLANCHES = new Map(), TAILLES = [1, 1.6, 2.4, 3.6, 5.5, 8, 12, 18, 27], LARGE = 3.7; // demi-largeur, en rayons
/** Toutes les poses d'une troupe sur une seule image, à la taille demandée ou juste au-dessus. */
function planche(u, f, camp, px) {
  const t = TAILLES.find((v) => v >= px * 0.92) ?? TAILLES.at(-1), cle = `${u.modele}|${camp.manteau}|${t}`;
  let p = PLANCHES.get(cle);
  if (!p) {
    const cote = Math.ceil(t * LARGE * 2) + 2, image = new OffscreenCanvas(cote * 4, cote * 4), c = image.getContext("2d");
    for (let pose = 0; pose < 4; pose++) for (let v = 0; v < 4; v++) {
      c.save(); c.translate((v + 0.5) * cote, (pose + 0.5) * cote); c.scale(t, t);
      (t < 3 ? dessinerPoint : dessinerHomme)(c, f, camp, pose, v);
      c.restore();
    }
    p = { image, cote, demi: cote / 2 / t };
    PLANCHES.set(cle, p);
  }
  return p;
}

const numeros = new Map();
export function numero(id) {
  if (!numeros.has(id)) { let n = 7; for (const c of id) n = (Math.imul(n, 31) + c.charCodeAt(0)) | 0; numeros.set(id, n); }
  return numeros.get(id);
}

/**
 * La place de chaque homme dans la formation, en mètres : [devant, droite, rang, file].
 * Les files se comptent depuis le milieu : quand la troupe perd du monde, ce sont les bouts de
 * la ligne qui se vident, et les autres ne changent pas de place.
 */
export function placerHommes(u, temps) {
  const m = fiche(u), n = Math.ceil(u.effectif / m.groupe), rangs = Math.max(1, Math.round((u.rangs ?? 1) / m.groupe)), files = Math.max(1, Math.ceil(n / rangs)), g = numero(u.id);
  const ecart = u.front / files, pasRang = u.profondeur / rangs;
  const desordre = u.fuite ? 0.55 + 0.5 * (1 - u.cohesion) : 1 - (u.cohesion ?? 1);
  // Dans la mêlée, les premiers rangs avancent et reculent ; à l'arrière, on attend.
  const pousse = u.engage?.melee ? 0.9 : u.engage ? 0.2 : 0, pas = Math.min(1, (u.vitesse ?? 0) / 1.2);
  const lache = m.groupe > 1 ? 1.6 : m.serree ? (m.montee ? 0.9 : 0.34) : Math.min(ecart, pasRang) * 0.85;
  const points = [];
  for (let i = 0; i < n; i++) {
    const rang = Math.floor(i / files), largeur = rang === Math.floor((n - 1) / files) ? n - rang * files : files, place = i % files;
    const file = place % 2 ? -(place + 1) / 2 : place / 2; // 0, -1, 1, -2, 2…
    const h1 = hasardCase(file, rang * 2 + 1, g) - 0.5, h2 = hasardCase(file, rang * 2 + 2, g) - 0.5;
    const droite = (file + (largeur % 2 ? 0 : 0.5)) * ecart + h1 * (lache + desordre * 24);
    let devant = u.profondeur / 2 - (rang + 0.5) * pasRang + h2 * (lache + desordre * 32) + pas * 0.22 * Math.sin(temps * 2.4 + h1 * 9 + file * 0.35);
    if (pousse) devant += pousse * (1 - rang / rangs) * Math.sin(temps * 1.9 + file * 0.4 + h2 * 5);
    points.push([devant, droite, rang, file]);
  }
  return points;
}

let ombre = null;
/** Peint la troupe dans un repère en mètres qui tourne avec elle. `dedans` écarte les hommes hors de l'écran. */
function peindre(c, u, f, camp, r, px, cap, temps, points, dedans) {
  const g = numero(u.id), p = planche(u, f, camp, px), d = p.demi * r;
  // L'ombre tombe toujours du même côté de l'écran.
  const ox = (0.75 * Math.cos(cap) + 0.65 * Math.sin(cap)) * r * 0.8, oy = (-0.75 * Math.sin(cap) + 0.65 * Math.cos(cap)) * r * 0.8;
  const lx = r * (f.cheval || f.elephant ? 2 : 0.95), ly = r * (f.elephant ? 1.1 : f.cheval ? 0.8 : 1.05);
  if (px < 3) { c.fillStyle = "rgba(18,13,10,.3)"; for (const [x, y] of points) if (!dedans || dedans(x, y)) c.fillRect(x + ox - lx, y + oy - ly, lx * 2, ly * 2); }
  else {
    // Une tache floue recopiée : bien moins cher que mille ellipses.
    if (!ombre) { ombre = new OffscreenCanvas(48, 48); const o = ombre.getContext("2d"), g = o.createRadialGradient(24, 24, 11, 24, 24, 24); g.addColorStop(0, "rgba(18,13,10,.44)"); g.addColorStop(0.55, "rgba(18,13,10,.3)"); g.addColorStop(1, "rgba(18,13,10,0)"); o.fillStyle = g; o.fillRect(0, 0, 48, 48); }
    const kx = lx * 1.35, ky = ly * 1.35;
    for (const [x, y] of points) if (!dedans || dedans(x, y)) c.drawImage(ombre, x + ox - kx, y + oy - ky, kx * 2, ky * 2);
  }
  const bouge = (u.vitesse ?? 0) > 0.15, cadence = f.cheval || u.vitesse > 2 ? 1.6 : 0.9;
  // Du dernier rang au premier : les boucliers de devant couvrent ceux de derrière.
  for (let k = points.length - 1; k >= 0; k--) {
    const [x, y, rang, file] = points[k];
    if (dedans && !dedans(x, y)) continue;
    const h = hasardCase(file, rang, g), v = Math.floor(h * 4) & 3;
    let pose = bouge ? (Math.floor(temps * cadence + h * 2) & 1) : Math.floor(h * 8) & 1;
    if (u.fuite) pose = 3;
    else if ((u.engage?.melee && rang < 2) || (u.tire && rang < 10)) { if (Math.sin(temps * 2.3 + h * 40) > 0.15) pose = 2; }
    c.drawImage(p.image, v * p.cote, pose * p.cote, p.cote, p.cote, x - d, y - d, d * 2, d * 2);
  }
}

// ---------- Les calques ----------
// Des milliers d'hommes ne se repeignent pas soixante fois par seconde. Chaque troupe garde son
// image et la repeint huit fois par seconde, chacune à son tour ; entre-temps, l'image glisse et tourne.
const CALQUES = new Map();
let budget = 0, retard = false;
/** À appeler au début de chaque image. Rend vrai si des troupes attendaient encore leur tour. */
export function commencerImage(hommes = 1700) { const r = retard; budget = hommes; retard = false; return r; }

/** Dessine toute la troupe, un homme pour un homme. `direct` : sans calque, pour une image fixe. */
export function dessinerHommes(ctx, vue, u, temps, camp, densite, direct = false) {
  if (u.effectif < 1) return; // plus personne debout
  const f = figurine(u), cap = u.cap + vue.angle, [sx, sy] = vue.versEcran(u.x, u.y);
  const r = Math.max(f.rayon * TAILLE, 0.56 / vue.zoom), px = r * vue.zoom * densite;
  const demi = Math.hypot(u.front, u.profondeur) / 2 + (u.fuite ? 24 : 4) + 14 * (1 - (u.cohesion ?? 1));
  if (!direct && (sx + demi * vue.zoom < 0 || sy + demi * vue.zoom < 0 || sx - demi * vue.zoom > vue.largeur || sy - demi * vue.zoom > vue.hauteur)) return;
  if (direct || r * vue.zoom > 7) {
    // De près, peu d'hommes à l'écran : on les peint tous, à chaque image.
    const cos = Math.cos(cap), sin = Math.sin(cap), marge = r * 5 * vue.zoom, z = vue.zoom;
    const dedans = direct ? null : (x, y) => { const ex = sx + (x * cos - y * sin) * z, ey = sy + (x * sin + y * cos) * z; return ex > -marge && ey > -marge && ex < vue.largeur + marge && ey < vue.hauteur + marge; };
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(cap); ctx.scale(z, z);
    peindre(ctx, u, f, camp, r, px, cap, temps, placerHommes(u, temps), dedans);
    ctx.restore();
    return;
  }
  const cle = `${u.modele}|${camp.manteau}|${densite}`, anime = u.fuite || u.engage || u.tire || (u.vitesse ?? 0) > 0.15;
  const etat = `${Math.ceil(u.effectif)}|${u.rangs}|${u.front}|${Math.round(u.profondeur)}|${u.fuite}|${Math.round((u.cohesion ?? 1) * 40)}|${!!u.engage?.melee}|${vue.zoom.toFixed(3)}|${Math.round(cap * 5)}|${anime ? Math.floor(temps * 8 + (numero(u.id) & 7) / 8) : ""}`;
  let k = CALQUES.get(u.id);
  const vieux = !k || k.cle !== cle || Math.abs(Math.log(k.zoom / vue.zoom)) > 0.5 || k.fuite !== u.fuite;
  if (vieux || k.etat !== etat) {
    if (vieux || budget > 0) { budget -= u.effectif; k = peindreCalque(k, u, f, camp, r, px, cap, temps, vue.zoom, densite); k.cle = cle; k.etat = etat; k.fuite = u.fuite; CALQUES.set(u.id, k); }
    else retard = true;
  }
  ctx.save();
  ctx.translate(sx, sy); ctx.rotate(cap); ctx.scale(vue.zoom, vue.zoom);
  ctx.drawImage(k.image, 0, 0, k.l, k.h, k.x, k.y, k.l / k.e, k.h / k.e);
  ctx.restore();
}

function peindreCalque(k, u, f, camp, r, px, cap, temps, zoom, densite) {
  const points = placerHommes(u, temps), marge = r * 4.2, e = zoom * densite;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of points) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x0 -= marge; y0 -= marge;
  const l = Math.ceil((x1 + marge - x0) * e), h = Math.ceil((y1 + marge - y0) * e);
  let image = k?.image;
  // On garde la même toile tant qu'elle suffit : en créer une à chaque fois coûterait plus que le dessin.
  if (!image || image.width < l || image.height < h || image.width > l * 2 + 64 || image.height > h * 2 + 64) image = new OffscreenCanvas(Math.ceil(l * 1.15) + 8, Math.ceil(h * 1.15) + 8);
  const c = image.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, image.width, image.height);
  c.setTransform(e, 0, 0, e, -x0 * e, -y0 * e);
  peindre(c, u, f, camp, r, px, cap, temps, points, null);
  return { image, l, h, x: x0, y: y0, e, zoom };
}
