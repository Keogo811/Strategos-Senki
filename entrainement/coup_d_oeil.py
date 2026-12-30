"""Le coup d'œil : regarder une bataille en cours et dire qui va gagner.

Usage : python entrainement/coup_d_oeil.py <dossier des données> [passages]
Les données viennent de entrainement/fabriquer.js. Le résultat est ia/poids/coup-d-oeil.json, lu par le jeu.

Le réseau, de l'entrée à la sortie :
  1. chaque troupe est une ligne de 38 nombres (voir ia/traits.js) ;
  2. un petit réseau, le même pour toutes les troupes, transforme cette ligne en 48 nombres ;
  3. pour chaque camp, on garde la somme et le maximum : l'ordre des troupes ne compte pas ;
  4. un deuxième réseau compare les deux camps et rend un seul nombre, la « note » ;
  5. on calcule la note vue de chaque côté et on prend la différence. Ainsi, si l'un a 70 % de chances,
     l'autre en a exactement 30 : c'est garanti par la construction, pas appris.
"""
import base64
import glob
import json
import sys
import time

import numpy as np

try:
    import torch
    from torch import nn
    AVEC = f"PyTorch {torch.__version__}"
except ImportError:
    import mini_torch as torch
    from mini_torch import nn
    AVEC = "mini_torch (PyTorch absent)"

N_TROUPE, N_BATAILLE, CACHE = 38, 8, 48
OUBLI = 0.3  # à chaque pas, les poids inutiles s'effacent un peu


# ---------- 1. Les données ----------
def charger(dossier):
    """Rend des tableaux complétés par des zéros, et un masque qui dit où sont les vraies troupes."""
    x, infos = [], []
    for f in sorted(glob.glob(f"{dossier}/*.jsonl")):
        lignes = [json.loads(l) for l in open(f) if l.strip()]
        brut = np.fromfile(f.replace(".jsonl", ".bin"), dtype=np.int8).reshape(-1, N_TROUPE)
        attendu = sum(l["a"] + l["c"] for l in lignes)
        if len(brut) < attendu:  # un fichier encore en cours d'écriture
            continue
        i = 0
        for l in lignes:
            x.append((brut[i : i + l["a"]], brut[i + l["a"] : i + l["a"] + l["c"]]))
            i += l["a"] + l["c"]
        infos += lignes
    m = max(max(len(a), len(b)) for a, b in x)
    moi, lui = np.zeros((len(x), m, N_TROUPE), np.int8), np.zeros((len(x), m, N_TROUPE), np.int8)
    for i, (a, b) in enumerate(x):
        moi[i, : len(a)], lui[i, : len(b)] = a, b
    bat = np.array([l["g"] for l in infos], np.float32)
    y = np.array([l["y"] for l in infos], np.float32)
    return moi, lui, bat, y, np.array([l["b"] for l in infos]), np.array([l["t"] for l in infos])


# ---------- 2. Le réseau ----------
class CoupDoeil(nn.Module):
    def __init__(self):
        super().__init__()
        self.troupe = nn.Sequential(nn.Linear(N_TROUPE, CACHE), nn.ReLU(), nn.Linear(CACHE, CACHE), nn.ReLU())
        self.tete = nn.Sequential(nn.Linear(4 * CACHE + N_BATAILLE, 64), nn.ReLU(), nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 1))

    def resumer(self, x, masque):
        h = self.troupe(x) * masque.unsqueeze(2)  # une place vide ne doit rien ajouter
        return torch.cat([h.sum(1) / 10, h.amax(1)], 1)

    def forward(self, moi, m_moi, lui, m_lui, bat, bat_renverse):
        a, b = self.resumer(moi, m_moi), self.resumer(lui, m_lui)
        note = lambda u, v, g: self.tete(torch.cat([u, v, g], 1)).squeeze(1)
        return note(a, b, bat) - note(b, a, bat_renverse)


def renverser(g):
    """Les mêmes faits, vus d'en face : mon camp devient le sien, ses murs deviennent les miens."""
    return np.stack([g[:, 2], g[:, 3], g[:, 0], g[:, 1], g[:, 4], -g[:, 5], g[:, 7], g[:, 6]], 1)


def lot(donnees, i, brouiller=None):
    moi, lui, bat = donnees[0][i], donnees[1][i], donnees[2][i]
    t = lambda a: torch.from_numpy(a.astype(np.float32))
    a, b = moi.any(2), lui.any(2)
    moi, lui = moi / 60, lui / 60
    if brouiller is not None:
        # Contre le par-cœur : à chaque passage, une troupe sur huit est cachée et les chiffres tremblent un peu.
        # Le réseau ne revoit jamais deux fois exactement la même bataille.
        a, b = a & (brouiller.random(a.shape) > 0.12), b & (brouiller.random(b.shape) > 0.12)
        moi, lui = moi + brouiller.normal(0, 0.06, moi.shape), lui + brouiller.normal(0, 0.06, lui.shape)
    return t(moi), t(a), t(lui), t(b), t(bat), t(renverser(bat))


# ---------- 3. Mesurer ----------
def predire(reseau, donnees, indices):
    p = []
    with torch.no_grad():
        for k in range(0, len(indices), 2048):
            p.append(torch.sigmoid(reseau(*lot(donnees, indices[k : k + 2048]))).numpy())
    return np.concatenate(p)


def mesures(p, y):
    p, net = np.clip(p, 1e-5, 1 - 1e-5), y != 0.5
    return {"perte": float(-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()), "juste": float(((p > 0.5) == (y > 0.5))[net].mean())}


def temoin(donnees, entrainement, test):
    """Le concurrent à battre : une régression logistique qui ne connaît que le rapport des forces."""
    force = lambda t: (t[:, :, 0].astype(np.float32) / 60 * t[:, :, 1] / 60 * (t[:, :, 5] == 0) * (t[:, :, 6] == 0)).sum(1) + 0.05
    x, y = np.log(force(donnees[0]) / force(donnees[1])), donnees[3]
    a = 1.0
    for _ in range(300):
        p = 1 / (1 + np.exp(-a * x[entrainement]))
        a += 0.5 * ((y[entrainement] - p) * x[entrainement]).mean() / (x[entrainement] ** 2).mean()
    return 1 / (1 + np.exp(-a * x[test]))


# ---------- 4. Enregistrer pour le navigateur ----------
def en_texte(t):
    a = np.asarray(t.detach().numpy(), np.float32).ravel()
    e = float(np.abs(a).max()) or 1.0
    return {"poids": base64.b64encode(np.round(a / e * 32767).astype("<i2").tobytes()).decode(), "echelle": e}


def exporter(sequence):
    return [{"entrees": c.weight.shape[1], "sorties": c.weight.shape[0], "poids": en_texte(c.weight), "biais": en_texte(c.bias)} for c in sequence if hasattr(c, "weight")]


def main():
    dossier, passages = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 12
    torch.manual_seed(7)
    donnees = charger(dossier)
    moi, lui, bat, y, bataille, tour = donnees
    # Séparer par BATAILLE, jamais par instant : deux moments de la même bataille se ressemblent trop.
    hasard = np.random.default_rng(1)
    numeros = hasard.permutation(np.unique(bataille))
    test_b, val_b = set(numeros[: len(numeros) // 8]), set(numeros[len(numeros) // 8 : len(numeros) // 4])
    dans = lambda s: np.array([b in s for b in bataille])
    test, val = np.where(dans(test_b))[0], np.where(dans(val_b))[0]
    entr = np.where(~dans(test_b | val_b))[0]
    print(f"{AVEC} | {len(numeros)} batailles, {len(y)} instants | {len(entr)} pour apprendre, {len(val)} pour surveiller, {len(test)} jamais vus", flush=True)

    reseau = CoupDoeil()
    print(sum(int(np.prod(p.shape)) for p in reseau.parameters()), "poids")
    pas_total, n = 0, 512
    maxi = passages * (len(entr) // n)
    optimiseur = torch.optim.AdamW(reseau.parameters(), lr=2e-3, weight_decay=OUBLI)
    mieux, garde, courbe = 9.0, None, []
    for passage in range(passages):
        t0, total = time.time(), 0.0
        ordre = hasard.permutation(entr)
        for k in range(0, len(ordre) - n, n):
            i = ordre[k : k + n]
            # Le pas d'apprentissage monte vite puis descend doucement jusqu'à zéro.
            optimiseur.param_groups[0]["lr"] = 1.6e-3 * min(1.0, pas_total / 200) * 0.5 * (1 + np.cos(np.pi * pas_total / maxi))
            perte = nn.functional.binary_cross_entropy_with_logits(reseau(*lot(donnees, i, hasard)), torch.from_numpy(y[i]))
            optimiseur.zero_grad()
            perte.backward()
            optimiseur.step()
            total += perte.item()
            pas_total += 1
        v = mesures(predire(reseau, donnees, val), y[val])
        courbe.append({"passage": passage + 1, "apprise": round(total / max(1, len(ordre) // n), 4), "surveillee": round(v["perte"], 4), "juste": round(v["juste"], 4)})
        print(f"passage {passage + 1:2d} | perte apprise {courbe[-1]['apprise']:.4f} | surveillée {v['perte']:.4f}, juste {v['juste']:.1%} | {time.time() - t0:.0f} s", flush=True)
        if v["perte"] < mieux:  # on garde la meilleure version, pas la dernière
            mieux, garde = v["perte"], {"troupe": exporter(reseau.troupe), "tete": exporter(reseau.tete)}
            p_test = predire(reseau, donnees, test)

    r, t = mesures(p_test, y[test]), mesures(temoin(donnees, entr, test), y[test])
    print(f"\nSur {len(test_b)} batailles jamais vues : réseau {r['juste']:.1%} (perte {r['perte']:.4f}) | témoin {t['juste']:.1%} (perte {t['perte']:.4f})")
    par_tour = []
    for a, b in [(0, 1), (1, 3), (3, 6), (6, 10), (10, 50)]:
        m = (tour[test] >= a) & (tour[test] < b)
        if m.sum() > 30:
            q = mesures(p_test[m], y[test][m])["juste"]
            par_tour.append([a, round(q, 3)])
            print(f"  tours {a} à {b - 1} : {q:.1%}")
    confiance = []
    for k in range(10):
        m = (p_test >= k / 10) & (p_test < (k + 1) / 10)
        if m.sum() > 20:
            confiance.append([round(float(p_test[m].mean()), 3), round(float(y[test][m].mean()), 3)])
    print("  quand il dit… il arrive :", " ".join(f"{a:.0%}→{b:.0%}" for a, b in confiance))
    # Quelques exemples pour vérifier que le navigateur trouve les mêmes nombres (tests/reseau.test.js).
    exemples = [{"moi": (moi[i][moi[i].any(1)] / 60).round(5).ravel().tolist(), "lui": (lui[i][lui[i].any(1)] / 60).round(5).ravel().tolist(), "bataille": bat[i].tolist(), "chance": round(float(p), 5)} for i, p in zip(test[::max(1, len(test) // 4)][:4], p_test[::max(1, len(test) // 4)][:4])]
    garde["note"] = {"avec": AVEC, "batailles": len(numeros), "instants": len(y), "juste": round(r["juste"], 4), "perte": round(r["perte"], 4), "temoin": round(t["juste"], 4), "perteTemoin": round(t["perte"], 4), "courbe": courbe, "parTour": par_tour, "confiance": confiance}
    json.dump(garde, open("ia/poids/coup-d-oeil.json", "w", encoding="utf-8"))
    json.dump(exemples, open("tests/exemples-reseau.json", "w", encoding="utf-8"))


if __name__ == "__main__":
    main()
