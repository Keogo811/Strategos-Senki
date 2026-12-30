"""Prépare une scène pour traceur.c : maillages, instances, sol, herbe, ciel, caméra."""
import ctypes as C
import os
import random

import cv2
import numpy as np

import modeles as M

L = C.CDLL(os.path.join(os.path.dirname(os.path.abspath(__file__)), "libtrace.so"))
F3 = C.c_float * 3


class Tex(C.Structure):
    _fields_ = [("w", C.c_int32), ("h", C.c_int32), ("d", C.c_void_p)]


class Mat(C.Structure):
    _fields_ = [("genre", C.c_int32), ("tex", C.c_int32), ("tex2", C.c_int32), ("decoupe", C.c_int32), ("reflet", C.c_float), ("rugo", C.c_float), ("lum", C.c_float), ("transl", C.c_float), ("a", C.c_float * 4), ("c", C.c_float * 4)]


class Inst(C.Structure):
    _fields_ = [("mesh", C.c_int32), ("m", C.c_float * 12), ("inv", C.c_float * 12), ("teinte", C.c_float * 3)]


class S_(C.Structure):
    _fields_ = [("tri", C.c_void_p), ("att", C.c_void_p), ("bn", C.c_void_p), ("mesh", C.c_void_p), ("inst", C.c_void_p), ("tn", C.c_void_p), ("ti", C.c_void_p), ("tex", C.c_void_p), ("mat", C.c_void_p), ("ciel", C.c_void_p), ("cw", C.c_int32), ("ch", C.c_int32),
                ("soleil", F3), ("sc", F3), ("srayon", C.c_float), ("brume_d", C.c_float), ("brume_h", C.c_float), ("brume_y", C.c_float), ("poussiere", C.c_float), ("pous_h", C.c_float), ("bc", F3), ("phase", C.c_float),
                ("oeil", F3), ("ax", F3), ("ay", F3), ("az", F3), ("fov", C.c_float), ("ouverture", C.c_float), ("mise", C.c_float), ("ortho", C.c_int32), ("ohaut", C.c_float), ("W", C.c_int32), ("H", C.c_int32), ("spp", C.c_int32), ("rebonds", C.c_int32), ("expo", C.c_float), ("lampes", C.c_void_p), ("nl", C.c_int32)]


def bruit(x, y, octaves=5, graine=0):
    """Bruit fractal lisse sur des tableaux."""
    r = np.random.default_rng(graine)
    s, a = 0, 0.5
    for _ in range(octaves):
        T = r.random((256, 256)).astype(np.float32)
        xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
        fx, fy = x - xi, y - yi
        fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
        g = lambda i, j: T[(xi + i) & 255, (yi + j) & 255]
        s = s + a * ((g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy)
        x, y, a = x * 2.03 + 11.3, y * 2.03 + 5.7, a * 0.5
    return s


def ciel(soleil, zenith, horizon, lueur, nuages=0.5, echelle=1.1, dessus=(1.2, 1.15, 1.1), dessous=(0.5, 0.52, 0.6), graine=1, force=1.0, W=2048):
    """Un ciel complet, en coordonnées d'angle. Les nuages sont plus clairs du côté du soleil."""
    H = W // 2
    v, u = np.mgrid[0:H, 0:W].astype(np.float32)
    th, ph = (v + 0.5) / H * np.pi, ((u + 0.5) / W - 0.5) * 2 * np.pi
    d = np.stack([np.sin(th) * np.sin(ph), np.cos(th), np.sin(th) * np.cos(ph)], -1)
    s = np.array(soleil) / np.linalg.norm(soleil)
    c = np.clip(d @ s, -1, 1)
    h = np.clip(d[..., 1], 0, 1)[..., None]
    base = np.array(horizon) * (1 - h**0.45) + np.array(zenith) * h**0.45
    halo = np.exp(-(1 - c) * 9)[..., None] * 0.55 + np.exp(-(1 - c) * 90)[..., None] * 1.6 + np.exp(-(1 - c) * 1.6)[..., None] * 0.18
    base = base + np.array(lueur) * halo * (0.35 + 0.65 * (1 - h) ** 2)
    if nuages > 0:
        y = np.maximum(d[..., 1], 0.0) + 0.07
        X, Z = d[..., 0] / y * echelle, d[..., 2] / y * echelle
        n = lambda dx, dz: bruit(X + dx + 40, (Z + dz) * 1.35 + 40, 7, graine)
        k = n(0, 0)
        sx, sz = s[0], s[2]
        eclaire = np.clip((k - n(sx * 0.35, sz * 0.35)) * 6 + 0.45, 0, 1)[..., None]
        a = np.clip((k - (0.66 - 0.3 * nuages)) * 5.5, 0, 1) * np.clip(d[..., 1] * 14, 0, 1)
        a = (a**1.2)[..., None]
        col = np.array(dessous) * (1 - eclaire) + np.array(dessus) * eclaire + np.array(lueur) * np.exp(-(1 - c) * 5)[..., None] * 0.8
        base = base * (1 - a * 0.93) + col * a * 0.93
    sol = np.clip(-d[..., 1] * 6, 0, 1)[..., None]
    base = base * (1 - sol) + np.array(horizon) * 0.35 * sol
    return (base * force).astype(np.float32)


def normales(p):
    """Normales douces : les sommets au même endroit se partagent l'arrondi, sauf sur une arête vive."""
    f = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0])
    ln = np.linalg.norm(f, axis=1, keepdims=True)
    fn = f / np.maximum(ln, 1e-12)
    cle = np.round(p.reshape(-1, 3) * 500).astype(np.int64)
    _, inv = np.unique(cle, axis=0, return_inverse=True)
    inv = inv.ravel()
    acc = np.zeros((inv.max() + 1, 3))
    np.add.at(acc, inv, np.repeat(f, 3, 0))
    acc /= np.maximum(np.linalg.norm(acc, axis=1, keepdims=True), 1e-12)
    n = acc[inv].reshape(-1, 3, 3)
    dur = (n * fn[:, None]).sum(2) < 0.35
    n[dur] = np.repeat(fn[:, None], 3, 1)[dur]
    return n


class Scene:
    def __init__(self):
        self.pos, self.nor, self.uv, self.mat, self.debuts = [], [], [], [], []
        self.textes, self.idtex, self.mats, self.boites = [], {}, [], []
        self.inst, self.lampes = [], []

    def texture(self, im):
        k = id(im)
        if k not in self.idtex:
            self.idtex[k] = len(self.textes)
            a = np.ascontiguousarray((np.clip(im, 0, 1) * 255).astype(np.uint8))
            if a.shape[2] == 3:
                a = np.ascontiguousarray(np.dstack([a, np.full(a.shape[:2], 255, np.uint8)]))
            self.textes.append((a, im))
        return self.idtex[k]

    def matiere(self, im, genre=0, im2=None, decoupe=False, reflet=0.0, rugo=0.35, lum=0.0, transl=0.0, a=(0, 0, 0, 0), c=(1, 1, 1)):
        self.mats.append(Mat(genre, self.texture(im), self.texture(im2) if im2 is not None else 0, int(decoupe), reflet, rugo, lum, transl, (C.c_float * 4)(*a), (C.c_float * 4)(*c, 0)))
        return len(self.mats) - 1

    def maillage(self, p, uv, mat, n=None):
        """p (n,3,3), uv (n,3,2), mat : un numéro ou un tableau. Rend le numéro du maillage."""
        p = np.asarray(p, np.float32)
        self.pos.append(p.reshape(-1, 9)); self.nor.append((normales(p) if n is None else n).reshape(-1, 9).astype(np.float32)); self.uv.append(np.asarray(uv, np.float32).reshape(-1, 6))
        self.mat.append(np.full(len(p), mat, np.int32) if np.isscalar(mat) else np.asarray(mat, np.int32))
        q = p.reshape(-1, 3)
        self.boites.append((q.min(0), q.max(0)))
        return len(self.pos) - 1

    def objet(self, blocs, reflet=1.0, transl=0.35):
        """Un acteur assemblé par modeles.py devient un seul maillage."""
        blocs = [b for b in blocs if len(b.p)]
        ms = [np.full(len(b.p), self.matiere(b.tex, decoupe=b.decoupe, reflet=min(0.5, b.reflet * reflet), rugo=0.3, transl=transl if b.decoupe else 0), np.int32) for b in blocs]
        return self.maillage(np.concatenate([b.p for b in blocs]), np.concatenate([b.uv for b in blocs]), np.concatenate(ms))

    def poser(self, mesh, pos, angle=0.0, echelle=1.0, teinte=(1, 1, 1), incline=0.0, roulis=0.0):
        m = np.eye(4); m[:3, 3] = pos
        m = m @ M.rot(np.array([0, 1, 0]), angle) @ M.rot(np.array([1, 0, 0]), incline) @ M.rot(np.array([0, 0, 1]), roulis)
        e = np.array(echelle) if np.ndim(echelle) else np.full(3, echelle)
        self.inst.append((mesh, m @ np.diag([*e, 1]), teinte))

    def rendre(self, W, H, spp, oeil, vers, champ=55, soleil=(0.3, 0.3, 1), couleur_soleil=(6, 5, 4), ciel=None, brume=0.0, brume_h=30, brume_y=0, brume_c=(0.5, 0.5, 0.55), poussiere=0.0, pous_h=3, phase=0.65, ouverture=0.0, mise=10, rebonds=2, srayon=0.02, roulis=0.0, ortho=None, haut=(0, 1, 0), lissage=0.5):
        nt = sum(len(p) for p in self.pos)
        tri, att = np.zeros(nt * 9, np.float32), np.zeros(nt * 16, np.float32)
        bn = np.zeros(nt * 2 * 8 + 64, np.float32)
        meshes = np.zeros(len(self.pos), np.int32)
        P = lambda a: a.ctypes.data_as(C.c_void_p)
        adr = lambda a, o: C.c_void_p(a.ctypes.data + o * 4)
        dt = dn = 0
        for i, (p, n, u, m) in enumerate(zip(self.pos, self.nor, self.uv, self.mat)):
            p, n, u = (np.ascontiguousarray(x, np.float32) for x in (p, n, u))
            meshes[i] = dn
            k = L.arbre_tris(P(p), P(n), P(u), P(np.ascontiguousarray(m)), len(p), adr(tri, dt * 9), adr(att, dt * 16), adr(bn, dn * 8), dt, dn)
            dt += len(p); dn += k
        I = (Inst * len(self.inst))()
        lohi = np.zeros((len(self.inst), 6), np.float32)
        for i, (k, m, t) in enumerate(self.inst):
            inv = np.linalg.inv(m)
            I[i] = Inst(k, (C.c_float * 12)(*m[:3].ravel()), (C.c_float * 12)(*inv[:3].ravel()), F3(*t))
            lo, hi = self.boites[k]
            c = np.array([[(lo, hi)[(b >> a) & 1][a] for a in range(3)] for b in range(8)]) @ m[:3, :3].T + m[:3, 3]
            lohi[i, :3], lohi[i, 3:] = c.min(0) - 1e-3, c.max(0) + 1e-3
        tn, ti = np.zeros(len(self.inst) * 2 * 8 + 64, np.float32), np.zeros(len(self.inst), np.int32)
        L.arbre_inst(P(lohi), len(self.inst), P(tn), P(ti))
        T = (Tex * len(self.textes))(*[Tex(a.shape[1], a.shape[0], a.ctypes.data) for a, _ in self.textes])
        MA = (Mat * len(self.mats))(*self.mats)
        oeil, vers = np.array(oeil, float), np.array(vers, float)
        az = vers - oeil; az /= np.linalg.norm(az)
        ax = np.cross(az, haut); ax /= np.linalg.norm(ax)  # la droite de l'image
        ay = np.cross(ax, az)
        if roulis:
            ax, ay = ax * np.cos(roulis) + ay * np.sin(roulis), ay * np.cos(roulis) - ax * np.sin(roulis)
        s = np.array(soleil, float) / np.linalg.norm(soleil)
        if ciel is None:
            ciel = np.ones((4, 8, 3), np.float32)
        la = np.ascontiguousarray(np.array(self.lampes or [[0] * 7], np.float32))
        S = S_(P(tri), P(att), P(bn), P(meshes), C.cast(I, C.c_void_p), P(tn), P(ti), C.cast(T, C.c_void_p), C.cast(MA, C.c_void_p), P(ciel), ciel.shape[1], ciel.shape[0], F3(*s), F3(*couleur_soleil), srayon, brume, brume_h, brume_y, poussiere, pous_h, F3(*brume_c), phase,
               F3(*oeil), F3(*ax), F3(*ay), F3(*az), float(np.tan(np.radians(champ) / 2)), ouverture, mise, int(ortho is not None), ortho or 0, W, H, spp, rebonds, 1.0, P(la), len(self.lampes))
        c, a = np.zeros((H, W, 3), np.float32), np.zeros((H, W, 8), np.float32)
        L.rendre(C.byref(S), P(c), P(a), 2)
        if lissage:
            L.lisser(P(c), P(a), W, H, 4, C.c_float(lissage))
        return c, a


# ---------- De quoi remplir un paysage ----------
def herbe(scene, h, hauteur=0.35, brins=38, rayon=0.28, vert=((0.23, 0.3, 0.09), (0.62, 0.6, 0.28))):
    """Une touffe : des brins courbés, sombres en bas, clairs au bout."""
    deg = np.linspace(0, 1, 32)[:, None, None]
    im = np.ascontiguousarray((np.array(vert[1])[None, None] * (1 - deg) + np.array(vert[0])[None, None] * deg).repeat(4, 1)).astype(np.float32)
    im = np.clip(im, 0, 1)
    p, uv = [], []
    for _ in range(brins):
        a, r, b = h.uniform(0, 6.28), rayon * h.random() ** 0.5, h.uniform(0, 6.28)
        x, z, H, l = np.cos(a) * r, np.sin(a) * r, hauteur * h.uniform(0.55, 1.15), 0.008 + 0.006 * h.random()
        pl = h.uniform(0.15, 0.6) * H
        cx, cz = np.cos(b), np.sin(b)
        q = lambda t, s: (x + cx * pl * t * t - cz * l * s * (1 - t * 0.85), H * (t - 0.18 * t * t), z + cz * pl * t * t + cx * l * s * (1 - t * 0.85))
        for t0, t1 in ((0, 0.45), (0.45, 0.8), (0.8, 1)):
            A, B, C_, D = q(t0, -1), q(t0, 1), q(t1, -1), q(t1, 1)
            p += [(A, B, C_), (B, D, C_)]
            uv += [((0.2, t0), (0.8, t0), (0.2, t1)), ((0.8, t0), (0.8, t1), (0.2, t1))]
    m = scene.matiere(im, transl=0.6)
    return scene.maillage(p, uv, m)


def sol(scene, alt, tex1, tex2, taille=700, pas=2.5, centre=(0, 0), echelles=(0.22, 0.3), bruit_e=0.05, seuil=0.5, couleur=(1, 1, 1)):
    """Un terrain : une grille plus fine près de la caméra."""
    n = int(taille / pas)
    t = np.linspace(-1, 1, n + 1)
    t = np.sign(t) * np.abs(t) ** 2.2 * taille
    X, Z = np.meshgrid(t + centre[0], t + centre[1])
    Y = alt(X, Z)
    P = np.stack([X, Y, Z], -1)
    a, b, c, d = P[:-1, :-1], P[:-1, 1:], P[1:, :-1], P[1:, 1:]
    tri = np.concatenate([np.stack([a, c, b], 2).reshape(-1, 3, 3), np.stack([b, c, d], 2).reshape(-1, 3, 3)])
    e = 0.4
    N = lambda q: (lambda x, z: np.stack([alt(x - e, z) - alt(x + e, z), np.full(x.shape, 2 * e), alt(x, z - e) - alt(x, z + e)], -1))(q[..., 0], q[..., 2])
    nn = N(tri); nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
    m = scene.matiere(tex1, 1, tex2, a=(echelles[0], echelles[1], bruit_e, seuil), c=couleur)
    k = scene.maillage(tri, np.zeros((len(tri), 3, 2)), m, nn)
    scene.poser(k, (0, 0, 0))


def terrain_tex(nom):
    p = M.ART + "textures/terrain/types/" + nom
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    if im is None:
        from PIL import Image
        im = np.array(Image.open(p).convert("RGB"))[..., ::-1]
    return np.ascontiguousarray(im[..., [2, 1, 0]].astype(np.float32) / 255)


# ---------- Développer l'image ----------
def aces(x):
    return np.clip(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0, 1)


def kuwahara(im, r=4):
    """Un filtre de peintre : chaque point prend la moyenne du voisinage le plus calme."""
    im = im.astype(np.float32)
    k = 2 * r + 1
    lum = im.mean(2)
    mieux, sortie, somme = None, np.zeros_like(im), np.zeros(im.shape[:2], np.float32)
    for a in range(8):
        t = a * np.pi / 4
        g = np.zeros((k, k), np.float32)
        for y in range(-r, r + 1):
            for x in range(-r, r + 1):
                d = np.hypot(x, y)
                if d <= r + 0.3:
                    ang = abs((np.arctan2(y, x) - t + np.pi) % (2 * np.pi) - np.pi)
                    g[y + r, x + r] = np.exp(-(ang / 0.55) ** 2) * np.exp(-((d / r) ** 2)) + (0.12 if d < 1 else 0)
        g /= g.sum()
        m = cv2.filter2D(im, -1, g)
        v = np.maximum(cv2.filter2D(lum * lum, -1, g) - cv2.filter2D(lum, -1, g) ** 2, 0)
        w = 1 / (1 + (v * 900) ** 4 + 1e-6)
        sortie += m * w[..., None]
        somme += w
    return sortie / np.maximum(somme[..., None], 1e-6) * (somme[..., None] > 1e-5) + im * (somme[..., None] <= 1e-5)


def developper(c, expo=1.0, teinte_ombre=(0.98, 1.0, 1.04), teinte_lumiere=(1.04, 1.0, 0.94), contraste=1.08, sature=1.05, halo=0.22, peinture=3, grain=0.008, vignette=0.35, graine=0):
    H, W = c.shape[:2]
    c = c * expo
    b = cv2.GaussianBlur(np.maximum(c - 0.9, 0), (0, 0), W / 90) + 0.6 * cv2.GaussianBlur(np.maximum(c - 0.9, 0), (0, 0), W / 28)
    c = c + b * halo
    x = aces(c * 0.8) ** (1 / 2.2)
    l = x.mean(2, keepdims=True)
    x = x * (np.array(teinte_ombre) * (1 - l) + np.array(teinte_lumiere) * l)
    x = (x - 0.5) * contraste + 0.5
    x = l + (x - l) * sature
    x = np.clip(x, 0, 1).astype(np.float32)
    if peinture:
        x = kuwahara(x, peinture)
        net = cv2.GaussianBlur(x, (0, 0), 1.1)
        x = x + (x - net) * 0.55
    v, u = np.mgrid[0:H, 0:W]
    d = np.hypot((u / W - 0.5) * 1.15, v / H - 0.5)[..., None]
    x = x * (1 - vignette * np.clip(d - 0.28, 0, 1) ** 1.4 * 2.2)
    x = x + np.random.default_rng(graine).normal(0, grain, (H, W, 1))
    return (np.clip(x, 0, 1) * 255).astype(np.uint8)


def ecrire(nom, x):
    cv2.imwrite(nom, x[..., ::-1] if x.shape[2] == 3 else x[..., [2, 1, 0, 3]])
