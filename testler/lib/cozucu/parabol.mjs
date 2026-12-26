import { compileTex, roman, seq } from '../matematik-cozucu.mjs';
import { holds, sole } from './ikinci-derece-esitsizlikler.mjs';

const near = (a, b) => Math.abs(a - b) < 1e-9;
const GRID = seq(-40, 40, 0.25);
/** Simetri ekseni: bir birim sağı ve solu eşit olan tek yer. */
export const axisOf = (f, grid = GRID) => sole(grid.filter((x) => near(f(x - 1), f(x + 1)) && near(f(x - 3), f(x + 3))));
/** Üç noktadan geçen parabolün x'teki değeri (Lagrange). */
export const through = (P) => (x) => P.reduce((sum, [a, y], i) => sum + P.reduce((t, [b], j) => (j === i ? t : (t * (x - b)) / (a - b)), y), 0);
/** Üç noktadan a, b, c. */
const abc = (P) => { const g = through(P); const c = g(0); const [u, v] = [g(1) - c, g(-1) - c]; return [(u + v) / 2, (u - v) / 2, c]; };
const read = (src) => compileTex(src, ['x']);
const zeros = (f) => seq(-40, 40, 0.5).filter((x) => near(f(x), 0));

export default {
  simetri: (d) => {
    if (d.kind === 'formul') return axisOf(read(d.src));
    if (d.kind === 'oteki') return sole(seq(-60, 60).filter((q) => q !== d.p && axisOf((x) => (x - d.p) * (x - q)) === d.r));
    const b = sole(seq(-60, 60).filter((v) => d.m * d.m + v * d.m === d.n * d.n + v * d.n)); const f = (x) => x * x + b * x; return sole(seq(-80, 80).filter((t) => t !== d.s && f(t) === f(d.s)));
  },
  katsayi: (d) => {
    if (d.kind === 'isaret') return abc(d.P).map((v) => (v > 0 ? '+' : '−')).join(', ');
    const [a, b, c] = d.s; const seen = new Set(); const L = [0.2, 0.7, 1, 3, 9];
    for (const u of L) for (const v of L) for (const w of L) { const f = (x) => a * u * x * x + b * v * x + c * w; const r = (-b * v) / (2 * a * u); const y = f(r); if (!near(y, 0)) seen.add(r > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3)); }
    return seen.size === 1 ? [...seen][0] : 5;
  },
  bicim: ({ kind, src }) => {
    const f = read(src); if (kind === 'y') return `$(0, ${f(0)})$`;
    if (kind === 'uzaklik') { const z = zeros(f); return Math.max(...z) - Math.min(...z); }
    const v = GRID.map(f); return f(40) > f(0) ? Math.min(...v) : Math.max(...v);
  },
  yaz: ({ P, s }) => Number(through(P)(s).toFixed(6)),
  enbuyuk: (d) => {
    if (d.kind === 'cit') return Math.max(...seq(0, d.L / 2, 0.25).map((x) => x * (d.L - 2 * x)));
    if (d.kind === 'fiyat') return d.p + seq(0, 200).reduce((best, x) => ((d.p + x) * (d.n - d.k * x) > (d.p + best) * (d.n - d.k * best) ? x : best), 0);
    return Math.max(...seq(0, 12, 0.25).map((t) => -5 * t * t + d.v * t + d.h));
  },
  'esit-deger': ({ a, c, m, n }) => sole(seq(-90, 90).filter((b) => { const f = (x) => a * x * x + b * x + c; return f(m) === f(n); })),
  aralik: ({ src, m, M, sum }) => { const v = seq(m, M, 0.25).map(read(src)); const [lo, hi] = [Math.min(...v), Math.max(...v)]; return sum ? hi + lo : hi - lo; },
  'grafik-yorum': ({ P, items }) => { const [a, b, c] = abc(P); return roman(items.map((t) => holds(t, { a, b, c }))); },
  ucgen: ({ src }) => { const f = read(src); const [p, q] = zeros(f); const [A, B, C] = [[p, 0], [q, 0], [0, f(0)]]; return Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2; },
  'tepe-kosul': ({ src, line, axis, pos }) => {
    const g = compileTex(src, ['x', 'm']); const h = line === undefined ? null : read(line); const grid = seq(-24, 24, 0.5);
    return sole(seq(pos ? 1 : -120, 120).filter((m) => { const f = (x) => g(x, m); const r = grid.find((x) => near(f(x - 1), f(x + 1))); return r !== undefined && (axis ? r === 0 : near(f(r), h(r))); }));
  },
};
