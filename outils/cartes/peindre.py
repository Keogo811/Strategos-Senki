"""Peint les cartes de campagne : de vraies côtes, de vraies montagnes, dans les couleurs du jeu.

python3 peindre.py <dossier geojson de Natural Earth> <shadedrelief.jpg> <elev_bump_4k.jpg> <dossier de sortie> [noms]
Données du domaine public : Natural Earth (côtes, fleuves, relief ombré, https://www.naturalearthdata.com) et
relief de la NASA. Les côtes et les fleuves sont ceux d'aujourd'hui : l'Antiquité avait d'autres deltas.
"""
import json
import os
import sys

import cv2
import numpy as np

CARTES = {  # nom : (ouest, nord, est, sud, largeur en pixels)
    "hannibal": (-3.5, 47.2, 19.6, 36.4, 2700),
    "cesar": (-2.6, 50.0, 8.6, 42.6, 2500),
    "alexandre": (18.6, 42.6, 47.4, 27.6, 2800),
}
K = 2  # suréchantillonnage des traits


def bruit(h, w, echelle, graine, octaves=4):
    r = np.random.default_rng(graine)
    s, a = np.zeros((h, w), np.float32), 0.5
    for o in range(octaves):
        n = (max(2, int(h / echelle * 2**o) + 2), max(2, int(w / echelle * 2**o) + 2))
        s += a * cv2.resize(r.random(n).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
        a *= 0.5
    return s


def charger(f):
    return json.load(open(f))["features"]


def lignes(g):
    t, c = g["type"], g["coordinates"]
    return {"Polygon": lambda: [c], "MultiPolygon": lambda: c, "LineString": lambda: [[c]], "MultiLineString": lambda: [[x] for x in c]}[t]()


def peindre(nom, geo, ombre, haut):
    o, n, e, s, L = CARTES[nom]
    kx = L / (e - o)
    ky = kx / np.cos(np.radians((n + s) / 2))
    H = int(round((n - s) * ky))
    vers = lambda p: np.stack([(np.asarray(p, float)[:, 0] - o) * kx, (n - np.asarray(p, float)[:, 1]) * ky], 1)

    def monde(im, k):
        """Le morceau d'une image du monde entier, agrandi."""
        h, w = im.shape[:2]
        x = (np.linspace(o, e, L, dtype=np.float32) + 180) / 360 * w - 0.5
        y = (90 - np.linspace(n, s, H, dtype=np.float32)) / 180 * h - 0.5
        X, Y = np.meshgrid(x, y)
        return cv2.remap(im, X.astype(np.float32), Y.astype(np.float32), cv2.INTER_CUBIC)

    relief = monde(ombre, 1).astype(np.float32) / 255
    alt = cv2.GaussianBlur(monde(haut, 1)[..., 0].astype(np.float32), (0, 0), kx / 60)
    alt = np.clip((alt - 24) / 150, 0, 1)

    terre = np.zeros((H * K, L * K), np.uint8)
    for f in charger(f"{geo}/ne_10m_land.geojson") + charger(f"{geo}/ne_10m_minor_islands.geojson"):
        for poly in lignes(f["geometry"]):
            b = np.array(poly[0])
            if b[:, 0].max() < o - 1 or b[:, 0].min() > e + 1 or b[:, 1].max() < s - 1 or b[:, 1].min() > n + 1:
                continue
            m = np.zeros_like(terre)
            cv2.fillPoly(m, [np.round(vers(a) * K * 8).astype(np.int32) for a in poly], 255, cv2.LINE_AA, 3)
            terre = np.maximum(terre, m)
    lacs = np.zeros_like(terre)
    for f in charger(f"{geo}/ne_10m_lakes.geojson"):
        if (f["properties"].get("scalerank") or 9) > 5 or "eservoir" in str(f["properties"].get("featurecla")):
            continue
        for poly in lignes(f["geometry"]):
            b = np.array(poly[0])
            if b[:, 0].max() < o or b[:, 0].min() > e or b[:, 1].max() < s or b[:, 1].min() > n:
                continue
            cv2.fillPoly(lacs, [np.round(vers(a) * K * 8).astype(np.int32) for a in poly], 255, cv2.LINE_AA, 3)
    masque = cv2.resize(np.minimum(terre, 255 - lacs), (L, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    dur = (masque > 0.5).astype(np.uint8)

    # ---------- La terre ----------
    lum = relief.mean(2)
    D = (cv2.erode(dur, np.ones((5, 5))) + 1e-4).astype(np.float32)
    ton = cv2.GaussianBlur(lum * D, (0, 0), kx / 5) / cv2.GaussianBlur(D, (0, 0), kx / 5)  # la mer, très claire, ne compte pas
    rel = lum - ton  # seulement les pentes : le jour et l'ombre
    rel = np.where(D > 0.5, rel, 0)
    fin = rel - cv2.GaussianBlur(rel, (0, 0), 1.6)
    rel = cv2.GaussianBlur(rel, (0, 0), 1.2) + 0.5 * fin
    vert = np.clip((relief[..., 1] - relief[..., 2]) * 5.5 + 0.22, 0, 1)  # sur Natural Earth, les plaines arrosées tirent vers le vert et les déserts vers le sable
    vert = cv2.GaussianBlur(vert, (0, 0), kx / 9)
    g1, g2 = bruit(H, L, kx * 1.3, 3), bruit(H, L, 26, 5)
    c = lambda h: np.array([int(h[i : i + 2], 16) for i in (4, 2, 0)], np.float32) / 255
    m3 = lambda a, b, k: a * (1 - k[..., None]) + b * k[..., None]
    sol = m3(np.broadcast_to(c("c2a566"), (H, L, 3)), c("83864a"), np.clip(vert * 1.15 + (g1 - 0.5) * 0.5, 0, 1))
    sol = m3(sol, c("9a7c4c"), np.clip(alt * 2.4 - 0.25 + (g1 - 0.5) * 0.3, 0, 0.85))
    sol = m3(sol, c("d6cbb0"), np.clip(alt * 3.4 - 1.75, 0, 0.8))
    sol = m3(sol, c("f4f1ea"), np.clip(alt * 6 - 4.2 + (g2 - 0.5) * 0.6, 0, 1) * (0.9 if n > 44 else 0.5))
    lumiere = np.clip(1 + rel * 3.1, 0.42, 1.38)
    chaud = np.clip(rel * 3.4, 0, 1)[..., None] * (c("ffdf9a") * 0.5)
    sol = sol * lumiere[..., None] + chaud * 0.5
    froid = np.clip(-rel * 3.6, 0, 1)
    sol = m3(sol, c("2c2230"), froid * 0.55)
    sol *= (0.93 + 0.16 * (g2 - 0.45))[..., None]

    # Les forêts de Gaule et de Germanie, en petites touffes, comme sur les cartes de bataille.
    r = np.random.default_rng(8)
    bois = np.clip((bruit(H, L, kx * 0.8, 21) - 0.5) * 6, 0, 1) * vert * (alt < 0.42) * cv2.erode(dur, np.ones((13, 13)))
    n_arbres = int(L * H / 260)
    xs, ys = r.integers(6, L - 6, n_arbres), r.integers(6, H - 6, n_arbres)
    garde = r.random(n_arbres) < bois[ys, xs] ** 2 * (0.75 if n > 44 else 0.35)
    ordre = np.argsort(ys[garde])
    sol = np.ascontiguousarray(np.clip(sol, 0, 1.2).astype(np.float32))
    for x, y in zip(xs[garde][ordre], ys[garde][ordre]):
        q = r.uniform(2.6, 4.4)
        cv2.circle(sol, (int(x) + 1, int(y) + 2), int(q) + 1, (0.05, 0.06, 0.07), -1, cv2.LINE_AA)
        v = r.uniform(0.8, 1.15)
        cv2.circle(sol, (int(x), int(y)), int(q), (0.13 * v, 0.29 * v, 0.24 * v), -1, cv2.LINE_AA)
        cv2.circle(sol, (int(x) - 1, int(y) - 1), max(1, int(q * 0.45)), (0.2 * v, 0.42 * v, 0.36 * v), -1, cv2.LINE_AA)

    # ---------- L'eau ----------
    loin = cv2.distanceTransform((1 - dur).astype(np.uint8), cv2.DIST_L2, 5)
    mer = m3(np.broadcast_to(c("4f8688"), (H, L, 3)), c("234a58"), np.clip(loin / (kx * 1.1), 0, 1) ** 0.7)
    mer = m3(mer, c("1a3946"), np.clip((bruit(H, L, kx * 2.5, 11) - 0.42) * 1.6, 0, 0.6))
    for d, a in ((7, 0.42), (15, 0.3), (25, 0.2), (37, 0.12)):  # les lignes d'eau des vieux graveurs
        ond = d + 3 * (bruit(H, L, 60, d) - 0.5)
        mer = m3(mer, c("cfe0d2"), np.clip(1.1 - np.abs(loin - ond) / 1.1, 0, 1) * a)
    vagues = np.zeros((H, L), np.float32)
    for _ in range(int(L * H / 2300)):
        x, y = r.integers(10, L - 30), r.integers(10, H - 10)
        if loin[y, x] > 30:
            cv2.ellipse(vagues, (int(x), int(y)), (int(r.integers(5, 12)), 3), 0, 200, 340, float(r.uniform(0.3, 1)), 1, cv2.LINE_AA)
    mer = m3(mer, c("a9cbc6"), vagues * 0.42)

    im = m3(mer, sol, masque)
    # ---------- Les fleuves, puis le trait de côte à l'encre ----------
    eau, encre = np.zeros((H * K, L * K), np.uint8), np.zeros((H * K, L * K), np.uint8)
    for f in charger(f"{geo}/ne_10m_rivers_lake_centerlines.geojson") + charger(f"{geo}/ne_10m_rivers_europe.geojson"):
        p = f["properties"]
        rang = p.get("scalerank") if p.get("scalerank") is not None else 9
        if rang > 9 or not f["geometry"]:
            continue
        for l in lignes(f["geometry"]):
            q = vers(l[0])
            if q[:, 0].max() < 0 or q[:, 0].min() > L or q[:, 1].max() < 0 or q[:, 1].min() > H:
                continue
            e_ = max(1.4, 5.6 - 0.5 * rang) * kx / 115
            for t, ep in ((encre, e_ + 2.2), (eau, e_)):
                cv2.polylines(t, [np.round(q * K * 8).astype(np.int32)], False, 255, max(1, int(round(ep * K))), cv2.LINE_AA, 3)
    petit = lambda t: cv2.resize(t, (L, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255 * masque
    im = m3(im, c("241a14"), petit(encre) * 0.72)
    im = m3(im, c("5f9da0"), petit(eau))
    bords = cv2.morphologyEx((np.minimum(terre, 255 - lacs) > 127).astype(np.uint8), cv2.MORPH_GRADIENT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))).astype(np.float32)
    cote = cv2.resize(cv2.GaussianBlur(bords, (0, 0), 0.8), (L, H), interpolation=cv2.INTER_AREA)
    ombre_cote = cv2.GaussianBlur(cote, (0, 0), 5)
    im = im * (1 - 0.35 * np.clip(ombre_cote, 0, 1))[..., None]
    im = m3(im, c("17100d"), np.clip(cote * 1.25, 0, 1))
    im = np.clip(im, 0, 1)
    im = cv2.edgePreservingFilter((im * 255).astype(np.uint8), flags=1, sigma_s=5, sigma_r=0.16).astype(np.float32) / 255 * 0.6 + im * 0.4
    im += (r.random((H, L, 1)).astype(np.float32) - 0.5) * 0.035
    return (np.clip(im, 0, 1) * 255).astype(np.uint8)


if __name__ == "__main__":
    geo, f_ombre, f_haut, dest = sys.argv[1:5]
    ombre, haut = cv2.imread(f_ombre), cv2.imread(f_haut)
    os.makedirs(dest, exist_ok=True)
    for nom in sys.argv[5].split(",") if len(sys.argv) > 5 else CARTES:
        im = peindre(nom, geo, ombre, haut)
        cv2.imwrite(f"{dest}/{nom}.webp", im, [cv2.IMWRITE_WEBP_QUALITY, 84])
        print(nom, im.shape, os.path.getsize(f"{dest}/{nom}.webp") // 1024, "Ko", flush=True)
