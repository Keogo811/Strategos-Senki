"""Met les scènes finies dans le jeu : une image webp et une petite carte de profondeur. python3 exporter.py <dossier de sortie>"""
import glob, os, sys
import cv2, numpy as np
from PIL import Image

dest = sys.argv[1]
os.makedirs(dest, exist_ok=True)
for f in sorted(glob.glob("sortie/*-1440.npz") + glob.glob("sortie/*-1600.npz")):
    nom = os.path.basename(f).rsplit("-", 1)[0]
    png = f.replace(".npz", ".png")
    if not os.path.exists(png) or os.path.exists(f"{dest}/{nom}.webp") and os.path.getmtime(f"{dest}/{nom}.webp") > os.path.getmtime(png):
        continue
    im = Image.open(png).convert("RGB")
    im.resize((1440, 810), Image.LANCZOS).save(f"{dest}/{nom}.webp", quality=88, method=6)
    z = np.nan_to_num(np.load(f)["z"].astype(np.float32), nan=900, posinf=900)
    p = 1 / (1 + z / 7)  # 1 tout près, 0 à l'horizon
    p = cv2.erode(cv2.medianBlur(p.astype(np.float32), 5), None)
    p = cv2.dilate(p, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))  # le premier plan déborde un peu : pas de fantôme au bord des casques
    p = cv2.GaussianBlur(cv2.resize(p, (480, 270), interpolation=cv2.INTER_AREA), (0, 0), 1.6)
    Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8)).save(f"{dest}/{nom}-relief.webp", quality=88, method=6)
    print(nom, os.path.getsize(f"{dest}/{nom}.webp") // 1024, "Ko", os.path.getsize(f"{dest}/{nom}-relief.webp") // 1024, "Ko")
