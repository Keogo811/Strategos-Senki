"""Les décors du jeu, vus par les yeux d'un soldat. python3 scenes.py <nom,nom…> <largeur> <points par pixel>
Modèles : 0 A.D., © Wildfire Games, CC BY-SA 3.0. Images dérivées sous la même licence."""
import random
import sys
import time

import cv2
import numpy as np

import modeles as M
import traceur as T

K = 0.44  # un homme de 0 A.D. mesure environ quatre unités
ROUGE, BLEU, POURPRE, VERT, OCRE = (0.62, 0.06, 0.05), (0.08, 0.17, 0.5), (0.36, 0.05, 0.22), (0.16, 0.3, 0.12), (0.6, 0.38, 0.1)


class Decor:
    def __init__(self, graine=1):
        self.h, self.S, self.alt = random.Random(graine), T.Scene(), lambda x, z: np.zeros_like(x, float)

    def y(self, x, z):
        return self.alt(np.asarray(x, float), np.asarray(z, float))

    def pool(self, acteur, n, poses, camp=ROUGE, **k):
        l = []
        for i in range(n):
            nom, _, t = self.h.choice(poses).partition(":")
            b = M.assembler(acteur, self.h, (nom, float(t) if t else self.h.random()), camp, **k)
            if nom == "death":  # une cape qui reste debout toute seule : on l'enlève
                b = [q for q in b if q.p[..., 1].max() < 2.6]
            if b:
                l.append(self.S.objet(b))
        return l

    def rangs(self, pool, x0, z0, files, rangs, ecart=0.95, prof=1.25, cap=0.0, desordre=0.1, tourne=0.12, trous=0.0, echelle=K):
        """Une troupe : files le long de x, rangs vers le fond. `cap` tourne le bloc entier."""
        c, s = np.cos(cap), np.sin(cap)
        if c < -0.9:
            z0 += (rangs - 1) * prof  # tournés vers nous : z0 est leur premier rang
        for r in range(rangs):
            for f in range(files):
                if self.h.random() < trous:
                    continue
                a = (f - (files - 1) / 2) * ecart + self.h.uniform(-1, 1) * desordre
                b = r * prof + self.h.uniform(-1, 1) * desordre
                x, z = x0 + a * c + b * s, z0 - a * s + b * c
                t = self.h.uniform(0.82, 1.1)
                self.S.poser(self.h.choice(pool), (x, float(self.y(x, z)), z), cap + self.h.uniform(-1, 1) * tourne, echelle * self.h.uniform(0.95, 1.04), (t, t, t))

    def un(self, m, x, z, angle=0.0, echelle=K, dy=0.0, teinte=(1, 1, 1), **k):
        self.S.poser(m, (x, float(self.y(x, z)) + dy, z), angle, echelle, teinte, **k)

    def semer(self, modeles, n, d0, d1, ouverture, echelle=(0.8, 1.2), cx=0.0, cz=0.0, dy=0.0, si=None, puissance=1.6, teinte=(0.8, 1.15), dirz=1):
        r = np.random.default_rng(self.h.randrange(1 << 30))
        d, a = d0 + (d1 - d0) * r.random(n) ** puissance, r.uniform(-ouverture, ouverture, n)
        x, z = cx + d * np.sin(a), cz + dirz * d * np.cos(a)
        y = self.y(x, z)
        for i in range(n):
            if si and not si(x[i], z[i], y[i]):
                continue
            t = self.h.uniform(*teinte)
            self.S.poser(self.h.choice(modeles), (x[i], y[i] + dy, z[i]), self.h.uniform(0, 6.28), self.h.uniform(*echelle), (t, t, t * 0.97))

    def sol(self, t1, t2, **k):
        T.sol(self.S, self.alt, T.terrain_tex(t1), T.terrain_tex(t2), **k)

    def eau(self, y, c=(0.1, 0.17, 0.2), rides=(0.5, 0.012), reflet=0.12, etendue=900):
        e = etendue
        p = np.array([[-e, 0, -e], [-e, 0, e], [e, 0, -e], [e, 0, -e], [-e, 0, e], [e, 0, e]], float).reshape(2, 3, 3)
        self.S.poser(self.S.maillage(p, np.zeros((2, 3, 2)), self.S.matiere(np.full((4, 4, 3), 0.3, np.float32), 2, a=(rides[0], rides[1], 0, 0), c=c, reflet=reflet, rugo=0.05)), (0, y, 0))

    def feu(self, x, z, t=1.0, dy=0.0, lum=26):
        """Des flammes : quelques langues lumineuses."""
        im = np.zeros((16, 4, 3), np.float32) + np.linspace([1.0, 0.86, 0.45], [1.0, 0.33, 0.06], 16)[:, None]
        m = self.S.matiere(np.ascontiguousarray(im), lum=lum)
        p, uv = [], []
        for _ in range(14):
            a, r = self.h.uniform(0, 6.28), 0.28 * self.h.random()
            cx, cz, H, l = np.cos(a) * r, np.sin(a) * r, self.h.uniform(0.45, 1.1), self.h.uniform(0.08, 0.16)
            b = self.h.uniform(0, 3.14)
            dx, dz, px, pz = np.cos(b) * l, np.sin(b) * l, self.h.uniform(-0.15, 0.15), self.h.uniform(-0.15, 0.15)
            A, B, C_, D, E_ = (cx - dx, 0, cz - dz), (cx + dx, 0, cz + dz), (cx - dx * 0.8 + px * 0.5, H * 0.55, cz - dz * 0.8 + pz * 0.5), (cx + dx * 0.8 + px * 0.5, H * 0.55, cz + dz * 0.8 + pz * 0.5), (cx + px, H, cz + pz)
            p += [(A, B, C_), (B, D, C_), (C_, D, E_)]
            uv += [((0.5, 1), (0.5, 1), (0.5, 0.5)), ((0.5, 1), (0.5, 0.5), (0.5, 0.5)), ((0.5, 0.5), (0.5, 0.5), (0.5, 0.05))]
        self.un(self.S.maillage(p, uv, m), x, z, 0, t, dy)
        k = lum * 0.34 * t * t
        self.S.lampes.append([x, float(self.y(x, z)) + dy + 0.6 * t, z, 0.3 * t, k, k * 0.42, k * 0.11])

    def montagnes(self, z0, h, l=0.004, graine=9, seuil=0.42):
        """Une fonction d'altitude : des crêtes au loin, au-delà de z0."""
        def f(x, z):
            d = np.clip((np.hypot(x, z) - z0) / (z0 * 0.8), 0, 1)
            n = 1 - np.abs(2 * T.bruit(x * l + 60, z * l + 60, 6, graine) - 1)
            return h * d * np.maximum(n - seuil, 0) ** 1.15 * 1.7
        return f


def vallon(D, a=1.2, e=0.02, plat=8, graine=2):
    return lambda x, z: a * (T.bruit(x * e + 50, z * e + 50, 4, graine) - 0.5) * 2 * np.clip((np.hypot(x, z) - plat) / 40, 0, 1)


SCENES = {}


def scene(f):
    SCENES[f.__name__] = f
    return f


AUBE = dict(couleur_soleil=(10, 6.4, 3.4), srayon=0.03)


@scene
def phalange():
    """Dans les rangs, à l'aube, avant la première bataille."""
    D = Decor(3); m = D.montagnes(170, 55); v = vallon(D, 0.8)
    D.alt = lambda x, z: v(x, z) + m(x, z)
    D.sol("alpine_grass_a.png", "desert_dirt_rough_2.dds", taille=900, seuil=0.44)
    P = D.pool("units/spartans/infantry_spearman_e.xml", 9, ["idle"]) + D.pool("units/athenians/infantry_spearman_e.xml", 5, ["idle"], ROUGE)
    D.rangs(P, 0.35, 2.7, 30, 5, 0.92, 1.3)
    A = D.pool("units/thebans/infantry_spearman_c.xml", 6, ["idle"], BLEU)
    D.rangs(A, 5, 120, 130, 6, 1.0, 1.6, np.pi, 0.15)
    D.semer([T.herbe(D.S, D.h, 0.28) for _ in range(4)], 26000, 1.0, 60, 0.8)
    D.semer([D.S.objet(M.assembler("flora/trees/olive.xml", D.h))], 60, 70, 190, 0.75, (0.35, 0.5), si=lambda x, z, y: abs(z - 150) > 14)
    s = (0.42, 0.2, 1)
    return D, dict(oeil=(0, 1.68, 0.2), vers=(1.6, 1.78, 10), champ=56, soleil=s, ciel=T.ciel(s, (0.16, 0.28, 0.52), (0.62, 0.5, 0.46), (1.3, 0.72, 0.34), 0.62, graine=4), brume=0.0022, brume_h=22, brume_c=(0.3, 0.27, 0.3), poussiere=0.006, pous_h=1.6, ouverture=0.012, mise=6, **AUBE), dict(expo=0.95)


@scene
def marathon():
    """La mer, les navires, et une ligne qui attend au bord de la plage."""
    D = Decor(5)
    D.alt = lambda x, z: np.where(z < 95, (95 - np.maximum(z, 0)) * 0.085, -(z - 95) * 0.045) + 0.5 * (T.bruit(x * 0.03 + 9, z * 0.03 + 9, 4) - 0.5) + D.montagnes(330, 80, 0.003, 4)(x - 500, z * 0.4) * (x < -120)
    D.sol("medit_dirt_c.dds" if False else "desert_grass_a.dds", "desert_dirt_rough.dds", taille=1100, seuil=0.46)
    D.eau(-1.2, (0.05, 0.13, 0.17), (0.35, 0.014))
    P = D.pool("units/athenians/infantry_spearman_e.xml", 12, ["idle", "walk"], ROUGE)
    D.rangs(P, -8.4, 3.1, 14, 3, 1.0, 1.4); D.rangs(P, 9.4, 3.6, 14, 3, 1.0, 1.4); D.rangs(P, 0.6, 9.5, 9, 2, 1.0, 1.4)
    E = D.pool("units/persians/infantry_spearman_e.xml", 6, ["idle"], BLEU) + D.pool("units/persians/infantry_archer_e.xml", 6, ["idle"], BLEU)
    for i in range(-5, 6):
        D.rangs(E, i * 19, 82 + D.h.uniform(-2, 2), 17, 7, 1.0, 1.4, np.pi, 0.2)
    N = [D.S.objet(M.assembler("structures/persians/trireme.xml", D.h, camp=c)) for c in (BLEU, POURPRE, BLEU)]
    for i in range(-9, 10):
        D.S.poser(D.h.choice(N), (i * 23 + D.h.uniform(-5, 5), -0.9, 118 + D.h.uniform(0, 14) + (abs(i) % 2) * 24), np.pi + D.h.choice([-1, 1]) * D.h.uniform(0.5, 1.0), 0.62)
    D.semer([T.herbe(D.S, D.h, 0.26, vert=((0.3, 0.28, 0.1), (0.74, 0.66, 0.36))) for _ in range(4)], 15000, 1.0, 55, 0.85)
    s = (-0.75, 0.42, 1)
    return D, dict(oeil=(0.3, 9.9, -0.2), vers=(-0.8, 9.0, 10), champ=56, soleil=s, couleur_soleil=(9, 7.4, 5.2), ciel=T.ciel(s, (0.12, 0.3, 0.62), (0.62, 0.68, 0.74), (0.9, 0.65, 0.4), 0.5, graine=8), brume=0.0011, brume_h=30, brume_c=(0.36, 0.42, 0.5), poussiere=0.0, pous_h=2, ouverture=0.01, mise=9), dict(expo=0.9)


@scene
def defile():
    """Les Thermopyles : la falaise, la mer, et un mur de boucliers entre les deux."""
    D = Decor(7)
    D.alt = lambda x, z: np.maximum(0, -(x + 11) * 0.02) + np.where(x < -13, np.minimum((-(x + 13)) * 2.6, 60 + 30 * T.bruit(x * 0.03 + 5, z * 0.03 + 5, 5)) * (0.7 + 0.6 * T.bruit(x * 0.07 + 30, z * 0.05 + 30, 5, 3)), 0) - np.where(x > 9, np.minimum((x - 9) * 0.3, 6), 0) + D.montagnes(260, 90, 0.004, 6)(x + 200, z) * (x < 60)
    D.sol("desert_dirt_rocks_2.dds", "medit_cliff_a.dds" if False else "desert_cliff_2.dds", taille=1000, seuil=0.55, echelles=(0.25, 0.09))
    D.eau(-1.6, (0.04, 0.11, 0.15), (0.3, 0.016))
    P = D.pool("units/spartans/infantry_spearman_e.xml", 12, ["attack_melee:0.1", "idle", "attack_melee:0.2"], ROUGE)
    D.rangs(P, -1.5, 3.6, 22, 5, 0.92, 1.25)
    E = D.pool("units/persians/infantry_spearman_e.xml", 10, ["walk", "run"], BLEU)
    D.rangs(E, -1.5, 15, 21, 70, 1.0, 1.35, np.pi, 0.3)
    D.semer([D.S.objet(M.assembler("flora/bushes/medit_scrub_01.xml", D.h))], 140, 8, 130, 0.9, (0.25, 0.5), si=lambda x, z, y: x < -13)
    s = (0.85, 0.5, 0.8)
    return D, dict(oeil=(2.4, 3.5, -0.4), vers=(1.5, 3.05, 10), champ=62, soleil=s, couleur_soleil=(9, 7.6, 5.6), ciel=T.ciel(s, (0.12, 0.27, 0.55), (0.6, 0.62, 0.66), (0.9, 0.7, 0.5), 0.55, graine=12), brume=0.003, brume_h=26, brume_c=(0.42, 0.42, 0.45), poussiere=0.006, pous_h=2.4, ouverture=0.01, mise=8), dict(expo=0.85)


@scene
def piques():
    """Gaugamèles : une forêt de sarisses dans la poussière."""
    D = Decor(11); v = vallon(D, 0.5); m = D.montagnes(380, 50, 0.003)
    D.alt = lambda x, z: v(x, z) + m(x, z)
    D.sol("desert_dirt_rough.dds", "desert_dirt_cracks.dds", taille=1100, seuil=0.5)
    P = D.pool("units/macedonians/infantry_pikeman_e.xml", 12, ["idle", "walk"], ROUGE)
    D.rangs(P, 0.45, 2.6, 34, 8, 0.9, 1.05, 0, 0.07)
    C = D.pool("units/macedonians/cavalry_spearman_e_m.xml", 6, ["run", "walk"], ROUGE)
    D.rangs(C, 34, 32, 12, 5, 1.8, 3.6, 0.15, 0.5)
    E = D.pool("units/persians/infantry_spearman_e.xml", 5, ["idle"], BLEU) + D.pool("units/persians/cavalry_archer_e_m.xml", 3, ["idle"], BLEU)
    D.rangs(E, 0, 175, 190, 6, 1.1, 2.0, np.pi, 0.4)
    s = (-0.5, 0.26, 1)
    return D, dict(oeil=(0, 1.72, 0), vers=(0.8, 2.35, 10), champ=60, soleil=s, couleur_soleil=(10, 7, 4), srayon=0.03, ciel=T.ciel(s, (0.24, 0.34, 0.5), (0.8, 0.64, 0.46), (1.3, 0.85, 0.42), 0.35, graine=2), brume=0.0034, brume_h=20, brume_c=(0.5, 0.4, 0.29), poussiere=0.026, pous_h=3.2, ouverture=0.012, mise=5), dict(expo=0.9)


@scene
def legion():
    """Cannes ou Zama : les scutums au soleil de midi."""
    D = Decor(13); v = vallon(D, 0.7); m = D.montagnes(300, 40, 0.004, 3)
    D.alt = lambda x, z: v(x, z) + m(x, z)
    D.sol("desert_grass_a_sand.dds", "desert_dirt_rough_2.dds", taille=1000, seuil=0.45)
    P = D.pool("units/romans/infantry_swordsman_e.xml", 12, ["idle"], ROUGE) + D.pool("units/romans/infantry_spearman_e.xml", 4, ["idle"], ROUGE)
    D.rangs(P, -0.35, 2.7, 13, 4, 1.05, 1.5)
    D.rangs(P, 19, 9, 14, 6, 1.05, 1.5); D.rangs(P, -19, 9, 14, 6, 1.05, 1.5); D.rangs(P, 1, 24, 18, 6, 1.05, 1.5)
    D.rangs(P, 40, 24, 18, 6, 1.05, 1.5); D.rangs(P, -38, 24, 18, 6, 1.05, 1.5)
    E = D.pool("units/carthaginians/infantry_spearman_e.xml", 6, ["idle"], BLEU) + D.pool("units/gauls/infantry_swordsman_e.xml", 5, ["idle"], BLEU)
    D.rangs(E, 0, 135, 150, 6, 1.1, 1.7, np.pi, 0.3)
    D.semer([T.herbe(D.S, D.h, 0.22, vert=((0.36, 0.3, 0.12), (0.82, 0.7, 0.38))) for _ in range(4)], 16000, 1.0, 50, 0.85)
    s = (0.9, 0.75, 0.5)
    return D, dict(oeil=(0.15, 1.74, 0), vers=(-1.2, 1.95, 10), champ=58, soleil=s, couleur_soleil=(9.4, 8.2, 6.4), ciel=T.ciel(s, (0.1, 0.27, 0.6), (0.66, 0.68, 0.7), (0.7, 0.6, 0.45), 0.6, graine=21), brume=0.0022, brume_h=20, brume_c=(0.5, 0.46, 0.38), poussiere=0.012, pous_h=2.5, ouverture=0.01, mise=6), dict(expo=0.82)


@scene
def elephants():
    """La charge des éléphants, vue par un vélite."""
    D = Decor(17); v = vallon(D, 0.5)
    D.alt = lambda x, z: v(x, z) + D.montagnes(260, 45, 0.004, 8)(x, z)
    D.sol("desert_dirt_rough_2.dds", "desert_grass_a_sand.dds", taille=900, seuil=0.5)
    P = D.pool("units/romans/infantry_javelinist_e.xml", 6, ["attack_ranged:0.25", "idle", "run:0.3", "attack_ranged:0.4"], ROUGE)
    for x, z, a in [(-1.5, 3.1, 0.12), (2.1, 3.4, -0.2), (-4.4, 5.2, 0.3), (5.3, 5.4, -0.3), (0.3, 7.0, 0.05), (8.6, 7.4, -0.3), (-8, 7.6, 0.4)]:
        D.un(D.h.choice(P), x, z, a)
    B = D.pool("units/carthaginians/elephantry_c_m.xml", 5, ["run", "walk"], BLEU)
    for x, z in [(-6.2, 17), (3.4, 15), (12.4, 21), (-15.5, 25), (22, 29), (-2, 30), (-27, 34), (34, 38), (9, 38), (-14, 42)]:
        D.un(D.h.choice(B), x, z, np.pi + D.h.uniform(-0.3, 0.3), K * 1.05)
    E = D.pool("units/carthaginians/infantry_spearman_e.xml", 6, ["run", "walk"], BLEU)
    D.rangs(E, 0, 62, 90, 6, 1.2, 1.7, np.pi, 0.4)
    D.semer([T.herbe(D.S, D.h, 0.22, vert=((0.36, 0.3, 0.12), (0.8, 0.68, 0.38))) for _ in range(4)], 9000, 1.0, 45, 0.85)
    s = (-0.55, 0.34, 1)
    return D, dict(oeil=(0, 1.5, 0), vers=(0.5, 2.1, 10), champ=60, soleil=s, couleur_soleil=(10, 7.4, 4.6), srayon=0.03, ciel=T.ciel(s, (0.2, 0.32, 0.52), (0.76, 0.62, 0.46), (1.2, 0.8, 0.42), 0.5, graine=30), brume=0.003, brume_h=20, brume_c=(0.5, 0.4, 0.28), poussiere=0.05, pous_h=2.6, ouverture=0.016, mise=13), dict(expo=0.92)


@scene
def brouillard():
    """Trasimène : des silhouettes au-dessus du chemin, dans la brume du lac."""
    D = Decor(19)
    D.alt = lambda x, z: np.where(x > 7, (x - 7) * 0.42 * (0.8 + 0.5 * T.bruit(x * 0.05 + 4, z * 0.05 + 4, 4)), 0) - np.where(x < -7, np.minimum((-7 - x) * 0.12, 1.2), 0)
    D.sol("alpine_grass_b.png", "alpine_dirt.dds", taille=600, seuil=0.45)
    D.eau(-0.75, (0.12, 0.16, 0.17), (0.4, 0.004), 0.2)
    P = D.pool("units/romans/infantry_swordsman_e.xml", 10, ["walk"], ROUGE)
    D.rangs(P, -0.9, 3.0, 4, 26, 1.15, 1.9, 0, 0.25, 0.2)
    E = D.pool("units/gauls/infantry_swordsman_e.xml", 6, ["idle", "attack_melee:0.2"], BLEU) + D.pool("units/carthaginians/infantry_spearman_e.xml", 4, ["idle"], BLEU)
    for i in range(70):
        x, z = 13.5 + D.h.uniform(0, 5), 11 + i * 0.8
        D.un(D.h.choice(E), x, z, -np.pi / 2 + D.h.uniform(-0.4, 0.4))
    A = [D.S.objet(M.assembler(a, D.h)) for a in ("flora/trees/oak_new.xml", "flora/trees/poplar.xml", "flora/trees/pine_black.xml")]
    D.semer(A, 60, 14, 110, 0.9, (0.4, 0.62), si=lambda x, z, y: x > 14)
    D.semer([T.herbe(D.S, D.h, 0.3, vert=((0.17, 0.22, 0.1), (0.5, 0.52, 0.32))) for _ in range(4)], 22000, 1.0, 45, 0.9, si=lambda x, z, y: y > -0.6)
    s = (-0.4, 0.3, 1)
    return D, dict(oeil=(0.2, 1.72, 0), vers=(3.0, 2.5, 10), champ=60, soleil=s, couleur_soleil=(4.4, 4.0, 3.5), srayon=0.12, ciel=T.ciel(s, (0.5, 0.55, 0.6), (0.62, 0.64, 0.66), (0.35, 0.32, 0.28), 0), brume=0.019, brume_h=8, brume_c=(0.42, 0.44, 0.46), phase=0.5, ouverture=0.01, mise=6), dict(expo=0.95, sature=0.85, contraste=1.15)


@scene
def gaule():
    """La lisière : les Gaulois, les carnyx, la forêt."""
    D = Decor(23); v = vallon(D, 1.0)
    D.alt = lambda x, z: v(x, z) + np.where(z > 40, (z - 40) * 0.1, 0) * (0.6 + 0.8 * T.bruit(x * 0.02 + 8, z * 0.02 + 8, 4))
    D.sol("alpine_grass_d.png", "alpine_forrestfloor.dds", taille=700, seuil=0.42)
    G = D.pool("units/gauls/infantry_swordsman_e.xml", 9, ["idle", "walk"], VERT) + D.pool("units/gauls/infantry_spearman_e.xml", 7, ["idle"], OCRE)
    D.rangs(G, 0.6, 2.9, 22, 5, 1.12, 1.5, 0, 0.35, 0.35)
    C = D.pool("units/gauls/infantry_carnyx_c.xml", 3, ["idle"], VERT)
    for x, z in [(-2.4, 3.9), (3.2, 4.3), (-7.4, 6.4), (8.4, 6.2)]:
        D.un(D.h.choice(C), x, z, D.h.uniform(-0.2, 0.2), K * 1.03)
    R = D.pool("units/romans/infantry_swordsman_e.xml", 6, ["idle"], ROUGE)
    for i in range(-3, 4):
        D.rangs(R, i * 17, 88, 13, 6, 1.05, 1.5, np.pi, 0.1)
    A = [D.S.objet(M.assembler(a, D.h)) for a in ("flora/trees/oak_new.xml", "flora/trees/oak_large.xml", "flora/trees/european_beech.xml", "flora/trees/oak_new.xml")]
    for i in range(26):
        c = D.h.choice([-1, 1]); D.un(D.h.choice(A), c * D.h.uniform(13, 46), D.h.uniform(9, 74), D.h.uniform(0, 6), D.h.uniform(0.42, 0.62))
    D.semer(A, 170, 116, 240, 0.9, (0.45, 0.7))
    D.semer([T.herbe(D.S, D.h, 0.36, vert=((0.13, 0.2, 0.06), (0.42, 0.52, 0.2))) for _ in range(4)], 26000, 1.0, 50, 0.85)
    s = (-0.8, 0.45, 0.7)
    return D, dict(oeil=(0, 1.75, 0), vers=(0.4, 2.35, 10), champ=60, soleil=s, couleur_soleil=(6.4, 5.8, 4.6), srayon=0.05, ciel=T.ciel(s, (0.24, 0.32, 0.44), (0.6, 0.62, 0.64), (0.5, 0.45, 0.35), 0.95, dessus=(1.0, 0.98, 0.95), dessous=(0.34, 0.37, 0.42), graine=33), brume=0.0042, brume_h=18, brume_c=(0.36, 0.39, 0.4), ouverture=0.01, mise=6), dict(expo=0.98, contraste=1.1)


@scene
def rempart():
    """Alésia, le soir : du haut du mur, la plaine se couvre de feux."""
    D = Decor(29); m = D.montagnes(260, 46, 0.005, 5)
    D.alt = lambda x, z: np.where(z < 5.4, 2.6, np.where(z < 8, 2.6 - (z - 5.4) * 2.4, np.where(z < 11, -3.4 + np.abs(z - 9.5) * 1.6 - 0.2, 0))) + np.where(z > 12, 0.5 * (T.bruit(x * 0.03 + 5, z * 0.03 + 5, 4) - 0.5), 0) + m(x, z)
    D.sol("alpine_dirt_grass_50.dds", "alpine_dirt.dds", taille=800, seuil=0.45)
    W = D.S.objet(M.assembler("structures/romans/siege_wall_long.xml", D.h, camp=ROUGE))
    for i in range(-3, 4):
        D.S.poser(W, (i * 17.6, 0.45, 6.2), 0, 0.43)
    TO = D.S.objet(M.assembler("structures/romans/siege_wall_tower.xml", D.h, camp=ROUGE))
    for x in (-13.5, 21.7, -48):
        D.S.poser(TO, (x, 0.45, 6.4), 0, 0.46)
    P = D.pool("units/romans/infantry_swordsman_e.xml", 8, ["idle"], ROUGE) + D.pool("units/romans/infantry_javelinist_e.xml", 3, ["idle", "attack_ranged:0.2"], ROUGE)
    for x in (-3.1, -1.7, 1.5, 3.0, 4.6, 6.4, 8.8, -6.8, -8.6, 11.5):
        D.un(D.h.choice(P), x, 4.3 + D.h.uniform(-0.25, 0.35), D.h.uniform(-0.4, 0.4))
    E = D.pool("units/gauls/infantry_swordsman_e.xml", 6, ["run", "walk"], VERT) + D.pool("units/gauls/infantry_spearman_e.xml", 4, ["walk"], OCRE)
    for i in range(-5, 6):
        D.rangs(E, i * 24 + D.h.uniform(-4, 4), 62 + D.h.uniform(0, 26), 20, 9, 1.3, 1.9, np.pi, 0.5, 0.4)
    t = D.S.objet(M.assembler("structures/tent_arab.xml", D.h, camp=OCRE))
    for _ in range(90):
        x, z = D.h.uniform(-150, 150), D.h.uniform(130, 230)
        D.un(t, x, z, D.h.uniform(0, 6), 0.35)
        if D.h.random() < 0.7:
            D.feu(x + 4, z - 3, 1.5, lum=60)
    for x in (-22, 9, 31, -55, 58):
        D.feu(x, 40 + D.h.uniform(-6, 10), 1.6, lum=50)
    D.semer([D.S.objet(M.assembler("flora/trees/oak_new.xml", D.h))], 60, 110, 240, 0.9, (0.4, 0.6))
    s = (0.75, 0.1, 1)
    return D, dict(oeil=(0, 4.55, 1.2), vers=(1.0, 3.5, 12), champ=62, soleil=s, couleur_soleil=(6.2, 2.9, 1.2), srayon=0.05, ciel=T.ciel(s, (0.07, 0.1, 0.24), (0.42, 0.26, 0.24), (1.3, 0.5, 0.2), 0.75, dessus=(0.75, 0.42, 0.32), dessous=(0.16, 0.15, 0.22), graine=17), brume=0.0036, brume_h=16, brume_c=(0.16, 0.12, 0.14), ouverture=0.008, mise=9), dict(expo=1.35)


@scene
def siege():
    """Avaricum : les tours roulantes avancent sous la pluie."""
    D = Decor(31); v = vallon(D, 0.6, 0.03)
    D.alt = v
    D.sol("alpine_dirt.dds", "alpine_dirt_grass_50.dds", taille=700, seuil=0.55)
    W = D.S.objet(M.assembler("structures/gauls/wall_long.xml", D.h, camp=VERT))
    for i in range(-7, 8):
        D.S.poser(W, (i * 24.5, 3.2, 74), np.pi, 0.66)
    TW = D.S.objet(M.assembler("structures/gauls/wall_tower.xml", D.h, camp=VERT))
    for i in (-5, -2, 1, 4):
        D.S.poser(TW, (i * 24.5 + 12, 3.2, 74), np.pi, 0.72)
    F = D.S.objet(M.assembler("structures/gauls/fortress.xml", D.h, camp=VERT))
    D.S.poser(F, (30, 6, 104), np.pi, 0.75)
    H = [D.S.objet(M.assembler(a, D.h, camp=VERT)) for a in ("structures/gauls/house.xml", "structures/celts/longhouse.xml")]
    for i in range(18):
        D.S.poser(D.h.choice(H), (D.h.uniform(-90, 90), 7, D.h.uniform(92, 130)), D.h.uniform(0, 6), 0.6)
    TR = D.S.objet(M.assembler("structures/hellenes/siege_tower.xml", D.h, camp=ROUGE))
    D.un(TR, 8.6, 30, 0.06, 0.62); D.un(TR, -21, 38, -0.04, 0.62)
    C = D.S.objet(M.assembler("units/romans/siege_ballista.xml", D.h, camp=ROUGE)); D.un(C, -7.6, 15.5, 0.05, 0.44); D.un(C, 25, 20, -0.1, 0.44)
    R = D.S.objet(M.assembler("units/romans/siege_ram.xml", D.h, camp=ROUGE)); D.un(R, -3, 42, 0, 0.55)
    P = D.pool("units/romans/infantry_swordsman_e.xml", 12, ["idle", "walk"], ROUGE)
    D.rangs(P, 1.9, 3.1, 8, 3, 1.1, 1.5); D.rangs(P, 11, 20, 12, 4, 1.05, 1.5); D.rangs(P, -21, 24, 12, 6, 1.05, 1.5); D.rangs(P, 0, 48, 20, 4, 1.05, 1.5); D.rangs(P, 34, 34, 14, 5, 1.05, 1.5)
    D.semer([T.herbe(D.S, D.h, 0.2, vert=((0.16, 0.18, 0.08), (0.42, 0.44, 0.24))) for _ in range(3)], 7000, 1.0, 40, 0.85)
    for x, z in [(-34, 62), (17, 69)]:
        D.feu(x, z, 3.2, lum=40)
    s = (-0.6, 0.6, 0.5)
    return D, dict(oeil=(-0.4, 1.74, 0), vers=(0.4, 3.5, 11), champ=62, soleil=s, couleur_soleil=(2.6, 2.7, 2.8), srayon=0.2, ciel=T.ciel(s, (0.18, 0.21, 0.26), (0.5, 0.52, 0.54), (0.12, 0.12, 0.12), 1.0, dessus=(0.62, 0.64, 0.68), dessous=(0.17, 0.19, 0.23), graine=41), brume=0.0075, brume_h=26, brume_c=(0.29, 0.31, 0.33), ouverture=0.01, mise=8), dict(expo=1.25, sature=0.86, contraste=1.14)


@scene
def camp():
    """La nuit, avant. Des feux, des tentes, et personne qui dort."""
    D = Decor(37); v = vallon(D, 0.5)
    D.alt = lambda x, z: v(x, z) + D.montagnes(150, 40, 0.007, 3)(x, z)
    D.sol("alpine_dirt_grass_50.dds", "alpine_dirt.dds", taille=500, seuil=0.45)
    t = [D.S.objet(M.assembler(a, D.h, camp=ROUGE)) for a in ("structures/tent_greek.xml", "structures/tent_arab.xml", "structures/tent_greek.xml")]
    for r in range(8):
        for f in range(-6, 7):
            if abs(f) < 1 or (r == 0 and abs(f) < 2):
                continue
            D.un(t[(r + f) % 3], f * 7.2 + (1.6 if f > 0 else -1.6) + D.h.uniform(-0.7, 0.7), 10 + r * 8.5 + D.h.uniform(-0.8, 0.8), (np.pi / 2 if f > 0 else -np.pi / 2) + D.h.uniform(-0.2, 0.2) + np.pi, 0.42)
    fc = D.S.objet(M.assembler("props/structures/ptolemies/settlement_campfire.xml", D.h))
    P = D.pool("units/romans/infantry_swordsman_e.xml", 7, ["idle"], ROUGE, sauf=("shield", "shield_arm")) + D.pool("units/romans/infantry_spearman_e.xml", 3, ["idle"], ROUGE)
    D.un(fc, 1.6, 7.0, 0.4, 0.42); D.feu(1.6, 7.0, 0.95, lum=70)
    for a in (0.3, 1.5, 2.5, 3.7, 4.6, 5.5):
        D.un(D.h.choice(P), 1.6 + 1.9 * np.sin(a), 7.0 + 1.9 * np.cos(a), a + np.pi)
    for z in (19, 30, 42, 55, 68):
        for x in (-2.5, 2.8):
            D.feu(x + D.h.uniform(-0.6, 0.6), z, 0.9, lum=70)
            for _ in range(3):
                a = D.h.uniform(0, 6.28); D.un(D.h.choice(P), x + 1.7 * np.sin(a), z + 1.7 * np.cos(a), a + np.pi)
    for f in range(-5, 6):
        for r in range(1, 7):
            if D.h.random() < 0.35:
                D.feu(f * 7.2 + 3.6, 14 + r * 8.5, 0.8, lum=60)
    s = (-0.5, 0.55, 1)
    c = T.ciel(s, (0.012, 0.02, 0.05), (0.035, 0.045, 0.08), (0.05, 0.06, 0.09), 0.5, dessus=(0.09, 0.1, 0.14), dessous=(0.012, 0.015, 0.03), graine=5)
    r = np.random.default_rng(4); ys, xs = r.integers(0, 480, 2600), r.integers(0, 2048, 2600); c[ys, xs] += (r.random(2600) ** 5 * 3 + 0.12)[:, None] * np.array([1, 0.96, 0.88])
    return D, dict(oeil=(-0.6, 1.7, 0.4), vers=(0.8, 1.9, 9), champ=62, soleil=s, couleur_soleil=(0.34, 0.4, 0.56), srayon=0.02, ciel=c, brume=0.004, brume_h=9, brume_c=(0.05, 0.045, 0.055), ouverture=0.008, mise=7, rebonds=3), dict(expo=1.9, contraste=1.05, teinte_ombre=(0.93, 0.98, 1.1))


@scene
def alpes():
    """Une colonne dans la neige. Un éléphant glisse, on ne le voit pas tomber."""
    D = Decor(41)
    chemin = lambda z: 6 * np.sin(z * 0.045)
    D.alt = lambda x, z: np.where(x > chemin(z) + 3.2, np.minimum((x - chemin(z) - 3.2) * 1.25, 90), 0) * (0.6 + 0.8 * T.bruit(x * 0.05 + 3, z * 0.05 + 3, 6, 6)) - np.where(x < chemin(z) - 3.2, np.minimum((chemin(z) - 3.2 - x) * 1.4, 70), 0) * (0.7 + 0.6 * T.bruit(x * 0.06 + 13, z * 0.06 + 13, 5, 7)) + z * 0.055 + D.montagnes(150, 260, 0.0045, 14, 0.36)(x, z)
    D.sol("alpine_snow_a.dds", "alpine_cliff_snow.dds", taille=900, pas=3.5, seuil=0.62, echelles=(0.12, 0.05))
    P = D.pool("units/carthaginians/infantry_spearman_e.xml", 6, ["walk"], OCRE) + D.pool("units/iberians/infantry_swordsman_e.xml", 4, ["walk"], ROUGE) + D.pool("units/gauls/infantry_spearman_e.xml", 4, ["walk"], VERT)
    B = D.pool("units/carthaginians/elephantry_c_m.xml", 3, ["walk"], OCRE)
    C = D.pool("units/carthaginians/cavalry_javelinist_e_m.xml", 3, ["walk"], OCRE)
    for i in range(110):
        z = 2.7 + i * 1.05
        for k in range(2 if i > 1 else 1):
            if (z % 26) < 6 and z > 9:
                continue
            D.un(D.h.choice(P if D.h.random() < 0.9 else C), float(chemin(z)) + (k - 0.5) * 1.5 + D.h.uniform(-0.3, 0.3) + (0.8 if i < 2 else 0), z, float(np.arctan(6 * 0.045 * np.cos(z * 0.045))) + D.h.uniform(-0.15, 0.15))
    for z in (11, 38, 65, 92):
        D.un(D.h.choice(B), float(chemin(z)), z, 0.2)
    D.semer([D.S.objet(M.assembler("flora/trees/fir_tree_winter.xml", D.h)), D.S.objet(M.assembler("flora/trees/pine_w.xml", D.h))], 90, 12, 160, 0.9, (0.3, 0.55), si=lambda x, z, y: abs(x - chemin(z)) > 7)
    s = (-0.7, 0.42, 0.8)
    return D, dict(oeil=(-0.4, 1.72, 0), vers=(0.9, 2.9, 10), champ=62, soleil=s, couleur_soleil=(6.6, 6.0, 5.2), srayon=0.06, ciel=T.ciel(s, (0.2, 0.3, 0.46), (0.68, 0.72, 0.78), (0.4, 0.36, 0.3), 0.75, dessus=(1.1, 1.1, 1.12), dessous=(0.42, 0.47, 0.56), graine=51), brume=0.0045, brume_h=60, brume_c=(0.5, 0.55, 0.62), poussiere=0.01, pous_h=8, ouverture=0.01, mise=7), dict(expo=0.8, sature=0.9)


@scene
def riviere():
    """Le Granique, à cheval, de l'eau jusqu'au poitrail."""
    D = Decor(43)
    D.alt = lambda x, z: np.where(z < 24, -1.25, np.minimum((z - 24) * 0.42, 3.4) - 1.25) * 1.0 + np.where(z > 24, 0.5 * T.bruit(x * 0.06 + 3, z * 0.06 + 3, 4), 0) + D.montagnes(200, 55, 0.004, 21)(x, z)
    D.sol("alpine_grass_a.png", "alpine_dirt.dds", taille=700, seuil=0.45)
    D.eau(-0.45, (0.09, 0.13, 0.11), (0.28, 0.004), 0.12)
    P = D.pool("units/macedonians/cavalry_spearman_e_m.xml", 8, ["walk", "run"], ROUGE)
    for x, z, a in [(-2.3, 4.6, 0.1), (1.9, 5.0, -0.08), (5.6, 6.6, -0.1), (-6.4, 7.2, 0.12), (0, 9.8, 0), (-3.6, 12, 0.1), (4.2, 12.6, 0), (9.6, 10.6, -0.1), (-10.4, 12, 0.1), (1.2, 17, 0), (-6.6, 18, 0), (7.6, 19, 0), (13.4, 17, 0), (-14.5, 19, 0)]:
        D.un(D.h.choice(P), x, z, a)
    E = D.pool("units/persians/cavalry_axeman_e_m.xml", 4, ["idle", "walk"], BLEU) + D.pool("units/persians/cavalry_archer_e_m.xml", 4, ["idle"], BLEU)
    D.rangs(E, 0, 33, 34, 4, 2.0, 3.6, np.pi, 0.5, 0.3)
    A = [D.S.objet(M.assembler(a, D.h)) for a in ("flora/trees/poplar.xml", "flora/trees/olive.xml", "flora/trees/oak_new.xml")]
    D.semer(A, 70, 52, 170, 0.9, (0.38, 0.6))
    D.semer([T.herbe(D.S, D.h, 0.7, vert=((0.14, 0.2, 0.07), (0.5, 0.54, 0.26))) for _ in range(3)], 9000, 23, 60, 0.95, puissance=1.2)
    s = (0.7, 0.22, 1)
    return D, dict(oeil=(0, 2.15, 0), vers=(0.4, 2.15, 10), champ=60, soleil=s, couleur_soleil=(9.6, 6.6, 3.8), srayon=0.03, ciel=T.ciel(s, (0.14, 0.27, 0.5), (0.68, 0.56, 0.46), (1.2, 0.72, 0.36), 0.6, graine=61), brume=0.0026, brume_h=16, brume_c=(0.36, 0.33, 0.3), poussiere=0.006, pous_h=2, ouverture=0.014, mise=8), dict(expo=0.95)


@scene
def apres():
    """Après. Le soleil descend quand même."""
    D = Decor(47); v = vallon(D, 0.6)
    D.alt = lambda x, z: v(x, z) + D.montagnes(220, 45, 0.004, 17)(x, z)
    D.sol("desert_dirt_rough_2.dds", "alpine_dirt.dds", taille=800, seuil=0.5)
    MO = []
    for a, c in (("units/romans/infantry_swordsman_e.xml", ROUGE), ("units/carthaginians/infantry_spearman_e.xml", BLEU), ("units/gauls/infantry_swordsman_e.xml", BLEU), ("units/romans/infantry_spearman_e.xml", ROUGE)):
        MO += D.pool(a, 4, ["death:0.99"], c, anim=["biped/infantry/death_a.dae", "biped/infantry/death_b.dae"])
    CH = [D.S.objet(M.assembler(a, D.h)) for a in ("props/units/shields/scutum_rome_isw_06.xml", "props/units/shields/scutum_rome_isw_11.xml")]
    r = random.Random(5)
    for _ in range(950):
        d, a = 7.5 + 95 * r.random() ** 1.4, r.uniform(-0.8, 0.8)
        D.un(r.choice(MO), d * np.sin(a), d * np.cos(a), r.uniform(0, 6.28))
    for _ in range(130):
        d, a = 3.2 + 60 * r.random() ** 1.5, r.uniform(-0.8, 0.8)
        x, z = d * np.sin(a), d * np.cos(a)
        D.S.poser(r.choice(CH), (x, float(D.y(x, z)) + 0.1, z), r.uniform(0, 6), K, (0.8, 0.8, 0.8), incline=np.pi / 2 - 0.12 + r.uniform(-0.15, 0.15))
    SP = [D.S.objet(M.assembler(a, D.h)) for a in ("props/units/weapons/spear_hoplite.xml",)]
    for _ in range(240):
        d, a = 4 + 70 * r.random() ** 1.4, r.uniform(-0.8, 0.8)
        x, z = d * np.sin(a), d * np.cos(a)
        D.S.poser(SP[0], (x, float(D.y(x, z)) + 0.7, z), r.uniform(0, 6), K, (0.8, 0.8, 0.8), incline=r.uniform(-0.45, 0.45) + np.pi / 2 * 0, roulis=r.uniform(-0.4, 0.4))
    S1 = D.pool("units/romans/infantry_swordsman_e.xml", 2, ["idle"], ROUGE)
    D.un(S1[0], 3.4, 15, 2.6); D.un(S1[1], -9, 34, 1.2)
    D.semer([T.herbe(D.S, D.h, 0.24, vert=((0.28, 0.23, 0.1), (0.62, 0.52, 0.3))) for _ in range(3)], 14000, 1.0, 45, 0.85)
    for x, z in [(-26, 80), (18, 110), (44, 95)]:
        D.feu(x, z, 2.4, lum=40)
    s = (0.2, 0.085, 1)
    return D, dict(oeil=(0, 1.72, 0), vers=(0.4, 1.35, 10), champ=60, soleil=s, couleur_soleil=(9.5, 4.0, 1.5), srayon=0.04, ciel=T.ciel(s, (0.13, 0.15, 0.3), (0.62, 0.34, 0.24), (1.7, 0.62, 0.2), 0.7, dessus=(1.0, 0.5, 0.32), dessous=(0.24, 0.17, 0.2), graine=71), brume=0.0036, brume_h=14, brume_c=(0.3, 0.18, 0.13), poussiere=0.012, pous_h=2, ouverture=0.012, mise=8), dict(expo=1.05)


@scene
def exil():
    """Très loin à l'est. Deux cavaliers, et plus rien à conquérir."""
    D = Decor(53)
    D.alt = lambda x, z: 2.6 * (T.bruit(x * 0.012 + 5, z * 0.012 + 5, 5, 4) - 0.5) * np.clip(np.hypot(x, z) / 60, 0, 1) + D.montagnes(240, 230, 0.0036, 27, 0.4)(x, z)
    D.sol("desert_grass_a_sand.dds", "desert_dirt_rough.dds", taille=1200, seuil=0.42)
    A = D.pool("units/macedonians/cavalry_javelinist_a_m.xml", 1, ["walk:0.2"], ROUGE, sauf=("shield", "shield_arm")); B = D.pool("units/macedonians/cavalry_javelinist_a_m.xml", 1, ["walk:0.6"], BLEU, sauf=("shield", "shield_arm"))
    D.un(A[0], -2.6, 13, 0.12); D.un(B[0], 0.5, 12.2, 0.05)
    C = D.pool("units/persians/trader.xml", 3, ["walk"], OCRE) or A
    for i in range(7):
        D.un(D.h.choice(C), 9 + i * 0.7, 46 + i * 6, 0.1)
    D.semer([T.herbe(D.S, D.h, 0.5, vert=((0.42, 0.34, 0.17), (0.95, 0.8, 0.5))) for _ in range(4)], 42000, 1.2, 170, 1.0, puissance=1.35)
    s = (0.28, 0.13, 1)
    return D, dict(oeil=(0, 1.9, 0), vers=(0.7, 2.75, 10), champ=58, soleil=s, couleur_soleil=(10, 6.2, 3.2), srayon=0.03, ciel=T.ciel(s, (0.16, 0.24, 0.45), (0.76, 0.54, 0.44), (1.5, 0.8, 0.36), 0.55, dessus=(1.2, 0.86, 0.68), dessous=(0.46, 0.38, 0.46), graine=81), brume=0.0022, brume_h=26, brume_c=(0.36, 0.28, 0.27), ouverture=0.012, mise=12), dict(expo=0.95)


@scene
def cavaliers():
    """Carrhes : la poussière à l'horizon a une forme."""
    D = Decor(59)
    D.alt = lambda x, z: 1.6 * (T.bruit(x * 0.015 + 5, z * 0.015 + 5, 4, 4) - 0.5) * np.clip(np.hypot(x, z) / 50, 0, 1)
    D.sol("desert_dirt_rough.dds", "desert_dirt_cracks.dds", taille=900, seuil=0.5)
    P = D.pool("units/romans/infantry_swordsman_e.xml", 12, ["idle", "attack_melee:0.1"], ROUGE)
    D.rangs(P, -0.3, 2.5, 26, 2, 0.95, 1.4)
    E = D.pool("units/persians/cavalry_archer_e_m.xml", 10, ["run", "attack_ranged:0.3"], OCRE)
    for i in range(46):
        a = D.h.uniform(-0.75, 0.75); d = D.h.uniform(20, 62)
        D.un(D.h.choice(E), d * np.sin(a), d * np.cos(a), np.pi / 2 * D.h.choice([1, 1, 1, -1]) + D.h.uniform(-0.5, 0.5))
    s = (0.35, 0.5, 1)
    return D, dict(oeil=(0.2, 1.7, 0), vers=(0.5, 2.0, 10), champ=60, soleil=s, couleur_soleil=(10, 8.2, 5.8), srayon=0.03, ciel=T.ciel(s, (0.3, 0.4, 0.55), (0.84, 0.72, 0.54), (0.9, 0.7, 0.42), 0.15, graine=2), brume=0.0036, brume_h=18, brume_c=(0.56, 0.46, 0.33), poussiere=0.045, pous_h=2.6, ouverture=0.012, mise=14), dict(expo=0.8)


@scene
def marche():
    """La colonne : des jours et des jours de dos et de poussière."""
    D = Decor(61)
    ch = lambda z: 10 * np.sin(z * 0.018)
    D.alt = lambda x, z: 3.2 * (T.bruit(x * 0.014 + 5, z * 0.014 + 5, 5, 4) - 0.5) * np.clip(np.abs(x - ch(z)) / 22, 0, 1) + np.clip(np.abs(x - ch(z)) - 26, 0, 90) * 0.26 * T.bruit(x * 0.012 + 3, z * 0.012 + 3, 5, 9) + D.montagnes(210, 90, 0.004, 31)(x, z)
    D.sol("medit_grass_field_dry.dds" if False else "desert_grass_a.dds", "desert_dirt_rough_2.dds", taille=1000, seuil=0.44)
    P = D.pool("units/romans/infantry_swordsman_e.xml", 10, ["walk"], ROUGE) + D.pool("units/romans/infantry_spearman_e.xml", 4, ["walk"], ROUGE)
    for i in range(150):
        z = 3.0 + i * 1.35
        if (z % 34) < 4 and z > 20:
            continue
        for k in range(4):
            D.un(D.h.choice(P), float(ch(z)) + (k - 1.5) * 1.1 + D.h.uniform(-0.15, 0.15) - 0.6, z + D.h.uniform(-0.2, 0.2), float(np.arctan(0.18 * np.cos(z * 0.018))) + D.h.uniform(-0.1, 0.1))
    C = D.pool("units/romans/cavalry_swordsman_c_m.xml", 4, ["walk"], ROUGE)
    for i in range(9):
        z = 9 + i * 13; D.un(D.h.choice(C), float(ch(z)) + 5.4, z, 0.05)
    A = [D.S.objet(M.assembler(a, D.h)) for a in ("flora/trees/mediterranean_cypress.xml", "flora/trees/olive.xml", "flora/trees/pine_maritime.xml")]
    D.semer(A, 90, 16, 190, 0.9, (0.35, 0.55), si=lambda x, z, y: abs(x - ch(z)) > 11)
    D.semer([T.herbe(D.S, D.h, 0.3, vert=((0.3, 0.28, 0.1), (0.78, 0.7, 0.38))) for _ in range(4)], 20000, 1.0, 60, 0.9, si=lambda x, z, y: abs(x - ch(z)) > 3.4)
    s = (0.8, 0.42, 0.9)
    return D, dict(oeil=(-0.4, 1.78, 0), vers=(0.7, 2.2, 10), champ=60, soleil=s, couleur_soleil=(9.4, 7.6, 5.2), srayon=0.03, ciel=T.ciel(s, (0.12, 0.28, 0.58), (0.64, 0.64, 0.66), (0.9, 0.66, 0.4), 0.55, graine=91), brume=0.0022, brume_h=24, brume_c=(0.42, 0.42, 0.44), poussiere=0.012, pous_h=2, ouverture=0.01, mise=7), dict(expo=0.88)


@scene
def port():
    """Un port, au petit matin. Des navires qu'on n'attendait pas."""
    D = Decor(67)
    D.alt = lambda x, z: np.where(z < 13, 0.9 + np.clip(9 - z, 0, 9) * 0.28, np.maximum(-4, 0.9 - (z - 13) * 1.2)) + np.where((x < -34), (-34 - x) * 0.18, 0) * np.clip((z + 40) / 60, 0, 1) + D.montagnes(300, 70, 0.0035, 41)(x, z) * (x < 80)
    D.sol("desert_dirt_rough_2.dds", "desert_grass_a_sand.dds", taille=1100, seuil=0.6)
    D.eau(-0.7, (0.05, 0.11, 0.14), (0.22, 0.004), 0.14)
    N = [D.S.objet(M.assembler(a, D.h, camp=c)) for a, c in (("structures/carthaginians/trireme.xml", BLEU), ("structures/hellenes/trireme.xml", POURPRE), ("structures/carthaginians/merchant_ship.xml", OCRE))]
    for x, z, a, e in [(-9, 34, 1.35, 0.6), (17, 46, 1.75, 0.6), (-30, 62, 1.2, 0.6), (44, 78, 2.0, 0.62), (4, 96, 0.4, 0.62), (-60, 120, 0.6, 0.62), (70, 150, 2.4, 0.62), (22, 170, 0.2, 0.62), (-20, 200, 0.5, 0.62)]:
        D.S.poser(D.h.choice(N), (x, -0.4, z), a, e)
    H = [D.S.objet(M.assembler(a, D.h, camp=c)) for a, c in (("structures/hellenes/house.xml", ROUGE), ("structures/carthaginians/house.xml", OCRE), ("structures/hellenes/storehouse.xml", ROUGE))]
    for i in range(34):
        x = -40 - D.h.uniform(0, 80); D.un(D.h.choice(H), x, 6 + i * 4.2, np.pi / 2 + D.h.uniform(-0.3, 0.3), 0.55)
    P = D.pool("units/carthaginians/infantry_spearman_e.xml", 5, ["idle"], BLEU) + D.pool("units/iberians/infantry_swordsman_e.xml", 3, ["idle", "walk"], ROUGE)
    for x, z, a in [(-1.9, 5.2, 0.1), (-0.8, 5.6, -0.2), (3.4, 6.4, 0.4), (4.5, 6.2, -0.5), (-7, 9.5, 0.3), (-8, 10.2, -0.6), (9, 11, 0.2), (12, 12.6, 0), (-13, 12, 0.8)]:
        D.un(D.h.choice(P), x, z, a)
    s = (0.45, 0.16, 1)
    return D, dict(oeil=(0, 5.4, 0), vers=(0.4, 4.75, 10), champ=58, soleil=s, couleur_soleil=(10, 6.4, 3.4), srayon=0.03, ciel=T.ciel(s, (0.15, 0.26, 0.48), (0.7, 0.55, 0.48), (1.4, 0.8, 0.4), 0.6, dessus=(1.15, 0.85, 0.7), dessous=(0.45, 0.4, 0.48), graine=101), brume=0.0034, brume_h=14, brume_c=(0.38, 0.33, 0.33), ouverture=0.01, mise=7), dict(expo=0.95)


@scene
def ville():
    """Une cité qu'on aperçoit enfin, blanche sur sa colline."""
    D = Decor(71)
    D.alt = lambda x, z: np.where(z > 95, np.minimum((z - 95) * 0.24, 17), 0) * np.clip(1.4 - np.abs(x - 12) / 90, 0, 1) + 1.4 * (T.bruit(x * 0.02 + 5, z * 0.02 + 5, 4, 4) - 0.5) * np.clip(np.hypot(x, z) / 40, 0, 1) + D.montagnes(330, 120, 0.0035, 51)(x, z)
    D.sol("desert_grass_a.dds", "desert_dirt_rough.dds", taille=1200, seuil=0.46)
    W = D.S.objet(M.assembler("structures/hellenes/wall_long.xml", D.h, camp=ROUGE)); TW = D.S.objet(M.assembler("structures/hellenes/wall_tower.xml", D.h, camp=ROUGE)); G = D.S.objet(M.assembler("structures/hellenes/wall_gate.xml", D.h, camp=ROUGE))
    for i in range(-4, 5):
        x = 12 + i * 21.5; D.un(W if i else G, x, 104 + abs(i) * 2.2, np.pi, 0.6); D.un(TW, x + 10.7, 104 + abs(i + 0.5) * 2.2, np.pi, 0.62)
    te = D.S.objet(M.assembler("structures/hellenes/temple.xml", D.h, camp=ROUGE)); D.un(te, 16, 172, np.pi + 0.35, 0.72)
    H = [D.S.objet(M.assembler(a, D.h, camp=ROUGE)) for a in ("structures/hellenes/house.xml", "structures/hellenes/house.xml", "structures/hellenes/market.xml", "structures/hellenes/storehouse.xml", "structures/hellenes/gymnasium.xml")]
    for i in range(110):
        a = D.h.uniform(-70, 94); z = D.h.uniform(116, 200)
        if abs(a - 16) < 17 and 155 < z < 192:
            continue
        D.un(D.h.choice(H), a, z, D.h.uniform(0, 6.28), 0.5)
    P = D.pool("units/carthaginians/infantry_spearman_e.xml", 8, ["walk", "idle"], OCRE) + D.pool("units/macedonians/infantry_pikeman_e.xml", 3, ["walk"], ROUGE)
    D.rangs(P, 3.4, 5, 3, 24, 1.15, 2.1, 0.04, 0.2, 0.15)
    A = [D.S.objet(M.assembler(a, D.h)) for a in ("flora/trees/mediterranean_cypress.xml", "flora/trees/olive.xml", "flora/trees/olive.xml")]
    D.semer(A, 120, 24, 96, 0.9, (0.34, 0.5), si=lambda x, z, y: abs(x - 4 - z * 0.05) > 7); D.semer(A, 40, 200, 300, 0.7, (0.4, 0.6))
    D.semer([T.herbe(D.S, D.h, 0.3, vert=((0.3, 0.28, 0.1), (0.8, 0.7, 0.36))) for _ in range(4)], 20000, 1.0, 60, 0.9)
    s = (-0.8, 0.5, 0.35)
    return D, dict(oeil=(0, 1.8, 0), vers=(1.0, 2.7, 10), champ=52, soleil=s, couleur_soleil=(9.6, 7.8, 5.4), srayon=0.03, ciel=T.ciel(s, (0.1, 0.27, 0.6), (0.62, 0.66, 0.7), (0.7, 0.55, 0.38), 0.55, graine=111), brume=0.0018, brume_h=30, brume_c=(0.42, 0.45, 0.5), poussiere=0.006, pous_h=2, ouverture=0.01, mise=9), dict(expo=0.85)


@scene
def embuscade():
    """La forêt, la pluie, et des cris qu'on n'arrive pas à situer."""
    D = Decor(73); v = vallon(D, 1.4, 0.03)
    D.alt = lambda x, z: v(x, z) + np.clip(np.abs(x) - 5, 0, 40) * 0.2
    D.sol("alpine_forrestfloor.dds", "alpine_grass_d.png", taille=500, seuil=0.5)
    P = D.pool("units/romans/infantry_swordsman_e.xml", 9, ["idle", "attack_melee:0.1", "walk"], ROUGE)
    for x, z, a in [(-1.5, 3.0, 0.7), (0.9, 3.4, -0.6), (-0.4, 5.0, 0.2), (2.4, 5.6, -0.9), (-2.7, 6.6, 1.1), (0.8, 7.6, 0.1), (-1.2, 9.6, 0.4), (2.0, 10.4, -0.5), (0.2, 13, 0), (-2, 15, 0.5), (1.7, 17, -0.4), (0, 20, 0), (-1, 24, 0), (1, 28, 0)]:
        D.un(D.h.choice(P), x, z, a)
    E = D.pool("units/gauls/infantry_swordsman_e.xml", 7, ["run", "attack_melee:0.25", "run"], VERT) + D.pool("units/gauls/infantry_spearman_e.xml", 4, ["run"], OCRE)
    for i in range(44):
        c = D.h.choice([-1, 1]); x = c * D.h.uniform(6, 20); z = D.h.uniform(8, 44)
        D.un(D.h.choice(E), x, z, -c * np.pi / 2 + D.h.uniform(-0.5, 0.5))
    A = [D.S.objet(M.assembler(a, D.h)) for a in ("flora/trees/oak_new.xml", "flora/trees/oak_large.xml", "flora/trees/european_beech.xml", "flora/trees/pine_black.xml")]
    D.semer(A, 130, 9, 75, 1.0, (0.42, 0.7), si=lambda x, z, y: abs(x) > 5.5, puissance=0.8)
    D.semer([T.herbe(D.S, D.h, 0.34, vert=((0.09, 0.14, 0.05), (0.32, 0.4, 0.16))) for _ in range(4)], 18000, 1.0, 40, 0.95)
    s = (-0.3, 0.8, 0.7)
    return D, dict(oeil=(0, 1.72, 0), vers=(0.2, 2.1, 10), champ=64, soleil=s, couleur_soleil=(3.6, 3.7, 3.6), srayon=0.18, ciel=T.ciel(s, (0.24, 0.28, 0.3), (0.5, 0.54, 0.54), (0.16, 0.16, 0.14), 0.9, graine=121), brume=0.016, brume_h=16, brume_c=(0.27, 0.31, 0.3), ouverture=0.012, mise=6), dict(expo=1.35, sature=0.85, contraste=1.16)


def faire(nom, W, spp, dossier="sortie"):
    t = time.time()
    D, cam, dev = SCENES[nom]()
    H = round(W * 9 / 16)
    c, a = D.S.rendre(W, H, spp, **cam)
    np.savez_compressed(f"{dossier}/{nom}-{W}.npz", c=c.astype(np.float16), z=a[..., 7].astype(np.float16))
    r = max(2, round(W / 420))
    T.ecrire(f"{dossier}/{nom}-{W}.png", T.developper(c, peinture=r, **dev))
    print(f"{nom} : {len(D.S.inst)} objets, {time.time() - t:.0f} s", flush=True)


if __name__ == "__main__":
    import os
    os.makedirs("sortie", exist_ok=True)
    for n in (SCENES if sys.argv[1] == "tout" else sys.argv[1].split(",")):
        try:
            faire(n, int(sys.argv[2]), int(sys.argv[3]))
        except Exception as e:
            import traceback
            print("ECHEC", n, e); traceback.print_exc(limit=3)
