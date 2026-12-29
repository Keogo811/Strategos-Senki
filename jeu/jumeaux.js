// Io et Ia : leurs visages, leurs mains sur la carte, leurs voix écrites.
// Tout est dessiné pour le jeu, dans le style des vases à figures rouges.
import { BATAILLE, DUELS, FINS, HISTOIRES, TERRAINS } from "./dialogues.js";
import { reglages } from "./reglages.js";

const $ = (id) => document.getElementById(id);
const ARGILE = "#e07f45", VERNIS = "#17100d", OS = "#fff4d6";
const TEINTE = { io: "#c3221c", ia: "#3a62c4" };

// ---------- Les visages ----------
/** Un profil tourné vers la droite. Les jumeaux ont les mêmes traits ; la coiffure les sépare. */
function profil(qui) {
  const trait = (d, l = 2.4, c = VERNIS) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const peau = `<path d="M121 40C128 52 131 62 133 72L153 100C155 104 153 107 148 107.5L145 108C146 111 150 112 150 115.5C150 118 147 119 143.5 119.5C147 121 149 123 148 126.5C147 130 143 130 142 132C144 137 145 143 141 149C135 157 122 157 112 153L107 151L110 180C126 187 158 190 162 200L30 200C36 194 54 184 74 178L73 134C56 112 60 62 82 46C96 37 114 35 121 40Z" fill="${ARGILE}"/>`;
  // Le regard des peintres grecs : un œil presque de face, sous un sourcil droit.
  const oeil = `<path d="M107 88C115 82.5 128 82.5 135 88.5C127 93.5 115 93 107 88Z" fill="${OS}" stroke="${VERNIS}" stroke-width="2.2"/><circle cx="125" cy="87.4" r="4.4" fill="${VERNIS}"/>${trait("M100 79C110 74.5 122 75.5 131.5 81.5", 4) + trait("M106 87.5C115 81 128 81 136 88", 3)}`;
  const visage = oeil + trait("M143 103C140 105 138 104 137 101", 2) + trait("M146 118.5C140 119 135 120 131 122.5", 2.4) + trait("M139 131C136 131 134 130 132 129", 1.6) + trait("M107 151C102 147 99 142 98 136", 1.8);
  const boucle = (x, y, r = 5) => `<path d="M${x - r} ${y}a${r} ${r} 0 1 1 ${r} ${r}a${r * 0.55} ${r * 0.55} 0 1 1 0-${r * 1.1}" fill="none" stroke="${ARGILE}" stroke-width="1.3"/>`;
  const io = `<path d="M124 45C112 24 78 22 60 44C44 62 44 96 56 118C60 126 66 130 73 132C70 120 74 112 80 108C82 98 88 92 94 90C96 76 104 62 126 56C128 52 126 48 124 45Z" fill="${VERNIS}" stroke="${ARGILE}" stroke-width="1.8"/>
    ${[[118, 46], [106, 38], [92, 34], [78, 38], [66, 48], [58, 62], [54, 78], [55, 94], [60, 109], [72, 56], [86, 48], [100, 50], [68, 74], [66, 90], [70, 104], [82, 66], [80, 84]].map(([x, y]) => boucle(x, y)).join("")}
    <path d="M52 86C62 66 88 54 126 57" fill="none" stroke="${VERNIS}" stroke-width="11"/><path d="M52 86C62 66 88 54 126 57" fill="none" stroke="${TEINTE.io}" stroke-width="7.5"/><path d="M52 86l-16 10M53 88l-9 17" stroke="${TEINTE.io}" stroke-width="5" stroke-linecap="round"/>`;
  const ia = `<path d="M125 46C112 22 74 20 57 44C46 60 44 78 50 96C38 92 22 98 20 114C18 132 38 142 52 134C60 130 62 122 60 116C66 122 70 128 74 130C72 118 76 110 82 106C84 96 90 90 96 88C98 76 106 64 127 57C129 53 128 49 125 46Z" fill="${VERNIS}" stroke="${ARGILE}" stroke-width="1.8"/>
    ${["M120 48C100 36 76 40 62 60", "M122 53C100 44 80 50 66 72", "M58 58C52 74 52 88 58 104", "M104 62C90 68 80 80 76 98", "M30 108C36 102 48 104 52 112", "M28 118C36 112 46 114 50 122", "M33 128C38 124 44 124 47 128"].map((d) => trait(d, 1.3, ARGILE)).join("")}
    <path d="M48 92C60 66 90 50 127 55" fill="none" stroke="${VERNIS}" stroke-width="11"/><path d="M48 92C60 66 90 50 127 55" fill="none" stroke="${TEINTE.ia}" stroke-width="7.5"/><path d="M52 100C54 92 58 86 62 82" fill="none" stroke="${TEINTE.ia}" stroke-width="5"/>
    <circle cx="90" cy="121" r="5.5" fill="${OS}" stroke="${VERNIS}" stroke-width="2"/><path d="M90 126.5v7" stroke="${VERNIS}" stroke-width="2"/><circle cx="90" cy="136" r="3.2" fill="${TEINTE.ia}" stroke="${VERNIS}" stroke-width="1.6"/>`;
  const drape = `<g transform="translate(0 -15)"><path d="M10 240C14 200 46 184 74 178C82 190 98 196 114 184C140 188 176 198 182 240Z" fill="${TEINTE[qui]}" stroke="${VERNIS}" stroke-width="2.2"/>${["M44 214C52 200 62 192 76 186", "M70 214C76 204 84 198 92 194", "M104 214C108 204 114 198 122 192", "M136 214C138 206 136 200 132 194"].map((d) => trait(d, 2)).join("")}</g>`;
  const oreille = qui === "io" ? `<path d="M88 98C82 96 78 102 80 110C82 118 90 122 94 116C97 110 95 100 88 98Z" fill="${ARGILE}" stroke="${VERNIS}" stroke-width="2"/>${trait("M88 103C85 106 86 112 90 113", 1.6)}` : `<path d="M92 100C87 99 84 104 86 111C88 117 94 119 96 114C98 108 97 101 92 100Z" fill="${ARGILE}" stroke="${VERNIS}" stroke-width="2"/>`;
  return peau + visage + (qui === "io" ? io : ia) + oreille + drape;
}
const PROFILS = { io: profil("io"), ia: profil("ia") };

let medaillons = 0;
/** Le médaillon au fond d'une coupe. `gauche` : le visage regarde vers la gauche. */
export function svgPortrait(qui, { gauche = qui === "ia", rond = true } = {}) {
  // Un numéro par portrait : deux découpes du même nom, dont une dans un menu caché, et le visage disparaît.
  const id = `medaillon-${++medaillons}`;
  const visage = `<g${gauche ? ' transform="translate(194 0) scale(-1 1)"' : ""}>${PROFILS[qui]}</g>`;
  if (!rond) return `<svg viewBox="0 14 194 200" aria-hidden="true">${visage}</svg>`;
  const dents = Array.from({ length: 48 }, (_, i) => `<rect x="-2.4" y="-96" width="4.8" height="6" transform="translate(97 114) rotate(${i * 7.5})" fill="${ARGILE}"/>`).join("");
  return `<svg viewBox="-3 14 200 200" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="97" cy="114" r="86"/></clipPath></defs><circle cx="97" cy="114" r="98" fill="${VERNIS}"/>${dents}<circle cx="97" cy="114" r="87.5" fill="${VERNIS}" stroke="${ARGILE}" stroke-width="2.5"/><g clip-path="url(#${id})">${visage}</g></svg>`;
}

// ---------- Les mains ----------
// Vues d'en haut, doigts vers le haut de l'image. Le bout de l'index (ou le milieu de la paume) est l'ancre.
const MAINS = {
  pointe: { ancre: [92, 58], corps: "M86 470L88 306C84 290 76 278 70 262C58 248 44 226 42 208C41 198 52 194 58 202C64 212 72 222 82 226C82 214 80 202 80 190L80 78C80 56 104 56 105 78L107 168C107 148 110 144 121 144C132 144 135 150 135 166C136 154 139 151 147 151C156 152 159 158 159 172C161 164 164 162 169 163C176 165 178 172 178 184C179 214 174 246 164 272C158 288 154 298 152 308L156 470Z",
    traits: ["M107 168V206", "M135 166V206", "M159 172V208", "M84 126q9 5 18 0", "M83 172q10 6 21 0", "M111 172q10 5 20 0", "M138 176q9 5 18 0", "M162 184q7 4 13 0", "M100 222l10 40", "M124 222l1 40", "M148 218l-7 42", "M58 202C62 212 70 222 82 226", "M50 212q7-4 11-9"], ongles: ["M86 74C86 62 99 62 99 74V80H86Z", "M46 204C48 198 55 199 57 205L52 212Z"] },
  plate: { ancre: [120, 230], corps: "M92 470L92 306C86 288 74 276 64 262C48 244 26 226 18 208C14 196 28 190 36 200C50 216 64 224 76 226C72 200 62 150 58 106C57 90 76 88 80 104C86 136 92 164 98 182C98 150 98 100 102 70C104 54 122 54 123 70C124 104 124 148 126 180C132 150 140 112 148 88C154 74 170 80 168 94C164 126 156 160 152 190C160 172 172 148 182 134C192 122 206 132 200 146C190 172 178 204 172 230C168 258 158 286 152 308L156 470Z",
    traits: ["M98 182L100 200", "M126 180L126 200", "M152 190L150 208", "M66 142q8 3 15-2", "M100 116q11 5 22 0", "M142 124q10 5 18 4", "M176 156q8 6 14 6", "M99 156q12 6 25 0", "M94 222l10 42", "M122 220l2 44", "M148 222l-8 42", "M36 200C46 212 60 222 76 226"], ongles: ["M61 104C61 94 74 93 76 103L77 110L62 112Z", "M106 70C107 60 119 60 119.5 70V78H106Z", "M150 92C153 82 165 85 164 94L162 101L148 98Z", "M184 140C189 132 200 137 197 146L194 151L181 146Z", "M22 206C22 198 31 198 34 203L30 211Z"] },
  poing: { ancre: [120, 170], corps: "M86 470L88 312C84 296 76 284 72 262C68 240 68 214 74 196C74 172 78 160 90 158C101 157 105 164 106 176C107 158 111 150 122 150C134 150 137 158 138 172C140 160 144 156 152 157C162 158 165 165 165 178C167 171 171 169 176 171C183 174 184 182 184 194C184 224 176 252 166 276C159 292 154 302 152 312L156 470Z",
    traits: ["M106 176V214", "M138 172V212", "M165 178V212", "M77 196q13 7 27 0", "M109 188q13 6 27 0", "M141 190q11 5 22 0", "M168 200q7 4 14 0", "M74 226C90 220 110 224 122 236C130 246 126 256 114 254C100 250 88 248 76 252", "M96 262l8 22", "M126 258l1 28", "M152 236l-6 40"], ongles: ["M112 238C120 238 125 244 121 250L112 249Z"] },
};
function svgMain(qui, pose) {
  const m = MAINS[pose], manche = TEINTE[qui];
  return `<svg viewBox="0 40 220 430" width="220" height="430" aria-hidden="true">
    <path d="${m.corps}" fill="${ARGILE}" stroke="${VERNIS}" stroke-width="5" stroke-linejoin="round"/>
    <path d="${m.corps}" fill="none" stroke="#a9522a" stroke-width="9" stroke-opacity=".38" stroke-linejoin="round" clip-path="inset(0)"/>
    ${m.traits.map((d) => `<path d="${d}" fill="none" stroke="${VERNIS}" stroke-width="2.6" stroke-linecap="round"/>`).join("")}
    ${m.ongles.map((d) => `<path d="${d}" fill="#f3b98d" stroke="${VERNIS}" stroke-width="1.8" stroke-linejoin="round"/>`).join("")}
    <path d="M70 366C96 356 146 356 172 366L186 480H54Z" fill="${manche}" stroke="${VERNIS}" stroke-width="5"/>
    <path d="M69 384C96 374 146 374 174 384" fill="none" stroke="${VERNIS}" stroke-width="13"/><path d="M69 384C96 374 146 374 174 384" fill="none" stroke="${ARGILE}" stroke-width="8" stroke-dasharray="7 5"/>
    <path d="M84 344C104 338 134 338 154 344" fill="none" stroke="${VERNIS}" stroke-width="12"/><path d="M84 344C104 338 134 338 154 344" fill="none" stroke="#f2c550" stroke-width="7"/>
    ${["M92 400L84 470", "M120 396V470", "M148 400L158 470"].map((d) => `<path d="${d}" fill="none" stroke="${VERNIS}" stroke-width="3"/>`).join("")}</svg>`;
}

const temps = (texte) => 1500 + texte.length * 52;

/** La scène : deux visages face à face, une phrase à la fois, et parfois une main sur la carte. */
export class Jumeaux {
  constructor() {
    this.joueur = "io"; this.vues = new Set(); this.file = null; this.minuterie = 0; this.dernier = -1e9;
    for (const q of ["io", "ia"]) {
      const m = document.createElement("div");
      m.className = `main ${q}`; m.hidden = true;
      $("mains").append(m);
    }
    $("scene").addEventListener("click", () => this.suivant());
  }

  /** Io est toujours à gauche, Ia à droite : deux visages qui se regardent. */
  commencer(joueur, cote = null) {
    this.joueur = joueur.toLowerCase(); this.cote = cote; this.vues.clear(); this.taire();
    $("scene").innerHTML = `<span class="visage io">${svgPortrait("io")}</span><p aria-live="polite"><b></b><span></span></p><span class="visage ia">${svgPortrait("ia")}</span>`;
  }

  /** Traduit « moi », « autre », 0 ou 1 en Io ou Ia. */
  nommer(qui) {
    const autre = this.joueur === "io" ? "ia" : "io";
    if (qui === "moi") return this.joueur;
    if (qui === "autre") return autre;
    if (qui === 0 || qui === 1) return qui === this.cote ? this.joueur : autre;
    return qui;
  }

  /** Joue un échange. `main` : le geste ; `cible` : le point de l'écran montré du doigt. */
  dire(texte, { main = null, cible = null, bref = false } = {}) {
    if (!reglages.jumeaux || !texte?.length) return;
    this.taire();
    this.file = { texte, i: -1, bref };
    this.dernier = performance.now();
    if (main && reglages.mains) this.tendre(this.nommer(texte.find(([q]) => q !== "")?.[0] ?? "autre"), main, cible);
    this.suivant();
  }

  suivant() {
    clearTimeout(this.minuterie);
    const f = this.file;
    if (!f || ++f.i >= f.texte.length) return this.taire();
    const [qui, phrase] = f.texte[f.i], nom = this.nommer(qui), s = $("scene");
    s.hidden = false;
    s.dataset.voix = nom || "recit";
    s.classList.toggle("bref", f.bref);
    const p = s.querySelector("p");
    p.querySelector("b").textContent = nom ? (nom === "io" ? "Io" : "Ia") : "";
    p.querySelector("span").textContent = phrase;
    p.style.animation = "none"; void p.offsetWidth; p.style.animation = "";
    this.minuterie = setTimeout(() => this.suivant(), temps(phrase) * (f.bref ? 0.85 : 1));
  }

  taire() {
    clearTimeout(this.minuterie);
    this.file = null;
    if ($("scene")) $("scene").hidden = true;
    this.retirer();
  }

  /** La main d'Io vient du bas, celle d'Ia du haut : ils sont assis face à face. */
  tendre(qui, pose, cible) {
    const m = $("mains").querySelector(`.${qui}`), haut = qui === "ia", l = innerWidth, h = innerHeight, k = Math.max(0.72, Math.min(1.05, h / 900));
    const [ax, ay] = MAINS[pose].ancre;
    // Une main ne vient jamais couvrir les panneaux : on garde la cible au milieu de la carte.
    const x = Math.max(380, Math.min(l - 400, cible?.[0] ?? l * (haut ? 0.6 : 0.48))), y = haut ? Math.max(190, Math.min(h * 0.46, cible?.[1] ?? h * 0.3)) : Math.max(h * 0.5, Math.min(h - 270, cible?.[1] ?? h * 0.62));
    const penche = Math.max(-26, Math.min(26, (x - l / 2) / 22)) * (haut ? -1 : 1);
    m.innerHTML = svgMain(qui, pose);
    const s = m.firstElementChild;
    s.style.transformOrigin = `${ax}px ${ay - 40}px`;
    m.style.setProperty("--x", `${x - ax}px`); m.style.setProperty("--y", `${y - (ay - 40)}px`);
    m.style.setProperty("--r", `${(haut ? 180 : 0) + penche}deg`); m.style.setProperty("--k", k);
    // De quel côté elle entre et repart : le long du bras.
    const a = ((haut ? 180 : 0) + penche) * Math.PI / 180;
    m.style.setProperty("--dx", `${-Math.sin(a) * 620}px`); m.style.setProperty("--dy", `${Math.cos(a) * 620}px`);
    m.hidden = false; m.classList.remove("sort");
    void m.offsetWidth;
    m.classList.add("entre");
  }
  retirer() {
    for (const m of $("mains").children) if (!m.hidden && !m.classList.contains("sort")) {
      m.classList.remove("entre"); m.classList.add("sort");
      setTimeout(() => { if (m.classList.contains("sort")) m.hidden = true; }, 650);
    }
  }

  /** Choisit un échange jamais entendu dans cette partie, pour la première situation qui en a un. */
  choisir(situations, { film = false } = {}) {
    for (const { quand, cible } of situations) {
      const l = BATAILLE.filter((d) => d.quand === quand && Boolean(d.film) === film && !this.vues.has(d));
      const d = l[Math.floor(Math.random() * l.length)];
      if (d) { this.vues.add(d); return { ...d, cible }; }
    }
    return null;
  }
}

const unDe = (l) => l[Math.floor(Math.random() * l.length)];

/** Ce qu'ils se disent avant que la bataille commence. */
export function avantBataille({ bataille, carte, mienne, leur }) {
  if (bataille) return HISTOIRES[bataille].avant;
  const l = DUELS.filter((d) => d.armees && d.armees[0] === mienne && d.armees[1] === leur), communs = DUELS.filter((d) => !d.armees);
  return [...unDe(TERRAINS[carte] ?? TERRAINS.hasard), ...(l.length && Math.random() < 0.7 ? unDe(l) : unDe(communs)).texte];
}

/** Et après. `gagnant` : le numéro de l'armée victorieuse dans une vraie bataille. */
export function apresBataille({ bataille, gagnant, gagne }) {
  if (bataille && gagnant != null) return HISTOIRES[bataille].fin[gagnant];
  return unDe(FINS[gagne ? "victoire" : "defaite"]);
}

/** Traduit les faits d'un tour en situations de dialogue, de la plus grave à la plus banale. */
export function situationsJumeaux(partie, montrer) {
  const { film, etat, camp } = partie, s = [], a = (quand, e) => s.push({ quand, cible: e && montrer(e.x, e.y) });
  const trouver = (type, mien) => film?.nouvelles.find((e) => e.type === type && (e.camp === camp) === mien);
  const reste = (c) => { const l = etat.unites.filter((u) => u.camp === c); return l.filter((u) => !u.fuite && !u.perdue).length / l.length; };
  const moi = reste(camp), lui = reste(camp === "io" ? "ia" : "io");
  if (!film) return etat.tour === 0 ? [{ quand: "debut" }] : [];
  for (const [type, mien, quand] of [["chefmort", true, "mamort"], ["chefmort", false, "samort"], ["camp", true, "moncamp"], ["camp", false, "soncamp"], ["general", true, "mongeneral"], ["general", false, "songeneral"]]) { const e = trouver(type, mien); if (e) a(quand, e); }
  if (etat.rapports.some((r) => r.camp === camp)) { const r = etat.rapports.find((x) => x.camp === camp); a("refus", partie.unite(r.id)); }
  if (moi < 0.6 && moi < lui - 0.15) a("jeperds"); else if (lui < 0.6 && lui < moi - 0.15) a("jegagne");
  for (const [type, mien, quand] of [["fuite", true, "mafuite"], ["fuite", false, "safuite"], ["flanc", true, "monflanc"], ["flanc", false, "sonflanc"], ["releve", true, "releve"], ["brisee", true, "brisee"], ["brisee", false, "brisee"], ["rallie", true, "rallie"], ["javelots", true, "javelots"]]) { const e = trouver(type, mien); if (e) a(quand, e); }
  const las = etat.unites.find((u) => u.camp === camp && u.fatigue > 0.55 && !u.fuite && !u.perdue);
  if (las) a("fatigue", las);
  if (etat.unites.some((u) => u.engage)) { a("melee"); a("choc"); }
  if (etat.tour >= 7) a("longue");
  a("calme");
  return s;
}
