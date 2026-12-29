import test from "node:test";
import assert from "node:assert/strict";
import { creerUnite } from "../moteur/unites.js";
import { creerBataille, jouerTour } from "../moteur/bataille.js";

const consigne = (si, alors) => [{ si, alors, faite: false }];

test("SI l'ennemi approche ALORS se replier : la troupe recule sans ordre du général", () => {
  const p = creerUnite("p", "io", "peltastes", 700, 500, 0), h = creerUnite("h", "ia", "hoplites", 830, 500, Math.PI);
  const etat = creerBataille({ relief: null, unites: [p, h] });
  const film = jouerTour(etat, new Map([["h", { type: "marcher", cible: "p" }]]), new Map([["p", consigne("approche", "replier")]]));
  const e = film.evenements.find((x) => x.type === "consigne");
  assert.ok(e && /se replier/.test(e.texte));
  assert.ok(p.x < 640, `${p.x}`);
  assert.equal(p.consignes[0].faite, true);
});

test("SI le flanc est menacé ALORS se tourner : la ligne fait face avant le choc", () => {
  const tenir = (consignes) => {
    const a = creerUnite("a", "io", "hoplites", 700, 500, 0), c = creerUnite("c", "ia", "hippeis", 700, 760, -Math.PI / 2);
    const etat = creerBataille({ relief: null, unites: [a, c] });
    const film = jouerTour(etat, new Map([["c", { type: "charger", cible: "a" }]]), new Map([["a", consignes]]));
    return film.evenements.some((e) => e.type === "flanc" && e.id === "a");
  };
  assert.equal(tenir([]), true, "sans consigne, elle est prise de flanc");
  assert.equal(tenir(consigne("flanc", "face")), false, "avec la consigne, elle fait face");
});

test("une consigne ne sert qu'une fois", () => {
  const p = creerUnite("p", "io", "peltastes", 700, 500, 0), h = creerUnite("h", "ia", "hoplites", 830, 500, Math.PI);
  const etat = creerBataille({ relief: null, unites: [p, h] });
  const c = new Map([["p", consigne("approche", "replier")]]);
  jouerTour(etat, new Map([["h", { type: "marcher", cible: "p" }]]), c);
  const suite = jouerTour(etat);
  assert.equal(suite.evenements.filter((e) => e.type === "consigne").length, 0);
});

test("les hoplites dérivent vers leur droite en avançant", () => {
  const h = creerUnite("h", "io", "hoplites", 400, 500, 0);
  const etat = creerBataille({ relief: null, unites: [h] });
  for (let i = 0; i < 3; i++) jouerTour(etat, i ? new Map() : new Map([["h", { type: "marcher", chemin: [[800, 500]] }]]));
  assert.ok(h.y > 508 && h.y < 520, `${h.y}`);
});
