// Les réglages du joueur, gardés dans son navigateur. Sans stockage, on garde les valeurs de départ.
const CLE = "strategos-reglages";
const DEPART = { enseignes: "pleines", nouvelles: true, volume: 0.8, volumeAlertes: 0.6, musique: true, volumeMusique: 0.45, jumeaux: true, mains: true, origineVue: false, ecole: false, visionCampagne: "normal", forceCampagne: "rivale", lauriers: {} };

export const reglages = { ...DEPART };
try { Object.assign(reglages, JSON.parse(localStorage.getItem(CLE) ?? "{}")); } catch { /* valeurs de départ */ }

export function regler(changements) {
  Object.assign(reglages, changements);
  try { localStorage.setItem(CLE, JSON.stringify(reglages)); } catch { /* tant pis */ }
}
