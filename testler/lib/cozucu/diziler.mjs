import { evalTex, seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { logs } from './logaritma.mjs';

const round = (x) => Math.round(x * 1e9) / 1e9;
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const sum = (L) => L.reduce((s, x) => s + x, 0);
/** Adım adım yazılan dizi: 1. terim ve kural(önceki, n) → n + 1. terim. Dizin 1'den başlar. */
export const walk = (first, rule, N) => { const t = [null, first]; for (let n = 1; n < N; n += 1) t.push(rule(t[n], n)); return t; };
/** Aritmetik (ya da geometrik) dizi: bilinen terimden adım adım istenen sıraya gider. */
const stepTo = (v, from, to, next, back) => { let x = v; for (let k = from; k < to; k += 1) x = next(x); for (let k = from; k > to; k -= 1) x = back(x); return x; };
const arith = (p, vp, d, s) => stepTo(vp, p, s, (x) => x + d, (x) => x - d);
const geo = (p, vp, r, s) => stepTo(vp, p, s, (x) => x * r, (x) => x / r);
/** Şıklar arasında koşulu sağlayan tek değer. */
const among = (q, ok) => sole(q.options.map((o) => (typeof o.value === 'object' ? o.value.n / o.value.d : o.value)).filter(ok));
/** Yarım adımlarla taranan ortak farklar. */
const STEPS = seq(-60, 60).map((x) => x / 2);

const solve = {
  kural: (d, q) => {
    const at = (n) => evalTex(d.src, { n });
    if (d.kind === 'sira') return sole(seq(1, 400).filter((n) => at(n) === d.V));
    if (d.kind === 'negatif') return seq(1, 400).filter((n) => at(n) < 0).length;
    if (d.kind === 'tam') return seq(1, 400).filter((n) => Math.abs(at(n) - Math.round(at(n))) < 1e-9).length;
    return sole(q.options.map((o) => o.value).filter((t) => seq(1, 60).some((n) => !Number.isFinite(logs(t, { n })))));
  },
  adim: (d, q) => {
    if (d.kind === 'yerlestir') return among(q, (x) => near(arith(1, d.a, x, d.m + 2), d.b));
    if (d.kind === 'kacinci') return walk(d.a, (x) => x + d.d, 60).indexOf(d.V);
    return arith(d.p, d.vp, sole(STEPS.filter((x) => near(arith(d.p, d.vp, x, d.q), d.vq))), d.s);
  },
  orta: (d) => {
    if (d.kind === 'toplam') return sum(walk(d.a, (x) => x + d.d, d.n).slice(1));
    // Koşulu sağlayan birkaç farklı dizi denenir; sonuç hepsinde aynı olmalı.
    return sole([0, 1, -2, 3].map((e) => { const first = (d.T - (d.p + d.q - 2) * e) / 2; const t = walk(first, (x) => x + e, Math.max(d.q, d.n ?? 0, d.m ?? 0)); return d.kind === 'orta' ? t[d.m] : sum(t.slice(1, d.n + 1)); }));
  },
  kat: (d, q) => {
    if (d.kind === 'orta') return among(q, (x) => x && x + d.u && near((x + d.u) ** 2, x * (x + d.v)));
    if (d.kind === 'yerlestir') return among(q, (r) => near(geo(1, d.a, r, d.m + 2), d.b));
    return geo(d.p, d.vp, sole([1 / 3, 1 / 2, 2, 3, 4].filter((r) => near(geo(d.p, d.vp, r, d.q), d.vq))), d.s);
  },
  'geo-toplam': (d, q) => {
    const S = (a, r, n) => sum(walk(a, (x) => x * r, n).slice(1));
    if (d.kind === 'oran') return among(q, (r) => near(S(1, r, 2 * d.n) / S(1, r, d.n), d.K));
    if (d.kind === 'kac') return sole(seq(1, 15).filter((n) => S(d.a, d.r, n) === d.sum));
    return S(d.a, d.r, d.n);
  },
  onceki: (d, q) => {
    if (d.kind === 'fark') { let [x, y] = [d.x, d.y]; for (let n = 1; n < d.N; n += 1) [x, y] = [y, y - x]; return x; }
    if (d.kind === 'uclu') {
      // İlk iki terim denenir, gerisi "ardışık üç terimin toplamı T" koşulundan yazılır.
      const hit = seq(-60, 60).flatMap((x) => seq(-60, 60).map((y) => { const t = [null, x, y]; while (t.length <= Math.max(d.N, d.q)) t.push(d.T - t.at(-1) - t.at(-2)); return t; })).filter((t) => t[d.p] === d.vp && t[d.q] === d.vq);
      return hit.length === 1 ? (d.ask === 'terim' ? hit[0][d.N] : sum(hit[0].slice(1, d.N + 1))) : NaN;
    }
    const end = (a) => walk(a, (x, n) => (n % 2 ? d.c * x : x + d.e), d.N)[d.N]; return d.back ? among(q, (a) => end(a) === d.v) : end(d.v);
  },
  'iki-kosul': (d) => {
    if (d.geo) { const r = sole([2, 3, 4, 5].filter((x) => near(d.P * x ** d.k, d.Q))); const a = sole(seq(1, 400).filter((x) => near(x + x * r, d.P))); return geo(1, a, r, d.u); }
    const e = sole(STEPS.filter((x) => arith(d.t, 0, x, d.s) === d.D)); const a = sole(seq(-200, 200).filter((x) => arith(1, x, e, d.p) + arith(1, x, e, d.q) === d.T)); return arith(1, a, e, d.u);
  },
  'uc-terim': ({ p, q, s, d, u }) => { const a = sole(seq(-600, 600).filter((x) => { const [f, g, h] = [p, q, s].map((k) => arith(1, x, d, k)); return f && g && g * g === f * h; })); return arith(1, a, d, u); },
  'kismi-toplam': ({ geo: isGeo, c, b, r, p, q }) => {
    // Terimler, toplamları verilen S_n'i sağlayacak şekilde birer birer kurulur.
    const S = (n) => (isGeo ? c * r ** n - c : (c * n + b) * n); const t = []; let run = 0; for (let n = 1; n <= q; n += 1) { t[n] = S(n) - run; run += t[n]; } return sum(t.slice(p, q + 1));
  },
  teleskop: ({ a, m, src, N }) => Math.round(walk(a, (x, n) => (m ? (x * (n + m)) / n : x + evalTex(src, { n })), N)[N] * 1e6) / 1e6,
  'fark-araligi': ({ p, q, M, N, ask }) => { const D = seq(-300, 300).filter((d) => { const t = walk(0, (x) => x + d, p[0]); return t[p[0]] - t[p[1]] < M && t[q[0]] - t[q[1]] > N; }); return ask === 'say' ? D.length : sum(D); },
  'terim-yaz': ({ src, L, w }) => sum(L.map((n, i) => w[i] * evalTex(src, { n }))),
  'terim-orani': ({ c, k, p, up }) => { const t = (n) => { let x = 1; for (let i = 1; i <= n; i += 1) x *= c; for (let i = 1; i <= n + k; i += 1) x *= up ? i : 1 / i; return x; }; return t(p + 1) / t(p); },
  'indis-kaydir': ({ s, t, src, m }) => sole(seq(1, 400).filter((n) => s * n + t === m).map((n) => evalTex(src, { n }))),
  'parcali-dizi': ({ p, q, r, i, j, minus }) => { const t = [null, ...seq(1, 12).map((n) => (n % 2 ? p * n + q : n * n + r))]; return minus ? t[j] - t[i] : t[j] + t[i]; },
  'en-kucuk-terim': ({ src, neg }) => Math[neg ? 'max' : 'min'](...seq(1, 60).map((n) => evalTex(src, { n }))),
  'sabit-dizi': ({ p, c, r }, q) => among(q, (k) => seq(1, 6).every((n) => r * n + k !== 0 && (p * n + c) * (r + k) === (p + c) * (r * n + k))),
  'silinen-toplam': ({ src, N }) => round(sum(seq(1, N).map((n) => evalTex(src, { n })))),
  'ikili-grup': ({ p, q, N }) => sum(seq(1, N).map((n) => (n % 2 ? -1 : 1) * (p * n + q))),
  'sabit-fark': ({ c, e, p, vp, s }) => { let x = vp; for (let k = p; k < s; k += 1) x = (c * x + e) / c; return round(x); },
  'ardisik-uc': ({ L, next }) => { const v = (x) => L.map(([m, k]) => m * x + k); const x = sole(seq(-200, 200).filter((t) => { const [a, b, c] = v(t); return b - a === c - b; })); const [, b, c] = v(x); return next ? c + (c - b) : x; },
  'toplam-farki': ({ G, ask, t }) => {
    const part = (a, e, [p, q]) => sum(walk(a, (x) => x + e, q).slice(p + 1)); const start = (e, [p, q, V]) => (V - part(0, e, [p, q])) / (q - p);
    return ask === 'd' ? sole(STEPS.filter((e) => near(part(start(e, G[0]), e, G[1]), G[1][2]))) : sole([0, 1, -2, 3].map((e) => round(walk(start(e, G[0]), (x) => x + e, t)[t])));
  },
  'gunluk-artis': ({ kind, a, d, n, V, T }) => { const t = walk(a, (x) => x + d, 80); return kind === 'toplam' ? sum(t.slice(1, n + 1)) : kind === 'sira' ? t.indexOf(V) : sole(seq(1, 60).filter((m) => sum(t.slice(1, m + 1)) === T)); },
  'ortak-carpan': ({ src }) => evalTex(src, { n: 5 }) / evalTex(src, { n: 4 }),
  'carpim-esitligi': ({ L, V, m }) => sole([0.5, 1, 2, 3].map((r) => round((V / L.reduce((x, i) => x * r ** i, 1)) ** (1 / L.length) * r ** m))),
  'gunluk-kat': ({ kind, a, t, T, H, p, q, n }) => {
    if (kind === 'cogal') { let x = a; for (let m = t; m <= T; m += t) x *= 2; return x; }
    let [h, way] = [H, H]; for (let i = 1; i <= n; i += 1) { h = (h * p) / q; if (i < n) way += 2 * h; } return round(kind === 'yol' ? way : h);
  },
  'sonsuz-yol': ({ H, p, q }) => { let [h, way] = [H, H]; for (let i = 0; i < 500; i += 1) { h *= p / q; way += 2 * h; } return round(way); },
  'hem-hem': ({ u, m, v, w }) => sole(seq(-60, 60).flatMap((x) => seq(-60, 60).filter((y) => { const [P, Q] = [x + u, m * y + v]; return 2 * Q === P + w && Q * Q === P * w; }).map((y) => x + y))),
  'fibonacci-terim': ({ kind, i, j, p, q, minus, n }) => {
    const F = [null, 1, 1]; while (F.length < 20) F.push(F.at(-1) + F.at(-2)); const ways = (left) => (left < 0 ? 0 : left === 0 ? 1 : ways(left - 1) + ways(left - 2));
    if (kind === 'merdiven') return ways(n);
    return kind === 'harf' ? sole(seq(1, 300).flatMap((a) => seq(1, a).filter((b) => a - b === F[i] && a + b === F[j]).map((b) => a * b))) : minus ? F[q] - F[p] : F[p] + F[q];
  },
  'sekil-sayi': ({ kind, p, q, K, last }) => { const tri = (n) => sum(seq(1, n)); return kind === 'tek' ? sum(seq(1, last, 2)) : kind === 'fark' ? tri(q) - tri(p) : sole(seq(2, 60).filter((n) => tri(n) + tri(n - 1) === K).map(tri)); },
  'sekil-oruntusu': ({ k, n, N }) => { let [sticks, shapes] = [k, 1]; while (N ? sticks < N : shapes < n) { sticks += k - 1; shapes += 1; } return N ? (sticks === N ? shapes : NaN) : sticks; },
  'sigma-ac': ({ src, p, q }) => sum(seq(p, q).map((k) => evalTex(src, { k }))),
};

/** Tek türden soran kalıplar, türü data.kind taşıyan durak çözücüsünü kullanır. */
const SAME = { kural: ['dizi-mi', 'kacinci-terim', 'terim-isareti', 'tam-sayi-terim'], adim: ['aritmetik-terim', 'araya-aritmetik'], orta: ['numara-toplami', 'aritmetik-toplam'], kat: ['araya-geometrik', 'geometrik-terim', 'ardisik-uc-geo'], 'geo-toplam': ['geometrik-toplam', 'toplam-orani'], onceki: ['basa-donen', 'adim-adim'], 'iki-kosul': ['iki-kosul-geo'], teleskop: ['oran-carp'] };
export default { ...solve, ...Object.fromEntries(Object.entries(SAME).flatMap(([from, list]) => list.map((id) => [id, solve[from]]))) };
