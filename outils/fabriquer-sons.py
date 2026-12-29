"""Mélange les enregistrements du jeu libre 0 A.D. en sons de bataille.

Usage : python outils/fabriquer-sons.py CHEMIN/0ad/binaries/data/mods/public/audio
Il faut numpy et ffmpeg. Les sons produits restent sous licence CC BY-SA 3.0 (voir sons/LICENCE.md).
"""
import subprocess, sys
from pathlib import Path
import numpy as np

HZ = 44100
SRC = Path(sys.argv[1])
SORTIE = Path(__file__).resolve().parent.parent / "sons"
rng = np.random.default_rng(216)


def lire(chemin):
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", str(chemin), "-ac", "1", "-ar", str(HZ), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(brut, np.float32).astype(np.float64)
    fort = np.flatnonzero(np.abs(x) > 0.01)
    if len(fort) == 0:
        return None
    x = x[max(0, fort[0] - 200): fort[-1] + 800]
    return x / (np.abs(x).max() + 1e-9)


def famille(*motifs, sauf=()):
    sons = [lire(f) for m in motifs for f in sorted(SRC.glob(m)) if not any(s in f.name for s in sauf)]
    return [s for s in sons if s is not None]


def ralentir(x, k):
    """k < 1 : plus grave et plus long ; k > 1 : plus aigu et plus court."""
    n = int(len(x) / k)
    return np.interp(np.arange(n) * k, np.arange(len(x)), x)


def filtre(x, bas=None, haut=None):
    s = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / HZ)
    if haut:
        s *= 1 / np.sqrt(1 + (f / haut) ** 6)
    if bas:
        s *= 1 / np.sqrt(1 + (bas / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(s, len(x))


def fondu(x, entree=0.0, sortie=0.0):
    x = x.copy()
    if entree:
        n = int(entree * HZ); x[..., :n] *= np.linspace(0, 1, n) ** 1.5
    if sortie:
        n = int(sortie * HZ); x[..., -n:] *= np.linspace(1, 0, n) ** 1.5
    return x


class Scene:
    """Une scène stéréo où l'on pose des sons, proches ou lointains."""
    def __init__(self, duree):
        self.n = int(duree * HZ)
        self.xy = np.zeros((2, self.n + 6 * HZ))

    def poser(self, son, t, gain=1.0, pan=0.0, loin=0.0):
        if loin:
            son = filtre(son, haut=9000 * (1 - loin) + 700)
        i = int(t * HZ); j = min(i + len(son), self.xy.shape[1])
        if i < 0 or j <= i:
            return
        s = son[: j - i] * gain * (1 - 0.6 * loin)
        a = (pan + 1) * np.pi / 4
        self.xy[0, i:j] += s * np.cos(a)
        self.xy[1, i:j] += s * np.sin(a)

    def semer(self, sons, nombre, t0, t1, gain, ton=(0.9, 1.1), loin=(0, 0.6), forme=None):
        for _ in range(nombre):
            u = rng.random() if forme is None else forme(rng.random())
            s = ralentir(sons[rng.integers(len(sons))], rng.uniform(*ton))
            self.poser(s, t0 + (t1 - t0) * u, gain * rng.uniform(0.45, 1), rng.uniform(-0.9, 0.9), rng.uniform(*loin))


def plein_air(xy, force=0.22, duree=1.1):
    """L'écho court et sourd d'une vallée : il fond ensemble des sons pris séparément."""
    n = int(duree * HZ)
    t = np.arange(n) / HZ
    sortie = xy.copy()
    for c in range(2):
        ri = filtre(rng.standard_normal(n) * np.exp(-t * 5.5), bas=120, haut=2600)
        ri /= np.sqrt((ri ** 2).sum())
        m = xy.shape[1] + n
        echo = np.fft.irfft(np.fft.rfft(xy[c], m) * np.fft.rfft(ri, m), m)[: xy.shape[1]]
        sortie[c] += force * echo
    return sortie


def boucler(xy, duree, marge=0.5):
    """La fin se verse dans le début : la boucle n'a pas de couture. On ajoute une marge de chaque côté."""
    n = int(duree * HZ)
    b = xy[:, :n].copy()
    reste = xy[:, n: 2 * n]
    b[:, : reste.shape[1]] += reste
    m = int(marge * HZ)
    return np.concatenate([b[:, -m:], b, b[:, :m]], axis=1)


def ecrire(nom, xy, niveau, debit="112k"):
    """niveau : volume efficace visé, en dB. Un écrêtage doux garde les chocs sans saturer."""
    xy = np.stack([filtre(c, bas=35) for c in xy])
    efficace = np.sqrt((xy ** 2).mean()) + 1e-12
    xy = np.tanh(xy * (10 ** (niveau / 20) / efficace) * 1.1) / 1.1
    crete = np.abs(xy).max()
    if crete > 0.93:
        xy *= 0.93 / crete
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(HZ), "-ac", "2", "-i", "-", "-b:a", debit, str(SORTIE / f"{nom}.mp3")],
                   input=xy.T.astype(np.float32).tobytes(), check=True)
    print(f"{nom:16s} {xy.shape[1] / HZ:5.1f} s  efficace {20 * np.log10(np.sqrt((xy ** 2).mean())):6.1f} dB  crête {np.abs(xy).max():.2f}")


hurle = famille("actor/human/death/male_death_*.ogg", "actor/human/death/death_*.ogg")
bois = famille("attack/impact/shield_wood*.ogg")
metal = famille("attack/impact/shield_metal*.ogg")
glaive = famille("attack/weapon/sword_attack*.ogg", "attack/weapon/swordhit*.ogg")
lance = famille("attack/weapon/spear_attack*.ogg", "attack/weapon/pike_attack*.ogg")
chair = famille("attack/impact/flesh*.ogg")
jet = famille("attack/weapon/jav_attack*.ogg")
arc = famille("attack/weapon/bow_attack*.ogg")
vol = famille("attack/weapon/arrowfly*.ogg")
fleche_sol = famille("attack/impact/arrow_dirt*.ogg", "attack/impact/arrow_wood*.ogg")
fleche_bouclier = famille("attack/impact/arrow_wood*.ogg", "attack/impact/arrow_metal*.ogg")
sabots = famille("actor/mounted/movement/mstep*.ogg")
cheval = famille("actor/fauna/animal/horse_*.ogg", sauf=("death",))
cheval_mort = famille("actor/fauna/death/death_horse*.ogg", "actor/mounted/death/*.ogg")
marche = famille("actor/human/movement/Footsteps/Footstep_Grass_Walking.ogg", "actor/human/movement/Footsteps/Footstep_Gravel_Walking.ogg")
course = famille("actor/human/movement/Footsteps/Footstep_Grass_Running.ogg", "actor/human/movement/Footsteps/Footstep_Gravel_Running.ogg")
voix = {
    "grec": famille("voice/greek/civ/civ_male_*.ogg"),
    "rome": famille("voice/latin/civ/civ_male_*.ogg"),
    "perse": famille("voice/persian/civ/civ_male_*.ogg"),
}
toutes = sum(voix.values(), [])
for nom, f in dict(hurle=hurle, bois=bois, metal=metal, glaive=glaive, lance=lance, chair=chair, jet=jet, arc=arc, vol=vol, sabots=sabots, cheval=cheval, marche=marche, course=course, **voix).items():
    print(nom, len(f), end=" ; ")
print()


def clameur(scene, voix_, nombre, t0, t1, gain, forme=None, ton=(0.72, 1.0)):
    """Beaucoup de voix graves qui se couvrent : on n'entend plus de mots, seulement une foule."""
    scene.semer(voix_, nombre, t0, t1, gain, ton=ton, loin=(0.25, 0.85), forme=forme)


# ---------- Boucles ----------
def boucle(nom, duree, remplir, niveau, force=0.22):
    s = Scene(duree)
    remplir(s, duree)
    ecrire(nom, boucler(plein_air(s.xy, force), duree), niveau)


def melee(s, d):
    s.semer(bois, int(d * 7), 0, d, 0.9, ton=(0.6, 1.0))
    s.semer(metal, int(d * 5), 0, d, 0.5, ton=(0.7, 1.05))
    s.semer(glaive, int(d * 6), 0, d, 0.5, ton=(0.75, 1.05))
    s.semer(lance, int(d * 6), 0, d, 0.5, ton=(0.7, 1.0))
    s.semer(chair, int(d * 1.6), 0, d, 0.8, ton=(0.7, 0.95))
    s.semer(hurle, int(d * 1.5), 0, d, 0.42, ton=(0.78, 1.0), loin=(0.2, 0.85))
    clameur(s, toutes, int(d * 16), 0, d, 0.3)


def rumeur(s, d):
    clameur(s, toutes, int(d * 15), 0, d, 0.3)
    s.semer(bois, int(d * 1.6), 0, d, 0.35, ton=(0.55, 0.8), loin=(0.4, 0.9))
    s.semer(metal, int(d * 1.2), 0, d, 0.12, ton=(0.8, 1.0), loin=(0.4, 0.9))


def massacre(s, d):
    s.semer(hurle, int(d * 5), 0, d, 0.8, ton=(0.8, 1.08), loin=(0, 0.7))
    s.semer(chair, int(d * 4), 0, d, 0.9, ton=(0.7, 1.0))
    s.semer(glaive, int(d * 3), 0, d, 0.35, ton=(0.75, 1.0))
    s.semer(course, int(d * 4), 0, d, 0.3, ton=(0.9, 1.1))
    clameur(s, toutes, int(d * 7), 0, d, 0.25, ton=(0.85, 1.1))


def galop(s, d):
    s.semer(sabots, int(d * 17), 0, d, 0.8, ton=(0.72, 1.0), loin=(0, 0.6))
    s.semer([filtre(x, haut=200) for x in sabots], int(d * 12), 0, d, 1.5, ton=(0.5, 0.7), loin=(0, 0.3))
    s.semer(cheval, int(d * 0.5), 0, d, 0.3, ton=(0.9, 1.0), loin=(0.2, 0.8))


def pas(sons, densite):
    def remplir(s, d):
        s.semer(sons, int(d * densite), 0, d, 0.7, ton=(0.8, 1.0), loin=(0, 0.75))
        s.semer(metal, int(d * 2.4), 0, d, 0.07, ton=(1.0, 1.3), loin=(0.3, 0.8))
        s.semer(bois, int(d * 1.4), 0, d, 0.12, ton=(0.7, 1.0), loin=(0.4, 0.9))
    return remplir


boucle("melee", 22, melee, -17)
boucle("rumeur", 18, rumeur, -23)
boucle("massacre", 16, massacre, -18)
boucle("galop", 12, galop, -17)
boucle("marche", 14, pas(marche, 12), -23)
boucle("course", 10, pas(course, 16), -20)
for nom, fichier, t0, duree, niveau in [("plaine", "ambient/dayscape/day_temperate_gen_01.ogg", 5, 60, -30), ("vent", "ambient/weather/wind_11.ogg", 10, 45, -30)]:
    brut = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-t", str(duree + 3), "-i", str(SRC / fichier), "-ac", "2", "-ar", str(HZ), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    xy = np.frombuffer(brut, np.float32).reshape(-1, 2).T.astype(np.float64)
    n = int(duree * HZ); m = xy.shape[1] - n
    xy = np.concatenate([fondu(xy[:, :n], entree=m / HZ), np.zeros((2, m))], axis=1) + np.concatenate([np.zeros((2, n)), fondu(xy[:, n:], sortie=m / HZ)], axis=1)
    ecrire(nom, boucler(xy, duree), niveau, "80k")


# ---------- Moments ----------
def moment(nom, duree, remplir, niveau, force=0.28, sortie=0.8):
    s = Scene(duree)
    remplir(s)
    ecrire(nom, fondu(plein_air(s.xy, force)[:, : int(duree * HZ)], sortie=sortie), niveau)


monte = lambda u: u ** 0.55           # de plus en plus dense
d_un_coup = lambda u: u ** 2.2        # presque tout au début


def boum(s, t, gain=1.6):
    for _ in range(5):
        s.poser(filtre(ralentir(bois[rng.integers(len(bois))], rng.uniform(0.28, 0.4)), haut=420), t + rng.random() * 0.05, gain, rng.uniform(-0.4, 0.4))


# Peu de voix grecques dans la source : on les renforce avec des voix graves des autres.
voix["grec"] = voix["grec"] * 6 + toutes[4::2]
for nation, v in voix.items():
    def cri(s, v=v):
        clameur(s, v, 150, 0, 3.0, 0.5, forme=monte, ton=(0.7, 0.98))
        s.semer(hurle, 10, 0.8, 3.0, 0.3, ton=(0.7, 0.85), loin=(0.4, 0.8))
        s.semer(bois, 16, 0.3, 3.0, 0.4, ton=(0.55, 0.8), loin=(0.2, 0.7))
    moment(f"cri-{nation}", 5.0, cri, -17, sortie=1.6)

for i in (1, 2):
    def victoire(s):
        clameur(s, toutes, 210, 0, 3.6, 0.5, forme=d_un_coup, ton=(0.76, 1.08))
        # Les armes frappent les boucliers, de plus en plus vite.
        t, ecart = 0.5, 0.52
        while t < 5.2:
            for _ in range(16):
                s.poser(ralentir(bois[rng.integers(len(bois))], rng.uniform(0.6, 0.85)), t + rng.normal(0, 0.022), 0.5, rng.uniform(-0.8, 0.8), rng.uniform(0.1, 0.6))
            t += ecart; ecart = max(0.24, ecart * 0.93)
        clameur(s, toutes, 90, 2.4, 5.4, 0.42, ton=(0.78, 1.05))
    moment(f"victoire-{i}", 6.5, victoire, -16, sortie=1.4)

for i in (1, 2, 3):
    def choc(s):
        clameur(s, toutes, 55, 0, 0.7, 0.35, forme=monte)
        boum(s, 0.55, 2.2); boum(s, 0.66, 1.5)
        s.semer(bois, 46, 0.52, 1.0, 1.1, ton=(0.5, 0.95), loin=(0, 0.4), forme=d_un_coup)
        s.semer(metal, 26, 0.52, 1.1, 0.7, ton=(0.6, 0.95), loin=(0, 0.4), forme=d_un_coup)
        s.semer(lance, 16, 0.55, 1.6, 0.6, ton=(0.7, 0.95))
        s.semer(chair, 6, 0.6, 1.6, 0.9, ton=(0.6, 0.9))
        s.semer(hurle, 11, 0.62, 2.6, 0.55, ton=(0.8, 1.0), loin=(0.1, 0.7))
        clameur(s, toutes, 40, 0.8, 3.0, 0.3)
    moment(f"choc-{i}", 4.2, choc, -15, sortie=1.3)

for i in (1, 2):
    def choc_cavalerie(s):
        s.semer(sabots, 60, 0, 1.4, 0.8, ton=(0.65, 0.95), forme=monte)
        boum(s, 1.25, 2.4); boum(s, 1.4, 2.0)
        s.semer(bois, 30, 1.2, 1.9, 1.0, ton=(0.45, 0.9), loin=(0, 0.4), forme=d_un_coup)
        s.semer(cheval_mort, 4, 1.3, 2.6, 0.7, ton=(0.85, 1.0), loin=(0.1, 0.4))
        s.semer(cheval, 5, 0.4, 3.0, 0.5, ton=(0.85, 1.0), loin=(0.1, 0.5))
        s.semer(hurle, 14, 1.3, 3.4, 0.6, ton=(0.8, 1.05), loin=(0.1, 0.7))
        s.semer(chair, 8, 1.3, 2.4, 0.9, ton=(0.6, 0.9))
    moment(f"choc-cavalerie-{i}", 5.0, choc_cavalerie, -15, sortie=1.4)

for i in (1, 2, 3):
    def javelots(s):
        s.semer(jet, 34, 0, 0.7, 0.6, ton=(0.75, 1.05), loin=(0, 0.5))
        s.semer(vol, 16, 0.25, 0.9, 0.3, ton=(0.55, 0.75), loin=(0.1, 0.5))
        s.semer(bois, 22, 0.95, 1.7, 0.75, ton=(0.8, 1.25), loin=(0.1, 0.6))
        s.semer(fleche_sol, 16, 0.95, 1.9, 0.5, ton=(0.55, 0.8), loin=(0.1, 0.6))
        s.semer(chair, 4, 1.0, 1.6, 0.8, ton=(0.8, 1.0))
        s.semer(hurle, 4, 1.1, 1.9, 0.55, ton=(0.85, 1.05), loin=(0.2, 0.6))
    moment(f"javelots-{i}", 3.0, javelots, -19)

    def fleches(s):
        s.semer(arc, 60, 0, 0.55, 0.45, ton=(0.75, 1.0), loin=(0, 0.6))
        s.semer(vol, 40, 0.2, 1.5, 0.45, ton=(0.75, 1.1), loin=(0.1, 0.6))
        s.semer(fleche_bouclier, 50, 1.5, 2.6, 0.6, ton=(0.8, 1.15), loin=(0.15, 0.7))
        s.semer(fleche_sol, 26, 1.5, 2.7, 0.35, ton=(0.8, 1.1), loin=(0.2, 0.7))
        s.semer(hurle, 5, 1.7, 2.9, 0.5, ton=(0.85, 1.05), loin=(0.2, 0.7))
    moment(f"fleches-{i}", 4.0, fleches, -20)

for i in (1, 2):
    def deroute(s):
        s.semer(hurle, 26, 0, 3.6, 0.65, ton=(0.85, 1.12), loin=(0, 0.8), forme=d_un_coup)
        clameur(s, toutes, 90, 0, 4.0, 0.4, forme=d_un_coup, ton=(0.92, 1.2))
        s.semer(course, 34, 0.3, 5.0, 0.4, ton=(0.95, 1.2))
        # On jette les boucliers pour courir plus vite.
        s.semer(bois, 14, 0.3, 3.0, 0.5, ton=(0.6, 0.9)); s.semer(metal, 10, 0.3, 3.0, 0.35, ton=(0.6, 0.9))
    moment(f"deroute-{i}", 6.0, deroute, -17, sortie=2.4)

ordre = rng.permutation(len(hurle))
for i in range(8):
    def cri_seul(s, i=i):
        s.poser(ralentir(hurle[ordre[i]], rng.uniform(0.86, 1.0)), 0.02, 1, rng.uniform(-0.2, 0.2), 0.15)
    moment(f"blesse-{i + 1}", 2.4, cri_seul, -24, force=0.4)
for i in range(3):
    def hennir(s, i=i):
        s.poser(ralentir(cheval[(i * 3) % len(cheval)], 0.92), 0.02, 1, 0, 0.15)
    moment(f"cheval-{i + 1}", 2.6, hennir, -24, force=0.4)


def boucliers(coups):
    def remplir(s):
        for t in coups:
            boum(s, t, 1.4)
            for _ in range(26):
                s.poser(ralentir(bois[rng.integers(len(bois))], rng.uniform(0.5, 0.75)), t + rng.normal(0, 0.018), 0.5, rng.uniform(-0.8, 0.8), rng.uniform(0.1, 0.6))
    return remplir


moment("tour", 2.8, boucliers([0.05, 0.6, 1.15]), -18)
moment("ordre", 0.7, lambda s: s.poser(ralentir(bois[2], 0.8), 0.01, 1, 0, 0.35), -27, force=0.2, sortie=0.3)
moment("choisir", 0.5, lambda s: s.poser(ralentir(bois[5], 1.15), 0.01, 1, 0, 0.55), -31, force=0.15, sortie=0.2)


# ---------- Alertes : trois rythmes de tambour, courts et sourds ----------
# On reconnaît le message au rythme : deux coups graves, trois coups qui montent, un coup sec.
def coup(t0, duree=0.75, haut=None, ton=1.0):
    brut = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-t", str(duree), "-i", str(SRC / "music/Taiko_1.ogg"), "-ac", "1", "-ar", str(HZ), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = fondu(np.frombuffer(brut, np.float32).astype(np.float64), sortie=duree * 0.7)
    return ralentir(filtre(x / np.abs(x).max(), haut=haut), ton)


grave, moyen, sec = coup(42.01, haut=1400), coup(7.54, 0.5, haut=2600), coup(3.85, 0.4, haut=3200)
def alerte(nom, coups, duree, niveau):
    s = Scene(duree)
    for x, t, g in coups:
        s.poser(x, t, g)
    ecrire(nom, fondu(plein_air(s.xy, 0.2)[:, : int(duree * HZ)], sortie=0.4), niveau, "80k")


alerte("alerte-mal", [(grave, 0.02, 0.7), (grave, 0.32, 1.0)], 1.4, -22)
alerte("alerte-bien", [(moyen, 0.02, 0.5), (ralentir(moyen, 1.12), 0.17, 0.65), (ralentir(moyen, 1.26), 0.32, 0.85)], 1.3, -22)
alerte("alerte-info", [(sec, 0.02, 1.0)], 0.8, -25)


# ---------- Carthage : une armée où l'on crie dans dix langues (Polybe, 15.12) ----------
def cri_mele(s):
    clameur(s, toutes, 170, 0, 3.2, 0.5, forme=monte, ton=(0.66, 1.06))
    s.semer(hurle, 16, 0.6, 3.2, 0.32, ton=(0.7, 0.95), loin=(0.3, 0.8))
    s.semer(metal, 14, 0.3, 3.0, 0.25, ton=(0.6, 0.8), loin=(0.2, 0.7))
moment("cri-carthage", 5.2, cri_mele, -17, sortie=1.6)

fronde = famille("attack/weapon/sling*.ogg")
pierre = famille("attack/impact/shield_wood*.ogg", "attack/impact/shield_metal*.ogg", "attack/impact/arrow_dirt*.ogg")
for i in (1, 2):
    def pierres(s):
        s.semer(fronde, 26, 0, 1.0, 0.7, ton=(0.8, 1.1), loin=(0, 0.5))
        s.semer(pierre, 18, 1.0, 2.4, 0.5, ton=(1.0, 1.5), loin=(0.3, 0.8))
    moment(f"pierres-{i}", 3.0, pierres, -21, sortie=0.8)
