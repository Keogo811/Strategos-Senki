"""Lit les modèles du jeu libre 0 A.D. (Wildfire Games, CC BY-SA 3.0) : acteurs, maillages, squelettes, poses.

Un « acteur » est un fichier XML qui assemble un corps, une tête, un casque, un bouclier, des armes. On choisit
une variante au hasard, on plie le squelette dans la pose voulue, et on rend des triangles prêts à tracer.
"""
import functools
import os
import random
import xml.etree.ElementTree as ET

import cv2
import numpy as np

ART = os.environ.get("ART_0AD", "/home/claude/0ad/0ad/binaries/data/mods/public/art/")  # le dossier art de 0 A.D.
TEX = ART + "textures/skins/"
NS = "{http://www.collada.org/2005/11/COLLADASchema}"
HAUT = np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, 0], [0, 0, 0, 1]], float)  # Z en haut -> Y en haut


def q(t):
    return "/".join(NS + x if x not in (".", "..", "*") and not x.startswith(".//") else x for x in t.split("/"))


def nombres(e):
    return np.array(e.text.split(), float) if e is not None and e.text else np.zeros(0)


class Collada:
    def __init__(self, chemin):
        self.r = ET.parse(chemin).getroot()
        self.haut = (self.r.findtext(q("asset/up_axis")) or "Y_UP").strip()
        u = self.r.find(q("asset/unit"))
        self.unite = float(u.get("meter", 1)) if u is not None else 1.0
        self.noeuds, self.ordre, self.parents, self.geos, self.ctrl = {}, [], {}, [], []
        self.par_id = {}
        for s in self.r.iter(NS + "visual_scene"):
            for n in s.findall(NS + "node"):
                self._noeud(n, None)
        self.anims = self._anims()

    def _noeud(self, n, parent):
        nom = n.get("name") or n.get("id")
        m, sid = np.eye(4), []
        for e in n:
            t = e.tag[len(NS):]
            v = nombres(e) if t in ("matrix", "translate", "rotate", "scale") else None
            if t == "matrix":
                m = m @ v.reshape(4, 4)
            elif t == "translate":
                a = np.eye(4); a[:3, 3] = v; m = m @ a; sid.append((e.get("sid"), t, v))
            elif t == "rotate":
                m = m @ rot(v[:3], np.radians(v[3])); sid.append((e.get("sid"), t, v))
            elif t == "scale":
                m = m @ np.diag([*v, 1]); sid.append((e.get("sid"), t, v))
        cle = nom
        self.noeuds[cle] = m
        self.par_id[n.get("id")] = cle
        self.parents[cle] = parent
        self.ordre.append(cle)
        for e in n.findall(NS + "instance_geometry"):
            self.geos.append((cle, e.get("url")[1:], None, matieres(e)))
        for e in n.findall(NS + "instance_controller"):
            self.ctrl.append((cle, e.get("url")[1:], matieres(e)))
        for e in n.findall(NS + "node"):
            self._noeud(e, cle)

    def _anims(self):
        """Une matrice locale par noeud et par instant (les fichiers de 0 A.D. animent « transform »)."""
        r = {}
        for a in self.r.iter(NS + "animation"):
            sources = {s.get("id"): s for s in a.findall(NS + "source")}
            samplers = {s.get("id"): s for s in a.findall(NS + "sampler")}
            for c in a.findall(NS + "channel"):
                cible, _, quoi = c.get("target").partition("/")
                s = samplers.get(c.get("source")[1:])
                if s is None:
                    continue
                e = {i.get("semantic"): i.get("source")[1:] for i in s.findall(NS + "input")}
                t, v = nombres(sources[e["INPUT"]].find(NS + "float_array")), nombres(sources[e["OUTPUT"]].find(NS + "float_array"))
                if len(t) and len(v) == 16 * len(t):
                    r[self.par_id.get(cible, cible)] = (t, v.reshape(-1, 4, 4))
        return r

    def mondes(self, instant=None, base=None):
        """Matrice de chaque noeud dans le monde. `instant` entre 0 et 1 dans l'animation."""
        m = {}
        for n in self.ordre:
            l = self.noeuds[n]
            if instant is not None and n in self.anims:
                t, v = self.anims[n]
                x = instant * (len(t) - 1)
                i = int(min(x, len(t) - 1)); j = min(i + 1, len(t) - 1); k = x - i
                l = v[i] * (1 - k) + v[j] * k
                u, _, w = np.linalg.svd(l[:3, :3]); l = l.copy(); l[:3, :3] = u @ w  # rester une rotation
            m[n] = m[self.parents[n]] @ l if self.parents[n] else l
        return m

    def geometrie(self, ident):
        g = next(x for x in self.r.iter(NS + "geometry") if x.get("id") == ident).find(NS + "mesh")
        src = {}
        for s in g.findall(NS + "source"):
            acc = s.find(q("technique_common/accessor"))
            src[s.get("id")] = nombres(s.find(NS + "float_array")).reshape(-1, int(acc.get("stride", 1)))
        vs = {v.get("id"): next(i for i in v.findall(NS + "input") if i.get("semantic") == "POSITION").get("source")[1:] for v in g.findall(NS + "vertices")}
        pos, sortie = None, []
        for genre in ("triangles", "polylist", "polygons"):
            for t in g.findall(NS + genre):
                ent = [(i.get("semantic"), i.get("source")[1:], int(i.get("offset")), int(i.get("set") or 0)) for i in t.findall(NS + "input")]
                pas = max(e[2] for e in ent) + 1
                if genre == "polygons":
                    tris = []
                    for p in t.findall(NS + "p"):
                        a = np.array(p.text.split(), int).reshape(-1, pas)
                        tris += [a[[0, k, k + 1]] for k in range(1, len(a) - 1)]
                    a = np.concatenate(tris) if tris else np.zeros((0, pas), int)
                else:
                    pe = t.find(NS + "p")
                    a = np.array((pe.text or "").split(), int).reshape(-1, pas) if pe is not None else np.zeros((0, pas), int)
                    if genre == "polylist" and len(a):
                        vc, idx, d = np.array(t.find(NS + "vcount").text.split(), int), [], 0
                        for n in vc:
                            idx += [x for k in range(1, n - 1) for x in (d, d + k, d + k + 1)]
                            d += n
                        a = a[idx]
                if not len(a):
                    continue
                r = {}
                for sem, s, off, jeu in ent:
                    if sem == "VERTEX":
                        pos = src[vs[s]]; r["v"] = a[:, off]
                    elif sem == "TEXCOORD" and "uv" not in r and jeu == min(e[3] for e in ent if e[0] == "TEXCOORD"):
                        r["uv"] = src[s][a[:, off]][:, :2]
                    elif sem == "NORMAL":
                        r["n"] = src[s][a[:, off]]
                sortie.append((t.get("material"), r))
        return pos, sortie

    def controleur(self, ident):
        c = next(x for x in self.r.iter(NS + "controller") if x.get("id") == ident).find(NS + "skin")
        src = {s.get("id"): s for s in c.findall(NS + "source")}
        bsm = nombres(c.find(NS + "bind_shape_matrix"))
        bsm = bsm.reshape(4, 4) if len(bsm) else np.eye(4)
        j = {i.get("semantic"): i.get("source")[1:] for i in c.find(NS + "joints").findall(NS + "input")}
        na = src[j["JOINT"]].find(NS + "Name_array")
        noms = (na if na is not None else src[j["JOINT"]].find(NS + "IDREF_array")).text.split()
        inv = nombres(src[j["INV_BIND_MATRIX"]].find(NS + "float_array")).reshape(-1, 4, 4)
        vw = c.find(NS + "vertex_weights")
        ent = {i.get("semantic"): (i.get("source")[1:], int(i.get("offset"))) for i in vw.findall(NS + "input")}
        poids = nombres(src[ent["WEIGHT"][0]].find(NS + "float_array"))
        vc, v = np.array(vw.find(NS + "vcount").text.split(), int), np.array(vw.find(NS + "v").text.split(), int).reshape(-1, 2)
        J, W = np.zeros((len(vc), 4), int), np.zeros((len(vc), 4))
        d = 0
        for i, n in enumerate(vc):
            l = sorted(((poids[b[ent["WEIGHT"][1]]], b[ent["JOINT"][1]]) for b in v[d : d + n]), reverse=True)[:4]
            for k, (w, b) in enumerate(l):
                J[i, k], W[i, k] = max(b, 0), w
            d += n
        W /= np.maximum(W.sum(1, keepdims=True), 1e-6)
        # Les os sont cités par « sid » : on retrouve leur nom.
        parsid = {n.get("sid"): n.get("name") or n.get("id") for n in self.r.iter(NS + "node") if n.get("sid")}
        return c.get("source")[1:], bsm, [parsid.get(x, self.par_id.get(x, x)) for x in noms], inv, J, W


def matieres(e):
    return {m.get("symbol"): m.get("target") for m in e.iter(NS + "instance_material")}


def rot(axe, a):
    x, y, z = axe / (np.linalg.norm(axe) or 1)
    c, s = np.cos(a), np.sin(a)
    m = np.eye(4)
    m[:3, :3] = [[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]]
    return m


@functools.lru_cache(400)
def ouvrir(chemin):
    return Collada(chemin)


# ---------- Les acteurs ----------
@functools.lru_cache(4000)
def xml(chemin):
    return ET.parse(chemin).getroot()


def variantes(v):
    """Une variante peut en inclure une autre (fichier de art/variants)."""
    f = v.get("file")
    return (variantes(xml(ART + "variants/" + f)) if f else []) + [v]


def composer(acteur, h, choix=()):
    r, d = xml(ART + "actors/" + acteur), {"mesh": None, "tex": {}, "props": {}, "anims": {}, "couleur": None}
    if r.tag == "qualitylevels":
        r = r.findall("actor")[-1]
        if r.get("file"):
            return composer(r.get("file"), h, choix)
        r = r.find("inline") if r.find("inline") is not None else r
    d["matiere"] = (r.findtext("material") or "default.xml").strip()
    for g in r.findall("group"):
        vs = g.findall("variant")
        voulue = [v for v in vs if (v.get("name") or "").lower() in choix]
        poids = [float(v.get("frequency") or 0) for v in vs]
        v = voulue[0] if voulue else (h.choices(vs, poids)[0] if sum(poids) > 0 else vs[0])
        for x in variantes(v):
            if x.find("mesh") is not None:
                d["mesh"] = x.findtext("mesh").strip()
            if x.find("color") is not None:
                d["couleur"] = np.array(x.findtext("color").split(), float) / 255
            for t in x.iter("texture"):
                d["tex"][t.get("name")] = t.get("file")
            par = {}
            for p in x.iter("prop"):
                par.setdefault(p.get("attachpoint"), []).append(p.get("actor"))
            for a, l in par.items():
                d["props"][a] = [p for p in l if p]
            for a in x.iter("animation"):
                if a.get("file"):
                    d["anims"].setdefault(a.get("name").lower(), []).append(a.get("file"))
    return d


@functools.lru_cache(3000)
def image(fichier, joueur=None, teinte=None):
    c = TEX + fichier
    if not os.path.exists(c):
        c = os.path.splitext(c)[0] + (".dds" if c.endswith(".png") else ".png")
    im = cv2.imread(c, cv2.IMREAD_UNCHANGED)
    if im is None:
        from PIL import Image
        im = np.array(Image.open(c).convert("RGBA"))[..., [2, 1, 0, 3]]
    if im.ndim == 2:
        im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGRA)
    if im.shape[2] == 3:
        im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
    im = im[..., [2, 1, 0, 3]].astype(np.float32) / 255
    if joueur is not None:  # là où l'image est transparente, la couleur du camp
        a = im[..., 3:]
        gris = im[..., :3].mean(2, keepdims=True)
        im = np.dstack([im[..., :3] * a + np.array(joueur) * (0.35 + 0.9 * gris) * (1 - a), np.ones(im.shape[:2])]).astype(np.float32)
    return np.clip(im, 0, 1)


class Bloc:
    """Des triangles qui partagent une texture : sommets (n,3,3), uv (n,3,2), image."""
    def __init__(self, p, uv, tex, decoupe, reflet=0.0):
        self.p, self.uv, self.tex, self.decoupe, self.reflet = p, uv, tex, decoupe, reflet


def assembler(acteur, h, pose=("idle", 0.0), camp=(0.7, 0.08, 0.06), M=np.eye(4), choix=(), prof=0, anim=None, sauf=()):
    """Rend la liste des blocs de cet acteur et de tout ce qu'il porte."""
    try:
        d = composer(acteur, h, choix)
    except (FileNotFoundError, ET.ParseError):
        return []
    blocs = []
    if not d["mesh"]:
        for a, l in d["props"].items():
            for p in l:
                blocs += assembler(p, h, pose, camp, M, choix, prof + 1)
        return blocs
    f = ART + "meshes/" + d["mesh"]
    if not os.path.exists(f):
        f = os.path.splitext(f)[0] + ".dae"
    if not os.path.exists(f):
        return []
    c = ouvrir(f)
    base = HAUT if c.haut == "Z_UP" else np.eye(4)
    monde, anime = c.mondes(), None
    fichiers = anim or d["anims"].get(pose[0]) or (d["anims"].get("idle") if c.ctrl else None)
    if c.ctrl and fichiers:
        fa = ART + "animation/" + h.choice(fichiers)
        if os.path.exists(fa):
            ca = ouvrir(fa)
            ba = HAUT if ca.haut == "Z_UP" else np.eye(4)
            anime = {k: np.linalg.inv(base) @ ba @ v for k, v in ca.mondes(pose[1]).items()}
            for n in c.ordre:  # ce que l'animation ne connaît pas suit son parent
                if n in anime:
                    monde[n] = anime[n]
                elif c.parents[n] in monde:
                    monde[n] = monde[c.parents[n]] @ c.noeuds[n]
    mat = d["matiere"]
    joueur = camp if "player" in mat else None
    decoupe = "trans" in mat and joueur is None
    teinte = d["couleur"] if "objectcolor" in mat else None
    base_tex = d["tex"].get("baseTex")
    if base_tex:
        im = image(base_tex, tuple(joueur) if joueur is not None else None)
        if teinte is not None:
            im = np.dstack([im[..., :3] * im[..., 3:] + im[..., :3].mean(2, keepdims=True) * 1.4 * teinte * (1 - im[..., 3:]), np.ones(im.shape[:2])]).astype(np.float32)
        reflet = 0.0
        if d["tex"].get("specTex") and not d["tex"]["specTex"].endswith("null_black.dds"):
            try:
                reflet = float(min(0.6, image(d["tex"]["specTex"])[..., :3].mean() * 1.6))
            except Exception:
                reflet = 0.0
        for noeud, g, _, _ in c.geos:
            if noeud.startswith("prop"):
                continue
            pos, parts = c.geometrie(g)
            T = M @ base @ monde[noeud]
            P = pos @ T[:3, :3].T + T[:3, 3]
            for _, r in parts:
                if "uv" in r:
                    blocs.append(Bloc(P[r["v"]].reshape(-1, 3, 3), r["uv"].reshape(-1, 3, 2), im, decoupe, reflet))
        for noeud, ident, _ in c.ctrl:
            g, bsm, os_, inv, J, W = c.controleur(ident)
            pos, parts = c.geometrie(g)
            v = np.c_[pos, np.ones(len(pos))] @ bsm.T
            S = np.stack([monde.get(o, np.eye(4)) @ inv[i] for i, o in enumerate(os_)])
            P = np.einsum("nk,nkij,nj->ni", W, S[J], v)[:, :3]
            T = M @ base
            P = P @ T[:3, :3].T + T[:3, 3]
            for _, r in parts:
                if "uv" in r:
                    blocs.append(Bloc(P[r["v"]].reshape(-1, 3, 3), r["uv"].reshape(-1, 3, 2), im, decoupe, reflet))
    for a, l in d["props"].items():
        if a in sauf:
            continue
        for p in l:
            if a == "root":
                T = M
            else:
                n = next((x for x in (f"prop-{a}", f"prop_{a}", a) if x in monde), None)
                if n is None:
                    continue
                T = M @ base @ monde[n] @ np.linalg.inv(base)  # l'accessoire est déjà redressé de son côté
            blocs += assembler(p, h, pose, camp, T, choix, prof + 1)
    return blocs


def bornes(blocs):
    p = np.concatenate([b.p.reshape(-1, 3) for b in blocs])
    return p.min(0), p.max(0)


if __name__ == "__main__":
    import sys
    b = assembler(sys.argv[1], random.Random(1), (sys.argv[2] if len(sys.argv) > 2 else "idle", 0.3))
    print(len(b), "blocs", sum(len(x.p) for x in b), "triangles", bornes(b))
