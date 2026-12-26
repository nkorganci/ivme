import { evalTex, roman, seq } from '../matematik-cozucu.mjs';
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

export default {
  yaklas: (d) => {
    if (d.kind === 'oncul') { const L = around(d.a, d.L); return always(L, d.claims.map((c) => (f) => CLAIM[c](f, d.a, d.L))); }
    const f = (x) => (x === d.a ? d.v : evalTex(d.src, { x })); return tidy(lim(f, d.a) + (d.both ? f(d.a) : 0));
  },
  'iki-yan': (d, q) => {
    if (d.kind === 'k') return sole(q.options.map((o) => (typeof o.value === 'object' ? o.value.n / o.value.d : o.value)).filter((k) => exists(pieces(d.P, { k }), d.a)));
    return tidy(d.ask.reduce((s, [a, w]) => s + side(pieces(d.P), a, S[w]), 0));
  },
  sadelestir: ({ src, a }) => tidy(lim((x) => evalTex(src, { x }), a)),
  kurallar: (d) => {
    if (d.kind === 'kural') { const hit = seq(-40, 40).flatMap((A) => seq(-40, 40).map((B) => [A, B])).filter(([A, B]) => d.u * A - d.v * B === d.S && A + B === d.T); return hit.length === 1 ? { carp: (A, B) => A * B, cik: (A, B) => A - B, bol: (A, B) => A / B }[d.ask](...hit[0]) : NaN; }
    const list = FAMILY.flatMap((f) => FAMILY.map((g) => [f, g])).filter(([f, g]) => GIVEN[d.given](f, g, d.A)); return always(list, d.claims.map((c) => ([f, g]) => PAIR[c](f, g)));
  },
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
};
