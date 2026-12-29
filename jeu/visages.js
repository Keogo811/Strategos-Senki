// Les visages d'Io et d'Ia. Le dessin de Keogo sert de modèle, pas de calque : trois quarts, l'un vers
// l'autre, traits d'encre nets, yeux blancs réduits à un point, cernes.
// Ce sont des jumeaux : un seul visage, construit une fois, puis accordé à chacun (`TRAITS`).
// Repère : 1000 de large, regard vers la droite. Ia est retournée à la fin.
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
let bases = []; // les formes pleines d'une chevelure : on cerne leur ensemble d'un seul trait
function meche(s, l, { ombre = 1, base = "url(#CHV)", ton = "#c9c2d2", trait = 3.6, plein = 0.42, debut = 0.45, encreDes = 0.12, fil = 0 } = {}) {
  const ligne = lisser(pts(s), 9), f = profil(debut, plein, 0), [g, d] = ruban(ligne, (t) => l * f(t)), n = ligne.length;
  const cote = ombre > 0 ? g : d, milieu = cote.map((p, i) => { const k = 0.42 + 0.3 * (i / n); return [p[0] + (ligne[i][0] - p[0]) * k * 1.3, p[1] + (ligne[i][1] - p[1]) * k * 1.3]; });
  const plein2 = `${brise(g)}${brise([...d].reverse()).replace("M", "L")}z`;
  bases.push(plein2);
  let r = `<path d="${plein2}" fill="${base}"/>`;
  if (ombre) r += `<path d="${brise(cote.slice(Math.floor(n * 0.2)))}${brise(milieu.slice(Math.floor(n * 0.2)).reverse()).replace("M", "L")}z" fill="${ton}" opacity=".75"/>`;
  const bord = (b, e) => { const [x, y] = ruban(b.slice(Math.floor(n * encreDes)), (t) => e * profil(0, 0.6, 0.25)(t)); return brise(x) + brise(y.reverse()).replace("M", "L") + "z"; };
  // Quelques cheveux dans la mèche, à peine plus foncés qu'elle.
  for (let k = 0; k < fil; k++) { const v = (k ? 0.45 : -0.25) * ombre || 0.2, a = Math.floor(n * (0.12 + k * 0.08)), b = Math.floor(n * (0.7 - k * 0.12)), l2 = ligne.slice(a, b).map((p, i) => { const c = g[a + i]; return [p[0] + (c[0] - p[0]) * v, p[1] + (c[1] - p[1]) * v]; }), [x, y] = ruban(l2, (t) => 2.4 * Math.sin(t * Math.PI)); r += `<path d="${brise(x)}${brise(y.reverse()).replace("M", "L")}z" fill="#a59cb4"/>`; }
  return r + `<path d="${bord(g, trait)}${bord(d, trait)}" fill="${ENCRE}"/>`;
}
/** Une chevelure : ce que dessine `f`, cerné d'un trait régulier par derrière. */
function cernee(f, e = 7.5) { bases = []; const d = f(); return `<path d="${bases.join("")}" fill="${ENCRE}" stroke="${ENCRE}" stroke-width="${e}" stroke-linejoin="round"/>${d}`; }
const masse = (s, c) => { bases.push(courbe(pts(s), true)); return aplat(s, c); };
const meches = (liste, o = {}) => liste.map(([s, l, plus]) => meche(s, l, { ...o, ...plus })).join("");

const DEGRADES = `<linearGradient id="CHV" x1="0" y1="0" x2="0" y2="1160" gradientUnits="userSpaceOnUse"><stop offset=".08" stop-color="#ffffff"/><stop offset=".45" stop-color="#f7f4f8"/><stop offset=".8" stop-color="#e4dfe9"/></linearGradient>
<linearGradient id="PEAU" x1="380" y1="300" x2="760" y2="620" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#eecfc4"/><stop offset=".45" stop-color="#f8e4da"/><stop offset="1" stop-color="#fdf0e8"/></linearGradient>
<radialGradient id="CERNE" cx=".5" cy=".12" r=".5"><stop offset="0" stop-color="#75365a" stop-opacity=".8"/><stop offset=".45" stop-color="#8f4c6c" stop-opacity=".42"/><stop offset=".8" stop-color="#a86a80" stop-opacity=".1"/><stop offset="1" stop-color="#b0748a" stop-opacity="0"/></radialGradient>
<linearGradient id="IRIS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9b3c6"/><stop offset=".45" stop-color="#e3e9f1"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
<linearGradient id="BLANC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3b5c2"/><stop offset=".4" stop-color="#f3edf1"/><stop offset="1" stop-color="#fdfafa"/></linearGradient>
<linearGradient id="OR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#e3b04a"/><stop offset="1" stop-color="#9a6420"/></linearGradient>
<radialGradient id="SAPHIR" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#7fa2ef"/><stop offset=".5" stop-color="#2d4fa8"/><stop offset="1" stop-color="#14235a"/></radialGradient>
<linearGradient id="LIN" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9cbb0"/><stop offset=".55" stop-color="#f3eadb"/><stop offset="1" stop-color="#fffaf0"/></linearGradient>
<linearGradient id="ROUGE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c62a26"/><stop offset="1" stop-color="#8b1416"/></linearGradient>
<linearGradient id="POURPRE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d1416"/><stop offset="1" stop-color="#4b090c"/></linearGradient>
<linearGradient id="INDIGO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b5cb8"/><stop offset="1" stop-color="#1b2c6c"/></linearGradient>
<radialGradient id="JOUE" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e79a92" stop-opacity=".34"/><stop offset="1" stop-color="#e79a92" stop-opacity="0"/></radialGradient>`;

// Ce qui change d'un jumeau à l'autre : la mâchoire, les paupières, les sourcils, la bouche.
const TRAITS = {
  io: {
    visage: "752 392 758 436 750 474 752 512 761 552 757 602 743 658 727 710 708 756 686 792 658 810 622 811 580 796 512 752 446 702 408 652 390 592 380 520 376 440 396 330 500 240 650 230 730 300",
    contour: "749 470 752 512 761 552 757 602 743 658 727 710 708 756 686 792 658 811 622 812 580 797 512 753 446 703 408 654 394 610",
    haut: "454 492 474 475 506 466 542 467 572 481 593 508", bas: "593 508 570 520 528 524 488 514 454 492", hautLoin: "672 508 682 483 704 471 728 475 748 491", basLoin: "748 491 734 513 706 522 684 518 672 508",
    iris: [544, 490, 29, 33], irisLoin: [713, 490, 19, 32],
    sourcils: ["604 455 566 441 514 431 466 433 432 446", "664 455 694 438 728 431 758 441"], epaisseur: 13,
  },
  ia: {
    visage: "752 392 757 436 749 474 751 512 759 550 753 598 736 652 715 706 690 754 665 787 643 799 620 798 584 780 522 734 460 682 420 634 398 584 384 520 378 440 396 330 500 240 650 230 730 300",
    contour: "748 470 751 512 759 550 753 598 736 652 715 706 690 754 665 787 643 800 620 799 584 781 522 735 460 683 422 636 404 600",
    haut: "450 487 470 467 506 453 546 455 577 474 596 508", bas: "596 508 572 525 528 531 483 518 450 486", hautLoin: "670 508 680 476 705 459 731 466 751 487", basLoin: "751 486 737 517 706 529 683 522 670 508",
    iris: [544, 486, 34, 40], irisLoin: [713, 485, 22, 39],
    sourcils: ["602 440 566 420 516 406 468 408 434 426", "668 441 694 420 728 411 758 421"], epaisseur: 8,
  },
};

function oeil(t, qui, loin) {
  const haut = loin ? t.hautLoin : t.haut, bas = loin ? t.basLoin : t.bas, [x, y, a, b] = loin ? t.irisLoin : t.iris, id = `oe-${qui}-${loin ? "l" : "p"}`;
  const forme = courbe(pts(haut)) + courbe(pts(bas)).replace(/^M[^C]+/, "") + "z", dec = pts(haut).map(([u, v]) => [u, v]);
  const ombreCil = brise(lisser(dec)) + brise(lisser(dec).map(([u, v], i, l) => [u, v + 15 * Math.sin((i / (l.length - 1)) * Math.PI)]).reverse()).replace("M", "L") + "z";
  return `<clipPath id="${id}"><path d="${forme}"/></clipPath><path d="${forme}" fill="url(#BLANC)"/>
  <g clip-path="url(#${id})"><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#IRIS)" stroke="#666b84" stroke-width="${loin ? 2.8 : 3.3}"/><ellipse cx="${x + 2}" cy="${y}" rx="${loin ? 4 : 5.4}" ry="${loin ? 5.4 : 6}" fill="${ENCRE}"/><path d="${ombreCil}" fill="#5a4358" opacity=".42"/></g>`;
}

/** Raccourcit le bas du visage, sous les yeux : c'est là que se lit l'âge. */
const rajeunir = (s, k) => s.replace(/(-?[\d.]+) (-?[\d.]+)(!?)/g, (_, x, y, a) => `${x} ${n1(y > 505 ? 505 + (y - 505) * k : +y)}${a}`);
function visage(qui) {
  const ia = qui === "ia", k = ia ? 0.915 : 0.955, brut = TRAITS[qui], t = { ...brut, visage: rajeunir(brut.visage, k), contour: rajeunir(brut.contour, k) };
  const aplatV = (s, c, plus) => aplat(rajeunir(s, k), c, plus), encreV = (s, l, o, c, plus) => encre(rajeunir(s, k), l, o, c, plus);
  const cou = ia
    ? aplatV("440 640 446 730 440 800 418 862 372 905 300 935 420 1010 640 1010 760 950 700 925 640 905 622 868 618 790 560 740", "url(#PEAU)") + aplatV("440 640 446 730 443 790 470 822 520 846 566 850 604 832 620 812 618 790 560 740", "#cf9d98", op(0.62))
    : aplatV("404 640 408 730 402 810 384 868 340 905 280 930 420 1010 660 1010 760 950 690 925 650 900 636 860 634 795 560 740", "url(#PEAU)") + aplatV("404 640 408 730 404 800 440 838 500 862 566 864 616 842 636 815 634 790 560 740", "#c99a93", op(0.66));
  const ombres = // la lumière vient de l'autre jumeau : la joue proche est dans l'ombre
    aplatV("376 440 380 520 392 592 412 648 452 694 516 742 578 786 590 790 530 744 470 690 430 626 416 560 420 500 420 440 400 380", "#d9a69e", op(0.42))
    + aplatV("602 462 620 470 636 500 650 552 660 598 652 608 640 580 626 540 612 508 604 490", "#dfb0a6", op(0.42))
    + aplatV("666 636 690 632 700 622 706 634 696 648 680 652", "#d29b93", op(0.55))
    + aplatV("640 736 668 742 694 736 684 746 664 750 650 746", "#d29b93", op(0.6))
    + aplatV("380 440 400 330 500 240 650 230 730 300 752 392 744 440 700 408 640 430 600 400 540 420 480 396 430 430", "#dcaea8", op(0.55));
  const joue = `<g opacity="${ia ? 0.8 : 0.45}"><ellipse cx="520" cy="600" rx="86" ry="46" fill="url(#JOUE)"/><ellipse cx="726" cy="590" rx="36" ry="40" fill="url(#JOUE)"/><ellipse cx="700" cy="608" rx="20" ry="16" fill="url(#JOUE)"/></g>`;
  const cernes = `<g opacity="${ia ? 0.82 : 1}"><path d="${courbe(pts(ia ? "440 496 484 517 528 530 572 524 606 508! 640 600 520 660 410 600!" : "444 500 488 514 528 523 570 519 604 508! 640 600 520 655 410 600!"), true)}" fill="url(#CERNE)"/><path d="${courbe(pts(ia ? "662 508 684 522 706 528 737 516 760 494! 780 590 710 630 650 590!" : "662 508 684 518 706 522 734 513 760 494! 780 590 710 625 650 590!"), true)}" fill="url(#CERNE)"/></g>`;
  const paupiere = aplat("470 470 506 446 546 446 580 466 596 500 574 476 542 460 506 460 474 472", "#a8687c", op(ia ? 0.6 : 0.4)) + aplat("676 486 684 462 706 446 732 454 748 480 730 470 704 464 682 480", "#a8687c", op(ia ? 0.6 : 0.4));
  const cils = encre(t.haut.replace(/^\S+ \S+/, ia ? "440 482" : "446 490"), ia ? 15 : 14, { debut: 0.1, plein: 0.42, fin: 0.3 }) + encre(t.hautLoin.replace(/\S+ \S+$/, ia ? "757 482" : "752 494"), ia ? 12 : 11, { debut: 0.3, plein: 0.6, fin: 0.1 })
    + (ia ? encre("470 468 452 462 434 464|482 458 466 446 446 442|500 450 488 436 472 428", 5.5, { debut: 0.9, plein: 0.1 }) + encre("744 476 758 464 768 462|734 464 746 450 758 446", 4.6, { debut: 0.9, plein: 0.1 }) : encre("466 482 452 478 440 480", 5, { debut: 0.9, plein: 0.1 }))
    + encre(ia ? "474 455 506 438 547 439 580 456" : "474 460 506 445 544 445 578 460", 3.4) + encre(ia ? "682 456 706 440 734 446" : "682 464 706 451 732 457", 3)
    + encre("478 516 500 524 530 529 566 524", 3.6, {}, "#5d3a48") + encre("690 523 710 526 734 517", 3.2, {}, "#5d3a48");
  const sourcils = encre(t.sourcils[0], t.epaisseur, { debut: 0.55, plein: 0.35, fin: 0.05 }, "#6f6474") + encre(t.sourcils[1], t.epaisseur * 0.85, { debut: 0.5, plein: 0.45, fin: 0.05 }, "#6f6474");
  const nez = encreV("690 584 700 604 705 617 698 630 684 637", 4.4, { debut: 0, plein: 0.6, fin: 0.3 }) + encreV("667 520 672 546 682 572", 2, { debut: 0, fin: 0 }, "#a87a78") + encreV("646 628 656 634 668 632", 4.6, { debut: 0.3 }) + encreV("633 612 628 622 635 631", 2.2, {}, "#8d5a58");
  const bouche = ia
    ? aplatV("620 698 648 688 668 682 677 686 686 682 710 696 690 699 672 698 644 700", "#c4717a") + aplatV("620 698 644 700 672 698 690 699 710 696 698 712 676 719 650 714", "#e09a9c") + aplatV("656 708 676 706 692 707 678 713", "#fbd3cf", op(0.85)) + encreV("610 690 622 698 646 701 672 698 690 699 712 693", 4, { debut: 0.4, fin: 0.3 })
    : aplatV("608 704 646 694 668 690 677 693 687 690 720 701 692 703 672 702 644 705", "#c28d88") + aplatV("608 704 644 705 672 702 692 703 720 701 702 713 676 718 646 715", "#e0afa6") + encreV("600 703 644 705 672 702 692 703 724 702", 4.6, { debut: 0.4, fin: 0.3 }) + encreV("654 730 676 733 698 729", 2.4);
  // La cicatrice : elle coupe la lèvre et descend jusqu'au menton.
  const cicatrice = ia ? "" : encreV("712 672 704 700 700 730 688 768 676 796", 5.5, { debut: 0, plein: 0.4, fin: 0 }, "#c07a74") + encreV("714 678 707 702 703 730 692 764", 2.2, { debut: 0, plein: 0.4, fin: 0 }, "#ffece4");
  const gorge = ia ? encreV("627 806 624 842 632 872 660 898", 4.6, { debut: 0.1, fin: 0.2 }) : encreV("642 806 641 846 650 884 674 912", 5, { debut: 0.1, fin: 0.2 }) + encreV("409 700 408 780 393 850", 4, { debut: 0, fin: 0.1 }) + encreV("560 876 566 900 580 912", 3, { debut: 0, fin: 0 }, "#a86f6c");
  return cou + gorge + aplat(t.visage, "url(#PEAU)") + ombres + joue + cernes + paupiere + `<g class="oeil">${oeil(t, qui, false)}${oeil(t, qui, true)}${cils}</g>` + sourcils + nez + bouche + cicatrice + encre(t.contour, 6, { debut: 0.3, plein: 0.55, fin: 0.1 });
}
function oreille() {
  return aplat("384 500 372 472 346 458 318 470 306 508 314 556 332 602 352 632 374 630 390 596", "url(#PEAU)") + aplat("372 492 346 474 326 486 320 516 330 566 350 606 368 606 352 566 344 520 356 500", "#d29b93", op(0.7))
    + encre("382 494 370 470 346 457 318 469 305 508 313 556 331 603 352 633 376 630", 5, { debut: 0.2, plein: 0.5, fin: 0.1 }) + encre("370 494 348 476 328 488 322 520 332 568 348 602", 3.2) + encre("378 540 362 530 350 542 356 566 350 584", 3);
}


const nuqueIo = () => cernee(() => masse("270 300 420 300 440 640 414 730 380 790 352 740 336 780 318 716 296 720 290 650 270 660 272 590 250 590 252 500", "#b1a9be")
  + meches([["330 420 330 560 336 650 318 752", 66], ["372 440 372 580 380 690 366 800", 74], ["414 470 414 600 420 690 414 772", 56]], { ton: "#8f86a0", base: "#cbc4d4" }), 9);
function cheveuxIo() {
  const calotte = masse("764 440 786 350 772 246 716 160 622 108 504 92 388 104 292 152 232 238 212 350 222 440 262 500 330 470 400 470 430 380 520 330 640 330 730 370", "url(#CHV)");
  const arriere = meches([["392 146 306 196 246 300 230 400 212 492", 78], ["400 160 312 236 262 356 250 470 218 582", 86], ["410 180 338 270 296 400 290 520 262 648", 90], ["424 200 366 300 332 420 328 530 306 632", 84]], { ombre: -1, fil: 1 });
  const dessus = meches([["440 186 398 300 366 400 342 480 306 536", 78, { ombre: -1 }], ["456 192 424 300 402 410 388 500 356 572", 74, { ombre: -1 }]], { fil: 1 });
  const loin = meches([["640 142 728 208 776 320 784 430 802 520", 60], ["622 142 712 212 754 330 768 460 756 592", 68]], { fil: 1 });
  const frange = meches([
    ["470 186 432 300 418 420 420 540 436 652", 62, { ombre: -1 }], ["600 146 700 220 736 310 744 400 730 470", 76], ["490 172 454 280 446 390 456 508", 78, { ombre: -1 }],
    ["586 146 660 220 700 310 706 428", 82], ["512 164 488 262 484 372 500 462", 74, { ombre: -1 }], ["566 146 620 230 652 330 658 512", 80], ["526 154 520 250 530 344 562 470", 80, { ombre: -1 }], ["546 148 566 230 590 330 604 432", 70],
    ["508 170 476 250 462 330 470 428", 24, { ombre: 0 }], ["580 150 640 240 676 330 680 462", 22, { ombre: 0 }], ["536 152 542 250 552 340 540 430", 20, { ombre: 0 }],
  ], { fil: 1 });
  const volume = aplat("236 240 292 156 388 108 440 104 370 150 310 226 280 330 262 440 226 440 214 350", "#d9d3e0", op(0.75));
  const epi = encre("436 128 380 134 322 172 284 222|444 134 404 160 366 210 344 262|470 126 540 122 610 142 664 184|466 134 520 140 574 166 610 206|456 138 456 170 442 210|452 124 420 112 380 116|480 118 560 108 630 124", 3, { debut: 0, plein: 0.35, fin: 0 }, "#a59cb4");
  return calotte + volume + arriere + loin + dessus + frange + epi;
}

const fondIa = () => cernee(() => masse("250 300 690 200 780 400 800 700 850 1000 880 1260 120 1260 180 900 220 600", "#aaa1b8")
  + meches([["680 170 744 216 784 320 796 470 792 640 820 830 850 1010 860 1420", 104], ["660 160 730 240 762 360 772 500 768 640 784 820 806 1010 800 1420", 92]], { ton: "#8f86a0", base: "#d4cddb", fil: 1, plein: 0.6 }));
function cheveuxIa() {
  const calotte = masse("784 430 806 330 782 226 718 142 626 98 500 92 388 116 300 178 240 280 224 400 236 520 300 560 388 560 402 440 470 330 560 250 640 215 710 280 752 370", "url(#CHV)");
  const pan = meches([
    ["520 170 390 190 290 300 254 480 240 700 206 900 172 1060 190 1420", 128, { ombre: -1 }], ["570 170 430 210 338 330 312 500 304 720 288 900 250 1060 262 1420", 126, { ombre: -1 }],
    ["600 170 474 226 390 340 366 500 362 720 366 900 334 1060 330 1420", 108, { ombre: -1 }], ["630 170 530 228 428 330 388 456 374 640 392 820 406 980 384 1100 392 1400", 80, { ombre: -1 }],
    ["626 160 516 232 420 350 392 500 384 640 374 760", 20, { ombre: 0 }],
  ], { fil: 2, plein: 0.6 });
  const loin = meches([["656 166 720 226 756 324 770 440 764 560 780 690 772 780", 46]], { fil: 1 });
  const frange = meches([["634 176 640 250 634 320 642 392", 11, { ombre: 0 }], ["642 172 664 236 682 300 688 372", 22], ["632 172 606 236 580 306 540 400", 24, { ombre: -1 }], ["646 170 692 222 728 296 744 424", 30], ["628 170 586 224 544 296 500 382", 34, { ombre: -1 }], ["650 170 712 214 750 290 762 380 764 470", 34], ["624 168 566 212 508 290 470 380 424 478", 44, { ombre: -1 }]], { fil: 1, trait: 2.8 });
  const raie = encre("604 100 626 130 640 170", 4, { debut: 0.1, plein: 0.6 }, "#8f86a0") + encre("570 104 500 118 420 158 350 214|590 108 530 134 470 180|640 116 700 150 744 210", 3, { debut: 0, fin: 0 }, "#a59cb4");
  return calotte + pan + loin + frange + raie + `<clipPath id="TETE"><path d="${courbe(pts("784 430 806 330 782 226 718 142 626 98 500 92 388 116 300 178 240 280 224 400 230 560 700 560"), true)}"/></clipPath><g clip-path="url(#TETE)">${tresse()}</g>` + bijou();
}
/** La tresse en couronne des statues grecques. */
function tresse() {
  const arc = lisser(pts("240 300 268 244 330 196 420 164 520 148 626 146 712 176 768 232 792 290"), 3), r = [];
  let reste = 0, n = 0;
  for (let i = 1; i < arc.length; i++) { reste += Math.hypot(arc[i][0] - arc[i - 1][0], arc[i][1] - arc[i - 1][1]); if (reste >= 10.5) { reste = 0; r.push([...arc[i], Math.atan2(arc[i][1] - arc[i - 1][1], arc[i][0] - arc[i - 1][0]) * 57.3, n++]); } }
  const grain = (c) => `<path d="M-19 0C-15 -11 4 -12 19 1C8 9 -13 11 -19 0z" fill="${c}" stroke="${ENCRE}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-12 -1C-5 -6 5 -5 12 0" fill="none" stroke="#b9b0c6" stroke-width="2" stroke-linecap="round"/>`;
  return `<path d="${brise(arc.map(([x, y]) => [x + 2, y + 9]))}" fill="none" stroke="#8f86a0" stroke-opacity=".45" stroke-width="34" stroke-linecap="round"/>`
    + r.map(([x, y, a, k]) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a)}) translate(0 ${k % 2 ? 8 : -8}) rotate(${k % 2 ? -38 : 38})">${grain(k % 2 ? "#ece7f0" : "#ffffff")}</g>`).join("");
}
const OR = "url(#OR)", ORC = "#6b4310";
function bijou() {
  const arc = lisser(pts("236 338 330 300 430 270 540 246 650 232 726 250 790 296"), 5), pas = 21, r = [];
  let reste = 0;
  for (let i = 1; i < arc.length; i++) { reste += Math.hypot(arc[i][0] - arc[i - 1][0], arc[i][1] - arc[i - 1][1]); if (reste >= pas) { reste = 0; r.push([...arc[i], Math.atan2(arc[i][1] - arc[i - 1][1], arc[i][0] - arc[i - 1][0]) * 57.3]); } }
  const chaine = r.map(([x, y, a], i) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${i % 2 ? 8.5 : 12}" ry="${i % 2 ? 5 : 8.5}" transform="rotate(${n1(a)} ${n1(x)} ${n1(y)})" fill="${OR}" stroke="${ORC}" stroke-width="2.6"/>${i % 2 ? "" : `<circle cx="${n1(x)}" cy="${n1(y)}" r="3.4" fill="#2d4fa8"/>`}`).join("");
  return `<path d="${brise(arc.map(([x, y]) => [x, y + 7]))}" fill="none" stroke="#5a4a70" stroke-opacity=".3" stroke-width="9"/>` + chaine
    + `<g transform="translate(652 236)"><ellipse cy="6" rx="38" ry="44" fill="#5a4a70" opacity=".35"/><ellipse rx="36" ry="42" fill="${OR}" stroke="${ORC}" stroke-width="4"/><ellipse rx="27" ry="32" fill="#a8701f" stroke="${ORC}" stroke-width="2"/><ellipse rx="23" ry="28" fill="url(#SAPHIR)" stroke="${ORC}" stroke-width="2"/><path d="M-13 -9C-10 -18 -2 -22 6 -20C0 -15 -6 -9 -8 -2C-11 -3 -13 -6 -13 -9z" fill="#e8f0ff" opacity=".85"/><path d="M0 42L8 60L0 82L-8 60z" fill="url(#SAPHIR)" stroke="${ORC}" stroke-width="2.6"/></g>`;
}
const piece = (s, c, e = 5, plus = "") => `<path d="${courbe(pts(s), true)}" fill="${c}" stroke="${ENCRE}" stroke-width="${e}" stroke-linejoin="round"${plus}/>`;
const fil = (s, e, c) => `<path d="${courbe(pts(s))}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"/>`;
const galon = (s, e = 11) => fil(s, e + 6, ENCRE) + fil(s, e, OR) + fil(s, 1.8, "#7d4f16");
const disque = (x, y, r) => `<g transform="translate(${x} ${y})"><ellipse cx="3" cy="6" rx="${r}" ry="${r}" fill="${ENCRE}" opacity=".35"/><circle r="${r}" fill="${OR}" stroke="${ENCRE}" stroke-width="4.5"/><circle r="${r * 0.74}" fill="#a8701f" stroke="${ORC}" stroke-width="2"/>${Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36})" d="M0 ${n1(-r * 0.16)}C${n1(r * 0.17)} ${n1(-r * 0.34)} ${n1(r * 0.13)} ${n1(-r * 0.6)} 0 ${n1(-r * 0.68)}C${n1(-r * 0.13)} ${n1(-r * 0.6)} ${n1(-r * 0.17)} ${n1(-r * 0.34)} 0 ${n1(-r * 0.16)}z" fill="${OR}" stroke="${ORC}" stroke-width="1.6"/>`).join("")}<circle r="${n1(r * 0.17)}" fill="${OR}" stroke="${ORC}" stroke-width="2"/></g>`;

function tenueIo() {
  const cape = piece("300 850 190 890 80 980 -10 1110 -48 1290! 1042 1290! 1010 1100 930 975 800 896 690 866", "url(#POURPRE)") + encre("150 930 90 1020 60 1160|900 950 960 1050 985 1180|850 930 900 1020 920 1160", 7, {}, "#4e0a0c");
  const tunique = piece("352 850 400 900 470 934 540 940 610 922 662 866 726 930 750 1080 420 1100 320 960", "url(#ROUGE)") + encre("470 960 500 1010 510 1060|560 962 566 1010 560 1050|640 940 660 990 664 1040", 6, {}, "#7a1012") + galon("350 848 398 899 468 933 540 940 612 921 664 864", 12);
  const plastron = piece("280 1052 470 1058 610 1050 780 1024 880 1010 900 1290! 240 1290!", "url(#LIN)") + galon("440 1066 600 1060 720 1046", 9) + encre("540 1074 548 1160 544 1200", 4, {}, "#a8977c")
    + `<g transform="translate(606 1188)">${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M-9 -44L0 -${i % 2 ? 72 : 90}L9 -44z" fill="${OR}" stroke="${ORC}" stroke-width="2.6" stroke-linejoin="round"/>`).join("")}</g>` + disque(606, 1188, 48);
  const lame = (x0, y0, x1, y1, x2, y2, x3, y3) => `<path d="M${x0} ${y0}L${x1} ${y1}L${x2} ${y2}L${x3} ${y3}z" fill="url(#ROUGE)" stroke="${ENCRE}" stroke-width="5" stroke-linejoin="round"/>` + fil(`${x0 + (x1 - x0) * 0.24} ${y0 + (y1 - y0) * 0.24} ${x3 + (x2 - x3) * 0.24} ${y3 + (y2 - y3) * 0.24}`, 2.6, "#e4685a") + fil(`${x0 + (x1 - x0) * 0.8} ${y0 + (y1 - y0) * 0.8} ${x3 + (x2 - x3) * 0.8} ${y3 + (y2 - y3) * 0.8}`, 3, "#6b0d10");
  const bras = piece("180 950 104 1000 50 1090 16 1290! 350 1290! 330 1180 280 1080", "#6b0d10") + lame(290, 1100, 336, 1176, 350, 1290, 276, 1290) + lame(236, 1052, 296, 1112, 282, 1290, 200, 1290) + lame(180, 1010, 244, 1064, 208, 1290, 122, 1290) + lame(120, 1008, 190, 1020, 132, 1290, 40, 1290) + lame(120, 1004, 134, 1012, 52, 1290, -30, 1290);
  const coiffeEpaule = piece("186 946 118 984 84 1040! 150 1052 226 1100 292 1170 322 1190! 300 1080 240 1000", "url(#LIN)") + fil("100 1034 160 1040 236 1088 300 1152", 7, "#b3201f");
  const epomide = (d, cx, cy, e) => piece(d, "url(#LIN)", 6) + `<g transform="translate(${cx} ${cy}) scale(${e}) translate(${-cx} ${-cy})"><path d="${courbe(pts(d), true)}" fill="none" stroke="#b3201f" stroke-width="10" stroke-linejoin="round"/></g>`;
  const proche = epomide("344 846 392 920 440 1004 476 1090 500 1186! 326 1206! 288 1112 238 1026 176 954! 230 896 296 858", 336, 1022, 0.83);
  const loin = piece("810 916 884 962 934 1046 956 1160 962 1290! 850 1290! 850 1060", "url(#ROUGE)") + epomide("664 862 692 930 706 1006 708 1090 700 1178! 846 1150! 854 1056 844 976 808 914! 742 872", 772, 1022, 0.8);
  const etoile = `<path transform="translate(306 986) rotate(-14) scale(.94)" d="${Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8, q = i % 2 ? 11 : 34; return `${i ? "L" : "M"}${n1(Math.cos(a) * q)} ${n1(Math.sin(a) * q)}`; }).join("")}z" fill="${OR}" stroke="${ORC}" stroke-width="3" stroke-linejoin="round"/>`;
  return { cape, devant: tunique + plastron + loin + bras + coiffeEpaule + proche + etoile + disque(412, 1122, 42) + disque(776, 1086, 33) };
}
function tenueIa() {
  const peau = aplat("400 846 360 876 300 896 300 960 560 1160 770 930 706 890 660 874 634 856 560 866 480 862", "url(#PEAU)") + aplat("300 896 360 876 404 846 426 852 410 900 372 940 340 990 300 960", "#d9a69e", op(0.45))
    + encre("446 912 500 922 556 946|692 888 650 902 612 934", 4.4, { debut: 0, fin: 0.1 }, "#a86f6c") + encre("566 930 574 946 590 942", 3.4, {}, "#a86f6c") + encre("584 818 582 870 572 916", 3.4, { debut: 0, fin: 0 }, "#b98380");
  const collier = fil("424 836 452 906 512 966 578 986 632 940 656 868", 6.5, ORC) + fil("424 836 452 906 512 966 578 986 632 940 656 868", 3.4, "#f3cf72") + `<path d="M572 984L586 1010L574 1040L561 1010z" fill="url(#SAPHIR)" stroke="${ORC}" stroke-width="3.4" stroke-linejoin="round"/>`;
  const robe = piece("330 876 236 914 160 976 110 1080 84 1290! 930 1290! 902 1080 852 966 782 912 716 884 690 960 634 1056 566 1130 500 1090 410 1006 350 940", "url(#INDIGO)")
    + encre("300 940 350 1040 440 1130 540 1190|262 960 300 1070 390 1180 470 1240|220 990 240 1100 290 1220|748 950 710 1050 640 1140 590 1190|792 970 770 1080 700 1190 640 1240|836 1000 834 1110 800 1230", 6.5, {}, "#111d4c") + encre("322 938 380 1038 470 1120|284 960 330 1080 420 1180|726 962 684 1056 620 1130|770 970 742 1080 670 1180", 3.6, {}, "#7e98de")
    + galon("332 878 350 940 410 1006 500 1090 566 1130 634 1056 690 960 716 886", 12) + disque(330, 890, 26) + disque(724, 898, 23);
  return peau + collier + robe;
}
const io = () => { const t = tenueIo(); return t.cape + nuqueIo() + visage("io") + `<g class="corps">${t.devant}</g>` + oreille() + `<g class="cheveux devant">${cernee(cheveuxIo)}</g>`; };
const ia = () => fondIa() + visage("ia") + `<g class="corps">${tenueIa()}</g><g class="cheveux devant">${cernee(cheveuxIa)}</g>`;
/** Le dessin seul, dans son repère. */
export const VISAGES = { io: io(), ia: `<g transform="matrix(-1 0 0 1 1000 0)">${ia()}</g>` };
const CADRES = { io: "-60 -8 1110 1288", ia: "-50 -8 1110 1288" }, TONDO = { io: [520, 486, 432], ia: [480, 486, 432] }, ARGILE = "#e07f45";
// Une frise de grecques en rond, comme au fond d'une coupe.
const FRISE = Array.from({ length: 36 }, (_, i) => `<path d="M-13 -196H13V-212H-7V-203H5" transform="translate(200 235) rotate(${i * 10})" fill="none" stroke="${ARGILE}" stroke-width="3.200"/>`).join("");

let numero = 0;
/**
 * Le portrait. `rond` : en médaillon, au fond d'une coupe. Io regarde à droite, Ia à gauche.
 * Chaque découpe et chaque dégradé a son numéro : deux du même nom, dont un dans un menu caché, et le visage disparaît.
 */
export function svgPortrait(qui, { rond: enRond = true } = {}) {
  const n = ++numero, propre = (s) => s.replace(/(id="|url\(#)([A-Za-z][\w-]*)/g, `$1$2-${n}`), dessin = `<defs>${DEGRADES}</defs>${VISAGES[qui]}`;
  if (!enRond) return propre(`<svg class="portrait ${qui}" viewBox="${CADRES[qui]}" aria-hidden="true">${dessin}</svg>`);
  const [x, y, r] = TONDO[qui], k = n1((188 / r) * 1000) / 1000;
  return propre(`<svg class="portrait ${qui}" viewBox="-20 15 440 440" aria-hidden="true"><defs><clipPath id="medaillon"><circle cx="200" cy="235" r="188"/></clipPath></defs><circle cx="200" cy="235" r="219" fill="${ENCRE}"/>${FRISE}<circle cx="200" cy="235" r="189" fill="#3a211a" stroke="${ARGILE}" stroke-width="4"/><g clip-path="url(#medaillon)"><g transform="translate(200 235) scale(${k}) translate(${-x} ${-y})">${dessin}</g></g></svg>`);
}
