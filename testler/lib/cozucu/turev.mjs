import { compileTex, evalTex, roman, seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { lim } from './limit.mjs';

const near = (a, b, e = 1e-6) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b));
const num = (v) => (typeof v === 'object' ? v.n / v.d : v);
const tidy = (v) => Math.round(v * 1e8) / 1e8;
/** Kuralı hiç kullanmadan türev: noktanın iki yanındaki kirişlerin eğiminden. */
export const slope = (f, a, h = 1e-3) => (8 * (f(a + h) - f(a - h)) - (f(a + 2 * h) - f(a - 2 * h))) / (12 * h);
/** İkinci türev: beş noktadan eğrinin bükülmesi. */
export const bend = (f, a, h = 1e-2) => (16 * (f(a + h) + f(a - h)) - 30 * f(a) - f(a + 2 * h) - f(a - 2 * h)) / (12 * h * h);
const fn = (src, names = ['x']) => compileTex(src, names);
/** x = a noktasında değeri F, eğimi M olan üç farklı fonksiyon. */
export const like = (a, F, M) => [0, 1.5, -2].map((e) => (x) => F + M * (x - a) + e * (x - a) ** 2);
/** Verilen değerleri sağlayan her fonksiyonla aynı sonucu veren işlem; sonuçlar ayrışırsa NaN. */
const same = (list, of) => { const v = list.map(of); return v.every((x) => near(x, v[0])) ? tidy(v[0]) : NaN; };
const pairs = (A, B) => A.flatMap((f) => B.map((g) => [f, g]));
const among = (q, ok) => sole(q.options.map((o) => num(o.value)).filter(ok));
/** Koşulu sağlayan tek (a, b) tam sayı çifti; ask ifadesinin değeri. */
const solve = (ask, ok, R = 45) => { const hit = seq(-R, R).flatMap((a) => seq(-R, R).map((b) => [a, b])).filter(([a, b]) => ok(a, b)); return hit.length === 1 ? evalTex(ask, { a: hit[0][0], b: hit[0][1] }) : NaN; };
const CLAIM = {
  surekli: (f, { a }) => near(lim(f, a), f(a)), limit: (f, { a, c }) => near(lim(f, a), c), tanim: (f, { a, m }) => near(lim((h) => (f(a + h) - f(a)) / h, 0), m),
  mutlak: (f, { a }) => !Number.isNaN(lim((h) => (Math.abs(f(a + h)) - Math.abs(f(a))) / h, 0)), sag: (f, { a }) => seq(1, 8).every((i) => !Number.isNaN(lim((h) => (f(a + i / 2 + h) - f(a + i / 2)) / h, 0))), deger: (f, { a, m }) => seq(1, 5).every((i) => near(slope(f, a + i / 3 + 0.1), m)),
};
const G = { xf: (f) => (x) => x * f(x), xxf: (f) => (x) => x * x * f(x), kare: (f) => (x) => f(x) ** 2, bolu: (f) => (x) => f(x) / x };

export default {
  'ani-hiz': (d) => { const s = fn(d.src, ['t']); return d.kind === 'ort' ? (s(d.b) - s(d.a)) / (d.b - d.a) : d.kind === 'an' ? tidy(slope(s, d.a)) : sole(seq(1, 60).filter((t) => near(slope(s, t), d.v))); },
  teget: (d, q) => {
    if (d.kind === 'nokta') return among(q, (k) => near(d.p + k * (d.c - d.a), d.q));
    if (d.kind === 'kesim') return same(like(d.a, d.p, d.m), (f) => f(d.a) - d.a * slope(f, d.a));
    const L = fn(d.line); return same([0, 2, -1].map((e) => (x) => L(x) + e * (x - d.a) ** 2), (f) => f(d.a) + slope(f, d.a));
  },
  kuvvet: (d, q) => (d.kind === 'katsayi' ? among(q, (k) => near(slope((x) => x ** 3 + k * x * x + d.p * x + d.q, d.t), d.V)) : tidy(slope(fn(d.src), d.t))),
  carpim: (d) => {
    if (d.kind === 'xli') return same(like(d.a, d.F, d.G), (f) => slope((x) => x ** d.k * f(x), d.a));
    if (d.kind === 'deger') return same(pairs(like(d.a, d.F, d.dF), like(d.a, d.G, d.dG)), ([f, g]) => slope((x) => (d.over ? f(x) / g(x) : f(x) * g(x)), d.a));
    return tidy(slope(fn(d.src), d.t));
  },
  zincir: (d) => {
    if (d.kind === 'ic') return same(like(d.t * d.t + d.c, 7, d.V), (f) => slope((x) => f(x * x + d.c), d.t));
    if (d.kind === 'bileske') return same(pairs(like(d.b, 4, d.q), like(d.a, d.b, d.p)), ([f, g]) => slope((x) => f(g(x)), d.a));
    return tidy(slope(fn(d.src), d.t));
  },
  kose: (d, q) => {
    if (d.kind === 'oncul') { const L = [...like(d.a, d.c, d.m), (x) => d.c + d.m * (x - d.a) + 5 * Math.max(0, x - d.a - 1)]; return roman(d.claims.map((k) => L.every((f) => CLAIM[k](f, d)))); }
    if (d.kind === 'grafik') {
      const L = q.figure.items.filter((i) => i.type === 'poly').map((i) => i.points); const rise = ([[x0, y0], [x1, y1]]) => (y1 - y0) / (x1 - x0);
      return seq(1, L.length - 1).filter((i) => { const cut = L[i - 1][1][1] !== L[i][0][1]; return d.ask === 'kose' ? !cut && !near(rise(L[i - 1]), rise(L[i])) : cut || !near(rise(L[i - 1]), rise(L[i])); }).length;
    }
    const [l, r] = [fn(d.L, ['x', 'a', 'b']), fn(d.R, ['x', 'a', 'b'])]; return solve(d.ask, (a, b) => near(l(d.c, a, b), r(d.c, a, b)) && near(slope((x) => l(x, a, b), d.c), slope((x) => r(x, a, b), d.c)));
  },
  'teget-denklemi': ({ n, t, m, w, ask }) => solve(ask, (a, b) => { const f = (x) => x ** n + a * x + b; return near(f(t), m * t + w) && near(slope(f, t), m); }),
  'tanim-limiti': (d) => {
    if (d.kind === 'poli') { const f = fn(d.src); return tidy(d.x ? lim((x) => (f(x) - f(d.t)) / (x - d.t), d.t) : lim((h) => (f(d.t + h) - f(d.t)) / h, 0)); }
    return same(like(d.a, 5, d.V), (f) => (d.kind === 'kat' ? lim((h) => (f(d.a + d.k * h) - f(d.a)) / h, 0) : d.kind === 'iki' ? lim((h) => (f(d.a + d.p * h) - f(d.a - d.q * h)) / h, 0) : lim((x) => (f(x) - f(d.a)) / (x * x - d.a * d.a), d.a)));
  },
  'grafikten-turev': (d, q) => { const [Q, T] = q.figure.items.filter((i) => i.type === 'point'); return same(like(T.x, T.y, (T.y - Q.y) / (T.x - Q.x)), (f) => slope(G[d.kind](f), T.x)); },
  degerli: (d) => {
    if (d.kind === 'xfg') return same(pairs(like(d.b, d.F, d.P), like(d.a, d.b, d.Q)), ([f, g]) => slope((x) => x * x * f(g(x)), d.a));
    if (d.kind === 'toplam') return same(pairs(like(d.a, d.F, d.P), like(d.a, d.G, d.Q)), ([f, g]) => slope((x) => f(x) * g(x) + d.k * x * x, d.a));
    return same(like(d.a, d.F, d.P), (f) => slope((x) => (d.kind === 'kup' ? f(x) ** d.n : x / f(x)), d.a));
  },
  'ikinci-turev': (d) => (d.kind === 'katsayi' ? solve('a + b', (a, b) => { const f = (x) => x ** 3 + a * x * x + b * x + 1; return near(bend(f, d.s), d.B) && near(slope(f, d.t), d.A); }, 25) : tidy(bend(fn(d.src), d.t))),
};
