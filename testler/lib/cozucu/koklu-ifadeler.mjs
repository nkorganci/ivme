import { evalTex, roman, seq } from '../matematik-cozucu.mjs';

const near = (a, b) => Math.abs(a - b) < 1e-9;
/** Sayısal değeri aranana eşit tek şık. */
const match = (q, want) => { const hit = q.options.filter((o) => near(evalTex(o.value.replace(/\$/g, '')), want)); return hit.length === 1 ? hit[0].value : `belirsiz (${hit.length})`; };
/** Ardışık denemeyle kök: sayı = kenar · kenar. */
const side = (A) => { let [lo, hi] = [0, A + 1]; for (let i = 0; i < 80; i += 1) { const m = (lo + hi) / 2; if (m * m < A) lo = m; else hi = m; } return lo; };
const LAWS = [[16, 9], [25, 4], [7, 3], [2, 0.5]];

export default {
  'alan-kenar': ({ n, a, b }) => { if (n === undefined) return seq(0, 60).filter((x) => x * x > a && x * x < b).length; const f = seq(0, 60).filter((x) => x * x < n).at(-1); return `${f} ile ${f + 1}`; },
  'kok-disi': ({ text }, q) => match(q, evalTex(text)),
  toplama: ({ claims }) => roman(claims.map((c) => { const [l, r] = c.split(' = '); return LAWS.every(([a, b]) => near(evalTex(l, { a, b }), evalTex(r, { a, b }))); })),
  eslenik: ({ terms }, q) => match(q, terms.reduce((sum, [k, a, b, s]) => sum + k / (side(a) + s * side(b)), 0)),
  'ic-ice': ({ S, P, s }, q) => match(q, side(S + s * side(P))),
  'kok-sirala': ({ list }) => { const v = list.map(([k, m]) => k * side(m)); return `$${[0, 1, 2].sort((i, j) => v[i] - v[j]).map((i) => 'abc'[i]).join(' < ')}$`; },
  'sahte-kok': ({ a, b }) => seq(-60, 60).filter((x) => x + a >= 0 && x - b >= 0 && x + a === (x - b) * (x - b)).reduce((p, c) => p + c, 0),
  'tanim-araligi': ({ a, b, m, frac }) => seq(-60, 60).filter((x) => x - a >= 0 && (frac ? m * b - m * x > 0 : m * b - m * x >= 0)).length,
  'kesirli-us': ({ p, r, a, s, b }) => Math.log((p ** a * (p ** b) ** (1 / s)) ** (1 / r)) / Math.log(p),
  teleskop: ({ a, b }) => Math.round(seq(a, b - 1).reduce((sum, k) => sum + 1 / (side(k + 1) + side(k)), 0) * 1e6) / 1e6,
};
