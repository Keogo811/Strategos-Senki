"""L'instinct : quel plan choisir ? Io et Ia l'apprennent en rêvant, génération après génération.

Usage : python entrainement/generations.py <générations> [batailles par génération] [dossier de travail]

À chaque génération :
  1. les deux élèves jouent des batailles avec l'instinct qu'ils ont (entrainement/rever.js, deux programmes) ;
  2. à certains moments on arrête tout, et on imagine dix minutes de suite avec chacun des quinze plans ;
     le coup d'œil juge la fin de chaque rêve : c'est la leçon ;
  3. un instinct tout neuf apprend, avec toutes les leçons, à donner d'un seul regard les bons plans ;
  4. mieux il joue, mieux il choisit les batailles de la génération suivante. AlphaZero marche comme ça.

Avant d'apprendre une leçon, on lui demande sa réponse : c'est un contrôle sur des questions jamais vues.
Io et Ia rêvent les mêmes batailles, mais ne les notent pas pareil : Io compte ses hommes, Ia ceux d'en face.

Un premier essai par renforcement pur (jouer, puis renforcer ce qui a gagné) n'avançait pas : une bataille
entière ne donne qu'une réponse, gagné ou perdu, et le hasard y pèse trop. Voir docs/cours-reseau.md.
"""
import base64
import json
import os
import subprocess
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

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N_ENTREE, N_PLANS, CACHE = 232, 15, 24  # 32 nombres sur la situation, et 200 que le coup d'œil en a retenu
OUBLI, BRUIT = 1.5, 0.5  # contre le par-cœur : beaucoup d'entrées et peu de leçons
NETTETE = 0.03  # plus petit : il mise tout sur son plan préféré ; plus grand : il hésite
GARDEES = {0, 1, 3, 7, 15, 31, 63}


class Instinct(nn.Module):
    def __init__(self):
        super().__init__()
        self.couches = nn.Sequential(nn.Linear(N_ENTREE, CACHE), nn.ReLU(), nn.Linear(CACHE, CACHE), nn.ReLU(), nn.Linear(CACHE, N_PLANS))

    def forward(self, x):
        return self.couches(x)


def en_texte(a):
    a = np.asarray(a, np.float32).ravel()
    e = float(np.abs(a).max()) or 1.0
    return {"poids": base64.b64encode(np.round(a / e * 32767).astype("<i2").tobytes()).decode(), "echelle": e}


def exporter(reseau, norme, fichier, generation, lecons):
    couches = [{"entrees": c.weight.shape[1], "sorties": c.weight.shape[0], "poids": en_texte(c.weight.detach().numpy()), "biais": en_texte(c.bias.detach().numpy())} for c in reseau.couches if hasattr(c, "weight")]
    json.dump({"norme": {"moyenne": norme[0].round(4).tolist(), "ecart": norme[1].round(4).tolist()}, "couches": couches, "plans": N_PLANS, "generation": generation, "lecons": lecons}, open(fichier, "w", encoding="utf-8"))


def mesurer_norme(x):
    """Ramener chaque nombre d'entrée autour de zéro : sinon les plus grands écrasent les autres."""
    return x.mean(0), x.std(0) + 0.05


def controler(reseau, norme, x, notes, avant):
    """Sur des leçons jamais vues : que vaut le plan choisi, comparé au meilleur rêve, à un plan au hasard,
    et à quelqu'un qui jouerait toujours le plan le mieux noté jusqu'ici (« têtu ») ?"""
    p = np.exp(nn.functional.log_softmax(reseau(torch.from_numpy(((x - norme[0]) / norme[1]).astype(np.float32))), 1).detach().numpy())
    choix, tetu = notes[np.arange(len(notes)), p.argmax(1)], notes[:, int(avant.mean(0).argmax())] if len(avant) else notes.mean(1)
    return {"note": float(choix.mean()), "hasard": float(notes.mean()), "tetu": float(tetu.mean()), "meilleur": float(notes.max(1).mean()), "entropie": float(-(p * np.log(p + 1e-9)).sum(1).mean()), "plans": p.mean(0).round(3).tolist()}


def apprendre(x, notes, norme, hasard):
    """Un élève tout neuf, avec toutes les leçons. On cherche des chances qui donnent la meilleure note en
    moyenne : la somme, sur les quinze plans, de sa chance fois son avantage. Le petit terme d'entropie
    l'empêche de tout miser sur un seul plan ; le bruit et l'oubli l'empêchent d'apprendre par cœur."""
    reseau = Instinct()
    with torch.no_grad():
        derniere = [c for c in reseau.couches if hasattr(c, "weight")][-1]
        derniere.weight.data[:] = derniere.weight.data * 0.05
    optimiseur = torch.optim.AdamW(reseau.parameters(), lr=2e-3, weight_decay=OUBLI)
    avantage, z = (notes - notes.mean(1, keepdims=True)).astype(np.float32), ((x - norme[0]) / norme[1]).astype(np.float32)
    for _ in range(400 + len(x) // 8):
        i = hasard.integers(0, len(x), min(128, len(x)))
        logp = nn.functional.log_softmax(reseau(torch.from_numpy((z[i] + hasard.normal(0, BRUIT, z[i].shape)).astype(np.float32))), 1)
        p = logp.exp()
        perte = -(p * torch.from_numpy(avantage[i])).sum(1).mean() + (p * logp).sum(1).mean() * NETTETE
        optimiseur.zero_grad()
        perte.backward()
        optimiseur.step()
    return reseau


def emporter(poids, fichier, histoire):
    """Ce que le jeu emporte : la dernière génération, et quelques anciennes pour l'école. Refait à chaque
    génération : on peut arrêter le programme quand on veut."""
    n = histoire[-1]["generation"]
    choix = sorted({0, *(g for g in GARDEES if g < n), n})
    sortie = {c: [json.load(open(fichier(c, g))) for g in choix] for c in ("io", "ia")}
    sortie["histoire"], sortie["avec"] = histoire, AVEC
    json.dump(sortie, open(os.path.join(poids, "instincts.json"), "w", encoding="utf-8"), ensure_ascii=False)


def main():
    generations, batailles = int(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 120
    travail = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ICI, "entrainement", "travail")
    os.makedirs(travail, exist_ok=True)
    poids, hasard = os.path.join(ICI, "ia", "poids"), np.random.default_rng(5)
    torch.manual_seed(3)
    eleves = {c: Instinct() for c in ("io", "ia")}
    with torch.no_grad():  # au départ, tous les plans se valent : la génération 0 joue au hasard
        for e in eleves.values():
            derniere = [c for c in e.couches if hasattr(c, "weight")][-1]
            derniere.weight.data[:] = derniere.weight.data * 0.05
    fichier = lambda c, g: os.path.join(travail, f"{c}-{g}.json")
    histoire, x, notes = [], np.zeros((0, N_ENTREE), np.float32), {c: np.zeros((0, N_PLANS), np.float32) for c in eleves}
    norme = (np.zeros(N_ENTREE), np.ones(N_ENTREE))
    for c in eleves:
        exporter(eleves[c], norme, fichier(c, 0), 0, 0)
    print(f"{AVEC} | {generations} générations de {batailles} batailles", flush=True)
    for g in range(generations):
        t0 = time.time()
        json.dump({"io": fichier("io", g), "ia": fichier("ia", g), "oeil": os.path.join(poids, "coup-d-oeil.json")}, open(os.path.join(travail, "reglages.json"), "w", encoding="utf-8"))
        sorties = [os.path.join(travail, f"reves-{g}-{k}.jsonl") for k in range(2)]
        # Des leçons déjà rêvées ? On les relit : on peut arrêter le programme et le relancer plus tard.
        jobs = [] if all(os.path.exists(s) for s in sorties) else [subprocess.Popen(["node", os.path.join(ICI, "entrainement", "rever.js"), os.path.join(travail, "reglages.json"), str(1_000_000 + g * 10_000 + k * 5_000), str(batailles // 2), sorties[k]], stdout=subprocess.DEVNULL) for k in range(2)]
        for j in jobs:
            j.wait()
        neuves = [json.loads(l) for s in sorties for l in open(s) if l.strip()]
        nx = np.array([l["x"] for l in neuves], np.float32)
        ligne = {"generation": g + 1, "lecons": len(x) + len(nx)}
        nn_ = {c: np.array([l[c] for l in neuves], np.float32) for c in eleves}
        for c in eleves:  # d'abord le contrôle, ensuite la leçon
            ligne[c] = controler(eleves[c], norme, nx, nn_[c], notes[c])
        x = np.concatenate([x, nx])
        norme = mesurer_norme(x)
        for c in eleves:
            notes[c] = np.concatenate([notes[c], nn_[c]])
            eleves[c] = apprendre(x, notes[c], norme, hasard)
            exporter(eleves[c], norme, fichier(c, g + 1), g + 1, len(x))
        histoire.append(ligne)
        emporter(poids, fichier, histoire)
        dire = lambda c: f"{c} {ligne[c]['note']:.3f} (hasard {ligne[c]['hasard']:.3f}, têtu {ligne[c]['tetu']:.3f}, meilleur {ligne[c]['meilleur']:.3f}, entropie {ligne[c]['entropie']:.2f})"
        print(f"génération {g + 1:3d} | {len(x)} leçons | {dire('io')} | {dire('ia')} | {time.time() - t0:.0f} s", flush=True)


if __name__ == "__main__":
    main()
