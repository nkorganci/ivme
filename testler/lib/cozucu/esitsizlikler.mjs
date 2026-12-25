import { add, evalTex, roman, seq } from '../matematik-cozucu.mjs';

const holds = (text, vars) => { const [l, sign, r] = text.split(/ (<|>) /); const [x, y] = [evalTex(l, vars), evalTex(r, vars)]; return sign === '<' ? x < y - 1e-12 : x > y + 1e-12; };
const GRID = seq(-6, 6, 0.5).filter((v) => v);
const PAIRS = { eksi: ([a, b]) => a < b && b < 0, zit: ([a, b]) => a < 0 && b > 0, arti: ([a, b]) => a > 0 && a < b };
const FUN = { x: (x) => x, 'x^{2}': (x) => x * x, 'x^{3}': (x) => x * x * x, '\\dfrac{1}{x}': (x) => 1 / x };

export default {
  yon: ({ zone, claims }) => { const pairs = GRID.flatMap((a) => GRID.map((b) => [a, b])).filter(PAIRS[zone]); return roman(claims.map((t) => pairs.every(([a, b]) => holds(t, { a, b })))); },
  sinir: ({ m, n, lo, hi, l0, h0, kind }) => { const hit = seq(-200, 200).filter((x) => { const v = m * x + n; return (v > lo || (l0 && v === lo)) && (v < hi || (h0 && v === hi)); }); return kind === 'kac' ? hit.length : kind === 'toplam' ? add(hit) : Math.max(...hit); },
  kose: ({ a, b, c, d, kind }) => {
    if (kind === 'farkTam') { const top = Math.max(...seq(a + 0.05, b - 0.049, 0.05).flatMap((x) => seq(c + 0.05, d - 0.049, 0.05).map((y) => x - y))); return Math.floor(top + 1e-6); }
    const all = seq(a, b).flatMap((x) => seq(c, d).map((y) => x * y)); return kind === 'carpMax' ? Math.max(...all) : Math.min(...all);
  },
  'sifir-bir': ({ v, names }) => { const near = [v * 0.9, v, v * 1.1]; const orders = near.map((x) => [...names].sort((p, q) => FUN[p](x) - FUN[q](x)).join(' < ')); return new Set(orders).size === 1 ? `$${orders[0]}$` : 'belirsiz'; },
  zincir: ({ k, neg, inner }) => {
    const ok = GRID.flatMap((a) => seq(-3, 9, 0.25).map((b) => [a, b])).filter(([a, b]) => { const l = inner ? [a, a * b, k * a] : [a * b, a, k * a]; return neg ? l[0] > l[1] && l[1] > l[2] : l[0] < l[1] && l[1] < l[2]; });
    const sign = ok.every(([a]) => a < 0) ? '<' : ok.every(([a]) => a > 0) ? '>' : '?'; const bs = ok.map(([, b]) => b); const lo = Math.min(...bs); const hi = Math.max(...bs);
    return `$a ${sign} 0$ ve ${lo > -3 ? `$${lo - 0.25} < b < ${hi + 0.25}$` : `$b < ${hi + 0.25}$`}`;
  },
  'ortak-cozum': ({ m, n, r, p, q }) => seq(-100, 100).filter((x) => m * x + n < r && p - x <= p - q).length,
  'en-az-kac': ({ list, t, f, u1, u2 }) => (list ? seq(0, 100).find((x) => (add(list) + x) / 4 >= t) : seq(1, 500).find((x) => f + u2 * x < u1 * x)),
  'kesirli-aralik': ({ a, b, c, d, L }) => seq(-5, 200).filter((x) => x / L > a / b + 1e-12 && x / L < c / d - 1e-12).length,
};
