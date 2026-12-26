import { compileTex, seq } from '../matematik-cozucu.mjs';
import { gather } from './belirsiz-integral.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';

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
const ODD = [() => 0, (x) => x ** 3, (x) => 3 * Math.sin(x)]; const EVEN = [() => 0, (x) => x ** 4, (x) => 5 * Math.cos(x)];

export default {
  serit: (d, q) => {
    if (d.kind === 'toplam') { const f = (x) => x * x + d.k; const step = (x) => f(d.a + (Math.floor((x - d.a) / d.w) + (d.sag ? 1 : 0)) * d.w); return tidy(pile(step, d.a, d.a + d.n * d.w)); }
    // Düğümler arasında tᵉ gibi artan fonksiyonlar: e büyüdükçe alçak, küçüldükçe yüksek kalır.
    const mean = (e) => gather((s) => s ** (4 * e) * 4 * s ** 3, 0, 1, 40000); const all = (m) => d.V.slice(1).reduce((s, v, i) => s + d.w * (d.V[i] + (v - d.V[i]) * m), 0); const [lo, hi] = [all(mean(300)), all(mean(0.003))];
    return sole(q.options.map((o) => o.value).filter((v) => v > lo && v < hi));
  },
  birikim: (d, { figure }) => { if (d.kind === 'hesap') return tidy(pile(fn(d.src), d.p, d.q)); const P = figure.items.find((i) => i.type === 'poly').points; return tidy(d.A + pile(height(P), P[0][0], P.at(-1)[0])); },
  isaret: (d, { figure }) => {
    if (d.kind === 'bul') return sole(seq(0, 60).flatMap((P) => seq(0, 60).filter((N) => P + N === d.S && P - N === d.D).map((N) => (d.low ? N : P))));
    const L = figure.items.filter((i) => i.type === 'fn'); const tags = figure.items.filter((i) => i.type === 'text').slice(0, 3).map((i) => Number(i.text)); const each = (g) => L.map(({ f, domain: [a, b] }) => gather((x) => g(f(x)), a, b, 2000));
    if (!each(Math.abs).every((v, i) => near(v, tags[i]))) return NaN;
    const sum = (l) => l.reduce((a, b) => a + b, 0);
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
  parcali: (d) => { if (d.kind === 'mutlak') return tidy(pile((x) => Math.abs(x - d.c), d.p, d.q)); const [L, R] = [fn(d.L), fn(d.R)]; return tidy(pile((x) => (x < d.c ? L(x) : R(x)), d.p, d.q)); },
  // Kökün içi sınırda 0 olabildiği için hücreler alt sınıra doğru sıklaşır.
  'x-li-ic': (d) => { const f = fn(d.src); return tidy(gather((t) => (t ? f(d.p + t * t) * 2 * t : 0), 0, Math.sqrt(d.q - d.p), 6000)); },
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
};
