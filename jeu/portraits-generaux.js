// Les huit généraux, dessinés pour le jeu : mêmes traits d'encre que les jumeaux, mais des visages d'hommes.
// Personne ne sait à quoi ils ressemblaient vraiment. Chaque portrait suit ce que disent les monnaies, les
// bustes et les textes (voir SOURCES.md) ; le reste est inventé.
// Repère : 1000 de large, regard vers la droite. `miroir` retourne le portrait.
const ENCRE = "#1b1416";
const n1 = (v) => Math.round(v * 10) / 10;
const pts = (s) => { const v = s.trim().split(/\s+/), r = []; for (let i = 0; i < v.length; i += 2) { const p = [Number(v[i]), parseFloat(v[i + 1])]; r.push(p); if (v[i + 1].endsWith("!")) r.push(p); } return r; };
function courbe(p, ferme = false) {
  const n = p.length, q = (i) => (ferme ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${n1(p[0][0])} ${n1(p[0][1])}`;
  for (let i = 0; i < (ferme ? n : n - 1); i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    if (b[0] === c[0] && b[1] === c[1]) continue; // un angle vif
    d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`;
  }
  return d + (ferme ? "z" : "");
}
/** Le même chemin, échantillonné finement : les traits de plume restent lisses. */
function lisser(p, pas = 7) {
  const n = p.length, q = (i) => p[Math.max(0, Math.min(n - 1, i))], r = [];
  for (let i = 0; i < n - 1; i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)], m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / pas));
    for (let k = 0; k < m; k++) { const t = k / m, u = t * t, v = u * t; r.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * v))); }
  }
  r.push(p[n - 1]);
  return r;
}
/** Deux bords autour d'une ligne, selon une largeur qui varie de 0 à 1 le long du trait. */
function ruban(ligne, largeur) {
  const n = ligne.length, g = [], d = [];
  for (let i = 0; i < n; i++) {
    const a = ligne[Math.max(0, i - 1)], b = ligne[Math.min(n - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = largeur(i / (n - 1)) / 2;
    g.push([ligne[i][0] - ((b[1] - a[1]) / m) * w, ligne[i][1] + ((b[0] - a[0]) / m) * w]);
    d.push([ligne[i][0] + ((b[1] - a[1]) / m) * w, ligne[i][1] - ((b[0] - a[0]) / m) * w]);
  }
  return [g, d];
}
const brise = (p) => p.map(([x, y], i) => `${i ? "L" : "M"}${n1(x)} ${n1(y)}`).join("");
const profil = (debut, plein, fin) => (t) => (t < plein ? debut + (1 - debut) * Math.sin((t / plein) * Math.PI / 2) : fin + (1 - fin) * Math.cos(((t - plein) / (1 - plein)) * Math.PI / 2));
/** Un trait de plume. `debut`, `fin` : l'épaisseur qui reste aux bouts ; `plein` : là où il est le plus gras. */
function plume(s, l, { debut = 0.1, plein = 0.5, fin = 0.05 } = {}) {
  const f = profil(debut, plein, fin), [g, d] = ruban(lisser(pts(s)), (t) => l * f(t));
  return brise(g) + brise(d.reverse()).replace("M", "L") + "z";
}
const encre = (liste, l, o = {}, c = ENCRE, plus = "") => `<path d="${liste.split("|").map((s) => plume(s, l, o)).join("")}" fill="${c}"${plus}/>`;
const aplat = (s, c, plus = "") => `<path d="${s.split("|").map((x) => courbe(pts(x), true)).join("")}" fill="${c}"${plus}/>`;
const op = (v) => ` opacity="${v}"`;

/**
 * Une mèche : une ligne qui va de la racine à la pointe, large au milieu. Base claire, une ombre
 * d'un seul côté, et un trait fin qui n'apparaît qu'en descendant : la racine se fond dans la masse.
 */
let bases = [], K = ""; // les formes pleines d'une chevelure : on cerne leur ensemble d'un seul trait
function meche(s, l, { ombre = 1, base = `url(#CHV${K})`, ton = T.ombre, trait = 3.6, plein = 0.42, debut = 0.45, encreDes = 0.12, fil = 0 } = {}) {
  const ligne = lisser(pts(s), 9), f = profil(debut, plein, 0), [g, d] = ruban(ligne, (t) => l * f(t)), n = ligne.length;
  const cote = ombre > 0 ? g : d, milieu = cote.map((p, i) => { const k = 0.42 + 0.3 * (i / n); return [p[0] + (ligne[i][0] - p[0]) * k * 1.3, p[1] + (ligne[i][1] - p[1]) * k * 1.3]; });
  const plein2 = `${brise(g)}${brise([...d].reverse()).replace("M", "L")}z`;
  bases.push(plein2);
  let r = `<path d="${plein2}" fill="${base}"/>`;
  if (ombre) r += `<path d="${brise(cote.slice(Math.floor(n * 0.2)))}${brise(milieu.slice(Math.floor(n * 0.2)).reverse()).replace("M", "L")}z" fill="${ton}" opacity=".75"/>`;
  const bord = (b, e) => { const [x, y] = ruban(b.slice(Math.floor(n * encreDes)), (t) => e * profil(0, 0.6, 0.25)(t)); return brise(x) + brise(y.reverse()).replace("M", "L") + "z"; };
  // Quelques cheveux dans la mèche, à peine plus foncés qu'elle.
  for (let k = 0; k < fil; k++) { const v = (k ? 0.45 : -0.25) * ombre || 0.2, a = Math.floor(n * (0.12 + k * 0.08)), b = Math.floor(n * (0.7 - k * 0.12)), l2 = ligne.slice(a, b).map((p, i) => { const c = g[a + i]; return [p[0] + (c[0] - p[0]) * v, p[1] + (c[1] - p[1]) * v]; }), [x, y] = ruban(l2, (t) => 2.4 * Math.sin(t * Math.PI)); r += `<path d="${brise(x)}${brise(y.reverse()).replace("M", "L")}z" fill="${T.fil}"/>`; }
  return r + `<path d="${bord(g, trait)}${bord(d, trait)}" fill="${ENCRE}"/>`;
}
let T = { ombre: "#000", fil: "#000" }; // les teintes du portrait en cours
/** Une chevelure : ce que dessine `f`, cerné d'un trait régulier par derrière. */
function cernee(f, e = 7.5) { bases = []; const d = f(); return `<path d="${bases.join("")}" fill="${ENCRE}" stroke="${ENCRE}" stroke-width="${e}" stroke-linejoin="round"/>${d}`; }
const masse = (s, c = `url(#CHV${K})`) => { bases.push(courbe(pts(s), true)); return aplat(s, c); };
const meches = (liste, o = {}) => liste.map(([s, l, plus]) => meche(s, l, { ...o, ...plus })).join("");
const piece = (s, c, e = 5, plus = "") => `<path d="${courbe(pts(s), true)}" fill="${c}" stroke="${ENCRE}" stroke-width="${e}" stroke-linejoin="round"${plus}/>`;
const fil = (s, e, c) => `<path d="${courbe(pts(s))}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"/>`;
const or = () => `url(#OR${K})`, ORC = "#6b4310";
const galon = (s, e = 11, c = or()) => fil(s, e + 6, ENCRE) + fil(s, e, c) + fil(s, 1.8, "#7d4f16");
const disque = (x, y, r) => `<g transform="translate(${x} ${y})"><circle cx="3" cy="6" r="${r}" fill="${ENCRE}" opacity=".35"/><circle r="${r}" fill="${or()}" stroke="${ENCRE}" stroke-width="4.5"/><circle r="${r * 0.72}" fill="#a8701f" stroke="${ORC}" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0 ${n1(-r * 0.16)}C${n1(r * 0.2)} ${n1(-r * 0.34)} ${n1(r * 0.15)} ${n1(-r * 0.6)} 0 ${n1(-r * 0.66)}C${n1(-r * 0.15)} ${n1(-r * 0.6)} ${n1(-r * 0.2)} ${n1(-r * 0.34)} 0 ${n1(-r * 0.16)}z" fill="${or()}" stroke="${ORC}" stroke-width="1.6"/>`).join("")}<circle r="${n1(r * 0.17)}" fill="${or()}"/></g>`;
const degrade = (id, [a, b, c], plus = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}${K}" ${plus}><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;

// ---------- Le visage ----------
/** Rapproche les paupières : un regard d'homme, pas celui des jumeaux. */
const plisser = (s, k, y0) => s.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${n1(y0 + (y - y0) * k)}`);
const CONTOURS = {
  jeune: ["752 392 758 436 750 474 752 512 760 550 755 598 742 648 728 696 712 738 690 770 660 788 622 790 578 776 510 736 446 690 408 644 390 590 380 520 376 440 396 330 500 240 650 230 730 300", "749 470 752 512 760 550 755 598 742 648 728 696 712 738 690 770 660 789 622 791 578 777 510 737 446 691 408 646 394 604"],
  fort: ["752 392 760 436 751 474 754 512 764 552 760 604 750 660 740 712 722 760 698 792 664 810 616 812 562 798 492 760 434 710 404 656 390 592 380 520 376 440 396 330 500 240 650 230 730 300", "749 470 754 512 764 552 760 604 750 660 740 712 722 760 698 792 664 811 616 813 562 799 492 761 434 711 404 658 394 610"],
  maigre: ["752 392 760 436 750 474 754 510 766 548 756 600 738 656 724 710 706 760 684 796 656 814 622 814 584 798 520 750 458 694 414 640 394 588 380 520 376 440 396 330 500 240 650 230 730 300", "749 470 754 510 766 548 756 600 738 656 724 710 706 760 684 796 656 815 622 815 584 799 520 751 458 695 416 642 398 600"],
};
const OEIL = { haut: "454 494 474 474 506 464 542 465 572 480 596 510", bas: "596 510 570 521 528 524 488 514 454 494", hautLoin: "672 508 682 481 704 469 728 473 748 491", basLoin: "748 491 734 513 706 521 684 517 672 508" };
function oeil(v, loin) {
  const k = v.plisse ?? 0.8, haut = plisser(loin ? OEIL.hautLoin : OEIL.haut, k, 505), bas = plisser(loin ? OEIL.basLoin : OEIL.bas, k, 505), id = `o${loin ? "l" : "p"}${K}`, x = (loin ? 714 : 545) + (v.regard ?? 0), y = 505 - 14 * k, borgne = loin && v.borgne;
  const forme = courbe(pts(haut)) + courbe(pts(bas)).replace(/^M[^C]+/, "") + "z", l = lisser(pts(haut));
  const ombre = brise(l) + brise(l.map(([u, w], i) => [u, w + 14 * Math.sin((i / (l.length - 1)) * Math.PI)]).reverse()).replace("M", "L") + "z", [a, b] = loin ? [15, 22] : [23, 24];
  const iris = borgne ? `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#d9dfe2" stroke="#8b959c" stroke-width="3"/><ellipse cx="${x}" cy="${y}" rx="${a * 0.45}" ry="${b * 0.45}" fill="#b9c4ca"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${v.iris}" stroke="${ENCRE}" stroke-width="3.4"/><ellipse cx="${x}" cy="${y + b * 0.4}" rx="${a * 0.7}" ry="${b * 0.45}" fill="#fff" opacity=".2"/><ellipse cx="${x + 1}" cy="${y}" rx="${loin ? 7 : 10.5}" ry="${loin ? 10 : 11}" fill="${ENCRE}"/><circle cx="${x - a * 0.35}" cy="${y - b * 0.42}" r="${loin ? 3.6 : 5}" fill="#fff"/>`;
  return `<clipPath id="${id}"><path d="${forme}"/></clipPath><path d="${forme}" fill="#f3ece6"/><g clip-path="url(#${id})">${iris}<path d="${ombre}" fill="#4a3430" opacity=".5"/></g>`;
}
function visage(v) {
  const [forme, contour] = CONTOURS[v.forme ?? "jeune"], S = v.ombrePeau ?? "#c08a78", peau = `url(#PEAU${K})`, age = v.age ?? 0, k = v.plisse ?? 0.8;
  v.cou = aplat("396 640 402 730 396 810 376 868 330 905 270 930 410 1030 670 1030 780 950 700 925 658 900 644 860 640 795 560 740", peau) + aplat("396 640 402 730 398 800 440 846 500 872 566 876 622 852 644 822 640 790 560 740", S, op(0.72))
    + encre("648 806 646 846 654 884 680 914", 5.5, { debut: 0.1, fin: 0.2 }) + encre("402 700 402 780 386 852", 4.4, { debut: 0, fin: 0.1 }) + encre("470 850 520 920 560 960", 3.4, { debut: 0, fin: 0 }, S);
  const ombres = aplat("376 440 380 520 392 592 412 648 452 694 516 742 578 782 592 784 536 738 478 684 438 622 422 556 424 500 420 440 400 380", S, op(0.5))
    + aplat("600 462 620 470 638 500 652 552 664 600 654 610 640 580 624 540 610 508 602 490", S, op(0.5)) + aplat("666 638 692 634 704 624 708 636 698 650 680 654", S, op(0.65)) + aplat("640 730 668 738 696 730 686 742 664 746 650 742", S, op(0.6))
    + aplat("380 440 400 330 500 240 650 230 730 300 752 392 744 430 700 392 640 408 600 384 540 400 480 380 430 414", S, op(v.front ?? 0.45)) + aplat("452 470 500 438 570 446 602 478 606 500 580 474 540 456 500 456 466 476", S, op(0.55)) + aplat("672 478 690 448 728 444 752 474 740 466 706 456 684 470", S, op(0.55));
  const rides = !age ? "" : encre("628 632 606 668 600 706", 3 + age * 2, { debut: 0.1, plein: 0.4, fin: 0 }, "#7c4c40") + encre("712 640 724 668 722 700", 3 + age, { debut: 0, fin: 0 }, "#7c4c40") + encre("470 532 510 548 556 544", 2.6 + age, { debut: 0, fin: 0 }, "#8d5a4c") + encre("690 536 714 540 736 530", 2.6, { debut: 0, fin: 0 }, "#8d5a4c")
    + (age > 0.6 ? encre("520 360 600 348 700 356|540 392 610 382 704 390", 3, { debut: 0, fin: 0 }, "#a87664") + encre("446 494 430 486 420 474|446 502 426 502 412 498", 2.8, { debut: 0.3, fin: 0 }, "#7c4c40") + aplat("452 600 500 636 548 690 580 740 530 706 480 660", S, op(0.55)) : "")
    + encre("634 430 638 450 634 468|650 432 652 450", 3.4, { debut: 0, fin: 0 }, "#7c4c40");
  const fard = v.fard ? `<g opacity=".7"><radialGradient id="FARD${K}"><stop offset="0" stop-color="#c8443e" stop-opacity=".5"/><stop offset="1" stop-color="#c8443e" stop-opacity="0"/></radialGradient><ellipse cx="520" cy="600" rx="96" ry="54" fill="url(#FARD${K})"/><ellipse cx="724" cy="590" rx="36" ry="44" fill="url(#FARD${K})"/></g>` : "";
  const cil = plisser(OEIL.haut, k, 505), cilL = plisser(OEIL.hautLoin, k, 505), gras = v.fard ? 17 : 10;
  const cils = encre(cil.replace(/^\S+ \S+/, "444 498"), gras, { debut: 0.15, plein: 0.45, fin: 0.35 }) + encre(cilL.replace(/\S+ \S+$/, "754 496"), gras * 0.85, { debut: 0.35, plein: 0.55, fin: 0.15 }) + (v.fard ? encre("452 496 430 490 408 474", 9, { debut: 1, fin: 0 }) + encre(plisser(OEIL.bas, k, 505), 7) + encre(plisser(OEIL.basLoin, k, 505), 6) : encre("482 518 506 524 548 522", 3.4, {}, "#5d3a36") + encre("690 519 712 522 734 514", 3, {}, "#5d3a36"))
    + encre("470 " + n1(470 - (1 - k) * 0) + " 506 450 546 450 582 466", 3.4, {}, "#5b3a34") + encre("680 468 706 453 734 460", 3, {}, "#5b3a34");
  const [ep, sc] = [v.epaisseur ?? 20, v.poil], sourcils = encre(v.sourcils?.[0] ?? "610 462 566 440 514 430 466 434 430 450", ep, { debut: 0.7, plein: 0.35, fin: 0.05 }, sc) + encre(v.sourcils?.[1] ?? "662 462 694 440 728 432 760 444", ep * 0.85, { debut: 0.7, plein: 0.4, fin: 0.05 }, sc);
  const nez = v.nez === "busque"
    ? encre("700 540 712 572 716 600 716 620 704 636 686 642", 5.4, { debut: 0, plein: 0.55, fin: 0.3 }) + encre("664 500 676 536 690 556", 3, { debut: 0, fin: 0 }, "#8d5a4c") + encre("644 630 656 640 672 636", 5.4, { debut: 0.3 }) + encre("632 606 624 622 634 636", 3.4, {}, "#6d4238")
    : encre("690 584 702 604 710 618 702 634 686 641", 5.2, { debut: 0, plein: 0.6, fin: 0.3 }) + encre("667 516 672 546 684 574", 2.6, { debut: 0, fin: 0 }, "#8d5a4c") + encre("644 630 656 638 670 634", 5.2, { debut: 0.3 }) + encre("632 610 626 622 635 634", 3, {}, "#6d4238");
  const L = v.levres ?? "#a8655a";
  const bouche = aplat("604 704 646 691 668 687 677 691 688 687 722 701 692 704 672 703 644 706", L) + aplat("604 704 644 706 672 703 692 704 722 701 704 717 676 723 644 719", L, op(0.62)) + encre(v.bouche ?? "594 702 644 706 672 703 692 704 728 701", 5.4, { debut: 0.5, fin: 0.35 }) + encre("652 736 676 739 700 735", 3, {}, "#7c4c40");
  return aplat(forme, peau) + ombres + fard + `<g>${oeil(v, false)}${oeil(v, true)}${cils}</g>` + rides + nez + bouche + sourcils + encre(contour, 7.5, { debut: 0.4, plein: 0.55, fin: 0.15 });
}
/** Les paupières baissées, pour le clignement. */
const clos = (v) => { const S = v.ombrePeau ?? "#c08a78", peau = T.peau[1], k = v.plisse ?? 0.8; const o = (h, b, y) => { const p = plisser(h, k, 505), q = plisser(b, k, 505); return `<path d="${courbe(pts(p)) + courbe(pts(q)).replace(/^M[^C]+/, "")}z" fill="${peau}" stroke="${peau}" stroke-width="13"/>` + encre(y, v.fard ? 13 : 9, { debut: 0.25, plein: 0.5, fin: 0.2 }); }; return `<g class="clos" opacity="0">${o(OEIL.haut, OEIL.bas, "446 498 488 519 530 525 570 520 600 508")}${o(OEIL.hautLoin, OEIL.basLoin, "670 508 690 519 714 521 754 496")}${aplat("470 486 520 476 580 492 540 500 500 502", S, op(0.35))}</g>`; };
const oreille = (S = "#b98270") => aplat("384 500 372 472 346 458 318 470 306 508 314 556 332 602 352 632 374 630 390 596", `url(#PEAU${K})`) + aplat("372 492 346 474 326 486 320 516 330 566 350 606 368 606 352 566 344 520 356 500", S, op(0.7))
  + encre("382 494 370 470 346 457 318 469 305 508 313 556 331 603 352 633 376 630", 6, { debut: 0.2, plein: 0.5, fin: 0.1 }) + encre("370 494 348 476 328 488 322 520 332 568 348 602", 3.8) + encre("378 540 362 530 350 542 356 566 350 584", 3.4);

// ---------- Barbes ----------
const boucles = (liste, l, o = {}) => meches(liste.map(([x, y, dx = 0, h = 60]) => [`${x} ${y} ${x + dx * 0.4 - 8} ${y + h * 0.4} ${x + dx * 0.8 + 7} ${y + h * 0.75} ${x + dx} ${y + h}`, l]), { trait: 3, plein: 0.35, ...o });
const barbeCourte = () => cernee(() => masse("392 560 398 620 420 670 460 712 520 756 580 792 624 806 664 804 694 786 714 754 728 706 738 668 722 676 706 668 684 662 660 668 634 664 606 680 590 706 598 730 580 726 540 690 490 640 440 590 418 548")
  + boucles([[420, 610, 10, 60], [452, 650, 14, 62], [490, 684, 16, 62], [530, 714, 16, 62], [572, 740, 14, 62], [612, 748, 8, 64], [648, 750, 2, 62], [682, 738, -4, 58], [712, 700, -6, 56]], 40, { ombre: -1 }), 6)
  + aplat("606 704 646 691 668 687 677 691 688 687 722 701 704 717 676 723 644 719", "#9c5a50") + encre("598 703 644 706 672 703 692 704 726 701", 5, { debut: 0.4, fin: 0.3 }) + meches([["672 652 640 664 612 684 590 716", 26, { ombre: -1 }], ["690 652 712 662 728 680 738 706", 22]], { trait: 3 });
const barbeLongue = () => cernee(() => masse("390 550 396 620 416 680 450 740 500 800 560 852 620 878 672 872 708 830 730 770 742 700 740 664 722 674 706 666 684 660 660 666 634 662 604 680 588 708 596 732 578 728 536 690 488 640 440 590 416 544")
  + boucles([[414, 600, 14, 84], [444, 650, 20, 92], [482, 692, 24, 104], [524, 726, 24, 116], [568, 746, 20, 126], [612, 752, 10, 130], [654, 752, 0, 118], [692, 736, -8, 100], [722, 694, -8, 80]], 48, { ombre: -1 }) + boucles([[504, 760, 20, 86], [556, 790, 18, 86], [608, 800, 10, 84], [658, 790, 2, 74]], 40, { ombre: -1 }), 6.5)
  + aplat("606 704 646 691 668 687 677 691 688 687 722 701 704 717 676 723 644 719", "#9c5a50") + encre("598 703 644 706 672 703 692 704 726 701", 5, { debut: 0.4, fin: 0.3 }) + meches([["674 650 638 662 606 686 580 728", 32, { ombre: -1 }], ["690 650 716 662 734 684 746 720", 26]], { trait: 3.2 });
const moustache = () => cernee(() => meches([["676 654 640 662 606 686 588 726 584 782 568 820", 40, { ombre: -1 }], ["690 654 716 664 734 688 738 730 734 778 742 806", 32]], { trait: 3.4 }), 6);

// ---------- Tenues ----------
const cape = (c, f) => piece("300 850 190 890 80 980 -10 1110 -48 1290! 1042 1290! 1010 1100 930 975 800 896 690 866", `url(#${c}${K})`, 6) + encre("150 930 90 1020 60 1160|900 950 960 1050 985 1180|850 930 900 1020 920 1160", 8, {}, f);
/** Une cuirasse de bronze ou d'acier, modelée comme un torse. */
const cuirasse = (c, f) => piece("250 960 330 926 420 966 520 990 610 980 690 940 760 916 850 950 880 1060 886 1290! 226 1290! 226 1080", `url(#${c}${K})`, 6) + encre("300 1090 380 1160 480 1172 552 1130|600 1128 670 1162 760 1140 822 1070|566 1010 572 1110 566 1290", 8, { debut: 0, fin: 0 }, f) + aplat("300 990 380 980 450 1010 500 1060 440 1100 360 1096 310 1050", "#fff", op(0.22)) + aplat("640 1010 700 980 770 984 800 1030 750 1080 680 1084 640 1050", "#fff", op(0.2));
/** Le manteau agrafé sur l'épaule proche. */
const manteau = (c, f, x = 372, y = 930) => piece("190 900 300 862 392 886 470 950 560 994 640 984 706 930 748 900 800 910 770 1000 690 1080 590 1130 500 1140 430 1090 372 1010 360 1140 380 1290! -20 1290! 20 1120 90 980", `url(#${c}${K})`, 6)
  + encre("400 930 480 1010 570 1050 660 1030 740 950|390 960 460 1050 540 1100 620 1092|300 910 240 1010 220 1160 240 1280|340 950 296 1060 296 1180|200 950 130 1060 100 1200", 8, { debut: 0.05, fin: 0 }, f) + encre("420 926 500 986 580 1010 650 994|330 930 280 1030 262 1170", 5, { debut: 0, fin: 0 }, "#fff", op(0.28)) + disque(x, y, 38);
const torque = () => { const l = lisser(pts("404 852 440 916 510 962 584 972 640 934 662 880"), 5), t = l.filter((_, i) => i % 3 === 0).map(([x, y], i, a) => { const [u, w] = a[Math.min(a.length - 1, i + 1)]; return `<path d="M${n1(x - 9)} ${n1(y - 12)}L${n1(u + 6)} ${n1(w + 12)}" stroke="${ORC}" stroke-width="3"/>`; }).join(""); return fil("404 852 440 916 510 962 584 972 640 934 662 880", 34, ENCRE) + fil("404 852 440 916 510 962 584 972 640 934 662 880", 26, or()) + t + `<circle cx="540" cy="974" r="19" fill="${or()}" stroke="${ENCRE}" stroke-width="5"/><circle cx="586" cy="978" r="19" fill="${or()}" stroke="${ENCRE}" stroke-width="5"/>`; };

// ---------- Coiffures ----------
const CALOTTE = "764 440 786 350 772 246 716 160 622 108 504 92 388 104 292 152 232 238 212 350 222 440 262 500 330 470 400 470 430 380 520 330 640 330 730 370";
/** Cheveux courts à la romaine : la frange peignée vers l'avant. */
const romain = (recul = 0) => cernee(() => masse(`758 ${420 - recul} 776 330 758 240 706 166 620 120 504 104 392 118 304 168 252 252 240 350 262 440 300 500 336 540 372 500 392 440 404 390 440 ${372 - recul} 560 ${352 - recul} 680 ${354 - recul} 740 ${372 - recul}`)
  + meches([["372 150 300 230 270 330 282 440", 60, { ombre: -1 }], ["400 150 340 240 312 350 316 470", 58, { ombre: -1 }], ["430 150 384 240 356 340 352 470", 56, { ombre: -1 }], ["460 160 420 240 396 320 384 420", 54, { ombre: -1 }]], { fil: 1 })
  + meches([["470 170 440 250 430 320 446 " + (408 - recul), 56, { ombre: -1 }], ["500 160 480 240 476 320 500 " + (396 - recul), 56, { ombre: -1 }], ["530 156 524 240 530 310 552 " + (392 - recul), 56], ["560 152 570 230 580 310 604 " + (386 - recul), 56], ["590 150 616 220 632 300 654 " + (388 - recul), 54], ["616 152 660 220 682 300 700 " + (392 - recul), 50], ["640 156 700 220 726 300 742 " + (406 - recul), 46]], { fil: 1 }), 7.5) + encre("330 200 300 260 286 340|420 150 370 210 340 300|520 130 470 180 446 260|600 130 640 180 664 250", 3.4, { debut: 0, fin: 0 }, T.fil);
/** La crinière d'Alexandre : deux mèches dressées au milieu du front, qui retombent. */
const criniere = () => cernee(() => masse("772 470 802 370 796 250 736 150 630 90 500 74 370 96 262 160 200 260 180 390 196 520 230 640 280 720 350 700 372 600 390 480 420 390 500 330 590 290 680 310 740 380")
  + meches([["400 130 290 200 226 330 214 480 250 640 300 730", 82, { ombre: -1 }], ["430 140 330 220 280 350 270 500 300 640 356 710", 82, { ombre: -1 }], ["460 150 380 230 336 350 330 490 350 620 392 668", 74, { ombre: -1 }], ["490 160 420 240 388 340 384 460 392 560", 60, { ombre: -1 }]], { fil: 2 })
  + meches([["590 300 572 200 520 170 460 220 424 320 414 440 430 500", 58, { ombre: -1 }], ["600 300 590 190 548 130 480 150 432 230 404 330", 50, { ombre: -1 }], ["618 300 634 200 690 180 742 250 770 350 778 470", 54], ["608 300 616 180 670 130 736 180 782 270 800 380", 50], ["600 310 560 250 516 260 486 330 470 410", 34, { ombre: -1 }], ["620 306 656 254 696 270 726 330 748 420", 34]], { fil: 1 }), 7.5) + encre("360 160 280 240 244 360|420 130 340 180 300 270|660 110 730 160 776 240", 3.6, { debut: 0, fin: 0 }, T.fil);
const frisee = (longue = false) => cernee(() => masse(longue ? "770 430 790 340 776 240 716 156 622 104 504 88 388 100 288 150 226 240 206 350 204 470 214 600 250 720 320 700 372 600 392 470 440 390 540 350 660 350 736 380" : "766 430 786 340 772 240 714 158 622 106 504 90 388 102 290 152 230 240 212 350 220 460 250 560 310 600 356 560 384 480 410 400 470 366 560 350 670 352 740 380")
  + boucles([[330, 170, -40, 80], [300, 220, -40, 84], [270, 280, -34, 84], [250, 340, -20, 84], [244, 410, -8, 84], [264, 470, 4, 80], [380, 140, -40, 84], [360, 200, -40, 90], [330, 270, -34, 90], [310, 340, -20, 90], [304, 410, -6, 90], [340, 420, 0, 90], ...(longue ? [[240, 520, 6, 90], [262, 590, 14, 90], [300, 500, 4, 94], [320, 580, 10, 90]] : [])], 50, { ombre: -1 })
  + boucles([[440, 120, -30, 80], [420, 190, -30, 86], [400, 260, -20, 88], [396, 320, -6, 84], [470, 170, -20, 84], [450, 240, -16, 88], [440, 310, -6, 76], [520, 130, -10, 80], [510, 200, -8, 88], [500, 280, 0, 88], [580, 126, 10, 80], [570, 200, 8, 88], [560, 280, 8, 84], [640, 140, 20, 80], [630, 210, 16, 86], [622, 284, 14, 80], [690, 180, 22, 84], [684, 250, 18, 84], [680, 306, 14, 66], [728, 250, 18, 84], [736, 320, 12, 70]], 48), 7.5);
const longue = (raie = false) => ({
  derriere: () => cernee(() => masse("300 260 220 420 190 620 170 820 200 980 330 1010 460 900 500 700 480 400", T.fonce) + meches([["330 300 262 480 236 680 214 860 230 1000", 90, { ombre: -1 }], ["400 300 330 500 310 700 300 860 322 1010", 90, { ombre: -1 }], ["440 340 400 560 396 760 400 900 420 1000", 80]], { fil: 2, base: T.fonce }), 7.5),
  devant: () => cernee(() => masse(raie ? "778 440 800 340 780 236 718 150 624 104 500 92 386 110 294 166 236 256 214 370 220 480 300 540 380 520 396 440 440 340 520 250 620 200 700 270 744 370" : CALOTTE)
    + meches([["420 140 310 220 250 360 238 520 250 700 226 880", 86, { ombre: -1 }], ["460 150 360 230 306 370 300 530 316 700 300 860", 80, { ombre: -1 }], ["500 160 420 240 366 360 360 500 380 640", 62, { ombre: -1 }]], { fil: 2 })
    + (raie ? meches([["620 170 540 230 460 330 410 440 396 540", 48, { ombre: -1 }], ["628 172 580 230 510 310 450 400 424 480", 34, { ombre: -1 }], ["630 170 700 220 750 310 770 420 776 560 764 700", 44], ["626 172 668 226 712 300 740 380", 32]], { fil: 1 }) : meches([["520 160 470 240 436 340 440 440", 56, { ombre: -1 }], ["560 150 540 230 516 310 520 392", 54, { ombre: -1 }], ["600 150 612 230 624 310 640 380", 54], ["636 156 690 230 724 320 752 430 762 560", 52], ["580 150 580 240 572 310 590 376", 34, { ombre: 0 }]], { fil: 1 })), 7.5),
});
const diademe = (c = "#f6efe0", noeud = true) => (noeud ? piece("236 372 200 420 176 500 186 560 214 500 246 430", c, 5) + piece("250 380 236 450 240 540 262 580 270 500 276 420", c, 5) : "") + fil("226 366 320 330 440 304 560 284 670 280 748 304 784 344", 32, ENCRE) + fil("226 366 320 330 440 304 560 284 670 280 748 304 784 344", 23, c) + encre("300 346 420 318 560 294 680 290 760 318", 3, { debut: 0, fin: 0 }, "#b9a98a");
const laurier = () => { const l = lisser(pts("232 392 260 330 330 280 430 252 540 238 650 240 736 276 784 340"), 4), r = []; for (let i = 6; i < l.length - 4; i += 9) { const [x, y] = l[i], a = Math.atan2(l[i + 1][1] - y, l[i + 1][0] - x) * 57.3; for (const s of [-1, 1]) r.push(`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a + s * 34)})"><path d="M0 0C16 -15 42 -14 60 0C42 13 16 13 0 0z" fill="${s > 0 ? "#6d8f43" : "#8bae58"}" stroke="${ENCRE}" stroke-width="4" stroke-linejoin="round"/><path d="M6 0H46" stroke="#3f5a24" stroke-width="2.4"/></g>`); } return r.join(""); };
/** Le casque de Pyrrhus : aigrette haute et deux cornes de bouc (Plutarque, Pyrrhus, 11). */
const casqueCornes = () => piece("330 120 250 60 190 40 120 70 70 150 60 280 90 420 150 540 190 470 200 340 240 240 320 180", `url(#ROUGE${K})`, 7) + encre("300 110 210 90 140 140 110 260|320 130 230 130 170 200 150 330 166 460|290 150 220 200 190 300", 6, { debut: 0, fin: 0 }, "#5a0c0e")
  + piece("796 420 806 330 780 220 712 134 612 84 496 72 384 92 288 148 226 238 206 350 216 440 250 520 300 610 350 640 386 590 398 500 420 430 520 400 640 396 740 410", `url(#BRONZE${K})`, 8) + aplat("330 190 420 130 540 104 640 120 560 150 440 180 350 250 300 330 296 260", "#fff", op(0.3)) + aplat("240 440 260 520 306 606 350 634 384 590 396 500 370 540 330 560 290 520", ENCRE, op(0.25))
  + galon("214 420 300 396 420 384 540 372 660 376 750 392 800 416", 15) + encre("470 300 540 260 620 262 690 300|452 330 540 292 630 296 712 330", 5, { debut: 0, fin: 0 }, "#6b3f16")
  + [["660 214 720 150 726 60 660 0 590 6 630 40 650 100 610 170", 1], ["420 226 360 180 340 90 390 10 470 -4 440 40 430 110 480 190", 0]].map(([d]) => piece(d, "#e7dcc0", 7)).join("") + encre("650 196 690 160 700 140|690 110 716 96|680 66 712 52|650 34 670 14|436 206 390 160 380 140|372 110 350 96|378 66 352 54|410 36 396 14", 5, { debut: 0.6, fin: 0.2 }, "#8d7a54");

const TUNIQUE = "150 990 250 930 330 916 420 980 540 1016 640 986 730 910 850 940 940 1010 980 1140 990 1290! 70 1290! 90 1110";
// ---------- Les huit ----------
const PORTRAITS = {
  alexandre: { peau: ["#d49a80", "#efc3a6", "#f9dcc2"], cheveux: ["#d9a24e", "#b97a2c", "#7d4a18"], ombre: "#8a551c", fil: "#8a5a20", iris: "#5b7f9a", poil: "#7d4a18", epaisseur: 17, levres: "#b9695c", regard: 1, incline: -4,
    couleurs: { P: ["#7a3a92", "#5a2474", "#361046"], B: ["#ecc887", "#c08a45", "#7a4c1e"] },
    arriere: () => cape("P", "#260833"), corps: () => cuirasse("B", "#5f3814") + `<g transform="translate(596 1190)">${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M-8 -30L0 -${i % 2 ? 60 : 78}L8 -30z" fill="${or()}" stroke="${ORC}" stroke-width="2.6"/>`).join("")}</g>` + disque(596, 1190, 32) + manteau("P", "#260833"), avant: (v) => oreille() + criniere() + diademe() },
  epaminondas: { peau: ["#bd846a", "#dba888", "#eec7a8"], cheveux: ["#8d7f74", "#6a5c52", "#40352e"], ombre: "#332a25", fil: "#a89a8e", iris: "#6b5434", poil: "#4a3d34", epaisseur: 24, age: 0.7, forme: "fort", front: 0.35,
    couleurs: { P: ["#f1e7d0", "#dccba6", "#a8946a"], B: ["#dcc", "#baa", "#877"] },
    corps: () => aplat("250 960 420 930 600 1000 760 930 900 980 900 1290 220 1290", `url(#PEAU${K})`) + encre("470 960 540 990 600 996|720 940 680 960 640 990|590 1010 588 1110 580 1200", 5, { debut: 0, fin: 0 }, "#8d5a48") + manteau("P", "#8a744a"), avant: () => barbeLongue() + oreille("#a87058") + frisee() },
  pyrrhus: { peau: ["#c98a70", "#e8b494", "#f6d2b4"], cheveux: ["#a8562a", "#833c18", "#4f200c"], ombre: "#4a1f0c", fil: "#b8683a", iris: "#4e6b3e", poil: "#5a260e", epaisseur: 23, age: 0.35, forme: "fort", plisse: 0.72,
    couleurs: { P: ["#3f7a5e", "#265a44", "#103426"], B: ["#ecc887", "#c08a45", "#7a4c1e"], ROUGE: ["#c8322a", "#a01e1c", "#5e0c10"], BRONZE: ["#f0d194", "#c8934a", "#7c5020"] },
    arriere: () => cape("P", "#08271b"), corps: () => cuirasse("B", "#5f3814") + `<g transform="translate(596 1180)"><path d="M0 -52L46 0L0 60L-46 0z" fill="${or()}" stroke="${ORC}" stroke-width="4"/></g>` + disque(596, 1184, 26) + manteau("P", "#08271b"), avant: () => barbeCourte() + casqueCornes() },
  hannibal: { peau: ["#a8694c", "#c98f6c", "#e0b08c"], ombrePeau: "#8f5238", cheveux: ["#3d3230", "#2a2120", "#171110"], ombre: "#0f0b0b", fil: "#6a5a56", iris: "#4a3018", poil: "#1d1614", epaisseur: 26, age: 0.55, forme: "fort", plisse: 0.74, borgne: true, miroir: true, levres: "#8d4c40",
    couleurs: { P: ["#5a2f86", "#40206a", "#220c40"], B: ["#c9ced2", "#8f989f", "#555d66"] },
    arriere: () => cape("P", "#190730"), corps: () => cuirasse("B", "#3a424a") + galon("330 930 420 972 520 996 610 986 700 940", 15) + disque(330, 940, 36) + disque(742, 930, 30), avant: () => barbeCourte() + oreille("#8a5238") + frisee() + galon("222 392 330 350 450 326 570 312 680 314 760 340 786 372", 12) },
  scipion: { peau: ["#d29a80", "#edc3a6", "#f8dcc4"], cheveux: ["#6a4a34", "#4e3424", "#2f1d13"], ombre: "#2f1c12", fil: "#87664c", iris: "#5a6f78", poil: "#3c2618", epaisseur: 20, age: 0.15, levres: "#b0675a",
    couleurs: { P: ["#c8322a", "#a01e1c", "#5e0c10"], B: ["#f3ead8", "#d8c8a6", "#9a8660"] },
    arriere: () => cape("P", "#4a070a"), corps: () => cuirasse("B", "#7a6440") + galon("320 936 420 978 520 1002 610 992 700 946", 11) + manteau("P", "#4a070a"), avant: () => oreille() + romain() },
  cesar: { peau: ["#cc957c", "#e6b99c", "#f4d5bc"], cheveux: ["#8f8074", "#6f6055", "#463a33"], ombre: "#3f332c", fil: "#b5a69a", iris: "#33291f", poil: "#54453a", epaisseur: 17, age: 1, forme: "maigre", nez: "busque", front: 0.3, plisse: 0.72, levres: "#a56a5c", bouche: "596 706 644 706 672 703 692 703 730 694",
    couleurs: { P: ["#b0203a", "#85102a", "#4a0416"], B: ["#ecc887", "#c08a45", "#7a4c1e"] },
    arriere: () => cape("P", "#36020f"), corps: () => cuirasse("B", "#5f3814") + `<g transform="translate(590 1170) scale(1.1)"><path d="M-70 -20C-40 -44 -14 -30 0 -10C14 -30 40 -44 70 -20C50 -16 34 -4 22 12L8 34L0 20L-8 34L-22 12C-34 -4 -50 -16 -70 -20z" fill="${or()}" stroke="${ORC}" stroke-width="4" stroke-linejoin="round"/></g>` + manteau("P", "#36020f"), avant: () => oreille() + romain(38) + laurier() },
  vercingetorix: { peau: ["#d69c84", "#f1c7ac", "#fbe0ca"], cheveux: ["#d9a04a", "#b0742c", "#6f4215"], ombre: "#7a4a18", fil: "#e8bf74", fonce: "#8a5a22", iris: "#4f7a5a", poil: "#8a5620", epaisseur: 24, age: 0.2, forme: "fort", levres: "#b0675a", miroir: true,
    couleurs: { P: ["#4d7a3a", "#345a28", "#183614"], B: ["#cf9", "#8a5", "#451"] },
    corps: () => piece(TUNIQUE, `url(#P${K})`, 6) + `<clipPath id="tu${K}"><path d="${courbe(pts(TUNIQUE), true)}"/></clipPath><g clip-path="url(#tu${K})" opacity=".8">${[130, 230, 330, 440, 550, 660, 770, 870].map((x) => fil(`${x} 940 ${x - 6} 1100 ${x - 14} 1290`, 9, "#d9b04a")).join("")}${[1060, 1160, 1250].map((y) => fil(`60 ${y - 10} 540 ${y + 26} 1000 ${y - 10}`, 9, "#c8322a")).join("")}</g>` + torque(), arriere: () => longue().derriere(), avant: () => moustache() + longue().devant() },
  surena: { peau: ["#c0866a", "#dfae8c", "#f0cdac"], cheveux: ["#3a2c34", "#261a22", "#140c12"], ombre: "#0d070b", fil: "#6d5864", fonce: "#1b1218", iris: "#4a3018", poil: "#1a1115", epaisseur: 15, levres: "#b8423e", fard: true, plisse: 0.86,
    couleurs: { P: ["#2a6a78", "#184a58", "#07262f"], B: ["#e2e6e8", "#a4adb4", "#5c666f"] },
    corps: () => piece(TUNIQUE, `url(#P${K})`, 6) + `<clipPath id="tu${K}"><path d="${courbe(pts(TUNIQUE), true)}"/></clipPath><g clip-path="url(#tu${K})">${ecailles()}</g>` + `<path d="${courbe(pts(TUNIQUE), true)}" fill="none" stroke="${ENCRE}" stroke-width="6"/>` + galon("330 926 420 990 540 1024 640 996 736 926", 16), arriere: () => longue().derriere(), avant: () => longue(true).devant() + diademe("#c8322a") },
};
/** Un col d'écailles d'acier. */
function ecailles() { let r = ""; for (let y = 4; y >= 0; y--) for (let i = 0; i < 23; i++) { const a = -1.36 + (i + (y % 2) / 2) * 0.125, R = 250 + y * 46, x = 540 + Math.sin(a) * R * 1.25, z = 800 + Math.cos(a) * R; r += `<path transform="translate(${n1(x)} ${n1(z)}) rotate(${n1(-a * 50)})" d="M-24 -36H24V-6C24 16 12 26 0 30C-12 26 -24 16 -24 -6z" fill="url(#B${K})" stroke="${ENCRE}" stroke-width="4" stroke-linejoin="round"/>`; } return r; }

export const PEINTS = Object.keys(PORTRAITS);
function dessiner(cle, n) {
  const v = PORTRAITS[cle]; K = `-${cle}-${n}`; T = { ...v };
  const defs = degrade("PEAU", v.peau, 'x1="380" y1="300" x2="760" y2="620" gradientUnits="userSpaceOnUse"') + degrade("CHV", v.cheveux, 'x1="0" y1="60" x2="0" y2="900" gradientUnits="userSpaceOnUse"') + degrade("OR", ["#fff0b8", "#e3b04a", "#9a6420"], 'x1="0" y1="0" x2="1" y2="1"') + Object.entries(v.couleurs).map(([k, c]) => degrade(k, c, 'x1="0" y1="0" x2=".6" y2="1"')).join("");
  const traits = visage(v), tete = `<g class="tete"${v.incline ? ` transform="rotate(${v.incline} 540 800)"` : ""}>${traits}${clos(v)}${v.avant(v)}</g>`;
  return `<defs>${defs}</defs><g${v.miroir ? ' transform="matrix(-1 0 0 1 1000 0)"' : ""}>${v.arriere?.() ?? ""}${v.cou}<g class="buste">${v.corps()}</g>${tete}</g>`;
}
let numero = 0;
const FRISE = Array.from({ length: 36 }, (_, i) => `<path d="M-13 -196H13V-212H-7V-203H5" transform="translate(200 235) rotate(${i * 10})" fill="none" stroke="#e07f45" stroke-width="3.200"/>`).join("");
/** Le portrait d'un général, en pied de buste ou en médaillon. */
export function svgGeneral(cle, { rond = true } = {}) {
  if (!(cle in PORTRAITS)) return "";
  const n = ++numero, corps = dessiner(cle, n), nom = `portrait general${rond ? "" : " entier"} ${cle}`;
  if (!rond) return `<svg class="${nom}" viewBox="-60 -20 1120 1300" preserveAspectRatio="xMidYMax" aria-hidden="true">${corps}</svg>`;
  return `<svg class="${nom}" viewBox="-20 15 440 440" aria-hidden="true"><defs><clipPath id="medaille-${n}"><circle cx="200" cy="235" r="188"/></clipPath></defs><circle cx="200" cy="235" r="219" fill="${ENCRE}"/>${FRISE}<circle cx="200" cy="235" r="189" fill="#3a211a" stroke="#e07f45" stroke-width="4"/><g clip-path="url(#medaille-${n})"><g transform="translate(200 235) scale(.4) translate(${PORTRAITS[cle].miroir ? -484 : -516} -486)">${corps}</g></g></svg>`;
}
