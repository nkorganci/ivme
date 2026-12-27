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

/** Mutlak değerli kural: |u| yerine √(u²). */
const mut = (src, names) => fn(src.replace(/\|([^|]+)\|/g, '\\sqrt{($1)^{2}}'), names);
/** a noktasının iki yanındaki kirişlerin eğimi; smooth: orada değer var ve iki yan aynı eğimde. */
const sides = (f, a, h = 1e-6) => [(f(a) - f(a - h)) / h, (f(a + h) - f(a)) / h];
const smooth = (f, a) => { const [l, r] = sides(f, a); return Number.isFinite(f(a)) && Math.abs(f(a)) < 1e7 && near(l, r, 1e-3); };
/** g’nin [−40, 40] içindeki işaret değiştirdiği yerler (aralığı ikiye bölerek). */
const roots = (g, lo = -40, hi = 40, step = 0.0625) => seq(0, Math.round((hi - lo) / step) - 1).flatMap((i) => { let [a, b] = [lo + i * step, lo + (i + 1) * step]; if (g(a) === 0) return [a]; if (g(a) * g(b) >= 0) return []; for (let k = 0; k < 60; k += 1) { const c = (a + b) / 2; if (g(a) * g(c) <= 0) b = c; else a = c; } return [(a + b) / 2]; });
/** Simpson kuralıyla eğrinin altındaki alan. */
const under = (g, a, b, n = 200) => { const h = (b - a) / n; return (h / 3) * seq(0, n).reduce((s, i) => s + (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * g(a + i * h), 0); };
/** ax + by + c = 0 ya da y = mx + n yazılışından doğrunun eğimi. */
const tilt = (line) => { const [l, r] = line.split('=').map((s) => fn(s.trim(), ['x', 'y'])); const g = (x, y) => l(x, y) - r(x, y); return -(g(1, 0) - g(0, 0)) / (g(0, 1) - g(0, 0)); };
const tangent = (f, t) => { const m = slope(f, t); return (x) => f(t) + m * (x - t); };
const ints = (ok, R = 60) => seq(-R, R).filter(ok);
/** Metin şıklarından koşulu sağlayan tek şıkkın kendisi. */
const text = (q, ok) => sole(q.options.map((o) => o.value).filter((v) => ok(String(v).replace(/\$/g, ''))));
const add = (l) => tidy(l.reduce((a, b) => a + b, 0)); const mul = (l) => tidy(l.reduce((a, b) => a * b, 1));
const COZ_AB = (d) => { const [l, r] = [fn(d.L, ['x', 'a', 'b']), fn(d.R, ['x', 'a', 'b'])]; return solve(d.ask, (a, b) => near(l(d.c, a, b), r(d.c, a, b)) && near(slope((x) => l(x, a, b), d.c), slope((x) => r(x, a, b), d.c))); };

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
    return COZ_AB(d);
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
  'ortalama-hiz': (d, q) => {
    const f = fn(d.src); const rate = (a, b) => (f(b) - f(a)) / (b - a);
    if (d.kind === 'uc') return sole(ints((a) => near(rate(a - d.m, a), d.V)));
    if (d.kind === 'aralik') { const of = (o) => rate(...o.value.match(/-?\d+/g).map(Number)); const best = Math.max(...q.options.map(of)); return sole(q.options.filter((o) => near(of(o), best)).map((o) => o.value)); }
    return tidy(rate(d.a, d.b));
  },
  'konum-hiz': (d) => { const s = fn(d.src, ['t']); return d.kind === 'hiz' ? tidy(slope(s, d.t)) : d.kind === 'ivme' ? tidy(bend(s, d.t)) : d.kind === 'ivme-sifir' ? sole(seq(0, 30).filter((t) => near(bend(s, t), 0)).map((t) => tidy(slope(s, t)))) : sole(seq(0, 30).filter((t) => near(slope(s, t), d.V)).map((t) => tidy(bend(s, t)))); },
  'turev-tanimi': (d) => {
    if (d.kind === 'uzun') return tidy(slope((x) => seq(0, d.n).reduce((s, i) => s + x ** i, 0), 1, 2e-4));
    if (d.kind === 'kuralli') { const g = fn(d.d); return tidy(lim((h) => under(g, d.a, d.a + h, 4) / h, 0)); }
    const f = d.kind === 'mutlak' ? (x) => x * Math.abs(x - d.c) : fn(d.src); return tidy(lim((x) => (f(x) - f(d.a)) / (x - d.a), d.a));
  },
  'limitten-bilgi': (d) => {
    if (d.kind === 'kural') return solve('a + b', (a, b) => { const f = (x) => x * x + a * x + b; return near(f(d.c), d.V) && near(slope(f, d.c), d.M); });
    const inner = d.kind === 'ic' ? fn(d.inner) : null; return same(like(d.a, d.V, d.M), (f) => (inner ? slope((x) => f(inner(x)), d.t) : slope((x) => x * x * f(x), d.a)));
  },
  'koklu-kuvvet': (d) => tidy(slope(fn(d.src.replace(/\\sqrt\[3\]\{([^{}]+)\}/g, '($1)^{1/3}')), d.t)),
  'harfli-us': (d, q) => {
    if (d.kind === 'log') { const n = Math.log(d.M) / Math.log(d.b); const v = slope((x) => x ** n, d.b); return text(q, (s) => { const k = s.match(/^(\d*)(\\log.*)?$/); return near((k[1] ? Number(k[1]) : 1) * (k[2] ? n : 1), v, 1e-5); }); }
    if (d.kind === 'ab') return sole(seq(1, d.S).flatMap((a) => seq(1, d.S).map((b) => [a, b])).filter(([a, b]) => { const f = (x) => a * x ** a + b * x ** b; return near(f(1), d.S) && near(slope(f, 1), d.T); }).map(([a, b]) => a * b));
    const m = (d.S + Math.sqrt(d.S * d.S - 4 * d.P)) / 2; const n = d.S - m; return tidy(slope((x) => m * x ** (m - d.c) + n * x ** (n - d.c), 1));
  },
  'turevden-katsayi': (d, q) => {
    if (d.kind === 'carpim') { const u = fn(d.u); return among(q, (k) => near(slope((x) => u(x) * (x + k), d.t), d.V)); }
    if (d.kind === 'iki') return solve('a \\cdot b', (a, b) => { const f = (x) => a * x ** 3 + d.p * x - b; return near(f(d.s), d.B) && near(slope(f, d.t), d.A); });
    return sole(seq(-20, 20).flatMap((b) => seq(-20, 20).map((c) => (x) => x * x + b * x + c)).filter((f) => near(f(d.p), d.F) && near(slope(f, d.q), d.D)).map((f) => f(d.r)));
  },
  bolum: (d, q) => {
    const f = fn(d.src); if (d.kind === 'deger') return tidy(slope(f, d.t));
    if (d.kind === 'denklem') return same(like(d.t, 2, d.g), (g) => slope((x) => f(x) - d.k * g(x), d.t));
    return text(q, (s) => { const g = fn(s); return [0.37, 1.91, 4.3, -3.77].every((x) => near(g(x), slope(f, x, 1e-4), 1e-4)); });
  },
  'sifir-carpan': (d, q) => {
    if (d.kind !== 'uzun') return tidy(slope(fn(d.src), d.t));
    const v = slope((x) => seq(0, d.n).reduce((p, i) => p * (d.minus ? x - i : x + i), 1), 0); return text(q, (s) => near(s === '0' ? 0 : (s[0] === '-' ? -1 : 1) * mul(seq(1, Number(s.match(/\d+/)[0]))), v, 1e-5));
  },
  'once-sadelestir': (d) => {
    if (d.kind === 'geo') { const sum = (x, n) => seq(0, n).reduce((s, i) => s + x ** i, 0); return tidy(slope((x) => sum(x, 2 * d.n + 1) / sum(x, d.n), 1, 1e-4)); }
    if (d.kind === 'tele') { const f = fn(`\\dfrac{1}{${d.den}}`); return add(seq(d.from, d.to).map((x) => slope(f, x))); }
    return tidy(slope(d.kind === 'kok' ? (x) => (x - d.a * d.a) / (Math.sqrt(x) - d.a) : fn(d.src), d.t));
  },
  'f-cinsinden': (d, q) => { const f = fn(d.src); return text(q, (s) => { const g = fn(s.replace(/f\(x\)/g, 'y'), ['x', 'y']); return [0.37, 1.91, 7.3, 9.77].every((x) => near(g(x, f(x)), slope(f, x, 1e-4), 1e-4)); }); },
  'zincir-tablo': (d) => { const [y, u, t] = [fn(d.y, ['u']), fn(d.u, ['t']), fn(d.t)]; return tidy(slope((x) => y(u(t(x))), d.x0)); },
  'bileske-turev': (d) => {
    if (d.kind !== 'sifir') { const [f, g] = [fn(d.f), fn(d.g)]; return tidy(slope((x) => f(g(x)), d.t)); }
    const f = fn(d.src); const zero = seq(-30, 30, 0.5).filter((x) => Math.abs(slope((v) => (f(v) - d.k) ** 2, x)) < 1e-5); return d.ask === 'toplam' ? add(zero) : mul(zero);
  },
  'ic-ifade': (d) => { const [f, g] = [fn(d.src), fn(d.inner)]; return sole(ints((x) => near(g(x), d.k) && (d.h === undefined || (d.less ? x < -d.h : x > -d.h))).map((x) => tidy(slope((v) => f(x + v), 0) / slope((v) => g(x + v), 0)))); },
  'iki-yan-turev': (d, q) => {
    if (d.kind === 'fonksiyonel') return tidy(slope((y) => 7 + d.a * y * y + d.c * y, d.t));
    if (d.kind === 'kuvvet') return same(pairs(like(d.t ** d.m, 3, d.A), like(d.t ** d.n, 1, d.B)), ([f, g]) => slope((x) => f(x ** d.m) - g(x ** d.n), d.t));
    const S = fn(d.S); return among(q, (k) => pairs(like(d.u, d.F, d.dF), like(d.v, d.G, k)).every(([f, g]) => near(slope((x) => f(d.p * x - 1) * g(x * x + d.r), d.t), slope(S, d.t))));
  },
  'mutlak-turev': (d) => { const f = mut(d.src.startsWith('|') ? d.src : `|${d.src}|`); return add(d.at.map((t) => slope((x) => f(x) + d.extra * x, t))); },
  'turevsiz-kural': (d) => { const f = mut(d.src); return add(seq(-14, 14, 0.5).filter((x) => !smooth(f, x))); },
  'her-yerde-turevli': (d) => {
    const fit = ints((k) => { const v = seq(-20, 20, 0.25).map((x) => x * x - 2 * d.h * x + k + d.c); return d.kind === 'kesir' ? v.every((y) => y > 0) : d.kind === 'mutlak' ? v.every((y) => y >= 0) : v.every((y) => y >= 0) && v.filter((y) => y === 0).length === 1; });
    return d.kind === 'tek' ? sole(fit) : Math.min(...fit);
  },
  'turevsiz-grafik': (d, q) => {
    const L = q.figure.items.filter((i) => i.type === 'poly').map((i) => i.points); const hollow = q.figure.items.filter((i) => i.type === 'point' && i.hollow); const rise = ([x0, y0], [x1, y1]) => (y1 - y0) / (x1 - x0);
    const joint = L.slice(1).map((r, i) => { const l = L[i]; const cut = Math.abs(l.at(-1)[1] - r[0][1]) > 0.3 || hollow.some((h) => h.x === r[0][0]); return { x: r[0][0], cut, turn: Math.abs(rise(l.at(-2), l.at(-1)) - rise(r[0], r[1])) > 0.9 }; });
    return d.ask === 'kose' ? joint.filter((j) => !j.cut && j.turn).length : d.ask === 'toplam' ? add(joint.filter((j) => j.cut || j.turn).map((j) => j.x)) : joint.filter((j) => j.cut || j.turn).length;
  },
  'parcali-deger': (d, q) => {
    const [l, r] = [fn(d.L), fn(d.R)]; const f = (x) => (x < d.c ? l(x) : r(x)); if (d.kind === 'toplam') return add([d.p, d.q].map((t) => slope(f, t)));
    const wrong = q.options.filter((o) => { const [, a, , side, v] = o.value.match(/f'\((-?\d+)(\^([+-]))?\) = (-?\d+)/); const [x, y] = sides(f, Number(a)); return side ? !near(side === '-' ? x : y, Number(v), 1e-3) : !(smooth(f, Number(a)) && near(x, Number(v), 1e-3)); }); return sole(wrong.map((o) => o.value));
  },
  'parcali-bilinmeyen': (d) => COZ_AB(d),
  'turevli-denklem': (d) => {
    if (d.kind === 'topla') { const g = fn(d.g); return tidy(g(d.t) - d.e * slope(g, d.t) + bend(g, d.t)); }
    if (d.kind === 'xf') return tidy(d.t * (d.V / d.s + under((x) => (d.a * x * x + d.m) / (x * x), d.s, d.t, 2000)));
    return sole(seq(-30, 30).flatMap((m) => seq(-30, 30).map((n) => [(x) => x * x * m + d.p * x * n + d.q * x, m, n])).filter(([f, m, n]) => near(slope(f, 1), m) && near(slope(f, 0), n)).map(([f]) => f(d.t)));
  },
  'grafikten-egim': (d, q) => {
    const at = q.figure.items.filter((i) => i.type === 'point'); const curve = q.figure.items.find((i) => i.type === 'fn')?.f; const line = q.figure.items.find((i) => i.type === 'line');
    if (d.kind === 'parabol') return at.every((p) => near(curve(p.x), p.y)) ? tidy(slope(curve, d.t)) : NaN;
    const m = (at[0].y - at[1].y) / (at[0].x - at[1].x); return at.every((p) => near(line.a * p.x + line.b * p.y, line.c)) && (!curve || near(slope(curve, at[0].x), m)) ? tidy(m) : NaN;
  },
  'teget-egim': (d, q) => {
    if (d.kind === 'esit') { const f = fn(d.f); return among(q, (a) => near(slope(f, d.s), slope((x) => d.r * x * x + a * x + d.u, d.t))); }
    if (d.kind === 'katsayi') return among(q, (k) => near(slope((x) => x ** 3 + d.p * x * x - k * x + d.q, d.t), d.m));
    if (d.kind === 'aci') return among(q, (k) => near(slope((x) => x ** 3 + k * x * x + d.p * x + d.q, d.t), Math.tan((d.deg * Math.PI) / 180)));
    return among(q, (k) => near(slope((x) => x ** 3 + d.p * x * x + k * x + d.q, d.t), tilt(d.line)));
  },
  'egimi-verilen': (d) => {
    const f = fn(d.src); if (d.kind === 'eksi-bir') return tidy(sole(roots((k) => slope(f, k) * slope(f, -k) + 1, 0.01, 6)));
    if (d.kind === 'kok') { const r = roots((x) => slope(f, x) - d.m); return r.length === 2 ? (d.sum ? add(r) : mul(r)) : NaN; }
    const m = tilt(d.line); return sole(ints((x) => near(slope(f, x), d.kind === 'dik' ? -1 / m : m)).map((x) => (d.mul ? x * f(x) : x + f(x))));
  },
  'yatay-teget': (d, q) => {
    if (d.kind === 'parabol') return among(q, (k) => Math.sign(k) === d.s && near(Math.min(...seq(-20, 20, 0.5).map((x) => x * x + k * x + d.c)), 0));
    if (d.kind === 'eksen') return solve('a \\cdot b', (a, b) => { const f = (x) => d.m * x ** 3 + a * x * x + d.p * x - b; return near(f(d.t), 0) && near(slope(f, d.t), 0); });
    const f = fn(d.src); const r = roots((x) => slope(f, x)); return r.length !== 2 ? NaN : d.kind === 'uzaklik' ? tidy(Math.abs(f(r[0]) - f(r[1]))) : d.sum ? add(r) : mul(r);
  },
  'teget-dogrusu': (d, q) => {
    if (d.kind === 'denklem') { const L = tangent(fn(d.src), d.t); return text(q, (s) => { const r = fn(s.split('=')[1].trim()); return seq(-3, 3).every((x) => near(r(x), L(x))); }); }
    if (d.kind === 'ordinat') return same(like(d.a, d.p, d.m), (f) => tangent(f, d.a)(d.s));
    const m = tilt(d.line); return tidy(d.dik ? -1 / m : m);
  },
  'teget-kesim': (d) => { const L = tangent(fn(d.src), d.t); const x0 = -L(0) / (L(1) - L(0)); return tidy({ y: L(0), x: x0, nokta: L(d.s), alan: Math.abs(L(0) * x0) / 2 }[d.kind]); },
  'ortak-teget': (d, q) => {
    if (d.kind === 'iki') { const g = fn(d.g, ['x', 'b']); return solve('a + b', (a, b) => { const L = tangent((x) => x * x + a * x, d.s); return near(g(d.t, b), L(d.t)) && near(slope((x) => g(x, b), d.t), L(1) - L(0)); }); }
    const [f, g] = [fn(d.f), fn(d.g, ['x', 'k'])]; const L = tangent(f, sole(ints((x) => near(slope(f, x), d.m)))); return among(q, (k) => { const v = sole(ints((x) => near(slope((z) => g(z, k), x), d.m))); return near(g(v, k), L(v)); });
  },
  'teget-yeniden': (d, q) => {
    const f = fn(d.src); if (d.kind === 'geri') return among(q, (t) => t !== d.s && near(tangent(f, t)(d.s), f(d.s)));
    const L = tangent(f, d.t); return sole(ints((x) => x !== d.t && near(L(x), f(x))).map((s) => (d.kind === 'toplam' ? s + f(s) : s)));
  },
  'iki-teget': (d, q) => {
    if (d.kind === 'aci') { const [f, g] = [fn(d.f), fn(d.g)]; const x = sole(ints((v) => near(f(v), g(v)))); const a = Math.abs(Math.atan(slope(f, x)) - Math.atan(slope(g, x))); return tidy(Math.tan(Math.min(a, Math.PI - a))); }
    const f = fn(d.src); if (d.kind === 'dik') return among(q, (t) => near(slope(f, d.s) * slope(f, t), -1));
    const [L, M] = [tangent(f, d.p), tangent(f, d.q)]; return tidy(sole(roots((x) => L(x) - M(x))));
  },
  'dis-nokta': (d, q) => {
    if (d.kind === 'dik') return among(q, (R) => { if (R >= 0) return false; const f = (x) => x * x - Math.sqrt(-R) * x + d.c; const t = roots((x) => tangent(f, x)(0)); return t.length === 2 && near(slope(f, t[0]) * slope(f, t[1]), -1, 1e-5); });
    const f = fn(d.src); if (d.kind === 'orijin') return tidy(sole(seq(1, 40).filter((t) => near(tangent(f, t)(0), 0)).map((t) => tidy(slope(f, t)))));
    const t = ints((x) => near(tangent(f, x)(d.p), d.q)); return t.length === 2 ? (d.kind === 'toplam' ? add(t) : mul(t)) : NaN;
  },
  normal: (d, q) => {
    if (d.kind === 'katsayi') return among(q, (k) => near(Math.tan(Math.atan(slope((x) => x * x + k * x + d.c, d.t)) + Math.PI / 2), num(d.N)));
    const f = fn(d.src); const m = Math.tan(Math.atan(slope(f, d.t)) + Math.PI / 2); return tidy(d.kind === 'egim' ? m : f(d.t) - d.t * m);
  },
  'bagli-hiz': (d) => {
    const rate = (g) => tidy(slope(g, 0)); const { a, r, x, v, S } = d;
    return { kare: () => rate((t) => (a + v * t) ** 2), cevre: () => rate((t) => 4 * Math.sqrt(a * a + S * t)), kure: () => rate((t) => (4 / 3) * (r + v * t) ** 3), daire: () => rate((t) => (r + v * t) ** 2), dikdortgen: () => rate((t) => (x + v * t) * (x + d.d + v * t)), kup: () => rate((t) => 6 * Math.cbrt(a ** 3 + S * t) ** 2), merdiven: () => -rate((t) => 100 * Math.sqrt(d.L ** 2 - (x + (v / 100) * t) ** 2)) }[d.kind]();
  },
};
