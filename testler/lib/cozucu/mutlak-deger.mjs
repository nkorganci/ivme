import { add, evalTex, seq } from '../matematik-cozucu.mjs';

const near = (a, b) => Math.abs(a - b) < 1e-9;
const only = (list) => (list.length === 1 ? list[0] : NaN);
const POINTS = {
  '$x < 0 < y$': [[-3, 2], [-1, 5], [-4.5, 0.5]], '$x < y < 0$': [[-5, -2], [-3, -1], [-7.5, -7]], '$0 < x < y$': [[2, 5], [0.5, 7], [6, 6.5]],
  '$1 < x < 4$': [[2, 0], [1.25, 0], [3.75, 0]], '$-2 < x < 3$': [[1, 0], [-1.75, 0], [2.75, 0]],
};
/** "|A| + |B| - |C|" değerini her parçayı ayrı hesaplayarak bulur. */
const bars = (text, vars) => add([...text.matchAll(/([+-]?)\s*\|([^|]+)\|/g)].map(([, s, body]) => (s === '-' ? -1 : 1) * Math.abs(evalTex(body, vars))));
const roots = (f, step = 1) => seq(-90, 90, step).filter((x) => f(x));

export default {
  uzaklik: ({ m, n, k, kind }) => { const r = roots((x) => Math.abs(m * x - n) === k); return r.length === 2 ? (kind === 'toplam' ? add(r) : kind === 'carpim' ? r[0] * r[1] : r[0]) : NaN; },
  katlama: ({ zone, text }, q) => { const hit = q.options.filter((o) => POINTS[zone].every(([x, y]) => near(evalTex(o.value.slice(1, -1), { x, y }), bars(text, { x, y })))); return hit.length === 1 ? hit[0].value : 'belirsiz'; },
  bant: ({ lo, hi, m, n, k, eq }, q) => {
    if (lo === undefined) return roots((x) => (eq ? Math.abs(m * x + n) <= k : Math.abs(m * x + n) < k)).length;
    const want = seq(-60, 90, 0.5).filter((x) => x >= lo && x <= hi).join();
    const hit = q.options.filter((o) => { const [, body, sign, r] = /\|(.+)\| (\\le|\\ge) (.+)\$/.exec(o.value); return want === seq(-60, 90, 0.5).filter((x) => { const d = Math.abs(evalTex(body, { x })); const c = evalTex(r); return sign === '\\le' ? d <= c : d >= c; }).join(); });
    return hit.length === 1 ? hit[0].value : 'belirsiz';
  },
  toplam: ({ a, b, kind, sum }) => { const f = (x) => Math.abs(x - a) + Math.abs(x - b); const min = Math.min(...seq(-30, 30, 0.5).map(f)); return kind === 'min' ? min : kind === 'kac' ? seq(-30, 30).filter((x) => f(x) === min).length : Math.max(...seq(-30, 30, 0.5).filter((x) => f(x) === sum)); },
  'ic-ice': ({ a, b, c, count }) => { const r = roots((x) => Math.abs(Math.abs(x - a) - b) === c); return count ? r.length : Math.max(...r); },
  'sifir-toplam': ({ p, q, c1, c2, kind }) => only(seq(-12, 12).flatMap((x) => seq(-12, 12).filter((y) => p * x + y === c1 && x - q * y === c2).map((y) => (kind === 'x + y' ? x + y : x * y)))),
  'iki-sinir': ({ a, p, q, l, h }) => roots((x) => { const d = Math.abs(x - a); return (d > p || (l && d === p)) && (d < q || (h && d === q)); }).length,
  'yakin-nokta': ({ a, b }) => { const hit = seq(0, 200).filter((x) => Math.abs(x - a) < Math.abs(x - b)); return a < b ? Math.max(...hit) : Math.min(...hit); },
  'kok-denetle': ({ a, n }) => add(roots((x) => Math.abs(x - a) === 2 * x + n)),
};
