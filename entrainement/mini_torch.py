"""Un remplaçant minuscule de PyTorch, écrit avec numpy.

Il ne sait faire que ce dont nos deux scripts ont besoin, avec les mêmes noms que PyTorch. Il sert là où
PyTorch ne peut pas s'installer, et à vérifier nos scripts partout. Avec PyTorch installé, il ne sert à rien :
`import torch` passe en premier.

L'idée, en une phrase : chaque opération se souvient de ses entrées et sait renvoyer l'erreur vers elles.
C'est exactement ce que fait PyTorch, en bien plus rapide et bien plus complet.
"""
import types

import numpy as np

float32 = np.float32
_calcule = [True]


class Tensor:
    def __init__(self, data, parents=(), retour=None, requires_grad=False):
        self.data = np.asarray(data, dtype=np.float32) if not isinstance(data, np.ndarray) or data.dtype == np.float64 else data
        actif = _calcule[0]
        self.parents = tuple(p for p in parents) if actif else ()
        self.retour = retour if actif else None
        self.requires_grad = requires_grad or (actif and any(p.requires_grad for p in self.parents))
        self.grad = None

    shape = property(lambda s: s.data.shape)

    def _recevoir(self, g):
        if not self.requires_grad:
            return
        # Une valeur recopiée sur plusieurs lignes reçoit la somme de leurs erreurs.
        while g.ndim > self.data.ndim:
            g = g.sum(0)
        for axe, n in enumerate(self.data.shape):
            if n == 1 and g.shape[axe] != 1:
                g = g.sum(axe, keepdims=True)
        self.grad = g if self.grad is None else self.grad + g

    def backward(self):
        ordre, vus = [], set()

        def visiter(t):
            pile = [(t, False)]
            while pile:
                n, fini = pile.pop()
                if fini:
                    ordre.append(n)
                elif id(n) not in vus and n.requires_grad:
                    vus.add(id(n))
                    pile.append((n, True))
                    pile.extend((p, False) for p in n.parents)

        visiter(self)
        self.grad = np.ones_like(self.data)
        for t in reversed(ordre):
            if t.retour is not None:
                t.retour(t.grad)
                t.grad = None  # seules les feuilles gardent leur gradient

    # ---------- les opérations ----------
    def __add__(self, o):
        o = _t(o)
        return Tensor(self.data + o.data, (self, o), lambda g: (self._recevoir(g), o._recevoir(g)))

    def __neg__(self):
        return self * -1.0

    def __sub__(self, o):
        return self + (-_t(o))

    def __rsub__(self, o):
        return _t(o) + (-self)

    def __mul__(self, o):
        o = _t(o)
        return Tensor(self.data * o.data, (self, o), lambda g: (self._recevoir(g * o.data), o._recevoir(g * self.data)))

    def __truediv__(self, k):
        return self * (1.0 / k)

    __radd__, __rmul__ = __add__, __mul__

    def __matmul__(self, o):
        a, b = self.data, o.data

        def retour(g):
            self._recevoir(g @ b.T)
            o._recevoir(a.reshape(-1, a.shape[-1]).T @ g.reshape(-1, g.shape[-1]))

        return Tensor(a @ b, (self, o), retour)

    def __getitem__(self, i):
        i = tuple(x.data if isinstance(x, Tensor) else x for x in i) if isinstance(i, tuple) else i.data if isinstance(i, Tensor) else i

        def retour(g):
            plein = np.zeros_like(self.data)
            np.add.at(plein, i, g)
            self._recevoir(plein)

        return Tensor(self.data[i], (self,), retour)

    def relu(self):
        m = self.data > 0
        return Tensor(self.data * m, (self,), lambda g: self._recevoir(g * m))

    def exp(self):
        y = np.exp(self.data)
        return Tensor(y, (self,), lambda g: self._recevoir(g * y))

    def sum(self, dim=None):
        forme = self.data.shape
        return Tensor(self.data.sum(dim), (self,), lambda g: self._recevoir(np.broadcast_to(g if dim is None else np.expand_dims(g, dim), forme).copy()))

    def mean(self, dim=None):
        return self.sum(dim) / (self.data.size if dim is None else self.data.shape[dim])

    def amax(self, dim):
        i = np.expand_dims(self.data.argmax(dim), dim)

        def retour(g):
            plein = np.zeros_like(self.data)
            np.put_along_axis(plein, i, np.expand_dims(g, dim), dim)
            self._recevoir(plein)

        return Tensor(np.take_along_axis(self.data, i, dim).squeeze(dim), (self,), retour)

    def squeeze(self, dim):
        return Tensor(self.data.squeeze(dim), (self,), lambda g: self._recevoir(np.expand_dims(g, dim)))

    def unsqueeze(self, dim):
        return Tensor(np.expand_dims(self.data, dim), (self,), lambda g: self._recevoir(g.squeeze(dim)))

    def detach(self):
        return Tensor(self.data)

    def item(self):
        return float(self.data)

    def numpy(self):
        return self.data

    def __len__(self):
        return len(self.data)


def _t(x):
    return x if isinstance(x, Tensor) else Tensor(np.float32(x))


def from_numpy(a):
    return Tensor(a)


def tensor(a, dtype=None):
    return Tensor(np.array(a, dtype=dtype))


def cat(liste, dim=0):
    coupes = np.cumsum([t.data.shape[dim] for t in liste])[:-1]
    return Tensor(np.concatenate([t.data for t in liste], dim), tuple(liste), lambda g: [t._recevoir(m) for t, m in zip(liste, np.split(g, coupes, dim))])


def sigmoid(t):
    y = 1 / (1 + np.exp(-t.data))
    return Tensor(y, (t,), lambda g: t._recevoir(g * y * (1 - y)))


def manual_seed(n):
    global _hasard
    _hasard = np.random.default_rng(n)


manual_seed(0)


class no_grad:
    def __enter__(self):
        self.avant, _calcule[0] = _calcule[0], False

    def __exit__(self, *_):
        _calcule[0] = self.avant


# ---------- torch.nn ----------
class Module:
    def parameters(self):
        for v in self.__dict__.values():
            for m in v if isinstance(v, (list, tuple)) else [v]:
                if isinstance(m, Module):
                    yield from m.parameters()
                elif isinstance(m, Tensor) and m.requires_grad:
                    yield m

    def __call__(self, *a):
        return self.forward(*a)


class Linear(Module):
    def __init__(self, entrees, sorties):
        k = 1 / np.sqrt(entrees)  # comme PyTorch
        self.weight = Tensor(_hasard.uniform(-k, k, (sorties, entrees)).astype(np.float32), requires_grad=True)
        self.bias = Tensor(_hasard.uniform(-k, k, sorties).astype(np.float32), requires_grad=True)

    def forward(self, x):
        w, b, poids = self.weight, self.bias, self.weight.data

        def retour(g):
            x._recevoir(g @ poids)
            plat = g.reshape(-1, g.shape[-1])
            w._recevoir(plat.T @ x.data.reshape(-1, x.data.shape[-1]))
            b._recevoir(plat.sum(0))

        return Tensor(x.data @ poids.T + b.data, (x, w, b), retour)


class ReLU(Module):
    def forward(self, x):
        return x.relu()


class Sequential(Module):
    def __init__(self, *couches):
        self.couches = list(couches)

    def forward(self, x):
        for c in self.couches:
            x = c(x)
        return x

    def __iter__(self):
        return iter(self.couches)


def _bce(logits, y):
    z, y = logits.data, y.data
    p = 1 / (1 + np.exp(-z))
    perte = np.maximum(z, 0) - z * y + np.log1p(np.exp(-np.abs(z)))
    return Tensor(perte.mean(), (logits,), lambda g: logits._recevoir(g * (p - y) / z.size))


def _log_softmax(x, dim=-1):
    z = x.data - x.data.max(dim, keepdims=True)
    lp = z - np.log(np.exp(z).sum(dim, keepdims=True))
    p = np.exp(lp)
    return Tensor(lp, (x,), lambda g: x._recevoir(g - p * g.sum(dim, keepdims=True)))


nn = types.SimpleNamespace(
    Module=Module, Linear=Linear, ReLU=ReLU, Sequential=Sequential,
    functional=types.SimpleNamespace(binary_cross_entropy_with_logits=_bce, log_softmax=_log_softmax, relu=lambda x: x.relu()),
)


# ---------- torch.optim ----------
class AdamW:
    def __init__(self, parametres, lr=1e-3, weight_decay=0.01, betas=(0.9, 0.999), eps=1e-8):
        self.p = list(parametres)
        self.param_groups = [{"lr": lr}]
        self.wd, self.betas, self.eps, self.n = weight_decay, betas, eps, 0
        self.m = [np.zeros_like(p.data) for p in self.p]
        self.v = [np.zeros_like(p.data) for p in self.p]

    def zero_grad(self):
        for p in self.p:
            p.grad = None

    def step(self):
        self.n += 1
        lr, (b1, b2) = self.param_groups[0]["lr"], self.betas
        for p, m, v in zip(self.p, self.m, self.v):
            if p.grad is None:
                continue
            m += (1 - b1) * (p.grad - m)
            v += (1 - b2) * (p.grad**2 - v)
            p.data = p.data * (1 - lr * self.wd) - lr * (m / (1 - b1**self.n)) / (np.sqrt(v / (1 - b2**self.n)) + self.eps)


optim = types.SimpleNamespace(AdamW=AdamW)
