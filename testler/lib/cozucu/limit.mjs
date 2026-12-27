import { compileTex, evalTex, roman, seq } from '../matematik-cozucu.mjs';
import { absTex } from './fonksiyon-grafikleri.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { trig } from './trigonometrik-fonksiyonlar.mjs';

/** Bir yandan sayısal limit: h, 2h ve 4h uzaklıktaki üç değerden h → 0 için uzatır; değerler sınırsız büyüyorsa NaN. */
export const side = (f, a, s, h = 2e-4) => { const [p, q, r] = [1, 2, 4].map((k) => f(a + s * k * h)); if (!Number.isFinite(p + q + r) || (Math.abs(p) > 200 && Math.abs(p) > 1.5 * Math.abs(q))) return NaN; const [u, v] = [2 * p - q, 2 * q - r]; return (4 * u - v) / 3; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b));
/** İki yandan limit; yanlar uyuşmuyorsa NaN. */
export const lim = (f, a, h) => { const [l, r] = [side(f, a, -1, h), side(f, a, 1, h)]; return near(l, r) ? (l + r) / 2 : NaN; };
const exists = (f, a) => !Number.isNaN(lim(f, a));
const S = { '-': -1, '+': 1 };
/** Şekildeki doğru parçalarından fonksiyon: at(x) çizginin üstündeki değer, side(x, '-') yandan yükseklik, dot(x) dolu nokta. */
export const graph = (q, color = 'blue') => {
  const of = (type) => q.figure.items.filter((i) => i.type === type && i.color === color); const lines = of('poly').flatMap((i) => i.points.slice(1).map((p, k) => [i.points[k], p])); const full = of('point').filter((i) => !i.hollow);
  const at = (x) => { const s = lines.find(([a, b]) => x > a[0] && x < b[0]); return s ? s[0][1] + ((s[1][1] - s[0][1]) * (x - s[0][0])) / (s[1][0] - s[0][0]) : NaN; };
  return { at, side: (x, w) => side(at, x, S[w]), dot: (x) => full.find((p) => p.x === x)?.y };
};
/** Satırları [ifade, alt sınır, üst sınır] olan parçalı fonksiyon. */
const pieces = (P, vars = {}) => (x) => { const [src] = P.find(([, lo, hi]) => x >= lo && x < hi); return evalTex(src, { ...vars, x }); };
const always = (list, claims) => roman(claims.map((c) => list.every(c)));

/** x = a noktasında limiti L olan, noktadaki değeri farklı fonksiyonlar. */
const around = (a, L) => [(x) => L + (x - a), (x) => L - 3 * (x - a), (x) => L + 40 * (x - a) ** 2, (x) => L + Math.abs(x - a)].flatMap((g) => [L, L + 3, undefined].map((v) => (x) => (x === a ? v : g(x))));
const CLAIM = {
  deger: (f, a, L) => f(a) === L, tanim: (f, a) => f(a) !== undefined, nokta: (f, a, L) => Math.abs(f(a + 0.001) - L) < 1e-12,
  sol: (f, a, L) => near(side(f, a, -1), L), esit: (f, a) => near(side(f, a, -1), side(f, a, 1)), yakin: (f, a, L) => [1, -1].every((s) => [1e-3, 1e-4, 1e-5].some((h) => [1, 0.5, 0.1].every((k) => Math.abs(f(a + s * h * k) - L) < 0.01))),
};
/** Soldan ve sağdan limitleri, eğimi ve x = 0’daki değeri ayrı seçilen basit fonksiyonlar. */
const FAMILY = [-1, 0, 1, 2, 3, 4].flatMap((l) => [-1, 0, 1, 2, 3, 4].flatMap((r) => [1, 3].map((m, i) => ({ l, r, f: (x) => (x === 0 ? l + 5 * i : (x < 0 ? l : r) + m * x) }))));
const both = (f, g, op) => (x) => op(f.f(x), g.f(x));
const PAIR = {
  toplamYok: (f, g) => !exists(both(f, g, (u, v) => u + v), 0), carpimYok: (f, g) => !exists(both(f, g, (u, v) => u * v), 0), ucKat: (f) => !exists((x) => 3 * f.f(x), 0),
  ikisi: (f, g) => !(exists(both(f, g, (u, v) => u + v), 0) && exists(both(f, g, (u, v) => u - v), 0)), kareYok: (f) => !exists((x) => f.f(x) ** 2, 0), artiBes: (f) => !exists((x) => f.f(x) + 5, 0),
  gKare: (f, g) => !exists((x) => g.f(x) ** 2, 0), fark: (f, g) => !exists(both(f, g, (u, v) => u - 2 * v), 0), fKare: (f) => exists((x) => f.f(x) ** 2, 0),
  deger: (f, g) => f.f(0) === g.f(0), farkSifir: (f, g) => near(lim(both(f, g, (u, v) => u - v), 0), 0), oranBir: (f, g) => near(lim(both(f, g, (u, v) => u / v), 0), 1), carpimKare: (f, g) => near(lim(both(f, g, (u, v) => u * v), 0), f.l ** 2), mutlak: (f) => near(lim((x) => Math.abs(f.f(x)), 0), Math.abs(f.l)),
};
const GIVEN = { yokyok: (f, g) => f.l !== f.r && g.l !== g.r, sayi: (f, g, A) => f.l === A && f.r === A && g.l !== g.r, esit: (f, g) => f.l === f.r && g.l === g.r && f.l === g.l };
const tidy = (v) => Math.round(v * 1e8) / 1e8;

const yaklas = (d) => {
  if (d.kind === 'oncul') { const L = around(d.a, d.L); return always(L, d.claims.map((c) => (f) => CLAIM[c](f, d.a, d.L))); }
  const f = (x) => (x === d.a ? d.v : evalTex(d.src, { x })); return tidy(lim(f, d.a) + (d.both ? f(d.a) : 0));
};
const kurallar = (d) => {
  if (d.kind === 'kural') { const hit = seq(-40, 40).flatMap((A) => seq(-40, 40).map((B) => [A, B])).filter(([A, B]) => d.u * A - d.v * B === d.S && A + B === d.T); return hit.length === 1 ? { carp: (A, B) => A * B, cik: (A, B) => A - B, bol: (A, B) => A / B }[d.ask](...hit[0]) : NaN; }
  const list = FAMILY.flatMap((f) => FAMILY.map((g) => [f, g])).filter(([f, g]) => GIVEN[d.given](f, g, d.A)); return always(list, d.claims.map((c) => ([f, g]) => PAIR[c](f, g)));
};

export default {
  yaklas,
  'iki-yan': (d, q) => {
    if (d.kind === 'k') return sole(q.options.map((o) => (typeof o.value === 'object' ? o.value.n / o.value.d : o.value)).filter((k) => exists(pieces(d.P, { k }), d.a)));
    return tidy(d.ask.reduce((s, [a, w]) => s + side(pieces(d.P), a, S[w]), 0));
  },
  sadelestir: ({ src, a }) => tidy(lim((x) => evalTex(src, { x }), a)),
  kurallar, 'kural-denklem': kurallar,
  'her-zaman': (d) => (d.given ? kurallar(d) : yaklas(d)),
  'pay-sifir': ({ src, c, R, ask }) => {
    // Her a için, x = c'nin yakınında bölümü R'ye yaklaştıran tek b aranır.
    const hit = seq(-40, 40).flatMap((a) => seq(-80, 80).map((b) => [a, b])).filter(([a, b]) => Math.abs(c * c + a * c + b) < 1 && near(evalTex(src, { x: c + 1e-6, a, b }), R, 1e-4)); return hit.length === 1 ? evalTex(ask, { a: hit[0][0], b: hit[0][1] }) : NaN;
  },
  'grafik-limit': ({ ask }, q) => {
    const lines = q.figure.items.filter((i) => i.type === 'poly').map((i) => i.points); const full = q.figure.items.filter((i) => i.type === 'point' && !i.hollow);
    return ask.reduce((s, [w, x]) => s + (w === '-' ? lines.find((l) => l.at(-1)[0] === x).at(-1)[1] : w === '+' ? lines.find((l) => l[0][0] === x)[0][1] : sole(full.filter((p) => p.x === x).map((p) => p.y))), 0);
  },
  koklu: ({ src, a }) => tidy(lim((x) => evalTex(src, { x }), a)),
  // Verilen limiti sağlayan birkaç farklı f denenir; sonuç hepsinde aynı olmalı.
  fonksiyonlu: ({ a, b, K, ask }) => sole([0, 1, -2].map((e) => tidy(lim((x) => evalTex(ask, { x, y: b + K * (x - a) + e * (x - a) ** 2 }), a)))),
  mutlak: ({ a, ask }) => tidy(ask.reduce((s, [src, w, k]) => s + k * side((x) => absTex(src, { x }), a, S[w]), 0)),
  trigli: ({ src, at }) => tidy(lim((x) => trig(src, { x }), (at[0] * Math.PI) / at[1], 2e-3)),
  'yerine-yaz': ({ src, a }) => tidy(lim((x) => evalTex(src, { x }), a)),
  'grafik-yargi': ({ claims }, q) => {
    const g = graph(q); const meet = (x) => near(g.side(x, '-'), g.side(x, '+'));
    return roman(claims.map(([id, x, v]) => ({ sol: () => near(g.side(x, '-'), v), sag: () => near(g.side(x, '+'), v), yok: () => !meet(x), iki: () => meet(x) && near(g.side(x, '+'), v), deger: () => g.dot(x) === v, ara: () => seq(1, 10 * (v - x) - 1).every((i) => meet(x + i / 10)) })[id]()));
  },
  'limitsiz-nokta': ({ from, to }, q) => { const g = graph(q); return seq(from + 1, to - 1).filter((x) => near(g.side(x, '-'), g.side(x, '+'))).length; },
  'tekrar-limit': ({ T, k, n, sum, ask }) => { const f = (x) => k * (((x % T) + T) % T) + n; return tidy((ask ?? seq(1, sum).map((i) => [i, '+'])).reduce((s, [a, w]) => s + side(f, a, S[w]), 0)); },
  'bileske-limit': ({ a, s }, q) => { const g = graph(q); return tidy(side((x) => g.at(g.at(x)), a, S[s])); },
  'bileske-parcali': ({ P, a, s }) => { const f = pieces(P); return tidy(side((x) => f(f(x)), a, S[s])); },
  'limitle-tanimli': ({ u, v, s, at }, q) => { const g = graph(q); return tidy(at.reduce((t, x) => t + u * g.dot(x) + v * g.side(x, s), 0)); },
  // Limitleri verilen, eğimleri rastgele seçilmiş bir f ile dener.
  'ic-kaydir': ({ a, s, b, L, R, terms }) => { const f = (u) => (u < b ? L + 3 * (u - b) : R - 2 * (u - b)); return tidy(side((x) => terms.reduce((t, [k, inner]) => t + k * f(evalTex(inner, { x })), 0), a, S[s])); },
  'kayan-grafik': ({ terms }, q) => { const g = graph(q); return tidy(terms.reduce((t, [inner, a, s]) => t + side((x) => g.at(evalTex(inner, { x })), a, S[s]), 0)); },
  'iki-grafik': ({ c, s, op }, q) => { const [f, g] = [graph(q, 'blue'), graph(q, 'red')]; const h = (x) => { const [u, v] = [f.at(x), g.at(x)]; return op === '+' ? u + v : op === '-' ? u - v : u * v; }; const v = s ? side(h, c, S[s]) : lim(h, c); return Number.isNaN(v) ? 'Limit yoktur' : tidy(v); },
  'harf-degistir': ({ src, a }) => tidy(lim((x) => evalTex(src.replace(/\\sqrt\[3\]\{x\}/g, 'c'), { x, c: Math.cbrt(x) }), a)),
  // Parabol, şekildeki üç noktadan geçirilir.
  'grafikten-kesir': ({ r, den }, q) => { const P = q.figure.items.filter((i) => i.type === 'point').map((i) => [i.x, i.y]); const f = (x) => P.reduce((t, [xi, yi], i) => t + yi * P.reduce((m, [xj], j) => (j === i ? m : (m * (x - xj)) / (xi - xj)), 1), 0); return tidy(lim((x) => f(x) / evalTex(den, { x }), r)); },
  'sekil-limit': ({ way, a, k, sq, c, deg }) => {
    const f = { cerceve: (x) => (x * x - a * a) / (k * (x - a)), kup: (x) => (x ** 3 - a ** 3) / (sq ? x * x - a * a : x - a), kenar: (x) => (c[2] * x * x + c[1] * x + c[0]) / (x - a), dilim: (x) => ((x - a) * (x * x - a * a)) / ((3 * (x - a) ** 2 * deg) / 360) }[way]; return tidy(side(f, a, 1));
  },
  'log-limit': ({ b, A, B, a }) => { const v = side((x) => (Math.log(evalTex(A, { x })) - Math.log(evalTex(B, { x }))) / Math.log(b), a, 1); return Math.round(v * 1e6) / 1e6; },
  sikistir: ({ lo, hi, a, ask }) => {
    const [l, h] = [(x) => evalTex(lo, { x }), (x) => evalTex(hi, { x })]; if (seq(-60, 60).some((i) => l(a + i / 10) > h(a + i / 10) + 1e-9)) return NaN;
    return sole([0, 0.3, 1].map((t) => tidy(lim((x) => evalTex(ask, { x, y: l(x) + t * (h(x) - l(x)) }), a))));
  },
  // Üç noktada aynı değeri veren tek (a, b, c) aranır; ikinci dereceden bir ifade için bu, her yerde sabit demektir.
  'sabit-limit': ({ text, L, ask }) => { const f = compileTex(text, ['x', 'a', 'b', 'c']); const c = sole(seq(-40, 40).filter((z) => near(f(0, 0, 0, z), L))); const hit = seq(-20, 20).flatMap((a) => seq(-20, 20).map((b) => [a, b])).filter(([a, b]) => [1, -1, 2].every((x) => near(f(x, a, b, c), L))); return hit.length === 1 ? evalTex(ask, { a: hit[0][0], b: hit[0][1], c }) : NaN; },
  'koklu-bilinmeyen': ({ src, k, plus }) => { const f = compileTex(src, ['x', 'a']); const hit = seq(-90, 90).filter(Boolean).map((a) => [a, lim((x) => f(x, a), k)]).filter(([, b]) => Number.isFinite(b) && Math.abs(b) > 1e-6); return hit.length === 1 ? tidy(plus ? hit[0][0] + hit[0][1] : hit[0][0] * hit[0][1]) : NaN; },
  // Pay, x = a yakınında uzaklığın karesi kadar küçülmeli; bunu sağlayan tek (m, n) aranır.
  'cift-kok': ({ top, a, ask }) => {
    const f = compileTex(top, ['x', 'm', 'n']); const hit = seq(-90, 90).flatMap((m) => seq(-90, 90).map((n) => [m, n])).filter(([m, n]) => Math.abs(f(a, m, n)) < 1e-9 && [1, -1].every((s) => Math.abs(f(a + s * 1e-3, m, n)) < 1e-4)); if (hit.length !== 1) return NaN;
    const [m, n] = hit[0]; return tidy(evalTex(ask, { m, n, k: lim((x) => f(x, m, n) / (x - a) ** 2, a, 1e-3) }));
  },
  'polinom-limit': (d) => {
    if (d.kind === 'iki') { const { K, p, U, ask } = d; const hit = seq(-90, 90).map((b) => [b, -K * p * p - b * p]).filter(([b, c]) => near(lim((x) => (K * x * x + b * x + c) / (x - p), p), U, 1e-5)); return hit.length === 1 ? (ask === 'kok' ? -hit[0][0] / K - p : hit[0][1]) : NaN; }
    const { p, q, r, U, V } = d; const f = (A) => (x) => A * (x - p) * (x - q) * (x - r); const A = sole(seq(-12, 12).filter((k) => k && near(lim((x) => f(k)(x) / (x - p), p), U, 1e-5) && near(lim((x) => f(k)(x) / (x - q), q), V, 1e-5))); return tidy(Math.round(lim((x) => f(A)(x) / (x - r), r) * 1e5) / 1e5);
  },
  'parcali-bilinmeyen': (d) => {
    if (d.kind === 'tek') { const [f, g] = [compileTex(d.A, ['x', 'k']), compileTex(d.B, ['x'])]; return sole(seq(-60, 60).filter((k) => near(side((x) => f(x, k), d.c, -1), side(g, d.c, 1)))); }
    const [f, g, h] = d.rows.map((t) => compileTex(t, ['x', 'a', 'b'])); const hit = seq(-40, 40).flatMap((a) => seq(-40, 40).map((b) => [a, b])).filter(([a, b]) => near(f(d.c, a, b), g(d.c, a, b)) && near(g(d.d, a, b), h(d.d, a, b))); return hit.length === 1 ? evalTex(d.ask, { a: hit[0][0], b: hit[0][1] }) : NaN;
  },
};
