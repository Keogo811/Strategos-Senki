// Les décors : un paysage ou une bataille à hauteur d'homme, avec un peu de vie dedans.
// Chaque image a sa carte de profondeur : ce qui est près bouge plus que ce qui est loin, comme quand
// on tourne la tête. La poussière, la pluie et les feux sont calculés par la carte graphique.
// Sans carte graphique, ou si l'ordinateur demande moins de mouvement, l'image reste fixe.

/** air : poussiere, brume, pluie, neige ou rien. `horizon` : la hauteur où flotte l'air, de 0 (bas) à 1. */
export const DECORS = {
  phalange: { nom: "Dans les rangs, à l'aube", air: "poussiere", teinte: [1, 0.78, 0.55], horizon: 0.52 },
  marathon: { nom: "La plage de Marathon", air: "poussiere", teinte: [0.95, 0.9, 0.75], horizon: 0.5, force: 0.5 },
  defile: { nom: "Aux Thermopyles", air: "poussiere", teinte: [1, 0.88, 0.7], horizon: 0.45 },
  piques: { nom: "Une forêt de piques", air: "poussiere", teinte: [1, 0.82, 0.55], horizon: 0.5, force: 1.3 },
  legion: { nom: "Derrière les boucliers", air: "poussiere", teinte: [0.95, 0.85, 0.68], horizon: 0.5 },
  elephants: { nom: "Ils arrivent", air: "poussiere", teinte: [1, 0.85, 0.6], horizon: 0.45, force: 1.6 },
  brouillard: { nom: "Le lac, avant le jour", air: "brume", teinte: [0.82, 0.86, 0.86], horizon: 0.5, force: 1.4 },
  gaule: { nom: "À la lisière", air: "brume", teinte: [0.75, 0.82, 0.8], horizon: 0.55, force: 0.6 },
  rempart: { nom: "Sur le rempart, le soir", air: "brume", teinte: [0.75, 0.45, 0.35], horizon: 0.55, force: 0.6, feu: true },
  siege: { nom: "Sous les murs", air: "pluie", teinte: [0.7, 0.75, 0.8], horizon: 0.5, force: 0.8 },
  camp: { nom: "La nuit d'avant", air: "brume", teinte: [0.35, 0.38, 0.55], horizon: 0.42, force: 0.5, feu: true },
  alpes: { nom: "La montagne", air: "neige", teinte: [0.9, 0.94, 1], horizon: 0.55 },
  riviere: { nom: "Dans la rivière", air: "brume", teinte: [0.95, 0.8, 0.65], horizon: 0.5, force: 0.5 },
  apres: { nom: "Après", air: "poussiere", teinte: [1, 0.6, 0.35], horizon: 0.45, feu: true },
  cavaliers: { nom: "La poussière à l'horizon", air: "poussiere", teinte: [1, 0.88, 0.65], horizon: 0.5, force: 1.7 },
  marche: { nom: "La colonne", air: "poussiere", teinte: [1, 0.88, 0.68], horizon: 0.48 },
  port: { nom: "Un port, au matin", air: "brume", teinte: [1, 0.8, 0.6], horizon: 0.5, force: 0.6 },
  ville: { nom: "Une cité sur sa colline", air: "poussiere", teinte: [0.95, 0.88, 0.7], horizon: 0.5, force: 0.5 },
  embuscade: { nom: "Sous les arbres", air: "pluie", teinte: [0.65, 0.72, 0.68], horizon: 0.5 },
  exil: { nom: "Loin à l'est", air: "poussiere", teinte: [1, 0.82, 0.6], horizon: 0.5, force: 0.8 },
};

const BATAILLES = {
  marathon: "marathon", thermopyles: "defile", deviation: "defile", victoire: "phalange", regille: "embuscade", benevent: "elephants", tunis: "elephants", mercenaires: "cavaliers", platees: "phalange", delion: "phalange", mantinee: "phalange", leuctres: "phalange", granique: "riviere", gaugameles: "piques", heraclee: "elephants", trebie: "alpes",
  trasimene: "brouillard", cannes: "legion", zama: "elephants", cynoscephales: "piques", carrhes: "cavaliers", avaricum: "siege", gergovie: "gaule", alesia: "rempart", pharsale: "legion", sardes: "cavaliers", cheronee: "phalange", aix: "legion", teutobourg: "embuscade", ecole: "phalange",
};
const NATIONS = { grec: "phalange", perse: "marathon", macedoine: "piques", epire: "elephants", rome: "legion", carthage: "elephants", gaule: "gaule", cesar: "rempart", parthes: "cavaliers", germains: "embuscade" };
const CIELS = { neige: "alpes", brouillard: "brouillard", pluie: "embuscade", chaleur: "cavaliers" };
export const decorDe = ({ bataille, nation, meteo } = {}) => BATAILLES[bataille] ?? CIELS[meteo] ?? NATIONS[nation] ?? "camp";

const url = (nom) => new URL(`./decors/${nom}.webp`, import.meta.url).href;
const AIRS = { rien: 0, poussiere: 1, brume: 2, pluie: 3, neige: 4 };

const SOMMETS = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
const COULEURS = `precision highp float;varying vec2 v;uniform sampler2D image,relief;uniform vec2 cadre,regard,ecran;uniform float t,avance,horizon,force,feu,fondu;uniform vec3 teinte;uniform int air;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){
 vec2 u=(v-.5)*cadre+.5,p=u;float d=0.;
 for(int i=0;i<4;i++){d=texture2D(relief,vec2(p.x,1.-p.y)).r;p=.5+(u-.5)/(1.+avance*d)-regard*(d-.3);}
 p.x+=sin(t*1.15+p.y*9.+n(p*7.)*6.)*.0011*d*d;p.y+=sin(t*.9+p.x*7.)*.0005*d;
 vec3 c=texture2D(image,vec2(p.x,1.-p.y)).rgb;float loin=1.-d;
 if(feu>0.){float k=smoothstep(.62,.95,c.r)*smoothstep(.28,.6,c.r-c.b);c*=1.+k*(n(vec2(t*6.,p.x*9.))*.42-.2);c+=vec3(.2,.08,.01)*(n(vec2(t*4.,1.))-.5)*exp(-length((p-vec2(.41,.27))*vec2(2.2,3.)))*feu;}
 float bande=exp(-pow((p.y-horizon)*3.4,2.));
 if(air==1||air==2){float q=f(vec2(p.x*3.2-t*.045,p.y*6.+t*.008))*f(vec2(p.x*7.-t*.09+3.,p.y*9.));float m=clamp(q*2.2-.22,0.,1.)*bande*smoothstep(.12,.75,loin)*.62*force;c=mix(c,teinte*(.75+.35*c.r),m);}
 if(air==1){for(int i=0;i<3;i++){float e=14.+float(i)*13.;vec2 g=vec2(p.x*e*1.78-t*(.32+.1*float(i)),p.y*e+sin(t*.4+p.x*5.)*.4+t*.08),k=floor(g),r=fract(g)-.5;float a=h(k+float(i)*17.);vec2 o=(vec2(h(k+3.),h(k+9.))-.5)*.7;c+=teinte*smoothstep(.07,.0,length(r-o))*step(.86,a)*(.35+.65*sin(t*1.7+a*40.))*.3*force;}}
 if(air==3){for(int i=0;i<3;i++){float e=38.+float(i)*26.;vec2 g=vec2(p.x*e*1.78+p.y*5.,p.y*e*.13+t*(2.9-float(i)*.5));vec2 k=floor(g);float a=h(k+float(i)*31.);vec2 r=fract(g);c+=vec3(.75,.82,.9)*smoothstep(.09,.0,abs(r.x-.5-(a-.5)*.7))*smoothstep(0.,.35,r.y)*smoothstep(1.,.6,r.y)*step(.62,a)*(.2-.04*float(i));}c*=.97+.03*n(vec2(t*2.,0.));}
 if(air==4){for(int i=0;i<4;i++){float e=9.+float(i)*9.;vec2 g=vec2(p.x*e*1.78+sin(t*.5+float(i))*.6-t*.5,p.y*e+t*(.9+.15*float(i))),k=floor(g),r=fract(g)-.5;float a=h(k+float(i)*13.);vec2 o=(vec2(h(k+1.),h(k+5.))-.5)*.6;c=mix(c,vec3(1.),smoothstep(.12,.02,length(r-o))*step(.55,a)*.75);}}
 vec2 w=v-.5;c*=1.-dot(w,w)*.85;c+=(h(v*ecran+fract(t))-.5)*.022;
 gl_FragColor=vec4(c*fondu,1.);}`;

const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const charger = (src) => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; });

export class Decor {
  /** `hote` : l'élément qui portera le décor, en fond. */
  constructor(hote) {
    this.boite = document.createElement("div"); this.boite.className = "decor"; this.boite.setAttribute("aria-hidden", "true");
    this.image = document.createElement("img"); this.image.alt = "";
    this.toile = document.createElement("canvas"); this.toile.hidden = true;
    this.boite.append(this.image, this.toile); hote.prepend(this.boite);
    this.nom = null; this.numero = 0; this.souris = [0, 0]; this.vue = [0, 0];
    this.bouge = (e) => { this.souris = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5]; };
  }

  preparer() {
    if (this.gl !== undefined) return this.gl;
    const gl = this.toile.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return (this.gl = null);
    const morceau = (type, texte) => { const s = gl.createShader(type); gl.shaderSource(s, texte); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    try {
      const p = gl.createProgram(); gl.attachShader(p, morceau(gl.VERTEX_SHADER, SOMMETS)); gl.attachShader(p, morceau(gl.FRAGMENT_SHADER, COULEURS)); gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(p, "a"), 2, gl.FLOAT, false, 0, 0);
      this.u = new Proxy({}, { get: (c, k) => (c[k] ??= gl.getUniformLocation(p, k)) });
      gl.uniform1i(this.u.image, 0); gl.uniform1i(this.u.relief, 1);
      this.textures = [0, 1].map(() => gl.createTexture());
      this.toile.addEventListener("webglcontextlost", () => { this.gl = null; this.toile.hidden = true; });
    } catch (e) { console.warn("Décor fixe :", e.message); return (this.gl = null); }
    return (this.gl = gl);
  }

  /** Change de décor. Rend une promesse tenue quand il est à l'écran. */
  async montrer(nom) {
    if (!(nom in DECORS)) nom = "camp";
    if (nom === this.nom && (this.vivant || this.toile.hidden)) return;
    const moi = ++this.numero;
    this.boite.classList.add("change");
    const images = Promise.all([charger(url(nom)), charger(url(`${nom}-relief`)).catch(() => null)]); images.catch(() => {});
    if (this.nom) await new Promise((r) => setTimeout(r, 420));
    let image, relief;
    try { [image, relief] = await images; } catch { this.boite.classList.remove("change"); return; }
    if (moi !== this.numero) return;
    this.nom = nom; this.image.src = image.src;
    const gl = relief && !calme() ? this.preparer() : null;
    this.toile.hidden = !gl;
    if (gl) {
      [image, relief].forEach((im, i) => {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.textures[i]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      });
      const d = DECORS[nom];
      gl.uniform3fv(this.u.teinte, d.teinte); gl.uniform1f(this.u.horizon, d.horizon); gl.uniform1f(this.u.force, d.force ?? 1); gl.uniform1f(this.u.feu, d.feu ? 1 : 0); gl.uniform1i(this.u.air, AIRS[d.air ?? "rien"]);
      this.debut = performance.now();
      if (!this.vivant) { this.vivant = true; addEventListener("pointermove", this.bouge); requestAnimationFrame((t) => this.cadre(t)); }
    }
    this.boite.classList.remove("change");
  }

  cadre(maintenant) {
    if (!this.vivant || !this.gl) return;
    requestAnimationFrame((t) => this.cadre(t));
    if (document.hidden || maintenant - (this.dernier ?? 0) < 30) return; // trente images par seconde suffisent
    this.dernier = maintenant;
    const { gl, toile, u } = this, k = Math.min(1, 1600 / this.boite.clientWidth || 1), L = Math.round(this.boite.clientWidth * k), H = Math.round(this.boite.clientHeight * k);
    if (!L || !H) return;
    if (toile.width !== L || toile.height !== H) { toile.width = L; toile.height = H; gl.viewport(0, 0, L, H); }
    const t = (maintenant - this.debut) / 1000, forme = L / H / (16 / 9), marge = 0.95;
    this.vue = this.vue.map((x, i) => x + (this.souris[i] - x) * 0.05);
    gl.uniform2f(u.cadre, marge * Math.min(1, forme), marge * Math.min(1, 1 / forme));
    gl.uniform2f(u.regard, 0.009 * Math.sin(t * 0.17) + this.vue[0] * 0.02, 0.004 * Math.sin(t * 0.23) - this.vue[1] * 0.01);
    gl.uniform1f(u.avance, 0.02 + 0.035 * (1 - Math.exp(-t * 0.06)));
    gl.uniform1f(u.t, t); gl.uniform2f(u.ecran, L, H); gl.uniform1f(u.fondu, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  arreter() { this.vivant = false; this.numero++; removeEventListener("pointermove", this.bouge); }
}
