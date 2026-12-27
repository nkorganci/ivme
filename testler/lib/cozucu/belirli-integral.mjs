import { compileTex, seq } from '../matematik-cozucu.mjs';
import { gather } from './belirsiz-integral.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { slope } from './turev.mjs';

const near = (a, b, e = 1e-6) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b));
const tidy = (v) => Math.round(v * 1e7) / 1e7;
const fn = (src, names = ['x']) => compileTex(src, names);
/** Birikim: aralık ince hücrelere bölünür, her hücrede yalnız iç noktalara bakılır (tam sayıdaki kırılma ve sıçrama bozmaz). */
export const pile = (f, a, b, m = 8) => {
  if (b < a) return -pile(f, b, a, m);
  const n = Math.round((b - a) * m) || 1; const h = (b - a) / n; const r = Math.sqrt(0.6); let s = 0;
  for (let i = 0; i < n; i += 1) { const c = a + (i + 0.5) * h; s += (5 * f(c - (r * h) / 2) + 8 * f(c) + 5 * f(c + (r * h) / 2)) / 18; }
  return s * h;
};
/** Verilen koşulu sağlayan birkaç farklı fonksiyonda aynı sonuç çıkıyorsa o sonuç. */
export const agree = (list) => (list.every((v) => near(v, list[0])) ? tidy(list[0]) : NaN);
const SHAPES = [() => 0, (x) => x, (x) => x * x - 3 * x, (x) => 4 * Math.cos(x)];
/** f = h + c·g ailesinden measure(f) = V olanı bulur (measure doğrusal olduğu için iki deneme yeter). */
export const meet = (h, g, measure, V) => { const make = (c) => (x) => h(x) + c * g(x); const A = measure(make(0)); const B = measure(make(1)) - A; return make((V - A) / B); };
const every = (measure, V, ask, shapes = SHAPES, g = () => 1) => agree(shapes.map((h) => ask(meet(h, g, measure, V))));
/** Kırık çizginin x noktasındaki yüksekliği. */
export const height = (P) => (x) => { const i = Math.max(1, P.findIndex(([a]) => a >= x)); const [[x1, y1], [x2, y2]] = [P[i - 1], P[i]]; return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1); };
/** $k\int_{a}^{b} h(u)\,du$ şıkkının sayısal değeri. */
const worth = (t) => { const [, k, a, b, body] = t.match(/^\$(.*?)\\int_\{(.*?)\}\^\{(.*?)\} (.*)\\,du\$$/); return (k ? fn(k, [])() : 1) * pile(fn(body, ['u']), Number(a), Number(b)); };
const sum = (l) => l.reduce((a, b) => a + b, 0);
/** Alt sınırda kökün içi 0 olabilir: x = p + t² ile hücreler oraya doğru sıklaşır. */
const root = (f, p, q) => gather((t) => (t ? f(p + t * t) * 2 * t : 0), 0, Math.sqrt(q - p), 6000);
/** Bilinmeyen f yerine türevleri hazır sekiz sınırlı eğri: f, f' (d), f'' (s). */
const WAVES = [[0, 1.6], [0.3, 0.4], [0.45, 2], [0.7, 1], [0.8, 2.7], [1.1, 0.2], [1.3, 1.9], [0.15, 0.9]].map(([w, c]) => ({ f: (x) => Math.sin(w * x + c), d: (x) => w * Math.cos(w * x + c), s: (x) => -w * w * Math.sin(w * x + c) }));
/** given = [[ölçü, değer], …]. İstenen ölçü verilenlerin karışımıysa (her eğride aynı katsayılarla) değeri; değilse NaN. */
const deduce = (given, ask) => {
  const rows = WAVES.map((g) => given.map(([m]) => m(g))); const want = WAVES.map(ask); const n = given.length;
  const M = given.map((_, i) => [...given.map((__, j) => sum(rows.map((r) => r[i] * r[j]))), sum(rows.map((r, k) => r[i] * want[k]))]);
  for (let i = 0; i < n; i += 1) { const best = M.slice(i).reduce((b, r, k) => (Math.abs(r[i]) > Math.abs(M[b][i]) ? k + i : b), i); [M[i], M[best]] = [M[best], M[i]]; for (let j = 0; j < n; j += 1) if (j !== i) { const t = M[j][i] / M[i][i]; M[j] = M[j].map((v, k) => v - t * M[i][k]); } }
  const c = M.map((r, i) => r[n] / r[i]); return rows.every((r, k) => near(sum(r.map((v, i) => v * c[i])), want[k])) ? tidy(sum(given.map(([, b], i) => b * c[i]))) : NaN;
};
const at = (x) => (g) => g.f(x); const steep = (x) => (g) => g.d(x); const over = (h, p, q, m = 40) => (g) => pile((x) => h(g, x), p, q, m);
/** Uçları (p, A) ve (q, B) olan dört farklı eğri, türevleriyle. */
const through = (p, A, q, B) => [0, 1, -2, 3].map((e) => { const w = q - p; const t = (x) => (Math.PI * (x - p)) / w; return { f: (x) => A + ((B - A) * (x - p)) / w + e * Math.sin(t(x)), d: (x) => (B - A) / w + ((e * Math.PI) / w) * Math.cos(t(x)) }; });
/** Artan bir eğri düğümler arasında tᵉ gibi gider: e büyükse alçak, küçükse yüksek. Birikimin iki uç değeri. */
const reach = (W, V) => [300, 0.003].map((e) => { const m = gather((s) => s ** (4 * e) * 4 * s ** 3, 0, 1, 40000); return sum(W.map((w, i) => w * (V[i] + (V[i + 1] - V[i]) * m))); });
/** Kırık çizginin altında kalan işaretli alan ve eksenleri değiştirilmiş hâli. */
const under = (P) => sum(P.slice(1).map(([x, y], i) => ((x - P[i][0]) * (y + P[i][1])) / 2)); const flip = (P) => P.map(([x, y]) => [y, x]);
const curves = (figure) => figure.items.filter((i) => i.type === 'fn'); const labels = (figure) => figure.items.filter((i) => i.type === 'text').slice(0, 3).map((i) => i.text);
const ODD = [() => 0, (x) => x ** 3, (x) => 3 * Math.sin(x)]; const EVEN = [() => 0, (x) => x ** 4, (x) => 5 * Math.cos(x)];

export default {
  serit: (d, q) => {
    if (d.kind === 'toplam') { const f = (x) => x * x + d.k; const step = (x) => f(d.a + (Math.floor((x - d.a) / d.w) + (d.sag ? 1 : 0)) * d.w); return tidy(pile(step, d.a, d.a + d.n * d.w)); }
    const [lo, hi] = reach(d.V.slice(1).map(() => d.w), d.V);
    return sole(q.options.map((o) => o.value).filter((v) => v > lo && v < hi));
  },
  birikim: (d, { figure }) => { if (d.kind === 'hesap') return tidy(pile(fn(d.src), d.p, d.q)); const P = figure.items.find((i) => i.type === 'poly').points; return tidy(d.A + pile(height(P), P[0][0], P.at(-1)[0])); },
  isaret: (d, { figure }) => {
    if (d.kind === 'bul') return sole(seq(0, 60).flatMap((P) => seq(0, 60).filter((N) => P + N === d.S && P - N === d.D).map((N) => (d.low ? N : P))));
    const L = figure.items.filter((i) => i.type === 'fn'); const tags = figure.items.filter((i) => i.type === 'text').slice(0, 3).map((i) => Number(i.text)); const each = (g) => L.map(({ f, domain: [a, b] }) => gather((x) => g(f(x)), a, b, 2000));
    if (!each(Math.abs).every((v, i) => near(v, tags[i]))) return NaN;
    return tidy({ net: sum(each((v) => v)), mutlak: sum(each(Math.abs)), iki: sum(each((v) => Math.abs(v) + v)), son: sum(each((v) => v).slice(1)) }[d.ask]);
  },
  bolme: (d) => {
    if (d.kind === 'ardisik') return tidy(pile((x) => Math.floor(x) ** 2 + d.k, d.m, d.n));
    if (d.kind === 'lineer') return agree(SHAPES.flatMap((h) => SHAPES.map((j) => { const f = meet(h, () => 1, (t) => pile(t, d.p, d.q), d.F); const g = meet(j, () => 1, (t) => pile(t, d.q, d.p), d.R); return pile((x) => d.u * f(x) + d.v * g(x), d.p, d.q); })));
    // Sayaç okumaları: F(a) = 0, öbür iki okuma denenir.
    return sole(seq(-60, 60).flatMap((B) => seq(-60, 60).map((C) => ({ [d.a]: 0, [d.b]: B, [d.c]: C }))).filter((F) => d.given.every(([x, y, v]) => F[y] - F[x] === v)).map((F) => F[d.ask[1]] - F[d.ask[0]]));
  },
  degisken: (d, q) => {
    if (d.kind === 'sinir') { const V = pile(fn(d.src), d.p, d.q); return sole(q.options.map((o) => o.value).filter((t) => near(worth(t), V))); }
    const inner = d.kind === 'kare' ? (x) => x * x + d.m : (x) => d.k * x + d.m; const w = d.kind === 'kare' ? (x) => x : () => 1; const comp = (f) => pile((x) => w(x) * f(inner(x)), d.p, d.q, 40); const plain = (f) => pile(f, inner(d.p), inner(d.q), 40);
    return d.back ? every(comp, d.V, plain) : every(plain, d.V, comp);
  },
  harfli: (d) => {
    if (d.kind === 'sinir') return sole(seq(1, 240).map((k) => k / 4).filter((a) => near(pile((x) => 2 * x + d.k, 0, a), d.V)));
    const [f, p, q] = d.kind === 'carpim' ? [(x, a) => (d.k * x + a) * (1 - x), 0, 1] : [fn(d.body, ['x', 'a']), d.p, d.q];
    return sole(seq(-120, 120).filter((a) => near(pile((x) => f(x, a), p, q), d.V)));
  },
  parcali: (d) => {
    const [L, R] = [fn(d.L), fn(d.R, ['x', 'a'])]; const area = (a) => pile((x) => { const u = x + (d.m ?? 0); return u < d.c ? L(u) : R(u, a); }, d.p - (d.m ?? 0), d.q - (d.m ?? 0));
    return d.kind === 'harf' ? sole(seq(-60, 60).filter((a) => near(area(a), d.V))) : tidy(area(0));
  },
  'x-li-ic': (d) => tidy(root(fn(d.src), d.p, d.q)),
  'kaydir-ac': (d) => tidy(root(fn(d.src), d.p, d.q)),
  'deger-bul': (d) => tidy(root(fn(d.src), d.p, d.q)),
  'tek-cift': (d) => {
    if (d.kind === 'poli') return tidy(pile(fn(d.src), -d.a, d.a));
    if (d.kind === 'ikisi') return agree(ODD.flatMap((f) => EVEN.map((h) => { const g = meet(h, () => 1, (t) => pile(t, 0, d.a), d.G); return pile((x) => d.m * f(x) + d.n * g(x) + d.k, -d.a, d.a); })));
    if (d.odd) return every((t) => pile(t, d.a, d.b), d.V, (t) => pile(t, -d.a, d.b), ODD, (x) => x);
    return agree(EVEN.map((h) => { // Önce iki aralığı da bozmayacak biçimde x² katılır: ∫₀ᵃ = W ve ∫ₐᵇ = V birlikte sağlanır.
      const base = meet(h, () => 1, (t) => pile(t, 0, d.a), d.W); const tilt = meet((x) => x * x, () => 1, (t) => pile(t, 0, d.a), 0); const f = meet(base, tilt, (t) => pile(t, d.a, d.b), d.V); return near(pile(f, 0, d.a), d.W) ? pile(f, -d.a, d.b) : NaN; }));
  },
  'sabit-ekle': (d) => {
    const I = (t) => pile(t, d.p, d.q);
    if (d.kind === 'geri') return every((t) => I((x) => d.m * t(x) + d.k), d.G, I);
    return every(I, d.F, (t) => I(d.kind === 'xli' ? (x) => t(x) + 2 * x : (x) => d.m * t(x) + d.k));
  },
  'kaydir-ic': (d) => { const small = (t) => pile((x) => t(d.k * x + d.m) + (d.kind === 'geri' ? 0 : d.c), d.p, d.q, 40); const big = (t) => pile((x) => t(x) + (d.kind === 'geri' ? d.c : 0), d.k * d.p + d.m, d.k * d.q + d.m, 40); return d.kind === 'geri' ? every(small, d.V, big) : every(big, d.V, small); },
  // Her parçada eğri 40 noktada okunur; en alçak, en yüksek ya da ortadaki boy alınır.
  riemann: (d) => {
    const strip = d.kind === 'olcum' ? d.V.slice(1).map((v, i) => (t) => d.V[i] + (v - d.V[i]) * t) : seq(0, d.n - 1).map((i) => (t) => fn(d.src)(d.a + (i + t) * d.w));
    return tidy(d.w * sum(strip.map((f) => (d.kind === 'orta' ? f(0.5) : Math[d.up ? 'max' : 'min'](...seq(0, 40).map((k) => f(k / 40)))))));
  },
  'sinir-tahmin': (d, q) => {
    const [lo, hi] = d.kind === 'bant' ? [d.m, d.M].map((c) => pile(() => c, d.p, d.p + d.w)) : reach(d.X.slice(1).map((x, i) => x - d.X[i]), d.V).sort((a, b) => a - b);
    return sole(q.options.map((o) => o.value).filter((v) => (v > lo && v < hi) !== d.no));
  },
  'turevin-integrali': (d) => {
    if (d.kind === 'oran') { const find = (x) => deduce([[over((g, t) => g.d(t), d.p, d.q), d.D], [(g) => g.f(d.p) + g.f(d.q), d.S]], at(x)); return d.ask === 'c' ? tidy(find(d.p) * find(d.q)) : find(d[d.ask]); }
    if (d.kind === 'ic') return deduce([[at(d.k * d.p + d.m), d.A], [at(d.k * d.q + d.m), d.B]], over((g, x) => g.d(d.k * x + d.m), d.p, d.q));
    const extra = pile((x) => d.c * x, d.p, d.q); const rise = over((g, x) => g.d(x), d.p, d.q);
    return d.geri ? deduce([[rise, d.V - extra], [at(d.p), d.A]], at(d.q)) : tidy(deduce([[at(d.p), d.A], [at(d.q), d.B]], rise) + extra);
  },
  // Şekildeki eğrinin eğimi nokta nokta okunur.
  'turev-mutlak': (d, { figure }) => tidy(sum(curves(figure).map(({ f, domain: [a, b] }) => gather((x) => { const m = slope(f, x); return Math.abs(m) - (d.kind === 'fark' ? m : 0); }, a, b, 600)))),
  'turev-grafigi-alan': (d, { figure }) => {
    const L = curves(figure); const part = L.map(({ f, domain: [a, b] }) => gather(f, a, b, 2000)); if (!labels(figure).every((t, i) => near(Math.abs(part[i]), Number(t)))) return NaN;
    if (d.kind === 'geri') return tidy(d.known - sum(part)); if (d.kind === 'son') return tidy(d.known + sum(part));
    let v = d.known; const seen = [v]; L.forEach(({ f, domain: [a, b] }) => seq(1, 40).forEach((k) => { const h = (b - a) / 40; v += gather(f, a + (k - 1) * h, a + k * h, 60); seen.push(v); }));
    return tidy(Math[d.kind === 'enb' ? 'max' : 'min'](...seen));
  },
  'ikinci-turev': (d) => {
    const { p, q } = d; const tan = (v) => (v === null ? 0 : Math.tan((v * Math.PI) / 180)); const line = (t) => fn(t.slice(4)); const bend = over((g, x) => g.s(x) + (d.both ? g.d(x) : 0), p, q);
    if (d.tek) return deduce([[steep(p), slope(line(d.tek), p)], [steep(q), slope(line(d.cift), q)], [at(p), line(d.tek)(p)], [at(q), line(d.cift)(q)]], bend);
    const [m1, m2] = d.A ? [(d.A[1] - d.y1) / (d.A[0] - p), (d.B[1] - d.y2) / (d.B[0] - q)] : [tan(d.al), tan(d.be)]; return deduce([[steep(p), m1], [steep(q), m2]], bend);
  },
  'f-carpi-fturev': (d) => { const h = { bir: (u) => u, turev: (u) => u, kare: (u) => u * u, ekli: (u) => 2 * u + d.k }[d.kind]; return agree(through(d.p, d.A, d.q, d.B).map(({ f, d: m }) => pile((x) => h(f(x)) * m(x), d.p, d.q, 40))); },
  'carpim-turevi': (d) => {
    const { p, q } = d; const I = (h) => over(h, p ?? 0, q);
    if (d.kind === 'bolum') return deduce([[at(p), d.A], [at(q), d.B]], I((g, x) => (x * g.d(x) - g.f(x)) / x ** 2));
    if (d.kind === 'ikinci') return deduce([[at(0), d.A], [at(q), d.B], [steep(q), d.m]], I((g, x) => x * g.s(x)));
    if (d.kind === 'geri') return deduce([[I((g, x) => g.f(x)), d.V], [I((g, x) => x * g.d(x)), d.S], [at(p), d.A]], at(q));
    return d.kind === 'toplam' ? deduce([[at(p), d.A], [at(q), d.B]], I((g, x) => g.f(x) + x * g.d(x))) : deduce([[at(p), d.A], [at(q), d.B], [I((g, x) => g.f(x)), d.V]], I((g, x) => x * g.d(x)));
  },
  // İntegralin yerine konan A, kuralın integraliyle aynı çıkmalı: A = g(A), g doğrusal.
  'belirli-sabit': (d) => {
    if (d.kind === 'turev') { const f = fn(d.src); return tidy(slope(() => pile(f, d.p, d.q), 1) + pile((x) => slope(f, x), d.p, d.q)); }
    const f = (x, A) => (d.kind === 'carpan' ? d.b + x * A : d.a * x + d.b + A); const g = (A) => pile((x) => f(x, A), d.p, d.q); const A = g(0) / (1 - g(1) + g(0)); return near(g(A), A) ? tidy(f(d.c, A)) : NaN;
  },
  'ust-sinir-x': (d) => {
    if (d.kind === 'esit') return tidy(slope(fn(d.F), d.c)); if (d.kind === 'kok') { const F = fn(d.F); return sole(seq(1, 60).filter((a) => [2.5, 7.25].every((x) => near(pile((t) => slope(F, t), a, x), F(x))))); }
    if (d.kind === 'uc') { const F = (x) => pile(fn(d.body, ['t']), d.a, x); const k = d.min ? 1 : -1; return sole(seq(-24, 24).map((v) => v / 2).filter((x) => [-0.1, 0.1].every((e) => k * F(x + e) > k * F(x)))); }
    const [f, H] = [fn(d.src, ['t']), fn(d.H)]; return tidy(slope((x) => pile(f, d.a, H(x)), d.c));
  },
  // Yarımşar adımlı bütün a < b çiftleri denenir.
  'uc-integral': (d) => { const f = fn(d.src); const X = seq(-16, 28).map((v) => v / 2); const G = X.map((x) => pile(f, X[0], x)); let best = [Infinity]; X.forEach((a, i) => X.slice(i + 1).forEach((b, j) => { const v = d.s * (G[i + 1 + j] - G[i]); if (v < best[0] - 1e-9) best = [v, a, b]; })); const [v, a, b] = best; return tidy({ toplam: a + b, fark: b - a, deger: d.s * v }[d.ask]); },
  'grafikten-alan': (d, { figure }) => { const P = figure.items.find((i) => i.type === 'poly').points; const f = height(P); return tidy(pile((x) => (d.abs ? Math.abs(f(x)) : f(x) + d.k), P[0][0], P.at(-1)[0])); },
  mutlak: (d) => { const f = fn(d.src); return tidy(pile((x) => (d.kind === 'isaret' ? (d.k * Math.abs(f(x))) / f(x) : Math.abs(f(x))), d.p, d.q)); },
  // x = orta + yarı · sin θ: çemberin uçlarında kökün eğimi sonsuz, θ ile düzgün.
  cember: (d, q) => { const f = fn(d.src); const [m, r] = [(d.p + d.q) / 2, (d.q - d.p) / 2]; const V = pile((t) => f(m + r * Math.sin(t)) * r * Math.cos(t), -Math.PI / 2, Math.PI / 2, 200); return sole(q.options.map((o) => o.value).filter((t) => near(fn(t.replace(/\$/g, '').replace(/\\pi/g, 'w'), ['w'])(Math.PI), V))); },
  'c-dogrusu': (d, { figure }) => {
    const c = figure.items.find((i) => i.type === 'hline').y; const part = curves(figure).map(({ f, domain: [a, b] }) => gather((x) => f(x) - c, a, b, 2000)); if (!labels(figure).every((t, i) => t === '?' || near(Math.abs(part[i]), Number(t)))) return NaN;
    const V = c * (d.q - d.x0) + sum(part); return near(V, d.V) ? tidy({ integral: V, dogru: c, bolge: Math.abs(part[1]) }[d.ask]) : NaN;
  },
  'toplam-ic': (d) => {
    if (d.kind === 'binom') { const pickK = (k) => seq(0, 2 ** d.n - 1).filter((s) => s.toString(2).replace(/0/g, '').length === k).length; return tidy(sum(seq(1, d.n - 1).map((k) => pickK(k) * pile((x) => x ** k, 0, 1, 40)))); }
    if (d.kind === 'kat') return tidy(sum(seq(1, d.n).map((k) => pile((x) => k * x ** d.m, d.p, d.q)))); return tidy(pile((x) => (x ** d.n + d.k) ** 2, d.p, d.q, 40) - pile((x) => (x ** d.n - d.k) ** 2, d.p, d.q, 40));
  },
  'simetri-hile': (d) => {
    const s = d.p + d.q; const I = (t) => pile(t, d.p, d.q, 40);
    if (d.kind === 'orta') return tidy(pile(fn(d.src), d.p, d.q)); if (d.kind === 'yarim') return agree([(x) => 1 + x * x, (x) => 2 + Math.sin(x), Math.sqrt, Math.cbrt, (x) => Math.cbrt(s - x)].map((f) => I((x) => (d.k * f(x)) / (f(x) + f(s - x)))));
    return d.give ? agree(SHAPES.map((h) => I((x) => d.c / 2 + h(x) - h(d.s - x)))) : every(I, d.V, (t) => I((x) => t(d.s - x) + d.c));
  },
  // Uçları verilen birkaç kırık çizgi; tersi, noktaların yer değiştirmiş hâli.
  'ters-fonksiyon': (d) => {
    const { p, q, u, v } = d; if (d.kind === 'kural') return tidy(pile(fn(d.a), p, q) + root(fn(d.b), u, v));
    const [P, Q] = [[p, d.fp ?? u], [q, d.fq ?? v]]; const mids = [0.25, 0.5, 0.7].map((t) => p + t * (q - p)); const inside = (h) => h > u && h < v; const sign = P[1] > Q[1] ? -1 : 1;
    if (d.kind === 'toplam') return agree(mids.flatMap((m) => [0.2, 0.5, 0.9].map((t) => [P, [m, u + t * (v - u)], Q])).map((L) => under(L) + under(flip(L))));
    const m = (d.A + p * P[1] - q * Q[1]) / (P[1] - Q[1]); const lines = [[P, [m, P[1]], [m, Q[1]], Q], ...mids.map((x) => [P, [x, (2 * d.A - (x - p) * P[1] - (q - x) * Q[1]) / (q - p)], Q]).filter((L) => inside(L[1][1]))];
    return m > p && m < q && lines.every((L) => near(under(L), d.A)) ? agree(lines.map((L) => sign * under(flip(L)))) : NaN;
  },
  'x-kare-ic': (d) => {
    const { p, q, P, Q } = d;
    if (d.kind === 'turev') { const L = over((g, x) => x * g.d(x * x + d.m), p, q, 80); return d.ask ? deduce([[L, d.V], [at(P), d.A]], at(Q)) : deduce([[at(P), d.A], [at(Q), d.B]], L); }
    const body = { kup: (g, x) => x * x * g.f(x ** 3), kok: (g, x) => g.f(Math.sqrt(x)) / Math.sqrt(x), ters: (g, x) => g.f(1 / x) / x ** 2 }[d.kind]; return deduce([[over((g, x) => g.f(x), d.lo, d.hi), d.given]], over(body, p, q, 240));
  },
  'donusum-sinir': (d, q) => { const V = pile(fn(d.src), d.p, d.q, 40); return sole(q.options.map((o) => o.value).filter((t) => near(worth(t), V))); },
};
