import { evalTex, seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { logs } from './logaritma.mjs';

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

export default {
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
};
