import test from "node:test";
import assert from "node:assert/strict";
import { creerBataille, jouerTour } from "../moteur/bataille.js";
import { encerclee } from "../moteur/mouvement.js";
import { creerUnite } from "../moteur/unites.js";

const PLACES = { est: [815, 500, Math.PI], ouest: [785, 500, 0], nord: [800, 460, Math.PI / 2], sud: [800, 540, -Math.PI / 2] };
/** Une ligne au milieu, et des ennemis sur les côtés donnés. Tous chargent. */
function piege(cotes, graine = 1, dureeTour = 60) {
  const cible = creerUnite("c", "ia", "hoplites", 800, 500, Math.PI, "Ligne du milieu"), loin = creerUnite("z", "ia", "hoplites", 1500, 60, Math.PI, "Ligne lointaine");
  const l = cotes.map((k) => creerUnite(k, "io", "hoplites", ...PLACES[k], `Ligne ${k}`));
  const e = creerBataille({ unites: [...l, cible, loin], graine, dureeTour });
  return { e, cible, ordres: new Map(l.map((u) => [u.id, { type: "charger", cible: "c" }])) };
}

test("une poche fermée ne laisse sortir personne", () => {
  for (let g = 1; g <= 8; g++) {
    const { e, cible, ordres } = piege(["est", "ouest", "nord", "sud"], g * 17), faits = [];
    for (let t = 0; t < 8 && !cible.perdue; t++) faits.push(...jouerTour(e, t ? undefined : ordres).evenements.filter((x) => x.id === "c").map((x) => x.type));
    assert.ok(cible.aneantie, `graine ${g} : anéantie`);
    assert.equal(cible.effectif, 0);
    assert.ok(faits.includes("poche") && faits.includes("aneantie"));
  }
});

test("s'il reste une ouverture, on fuit par là, et une partie s'en sort", () => {
  let sortis = 0, est = 0, n = 0;
  for (let g = 1; g <= 10; g++) {
    const { e, cible, ordres } = piege(["ouest", "nord", "sud"], g * 17);
    let i = 0;
    while (!cible.fuite && i++ < 10) { const f = jouerTour(e, i > 1 ? undefined : ordres), k = f.images.findIndex((p) => p.find((u) => u.id === "c").fuite); if (k >= 0) { const [a, b] = [f.images[k], f.images[Math.min(f.images.length - 1, k + 50)]].map((p) => p.find((u) => u.id === "c")); n++; if (b.x - a.x > Math.abs(b.y - a.y)) est++; } }
    for (let t = 0; t < 4 && !cible.perdue; t++) jouerTour(e);
    if (cible.effectif > 0) sortis++;
  }
  assert.ok(est >= n * 0.8, `vers l'ouverture ${est} fois sur ${n}`);
  assert.ok(sortis >= 8, `${sortis} fois sur 10, il y a des survivants`);
});

test("deux poursuivants ne ferment pas une poche à eux seuls", () => {
  for (let g = 1; g <= 6; g++) {
    const { e, cible, ordres } = piege(["est", "nord"], g * 17);
    let fuites = 0, cernes = 0;
    for (let t = 0; t < 8 && !cible.perdue && fuites < 60; t++) for (const p of jouerTour(e, t ? undefined : ordres).images) {
      const u = p.find((x) => x.id === "c");
      if (u.fuite && u.effectif > 0) { fuites++; if (u.cerne) cernes++; }
    }
    assert.ok(fuites > 0 && cernes < fuites * 0.1, `graine ${g} : enfermée ${cernes} instants sur ${fuites}`);
  }
});

test("un lac ferme la poche comme une ligne d'hommes", () => {
  const u = creerUnite("u", "ia", "hoplites", 500, 500, 0), v = (id, x, y, a) => creerUnite(id, "io", "hoplites", x, y, a);
  const monde = { unites: [u, v("a", 470, 500, 0), v("b", 500, 455, Math.PI / 2), v("c", 500, 545, -Math.PI / 2)] };
  assert.equal(encerclee(u, monde), false);
  assert.equal(encerclee(u, { ...monde, relief: { carte: { lac: [[0, 0]] }, bordEau: (x) => 540 - x } }), true);
});
