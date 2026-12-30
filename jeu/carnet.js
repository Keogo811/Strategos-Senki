// Ce que tes jumeaux ont appris chez toi : leurs poids, et la courbe de leurs progrès. Gardé dans ce
// navigateur, et nulle part ailleurs. Sans stockage, l'école marche quand même, mais oublie tout en partant.
const CLE = "strategos-ecole", vide = () => ({ poids: null, courbe: [], lecons: 0 });
let carnet = vide();
try { carnet = { ...vide(), ...JSON.parse(localStorage.getItem(CLE) ?? "{}") }; } catch { /* un carnet neuf */ }

export const leCarnet = () => carnet;
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(carnet)); } catch { /* tant pis */ } };

/** Une leçon de plus. La courbe garde des paquets de cinq leçons : une seule leçon ne dit rien. */
export function inscrire(lecon, poids) {
  carnet.poids = poids; carnet.lecons++;
  let d = carnet.courbe.at(-1);
  if (!d || d.n >= 5) carnet.courbe.push((d = { n: 0, io: [0, 0], ia: [0, 0] }));
  d.n++;
  for (const q of ["io", "ia"]) { d[q][0] += lecon[q].choisi; d[q][1] += lecon[q].possible; }
  if (carnet.courbe.length > 240) carnet.courbe.splice(0, carnet.courbe.length - 240);
  garder();
}
export function retenir(poids, n) { carnet.poids = poids; carnet.lecons += n; garder(); }
export function oublier() { carnet = vide(); try { localStorage.removeItem(CLE); } catch { /* tant pis */ } }
/** Les poids de ton école, si tu en as une. */
export const poidsDe = (qui) => carnet.poids?.[qui] ?? null;
