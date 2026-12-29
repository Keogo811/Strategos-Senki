import test from "node:test";
import assert from "node:assert/strict";
import { creerRelief, LARGEUR, HAUTEUR } from "../moteur/relief.js";

const relief = creerRelief();

test("la même graine donne exactement la même carte", () => {
  assert.deepEqual(creerRelief().altitudes, relief.altitudes);
});

test("une autre graine donne une autre carte", () => {
  assert.notDeepEqual(creerRelief({ graine: 7 }).altitudes, relief.altitudes);
});

test("l'altitude est continue : jamais de marche de plus de 1 m en 1 m", () => {
  for (let y = 0; y <= HAUTEUR; y += 7) {
    let avant = relief.altitude(0, y);
    for (let x = 1; x <= LARGEUR; x++) {
      const h = relief.altitude(x, y);
      assert.ok(Number.isFinite(h));
      assert.ok(Math.abs(h - avant) < 1, `marche de ${Math.abs(h - avant)} m en ${x},${y}`);
      avant = h;
    }
  }
});

test("la rivière descend vers l'aval, sans jamais remonter", () => {
  const surCarte = relief.cours.filter(([x, y]) => x > 5 && x < LARGEUR - 5 && y > 5 && y < HAUTEUR - 5);
  assert.ok(surCarte.length > 50);
  let avant = Infinity;
  for (const [x, y] of surCarte) {
    const h = relief.altitude(x, y);
    assert.ok(h < avant + 0.15, `l'eau remonte en ${Math.round(x)},${Math.round(y)}`);
    avant = Math.min(avant, h);
    assert.ok(relief.dansEau(x, y));
  }
});

test("la pente annoncée est celle qu'on mesure en marchant dans le sens de la montée", () => {
  for (const [x, y] of [[500, 380], [1100, 320], [300, 400], [900, 500], [640, 880]]) {
    const [gx, gy] = relief.gradient(x, y);
    const p = relief.pente(x, y);
    const monte = relief.altitude(x + gx / p, y + gy / p) - relief.altitude(x - gx / p, y - gy / p);
    assert.ok(Math.abs(monte / 2 - p) < 0.02, `annoncé ${p}, mesuré ${monte / 2}`);
  }
});

test("la colline et la crête dominent nettement la vallée", () => {
  const maxAutour = (cx, cy, r) => {
    let m = -Infinity;
    for (let y = cy - r; y <= cy + r; y += 10) for (let x = cx - r; x <= cx + r; x += 10) m = Math.max(m, relief.altitude(x, y));
    return m;
  };
  const vallee = relief.altitude(760, 560);
  assert.ok(maxAutour(385, 300, 120) - vallee > 30);
  assert.ok(maxAutour(1120, 235, 120) - vallee > 30);
});
