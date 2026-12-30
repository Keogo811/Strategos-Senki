// Un petit traceur de rayons : soleil doux, ciel, rebonds, poussière éclairée, profondeur de champ.
// Appelé depuis Python (traceur.py). Des instances de maillages, un arbre par maillage, un arbre au-dessus.
#include <math.h>
#include <pthread.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float x, y, z; } V;
static inline V v3(float x, float y, float z) { return (V){x, y, z}; }
static inline V add(V a, V b) { return v3(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v3(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float k) { return v3(a.x * k, a.y * k, a.z * k); }
static inline V had(V a, V b) { return v3(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline V norm(V a) { float l = sqrtf(dot(a, a)); return l > 0 ? mul(a, 1 / l) : a; }
static inline V mixv(V a, V b, float k) { return add(mul(a, 1 - k), mul(b, k)); }
typedef struct { uint32_t s; } R;
static inline float rnd(R *r) { uint32_t x = r->s; x ^= x << 13; x ^= x >> 17; x ^= x << 5; r->s = x; return (x >> 8) * (1.0f / 16777216.0f); }

typedef struct { float lo[3], hi[3]; int32_t g, n; } Noeud;           // n>0 : feuille [g, g+n[ ; sinon enfants g et g+1
typedef struct { V p, e1, e2; } Tri;
typedef struct { float n[9], uv[6]; int32_t mat; } Att;
typedef struct { int32_t w, h; const uint8_t *d; } Tex;
typedef struct { int32_t genre, tex, tex2, decoupe; float reflet, rugo, lum, transl; float a[4]; float c[4]; } Mat; // genre 0 objet, 1 sol, 2 eau
typedef struct { int32_t racine; } Mesh;
typedef struct { int32_t mesh; float m[12], inv[12], teinte[3]; } Inst;
typedef struct {
  const Tri *tri; const Att *att; const Noeud *bn; const Mesh *mesh; const Inst *inst; const Noeud *tn; const int32_t *ti;
  const Tex *tex; const Mat *mat; const float *ciel; int32_t cw, ch;
  float soleil[3], sc[3], srayon; float brume_d, brume_h, brume_y, poussiere, pous_h; float bc[3]; float phase;
  float oeil[3], ax[3], ay[3], az[3], fov, ouverture, mise; int32_t ortho; float ohaut;
  int32_t W, H, spp, rebonds; float expo; const float *lampes; int32_t nl; // lampes : x y z rayon r v b
} Scene;

// ---------- Construire un arbre ----------
typedef struct { float lo[3], hi[3], c[3]; int32_t i; } Prim;
static int comp_axe; static int cmp(const void *a, const void *b) { float x = ((Prim *)a)->c[comp_axe], y = ((Prim *)b)->c[comp_axe]; return x < y ? -1 : x > y; }
static void boite(Prim *p, int n, float *lo, float *hi) { for (int k = 0; k < 3; k++) { lo[k] = 1e30f; hi[k] = -1e30f; } for (int i = 0; i < n; i++) for (int k = 0; k < 3; k++) { if (p[i].lo[k] < lo[k]) lo[k] = p[i].lo[k]; if (p[i].hi[k] > hi[k]) hi[k] = p[i].hi[k]; } }
static float aire(const float *lo, const float *hi) { float a = hi[0] - lo[0], b = hi[1] - lo[1], c = hi[2] - lo[2]; return a < 0 ? 0 : a * b + b * c + c * a; }
static void batir(Noeud *N, int *nn, int k, Prim *p, int d, int n, int maxf) {
  boite(p + d, n, N[k].lo, N[k].hi);
  if (n <= maxf) { N[k].g = d; N[k].n = n; return; }
  float clo[3] = {1e30f, 1e30f, 1e30f}, chi[3] = {-1e30f, -1e30f, -1e30f};
  for (int i = d; i < d + n; i++) for (int a = 0; a < 3; a++) { if (p[i].c[a] < clo[a]) clo[a] = p[i].c[a]; if (p[i].c[a] > chi[a]) chi[a] = p[i].c[a]; }
  int ba = -1, bs = 0; float bc = 1e30f;
  for (int a = 0; a < 3; a++) {
    float e = chi[a] - clo[a]; if (e < 1e-7f) continue;
    float lo[16][3], hi[16][3]; int c[16] = {0};
    for (int b = 0; b < 16; b++) for (int q = 0; q < 3; q++) { lo[b][q] = 1e30f; hi[b][q] = -1e30f; }
    for (int i = d; i < d + n; i++) { int b = (int)(15.999f * (p[i].c[a] - clo[a]) / e); c[b]++; for (int q = 0; q < 3; q++) { if (p[i].lo[q] < lo[b][q]) lo[b][q] = p[i].lo[q]; if (p[i].hi[q] > hi[b][q]) hi[b][q] = p[i].hi[q]; } }
    float ra[16]; int rc[16]; float L[3] = {1e30f, 1e30f, 1e30f}, H[3] = {-1e30f, -1e30f, -1e30f}; int s = 0;
    for (int b = 15; b > 0; b--) { for (int q = 0; q < 3; q++) { if (lo[b][q] < L[q]) L[q] = lo[b][q]; if (hi[b][q] > H[q]) H[q] = hi[b][q]; } s += c[b]; ra[b] = aire(L, H); rc[b] = s; }
    for (int q = 0; q < 3; q++) { L[q] = 1e30f; H[q] = -1e30f; } s = 0;
    for (int b = 0; b < 15; b++) { for (int q = 0; q < 3; q++) { if (lo[b][q] < L[q]) L[q] = lo[b][q]; if (hi[b][q] > H[q]) H[q] = hi[b][q]; } s += c[b]; if (!s || !rc[b + 1]) continue; float co = aire(L, H) * s + ra[b + 1] * rc[b + 1]; if (co < bc) { bc = co; ba = a; bs = b; } }
  }
  int m;
  if (ba < 0) m = d + n / 2;
  else { float e = chi[ba] - clo[ba]; int i = d, j = d + n - 1; while (i <= j) { if ((int)(15.999f * (p[i].c[ba] - clo[ba]) / e) <= bs) i++; else { Prim t = p[i]; p[i] = p[j]; p[j--] = t; } } m = i; if (m == d || m == d + n) m = d + n / 2; }
  int g = *nn; *nn += 2; N[k].g = g; N[k].n = 0;
  batir(N, nn, g, p, d, m - d, maxf); batir(N, nn, g + 1, p, m, d + n - m, maxf);
}
// Arbre d'un maillage : réordonne les triangles sur place. Rend le nombre de noeuds.
int arbre_tris(const float *pos, const float *nor, const float *uv, const int32_t *mat, int n, Tri *tri, Att *att, Noeud *N, int base_tri, int base_n) {
  Prim *p = malloc(sizeof(Prim) * n);
  for (int i = 0; i < n; i++) { const float *q = pos + 9 * i; for (int k = 0; k < 3; k++) { float a = q[k], b = q[3 + k], c = q[6 + k]; p[i].lo[k] = fminf(a, fminf(b, c)) - 1e-5f; p[i].hi[k] = fmaxf(a, fmaxf(b, c)) + 1e-5f; p[i].c[k] = (p[i].lo[k] + p[i].hi[k]) * 0.5f; } p[i].i = i; }
  int nn = 1; batir(N, &nn, 0, p, 0, n, 4);
  for (int i = 0; i < n; i++) { int s = p[i].i; const float *q = pos + 9 * s; V a = v3(q[0], q[1], q[2]); tri[i].p = a; tri[i].e1 = sub(v3(q[3], q[4], q[5]), a); tri[i].e2 = sub(v3(q[6], q[7], q[8]), a); memcpy(att[i].n, nor + 9 * s, 36); memcpy(att[i].uv, uv + 6 * s, 24); att[i].mat = mat[s]; }
  for (int k = 0; k < nn; k++) N[k].g += N[k].n ? base_tri : base_n;
  free(p); return nn;
}
int arbre_inst(const float *lohi, int n, Noeud *N, int32_t *ordre) {
  Prim *p = malloc(sizeof(Prim) * n);
  for (int i = 0; i < n; i++) { for (int k = 0; k < 3; k++) { p[i].lo[k] = lohi[6 * i + k]; p[i].hi[k] = lohi[6 * i + 3 + k]; p[i].c[k] = 0.5f * (p[i].lo[k] + p[i].hi[k]); } p[i].i = i; }
  int nn = 1; batir(N, &nn, 0, p, 0, n, 2);
  for (int i = 0; i < n; i++) ordre[i] = p[i].i;
  free(p); return nn;
}

// ---------- Suivre un rayon ----------
typedef struct { float t, u, v; int tri, inst; } Coup;
static inline int bte(const Noeud *n, const float *o, const float *id, float tmax, float *tn) {
  float t0 = 0, t1 = tmax;
  for (int k = 0; k < 3; k++) { float a = (n->lo[k] - o[k]) * id[k], b = (n->hi[k] - o[k]) * id[k]; if (a > b) { float c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; }
  *tn = t0; return t0 <= t1;
}
static inline void texel(const Tex *t, float u, float v, float *r) {
  u -= floorf(u); v -= floorf(v); float x = u * t->w - 0.5f, y = (1 - v) * t->h - 0.5f; int x0 = (int)floorf(x), y0 = (int)floorf(y); float fx = x - x0, fy = y - y0;
  int xa = ((x0 % t->w) + t->w) % t->w, xb = (xa + 1) % t->w, ya = ((y0 % t->h) + t->h) % t->h, yb = (ya + 1) % t->h;
  const uint8_t *a = t->d + 4 * (ya * t->w + xa), *b = t->d + 4 * (ya * t->w + xb), *c = t->d + 4 * (yb * t->w + xa), *d = t->d + 4 * (yb * t->w + xb);
  for (int k = 0; k < 4; k++) r[k] = ((a[k] * (1 - fx) + b[k] * fx) * (1 - fy) + (c[k] * (1 - fx) + d[k] * fx) * fy) * (1 / 255.0f);
}
static inline int plein(const Scene *S, int tri, float u, float v) { // une feuille, une plume : le trou laisse passer
  const Att *a = S->att + tri; const Mat *m = S->mat + a->mat; if (!m->decoupe) return 1;
  float w = 1 - u - v, c[4]; texel(S->tex + m->tex, a->uv[0] * w + a->uv[2] * u + a->uv[4] * v, a->uv[1] * w + a->uv[3] * u + a->uv[5] * v, c); return c[3] > 0.45f;
}
static int maillage(const Scene *S, int racine, V o, V d, Coup *h, int ombre) {
  float O[3] = {o.x, o.y, o.z}, I[3] = {1 / d.x, 1 / d.y, 1 / d.z}; int pile[64], sp = 0, k = racine, touche = 0; float tn;
  if (!bte(S->bn + k, O, I, h->t, &tn)) return 0;
  for (;;) {
    const Noeud *n = S->bn + k;
    if (n->n) {
      for (int i = n->g; i < n->g + n->n; i++) {
        const Tri *t = S->tri + i; V p = cross(d, t->e2); float det = dot(t->e1, p); if (fabsf(det) < 1e-12f) continue;
        float q = 1 / det; V s = sub(o, t->p); float u = dot(s, p) * q; if (u < 0 || u > 1) continue;
        V r = cross(s, t->e1); float v = dot(d, r) * q; if (v < 0 || u + v > 1) continue;
        float tt = dot(t->e2, r) * q; if (tt < 1e-4f || tt >= h->t || !plein(S, i, u, v)) continue;
        h->t = tt; h->u = u; h->v = v; h->tri = i; touche = 1; if (ombre) return 1;
      }
    } else {
      float a, b; int ga = bte(S->bn + n->g, O, I, h->t, &a), gb = bte(S->bn + n->g + 1, O, I, h->t, &b);
      if (ga && gb) { if (a <= b) { pile[sp++] = n->g + 1; k = n->g; } else { pile[sp++] = n->g; k = n->g + 1; } continue; }
      if (ga) { k = n->g; continue; } if (gb) { k = n->g + 1; continue; }
    }
    if (!sp) break; k = pile[--sp];
  }
  return touche;
}
static inline V ptr(const float *m, V p) { return v3(m[0] * p.x + m[1] * p.y + m[2] * p.z + m[3], m[4] * p.x + m[5] * p.y + m[6] * p.z + m[7], m[8] * p.x + m[9] * p.y + m[10] * p.z + m[11]); }
static inline V dir(const float *m, V p) { return v3(m[0] * p.x + m[1] * p.y + m[2] * p.z, m[4] * p.x + m[5] * p.y + m[6] * p.z, m[8] * p.x + m[9] * p.y + m[10] * p.z); }
static int suivre(const Scene *S, V o, V d, Coup *h, int ombre) {
  float O[3] = {o.x, o.y, o.z}, I[3] = {1 / d.x, 1 / d.y, 1 / d.z}, tn; int pile[96], sp = 0, k = 0, touche = 0;
  if (!bte(S->tn, O, I, h->t, &tn)) return 0;
  for (;;) {
    const Noeud *n = S->tn + k;
    if (n->n) { for (int i = n->g; i < n->g + n->n; i++) { int j = S->ti[i]; const Inst *q = S->inst + j; if (maillage(S, S->mesh[q->mesh].racine, ptr(q->inv, o), dir(q->inv, d), h, ombre)) { h->inst = j; touche = 1; if (ombre) return 1; } } }
    else {
      float a, b; int ga = bte(S->tn + n->g, O, I, h->t, &a), gb = bte(S->tn + n->g + 1, O, I, h->t, &b);
      if (ga && gb) { if (a <= b) { pile[sp++] = n->g + 1; k = n->g; } else { pile[sp++] = n->g; k = n->g + 1; } continue; }
      if (ga) { k = n->g; continue; } if (gb) { k = n->g + 1; continue; }
    }
    if (!sp) break; k = pile[--sp];
  }
  return touche;
}
// ---------- Bruit ----------
static float h2(int x, int y) { uint32_t h = (uint32_t)x * 374761393u + (uint32_t)y * 668265263u; h = (h ^ (h >> 13)) * 1274126177u; return ((h ^ (h >> 16)) & 0xffffff) / 16777215.0f; }
static float br(float x, float y) { int a = (int)floorf(x), b = (int)floorf(y); float fx = x - a, fy = y - b; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); return (h2(a, b) * (1 - fx) + h2(a + 1, b) * fx) * (1 - fy) + (h2(a, b + 1) * (1 - fx) + h2(a + 1, b + 1) * fx) * fy; }
static float fbm(float x, float y, int n) { float s = 0, a = 0.5f; for (int i = 0; i < n; i++) { s += a * br(x, y); x = x * 2.03f + 17.1f; y = y * 2.03f + 9.7f; a *= 0.5f; } return s; }

static V ciel(const Scene *S, V d) {
  float u = atan2f(d.x, d.z) / (2 * (float)M_PI) + 0.5f, v = acosf(fmaxf(-1, fminf(1, d.y))) / (float)M_PI; float x = u * S->cw - 0.5f, y = v * S->ch - 0.5f; int x0 = (int)floorf(x), y0 = (int)floorf(y); float fx = x - x0, fy = y - y0;
  int xa = (x0 + S->cw) % S->cw, xb = (xa + 1) % S->cw, ya = y0 < 0 ? 0 : y0 >= S->ch ? S->ch - 1 : y0, yb = ya + 1 >= S->ch ? S->ch - 1 : ya + 1; V r; float *R3 = &r.x;
  for (int k = 0; k < 3; k++) R3[k] = (S->ciel[3 * (ya * S->cw + xa) + k] * (1 - fx) + S->ciel[3 * (ya * S->cw + xb) + k] * fx) * (1 - fy) + (S->ciel[3 * (yb * S->cw + xa) + k] * (1 - fx) + S->ciel[3 * (yb * S->cw + xb) + k] * fx) * fy;
  return r;
}
static inline V soleil(const Scene *S, R *r) { // un disque, pas un point : les ombres ont un bord doux
  V s = v3(S->soleil[0], S->soleil[1], S->soleil[2]), t = norm(fabsf(s.y) < 0.9f ? cross(s, v3(0, 1, 0)) : cross(s, v3(1, 0, 0))), b = cross(s, t); float a = 6.2831853f * rnd(r), q = S->srayon * sqrtf(rnd(r)); return norm(add(s, add(mul(t, q * cosf(a)), mul(b, q * sinf(a)))));
}
static float densite(const Scene *S, V p) {
  float d = S->brume_d * expf(-fmaxf(0, p.y - S->brume_y) / S->brume_h);
  if (S->poussiere > 0) { float h = fmaxf(0, p.y - S->brume_y) / S->pous_h; if (h < 5) { float n = fbm(p.x * 0.06f + p.y * 0.05f, p.z * 0.06f - p.y * 0.08f, 3); d += S->poussiere * expf(-h) * fmaxf(0, n * 2.6f - 0.75f); } }
  return d;
}
/** Surface touchée : point, normale, couleur. */
typedef struct { V p, n, ng, c; float reflet, rugo, lum, transl; int genre; } Surf;
static Surf surface(const Scene *S, V o, V d, const Coup *h, float loin) {
  Surf s; const Inst *q = S->inst + h->inst; const Tri *t = S->tri + h->tri; const Att *a = S->att + h->tri; const Mat *m = S->mat + a->mat; float u = h->u, v = h->v, w = 1 - u - v;
  s.p = add(o, mul(d, h->t)); V nl = v3(a->n[0] * w + a->n[3] * u + a->n[6] * v, a->n[1] * w + a->n[4] * u + a->n[7] * v, a->n[2] * w + a->n[5] * u + a->n[8] * v), gl = cross(t->e1, t->e2);
  const float *I = q->inv; // normale : transposée de l'inverse
#define TN(q_) norm(v3(I[0] * q_.x + I[4] * q_.y + I[8] * q_.z, I[1] * q_.x + I[5] * q_.y + I[9] * q_.z, I[2] * q_.x + I[6] * q_.y + I[10] * q_.z))
  s.n = TN(nl); s.ng = TN(gl); if (dot(s.ng, d) > 0) s.ng = mul(s.ng, -1); if (dot(s.n, s.ng) < 0) s.n = mul(s.n, -1);
  s.reflet = m->reflet; s.rugo = m->rugo; s.lum = m->lum; s.transl = m->transl; s.genre = m->genre; float c[4];
  if (m->genre == 1) { // le sol : deux textures mêlées par un bruit et par la pente, et des taches larges
    float k1[4], k2[4], k3[4], e = m->a[0], f = m->a[1]; texel(S->tex + m->tex, s.p.x * e, s.p.z * e, k1); texel(S->tex + m->tex2, s.p.x * f, s.p.z * f, k2); texel(S->tex + m->tex, s.p.x * e * 0.131f + 0.3f, s.p.z * e * 0.131f, k3);
    float n = fbm(s.p.x * m->a[2], s.p.z * m->a[2], 5), k = fminf(1, fmaxf(0, (n - m->a[3]) * 7 + (1 - s.n.y) * 6)), g = 0.72f + 0.56f * fbm(s.p.x * 0.021f + 5, s.p.z * 0.021f, 4);
    for (int i = 0; i < 3; i++) c[i] = ((k1[i] * 0.62f + k3[i] * 0.38f) * (1 - k) + k2[i] * k) * g * m->c[i];
    float x = s.p.x * 3, z = s.p.z * 3, b = 0.35f / (1 + loin * 0.03f), n0 = fbm(x, z, 3); s.n = norm(add(s.n, v3((n0 - fbm(x + 0.3f, z, 3)) * b * 5, 0, (n0 - fbm(x, z + 0.3f, 3)) * b * 5)));
  } else if (m->genre == 2) { // l'eau : des rides, un reflet
    float x = s.p.x * m->a[0], z = s.p.z * m->a[0], b = m->a[1], n0 = fbm(x, z * 1.7f, 5); s.n = norm(v3((n0 - fbm(x + 0.05f, z * 1.7f, 5)) * b * 20, 1, (n0 - fbm(x, z * 1.7f + 0.05f, 5)) * b * 20)); c[0] = m->c[0]; c[1] = m->c[1]; c[2] = m->c[2]; s.reflet = m->reflet + (1 - m->reflet) * powf(1 - fmaxf(0, -dot(d, s.n)), 5);
  } else {
    texel(S->tex + m->tex, a->uv[0] * w + a->uv[2] * u + a->uv[4] * v, a->uv[1] * w + a->uv[3] * u + a->uv[5] * v, c); for (int i = 0; i < 3; i++) c[i] *= q->teinte[i] * m->c[i];
  }
  s.c = v3(powf(fmaxf(c[0], 0), 2.2f), powf(fmaxf(c[1], 0), 2.2f), powf(fmaxf(c[2], 0), 2.2f)); return s;
}
// Les feux : on en tire un au hasard, les plus proches et les plus forts plus souvent.
static V hemis(V n, R *r);
static V lampe(const Scene *S, V p, V n, R *r, int volume) {
  float tot = 0, choix = 0; int q = -1;
  for (int i = 0; i < S->nl; i++) { const float *l = S->lampes + 7 * i; V d = sub(v3(l[0], l[1], l[2]), p); float w = (l[4] + l[5] + l[6]) / (dot(d, d) + 0.5f); if (!volume && dot(d, n) < -l[3]) w = 0; tot += w; if (w > 0 && rnd(r) * tot < w) { q = i; choix = w; } }
  if (q < 0) return v3(0, 0, 0);
  const float *l = S->lampes + 7 * q; V j = v3((rnd(r) - 0.5f) * l[3], (rnd(r) - 0.5f) * l[3] * 2, (rnd(r) - 0.5f) * l[3]), d = sub(add(v3(l[0], l[1], l[2]), j), p); float d2 = dot(d, d), di = sqrtf(d2); d = mul(d, 1 / di);
  float c = volume ? 0.25f : fmaxf(0, dot(d, n)); if (c <= 0) return v3(0, 0, 0);
  Coup h = {di - l[3] * 0.9f, 0, 0, -1, -1}; if (h.t > 0 && suivre(S, p, d, &h, 1)) return v3(0, 0, 0);
  float k = c / (d2 + 0.25f) * tot / choix * 0.318f; return v3(l[4] * k, l[5] * k, l[6] * k);
}
static V hemis(V n, R *r) { float a = 6.2831853f * rnd(r), z = 2 * rnd(r) - 1, q = sqrtf(fmaxf(0, 1 - z * z)); return norm(add(n, v3(q * cosf(a), q * sinf(a), z))); }
static V rayon(const Scene *S, V o, V d, R *r, float *aux) {
  V L = v3(0, 0, 0), T = v3(1, 1, 1), sc = v3(S->sc[0], S->sc[1], S->sc[2]); 
  for (int b = 0; b <= S->rebonds; b++) {
    Coup h = {1e30f, 0, 0, -1, -1}; int hit = suivre(S, o, d, &h, 0); float t = hit ? h.t : 900;
    if (b == 0) { // la brume et la poussière, éclairées par le soleil : un point au hasard sur le trajet
      float od = 0; int N = 7; float dt = t / N, j = rnd(r), cum[8]; cum[0] = 0;
      for (int i = 0; i < N; i++) { float x = (i + j) / N; x = x * x; float x0 = (float)i / N, x1 = (float)(i + 1) / N; od += densite(S, add(o, mul(d, x * t))) * (x1 * x1 - x0 * x0) * t; cum[i + 1] = od; }
      (void)dt; float tr = expf(-od), al = 1 - tr;
      if (al > 1e-4f) {
        float z = -logf(1 - rnd(r) * al); int i = 0; while (i < N - 1 && cum[i + 1] < z) i++; float k = cum[i + 1] > cum[i] ? (z - cum[i]) / (cum[i + 1] - cum[i]) : 0.5f, x = (i + k) / N; V p = add(o, mul(d, x * x * t)); V s = soleil(S, r); Coup hs = {1e30f, 0, 0, -1, -1};
        float vis = suivre(S, p, s, &hs, 1) ? 0 : 1, c = dot(d, s), g = S->phase, ph = (1 - g * g) / powf(fmaxf(1e-3f, 1 + g * g - 2 * g * c), 1.5f) * 0.25f + 0.12f;
        V amb = v3(S->bc[0], S->bc[1], S->bc[2]); L = add(L, mul(add(amb, mul(sc, vis * ph * 0.32f)), al)); if (S->nl) L = add(L, mul(lampe(S, p, d, r, 1), al));
      }
      T = mul(T, tr);
      if (aux) { aux[6] = hit ? 1 : 0; aux[7] = t; }
    }
    if (!hit) { if (!(b == 0 && S->ortho)) L = add(L, had(T, ciel(S, d))); if (b == 0 && aux) { aux[0] = aux[1] = aux[2] = 1; aux[3] = aux[4] = aux[5] = 0; } break; }
    Surf s = surface(S, o, d, &h, t); if (b == 0 && aux) { aux[0] = s.c.x; aux[1] = s.c.y; aux[2] = s.c.z; V na = s.genre == 2 ? s.ng : s.n; aux[3] = na.x; aux[4] = na.y; aux[5] = na.z; }
    if (s.lum > 0) { if (b == 0 || !S->nl) L = add(L, mul(had(T, s.c), s.lum)); break; }
    V p = add(s.p, mul(s.ng, 1e-3f + 2e-5f * t));
    if (rnd(r) < s.reflet) { // un reflet, plus ou moins net
      V m = norm(add(s.n, mul(hemis(s.n, r), s.rugo))); float c = dot(d, m); d = norm(sub(d, mul(m, 2 * c))); if (dot(d, s.ng) < 0) d = norm(add(d, mul(s.ng, -2 * dot(d, s.ng))));
      V so = v3(S->soleil[0], S->soleil[1], S->soleil[2]); float e = fmaxf(0, dot(d, so)); if (s.genre == 0) T = had(T, mixv(v3(1, 1, 1), s.c, 0.6f));
      if (e > 0.6f) { Coup hs = {1e30f, 0, 0, -1, -1}; if (!suivre(S, p, soleil(S, r), &hs, 1)) L = add(L, mul(had(T, sc), 0.9f * powf(e, 6 / (s.rugo + 0.02f)))); }
      o = p; continue;
    }
    V l = soleil(S, r); float c = dot(s.n, l), cg = dot(s.ng, l), tl = 0; if (c < 0 || cg < 0) { tl = s.transl * fabsf(c); c = 0; }
    if (c > 0 || tl > 0) { Coup hs = {1e30f, 0, 0, -1, -1}; V po = tl > 0 ? add(s.p, mul(s.ng, -(1e-3f + 2e-5f * t))) : p; if (!suivre(S, po, l, &hs, 1)) L = add(L, mul(had(had(T, s.c), sc), (c + tl) * 0.318f)); }
    if (S->nl) L = add(L, had(had(T, s.c), lampe(S, p, s.n, r, 0)));
    T = had(T, s.c); float m = fmaxf(T.x, fmaxf(T.y, T.z)); if (b > 0) { if (rnd(r) > m) break; T = mul(T, 1 / m); }
    d = hemis(s.n, r); if (dot(d, s.ng) < 0) d = sub(d, mul(s.ng, 2 * dot(d, s.ng))); o = p;
  }
  float m = fmaxf(L.x, fmaxf(L.y, L.z)); if (m > 12) L = mul(L, 12 / m); return L; // pas d'étincelles
}
static const Scene *GS; static float *GC, *GA; static int GY; static pthread_mutex_t V1 = PTHREAD_MUTEX_INITIALIZER;
static void *fil(void *x) {
  (void)x; const Scene *S = GS;
  for (;;) {
    pthread_mutex_lock(&V1); int y0 = GY; GY += 8; pthread_mutex_unlock(&V1); if (y0 >= S->H) return 0;
    for (int y = y0; y < y0 + 8 && y < S->H; y++) for (int X = 0; X < S->W; X++) {
      R r = {(uint32_t)(y * S->W + X) * 2654435761u + 12345u}; if (!r.s) r.s = 1; for (int i = 0; i < 4; i++) rnd(&r);
      V acc = v3(0, 0, 0); float au[8] = {0}; V o0 = v3(S->oeil[0], S->oeil[1], S->oeil[2]), ax = v3(S->ax[0], S->ax[1], S->ax[2]), ay = v3(S->ay[0], S->ay[1], S->ay[2]), az = v3(S->az[0], S->az[1], S->az[2]);
      for (int i = 0; i < S->spp; i++) {
        float px = (2 * (X + rnd(&r)) / S->W - 1) * S->W / S->H, py = 1 - 2 * (y + rnd(&r)) / S->H, a[8]; V o = o0, d;
        if (S->ortho) { o = add(o0, add(mul(ax, px * S->ohaut), mul(ay, py * S->ohaut))); d = az; }
        else {
          d = norm(add(az, add(mul(ax, px * S->fov), mul(ay, py * S->fov))));
          if (S->ouverture > 0) { float f = S->mise / dot(d, az); V c = add(o, mul(d, f)); float an = 6.2831853f * rnd(&r), q = S->ouverture * sqrtf(rnd(&r)); o = add(o, add(mul(ax, q * cosf(an)), mul(ay, q * sinf(an)))); d = norm(sub(c, o)); }
        }
        acc = add(acc, rayon(S, o, d, &r, a)); for (int k = 0; k < 8; k++) au[k] += a[k];
      }
      float q = 1.0f / S->spp; float *c = GC + 3 * (y * S->W + X), *A = GA + 8 * (y * S->W + X); c[0] = acc.x * q; c[1] = acc.y * q; c[2] = acc.z * q; for (int k = 0; k < 8; k++) A[k] = au[k] * q;
    }
  }
}
void rendre(const Scene *S, float *couleur, float *aux, int fils) { GS = S; GC = couleur; GA = aux; GY = 0; pthread_t t[16]; for (int i = 0; i < fils; i++) pthread_create(t + i, 0, fil, 0); for (int i = 0; i < fils; i++) pthread_join(t[i], 0); }

// ---------- Lisser le grain sans toucher aux contours (à-trous, guidé par la couleur, la normale et la distance) ----------
void lisser(float *c, const float *A, int W, int H, int tours, float force) {
  float *t = malloc(sizeof(float) * 3 * W * H); static const float K[3] = {0.375f, 0.25f, 0.0625f};
  for (int i = 0; i < W * H; i++) for (int k = 0; k < 3; k++) c[3 * i + k] /= A[8 * i + k] + 0.02f;
  for (int n = 0; n < tours; n++) {
    int s = 1 << n; float sc = force / (1 << n);
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      int i = y * W + x; const float *a = A + 8 * i; float sw = 0, r[3] = {0}, l0 = log1pf(c[3 * i] + c[3 * i + 1] + c[3 * i + 2]);
      for (int dy = -2; dy <= 2; dy++) for (int dx = -2; dx <= 2; dx++) {
        int X = x + dx * s, Y = y + dy * s; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; int j = Y * W + X; const float *b = A + 8 * j;
        float dn = (a[3] - b[3]) * (a[3] - b[3]) + (a[4] - b[4]) * (a[4] - b[4]) + (a[5] - b[5]) * (a[5] - b[5]), dc = fabsf(a[0] - b[0]) + fabsf(a[1] - b[1]) + fabsf(a[2] - b[2]), dz = fabsf(a[7] - b[7]) / (0.02f * a[7] + 0.05f), dl = fabsf(l0 - log1pf(c[3 * j] + c[3 * j + 1] + c[3 * j + 2])) / sc;
        float w = K[abs(dx)] * K[abs(dy)] * expf(-dn * 9 - dc * 6 - fminf(dz, 20) * 0.6f - dl * dl - fabsf(a[6] - b[6]) * 6); sw += w; for (int k = 0; k < 3; k++) r[k] += w * c[3 * j + k];
      }
      for (int k = 0; k < 3; k++) t[3 * i + k] = r[k] / sw;
    }
    memcpy(c, t, sizeof(float) * 3 * W * H);
  }
  for (int i = 0; i < W * H; i++) for (int k = 0; k < 3; k++) c[3 * i + k] *= A[8 * i + k] + 0.02f;
  free(t);
}
