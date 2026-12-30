"""Les machines de siège et les tours vues du ciel, pour la carte de bataille. python3 engins.py
Modèles : 0 A.D., © Wildfire Games, CC BY-SA 3.0. Images dérivées sous la même licence."""
import random, sys
import cv2, numpy as np
import modeles as M, traceur as T

ENGINS = {  # nom : (acteur, pose, mètres de côté sur l'image)
    "scorpion": ("units/romans/siege_scorpio.xml", ("idle", 0.0), 8),
    "baliste": ("units/romans/siege_onager.xml", ("idle", 0.0), 11),
    "belier": ("units/romans/siege_ram.xml", ("idle", 0.0), 13),
    "tourmobile": ("structures/hellenes/siege_tower.xml", ("idle", 0.0), 16),
    "tour": ("structures/romans/siege_wall_tower.xml", ("idle", 0.0), 13),
}
ordre = sys.argv[1].split(",") if len(sys.argv) > 1 else ENGINS
vues = []
for nom in ordre:
    a, pose, cote = ENGINS[nom]
    h = random.Random(4)
    b = M.assembler(a, h, pose, (0.55, 0.42, 0.24))
    lo, hi = M.bornes(b)
    c, taille = (lo + hi) / 2, max(hi[0] - lo[0], hi[2] - lo[2]) * 1.08
    S = T.Scene()
    S.poser(S.objet(b), (0, 0, 0))
    N = 288
    ciel = np.ones((8, 16, 3), np.float32) * 1.15
    # Une lumière presque d'en haut : l'image tourne avec la carte, l'ombre ne doit pas mentir.
    col, aux = S.rendre(N, N, 48, oeil=(c[0], hi[1] + 50, c[2]), vers=(c[0], lo[1], c[2]), soleil=(-0.16, 1, 0.12), couleur_soleil=(3.2, 2.9, 2.4), ciel=ciel, ortho=taille / 2, haut=(0, 0, -1), srayon=0.2, rebonds=3, lissage=0.25)
    al = np.clip(aux[..., 6], 0, 1)
    im = np.clip(col / np.maximum(al, 1e-3)[..., None], 0, None)
    im = np.clip(1.25 * im / (1 + 0.45 * im), 0, 1) ** (1 / 2.2)
    im = np.clip((im - 0.5) * 1.18 + 0.52, 0, 1)
    # Un trait d'encre autour, comme pour les hommes et les tentes.
    dur = (al > 0.5).astype(np.uint8)
    trait = cv2.GaussianBlur(cv2.dilate(dur, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))).astype(np.float32), (0, 0), 1)
    encre = np.array([0.09, 0.063, 0.05])
    A = np.maximum(al, trait)
    rgb = im * al[..., None] + encre * (1 - al[..., None])
    out = np.dstack([rgb[..., ::-1], A])
    cv2.imwrite(f"sortie/engin-{nom}.png", (np.clip(out, 0, 1) * 255).astype(np.uint8))
    print(nom, "modèle", np.round(hi - lo, 1), "mètres sur l'image", round(taille * 0.44, 1), flush=True)
