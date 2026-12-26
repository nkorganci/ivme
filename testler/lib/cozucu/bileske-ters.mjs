import { evalTex, seq } from '../matematik-cozucu.mjs';
import { table } from './fonksiyon-grafikleri.mjs';

const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
const fn = (t) => (x) => evalTex(t.replace(/\\square/g, 'x'), { x });
const strip = (o) => o.replace(/\$/g, '');
const near = (a, b) => Math.abs(a - b) < 1e-7;
const PTS = [-3.3, -1.7, 0.6, 2.4, 5.1];
/** Verilen eşitliği bütün örnek noktalarda sağlayan tek şık. */
const pickRule = (q, ok) => sole(q.options.map((o) => o.value).filter((o) => { const h = fn(strip(o)); return PTS.every((x) => ok(h, x)); }));

export default {
  zincir: ({ kind, f, g, k, v }) => (kind === 'deger' ? fn(f)(fn(g)(k)) : sole(seq(-60, 60).filter((m) => fn(f)(k + m) === v))),
  grafik: ({ A, B, k, fg }) => { const [f, g] = [table(A), table(B)]; return fg ? f.get(g.get(k)) : g.get(f.get(k)); },
  kural: ({ kind, f, g, h, u }, q) => {
    if (kind === 'bilesik') return pickRule(q, (o, x) => near(o(x), fn(f)(fn(g)(x))));
    if (kind === 'ic') return pickRule(q, (o, x) => near(fn(f)(o(x)), fn(h)(x)));
    return sole(seq(-60, 60).filter((x) => fn(g)(x) === u).map((x) => fn(h)(x)));
  },
  ters: ({ kind, f, k }, q) => (kind === 'deger' ? sole(seq(-80, 80).filter((x) => fn(f)(x) === k)) : pickRule(q, (o, x) => near(o(fn(f)(x)), x))),
  ayna: ({ kind, a, x, y, f }) => (kind === 'nokta' ? sole(seq(-80, 80).filter((m) => a * x + m === y)) : sole(seq(-80, 80).filter((t) => fn(f)(t) === t))),
  uclu: ({ f, g, k }) => [f, g, f].reduceRight((v, t) => fn(t)(v), k),
  'esit-sira': ({ a, b, c }) => sole(seq(-60, 60).filter((t) => [0, 1, 7].every((x) => { const f = (v) => a * v + b; const g = (v) => c * v + t; return f(g(x)) === g(f(x)); }))),
  'ters-kesir': ({ kind, f, b, c, d }, q) => {
    if (kind === 'kural') return pickRule(q, (o, x) => near(o(fn(f)(x)), x));
    return sole(seq(-30, 30).filter((a) => a * d !== b * c && PTS.every((x) => { const g = (t) => (a * t + b) / (c * t + d); return near(g(g(x)), x); })));
  },
  'ters-bileske': ({ f, g, k }) => sole(seq(-60, 60).filter((x) => fn(f)(fn(g)(x)) === k)),
  dongu: ({ kind, k, n }) => { const f = { uc: (x) => 1 - 1 / x, uc2: (x) => 1 / (1 - x), iki: (x) => (x + 1) / (x - 1), dort: (x) => (x - 1) / (x + 1) }[kind]; let v = k; for (let i = 0; i < n; i += 1) v = Number(f(v).toFixed(10)); return v; },
};
