// Les visages d'Io et d'Ia, d'après « Krieg Senki » de Keogo : cheveux blancs et lisses, peau pâle,
// yeux presque translucides, le même visage deux fois. Le dessin suit les peintres de vases du
// Ve siècle : un profil au trait fin sur vernis noir, et du blanc posé par-dessus.
const VERNIS = "#17100d", ARGILE = "#e07f45", PEAU = "#f3dfca", OMBRE = "#d9ae8c", BLANC = "#fffdf7", CENDRE = "#b9b2ab", OR = "#f2c550";
const HABIT = { io: ["#c3221c", "#8e1410", "#f0866a"], ia: ["#3258b4", "#1b2f74", "#9dbbf2"] };

const ligne = (d, l = 2, c = VERNIS, plus = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"${plus}/>`;
const forme = (d, c, contour = 2.4, plus = "") => `<path d="${d}" fill="${c}"${contour ? ` stroke="${VERNIS}" stroke-width="${contour}" stroke-linejoin="round"` : ""}${plus}/>`;
/** Des mèches : on passe en douceur d'une courbe à l'autre. Chaque courbe est une suite de points. */
function meches(a, b, n, l = 1.1, c = CENDRE) {
  let d = "";
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1), p = a.map(([x, y], k) => [(x + (b[k][0] - x) * t).toFixed(1), (y + (b[k][1] - y) * t).toFixed(1)].join(" "));
    d += `M${p[0]}C${p[1]} ${p[2]} ${p[3]}`;
    for (let k = 4; k + 2 < p.length; k += 3) d += `C${p[k]} ${p[k + 1]} ${p[k + 2]}`;
  }
  return ligne(d, l, c);
}
/** Une mèche libre : deux bords qui se rejoignent en pointe. */
const pointe = (d, l = 1.8) => forme(d, BLANC, l);

// Le même visage pour les deux : front et nez sur une seule ligne, comme les statues.
const FACE = "M240 108C250 128 257 148 259.500 168C260.500 176 264 184 268.500 194C273 204 279 213 282.500 220.500C285 226 282.500 230.500 276 231.500L268.500 232.500C269 236 270 238.500 272.500 240.500C276.500 243.500 277.500 247 273.500 249.800C271.500 251 270 251.600 268 252C271.500 253.500 274 256.500 273 260.500C272 264.500 267 266.500 263.500 268.500C262.500 271.500 264.600 275 264.800 280C265 289 257.500 296.500 247 298.200C237 299.600 228 296.500 220 292C212 304 211 326 214 348C216.500 372 226 394 246 412L110 424C116 384 128 340 128 300L132 200L170 116Z";
const OEIL = `<g class="oeil">${forme("M206 178C213 169.500 226 167.500 238 171.500C243 173.500 246.500 177 248 181.500C240 187.500 219 188.500 206 178Z", "#e6d3c2", 0)}
  <ellipse cx="234.500" cy="178.600" rx="7.600" ry="8.600" fill="#fbfeff" stroke="#7f95a3" stroke-width="1.500"/>${ligne("M231 173.500l1.500 2.500M238.500 174l-1.500 2.300M230 182.500l2-1.500M239 183l-1.700-1.800", 0.7, "#b4c5cf")}
  <circle cx="235.300" cy="178.700" r="2.100" fill="${VERNIS}"/><circle cx="237" cy="176.300" r="1.200" fill="#ffffff"/>
  ${ligne("M203.500 178.500C211 168 226 165.300 239 169.500C245 171.800 249.500 176.500 251.500 182", 3.4)}${ligne("M207 180.500C217 188 236 188.300 247 183", 1.3)}
  ${ligne("M249 175.500l6.500-2.600M251.200 179l6.500-.6M245.600 172.300l5.400-4.300", 1.5, "#8d857d")}${ligne("M207 170C216 162.500 230 161 243 165.500", 1, "#a9836a")}</g>`;
const sourcil = (dur) => forme(dur ? "M203 158C216 147.500 234 146 251 153.500C235 150.500 218 152.500 203 158Z" : "M203 154C216 143.500 233 143 250 152C234 148 218 149 203 154Z", BLANC, 1.2);
const NEZ = ligne("M268.500 232C264.500 231 262.800 227.500 264.200 223.800C265 221.700 266.600 220.600 268.400 220.300", 1.5) + ligne("M270.500 228.300C272 227.200 273.800 227.100 275.400 227.900", 1.4);
const bouche = (sourire) => forme("M273.500 249.800C268 247.300 262 246.800 255.500 250.500C261 252.800 267 253 268 252C271 252 273 251 273.500 249.800Z", "#c9786a", 0) + forme("M268 252C263 253 260 252.800 257 251.800C259 258 264 262.500 271.500 262C273 258 271.500 254 268 252Z", "#d98e7e", 0)
  + ligne(sourire ? "M272 250.300C266 251.300 258 251.800 252 247.500C250.500 246.300 249.800 245 249.800 243.500" : "M272 250.300C266 251.300 259.500 251.500 253 250.800", 1.9) + ligne("M262.500 269.500C259.500 270.500 257 270.300 255 269", 1.1, "#a9836a");
const COU = ligne("M220 292C210 290 199 285 190 277C182 270 177 262 174 252", 1.8) + ligne("M200 322C198 350 206 382 222 406", 1.3, "#a9836a") + forme("M220 292C212 304 211 326 214 348C203 332 193 306 186 273C196 283 208 290 220 292Z", OMBRE, 0, ' opacity=".55"');
const JOUE = `<path d="M262 199C252 205 247 215 250 224" fill="none" stroke="#a9836a" stroke-width="1" stroke-linecap="round"/>`;
const OREILLE = forme("M168 192C160 188 153.500 194 155 205C156 216 162.500 228 169 226.500C175 225 174 217 176 210C178 202 176 195 168 192Z", PEAU, 1.8) + ligne("M168.500 198C163 196.500 159.500 201 161.500 208M165 205C168 206 169 211 166.500 216", 1.2);

/** Io : beauté androgyne, cheveux longs à la spartiate, noués bas, une mèche devant l'œil. */
function io() {
  const [h, sombre, clair] = HABIT.io;
  const fils = meches([[232, 98], [190, 42], [88, 62], [76, 150], [73, 200], [96, 252], [112, 280]], [[238, 108], [206, 114], [190, 148], [176, 180], [156, 190], [156, 236], [134, 284]], 14);
  const queue = forme("M108 280C102 312 86 340 62 378C48 402 40 428 40 456C74 450 106 428 124 396C138 370 142 330 138 284Z", BLANC) + meches([[112, 290], [106, 326], [76, 370], [50, 444]], [[134, 290], [138, 334], [130, 376], [102, 416]], 6);
  const coiffe = forme("M241 107C227 69 189 45 146 51C94 59 63 104 65 160C66 208 84 246 108 280L138 286C152 262 157 240 155 220C152 204 158 190 170 189C180 184 185 168 191 150C199 128 217 112 241 107Z", BLANC)
    + fils;
  const noeud = forme("M102 274C114 268 132 270 144 278L141 297C128 290 114 289 104 295Z", h, 2) + forme("M106 284C90 280 76 288 68 302C82 302 96 298 106 290Z", h, 1.8) + forme("M106 292C94 300 86 314 86 330C98 322 108 308 112 296Z", h, 1.8) + ligne("M110 275l-3 17M121 272l-2 18M133 274l-2 18", 1.1, clair);
  const devant = pointe("M232 98C205 110 189 140 186 178C184 212 191 246 183 288C176 264 171 238 172 206C173 160 189 116 226 94Z") + meches([[228, 98], [200, 116], [184, 150], [182, 190], [180, 224], [186, 254], [183, 280]], [[222, 98], [194, 118], [177, 156], [176, 200], [176, 234], [180, 260], [182, 280]], 3)
    + pointe("M196 72C222 88 238 114 239 144C239.500 158 237 168 232 176C231 150 221 128 205 113C190 99 181 88 178 76Z") + pointe("M212 70C240 84 257 108 260 140C261 154 259 166 255 176C252 148 241 122 221 105C206 93 197 84 194 74Z") + pointe("M224 78C246 96 262 124 265 154C266 166 264.500 176 262 184C260 158 250 128 230 100Z", 1.5)
    + meches([[206, 72], [234, 88], [252, 112], [256, 166]], [[198, 74], [214, 92], [244, 118], [255, 166]], 3) + meches([[190, 73], [214, 90], [232, 116], [234, 166]], [[182, 76], [194, 98], [222, 120], [233, 166]], 3)
    + forme("M168 62C186 58 214 60 230 78C238 88 241 101 238 114C231 108 224 108 217 114C208 108 196 112 188 116C176 112 170 98 168 88C164 78 162 68 168 62Z", BLANC, 0) + fils;
  const manteau = forme("M40 500C44 452 74 414 120 392C134 410 160 420 188 414C208 410 226 400 238 388C280 398 318 432 326 500Z", h) + forme("M120 392C134 410 160 420 188 414C176 440 150 470 128 500H96C104 460 110 424 120 392Z", sombre, 1.6)
    + ligne("M78 500C86 462 98 430 112 404M188 414C214 430 238 462 248 500M206 408C236 424 266 456 280 500M224 398C258 412 292 446 306 490", 1.9) + ligne("M52 476C58 446 74 420 98 404", 1.6, clair) + `<circle cx="188" cy="417" r="12" fill="${OR}" stroke="${VERNIS}" stroke-width="2.200"/><circle cx="188" cy="417" r="6" fill="none" stroke="${VERNIS}" stroke-width="1.400"/><circle cx="188" cy="417" r="1.800" fill="${VERNIS}"/>`;
  return `<g class="cheveux">${queue}</g>` + forme(FACE, PEAU) + COU + JOUE + OEIL + sourcil(true) + NEZ + bouche(false) + manteau + coiffe + OREILLE + `<g class="cheveux devant">${devant}</g>` + noeud;
}

/** Ia : les mêmes traits, de longs cheveux libres sous un diadème, et le début d'un sourire. */
function ia() {
  const [h, sombre, clair] = HABIT.ia;
  const coiffe = forme("M241 107C229 68 190 43 146 49C90 57 55 104 53 166C51 226 61 270 55 322C51 368 35 412 24 456C60 466 106 458 138 434C158 412 162 376 158 338C156 300 162 262 159 224C157 204 162 192 172 190C182 186 187 170 193 152C201 129 218 112 241 107Z", BLANC)
    + meches([[232, 98], [190, 36], [72, 60], [64, 168], [60, 240], [72, 300], [38, 450]], [[238, 108], [206, 114], [192, 146], [178, 182], [148, 190], [164, 300], [134, 430]], 17);
  const devant = pointe("M236 100C206 110 189 140 185 180C182 226 196 268 196 318C196 362 184 402 164 446C156 410 163 370 164 328C165 280 158 240 163 194C168 150 192 110 232 94Z", 2)
    + meches([[232, 98], [200, 116], [182, 156], [180, 196], [178, 244], [192, 292], [168, 436]], [[224, 98], [186, 120], [168, 166], [168, 214], [166, 258], [170, 300], [165, 436]], 6)
    + pointe("M222 74C242 88 256 110 260 136C262 148 261.500 158 259.500 168C254 142 242 120 222 104C212 96 206 86 206 76Z", 1.6) + meches([[218, 78], [238, 92], [254, 114], [259, 160]], [[210, 78], [220, 96], [248, 118], [258, 160]], 3)
    + forme("M196 70C208 64 224 70 234 84C240 93 242 104 240 112C230 104 218 98 206 98C198 92 194 80 196 70Z", BLANC, 0) + meches([[204, 72], [220, 74], [232, 88], [238, 104]], [[202, 90], [212, 90], [224, 94], [234, 104]], 3);
  const diademe = forme("M118 78C160 62 214 74 250 122L245.500 131C212 88 164 78 123 92Z", OR, 1.9) + ligne("M134 76l3 10M152 74l2 10M170 76l0 10M188 81l-2 10M205 89l-4 9M221 100l-5 8M236 114l-6 7", 1.2) + `<path d="M248 127l5.500 10-6 9-5.500-11z" fill="${h}" stroke="${VERNIS}" stroke-width="1.600"/>`;
  const robe = forme("M30 500C36 454 72 416 122 394C138 412 164 422 190 415C210 410 228 400 238 388C282 400 320 436 328 500Z", h) + ligne("M122 394C138 412 164 422 190 415C210 410 228 400 238 388", 9, OR) + ligne("M122 394C138 412 164 422 190 415C210 410 228 400 238 388", 1.4) + ligne("M118 399C136 418 164 428 192 420.500C212 415 230 405 241 393M127 389C142 405 166 415 189 409C207 405 224 395 233.500 384", 1.5)
    + ligne("M206 422C212 446 214 472 212 500M232 412C250 436 260 466 262 500M254 408C282 430 298 462 304 500M96 424C84 446 76 472 74 500", 1.9) + ligne("M222 420C234 444 240 470 240 498", 1.5, clair) + forme("M190 420C176 440 166 470 164 500H138C142 466 154 438 172 421Z", sombre, 1.4);
  const boucle = `<g class="boucle"><circle cx="166" cy="233" r="3.400" fill="${OR}" stroke="${VERNIS}" stroke-width="1.400"/><path d="M166 237l5 13-5 7-5-7z" fill="${h}" stroke="${VERNIS}" stroke-width="1.600"/></g>`;
  return forme(FACE, PEAU) + COU + JOUE + OEIL + sourcil(false) + NEZ + bouche(true) + robe + `<g class="cheveux">${coiffe}</g><g class="cheveux devant">${devant}</g>` + diademe + OREILLE + boucle;
}

const VISAGES = { io: io(), ia: ia() };
// Une frise de grecques en rond, comme au fond d'une coupe.
const FRISE = Array.from({ length: 36 }, (_, i) => `<path d="M-13 -196H13V-212H-7V-203H5" transform="translate(200 235) rotate(${i * 10})" fill="none" stroke="${ARGILE}" stroke-width="3.200"/>`).join("");

let numero = 0;
/**
 * Le portrait. `rond` : en médaillon, au fond d'une coupe. `gauche` : le visage regarde à gauche.
 * Chaque découpe a son numéro : deux du même nom, dont une dans un menu caché, et le visage disparaît.
 */
export function svgPortrait(qui, { gauche = qui === "ia", rond = true } = {}) {
  const id = `medaillon-${++numero}`, visage = `<g${gauche ? ' transform="translate(400 0) scale(-1 1)"' : ""}>${VISAGES[qui]}</g>`;
  if (!rond) return `<svg class="portrait ${qui}" viewBox="${gauche ? 60 : 20} 34 320 466" aria-hidden="true">${visage}</svg>`;
  const c = qui === "io" ? 185 : 215;
  return `<svg class="portrait ${qui}" viewBox="-20 15 440 440" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="200" cy="235" r="188"/></clipPath></defs><circle cx="200" cy="235" r="219" fill="${VERNIS}"/>${FRISE}<circle cx="200" cy="235" r="189" fill="#241813" stroke="${ARGILE}" stroke-width="4"/><g clip-path="url(#${id})"><g transform="translate(200 262) scale(1.22) translate(${-c} -218)">${visage}</g></g></svg>`;
}
