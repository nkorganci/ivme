import { compileTex, evalTex, seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { bisect } from './trigonometrik-fonksiyonlar.mjs';

const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const sum = (L) => L.reduce((s, x) => s + x, 0);
/** Küçükten büyüğe a, b, c sıralaması. */
export const ranked = (v) => `$${v.map((x, i) => [x, 'abc'[i]]).sort((p, q) => p[0] - q[0]).map(([, n]) => n).join(' < ')}$`;
/** Sürekli bir fonksiyonun tam ya da işaret değişimiyle bulunan kökleri. */
export const zeros = (f, lo, hi, step = 0.25) => { const X = seq(lo, hi, step); return X.flatMap((x, i) => { const v = f(x); if (Math.abs(v) < 1e-9) return [x]; const w = i + 1 < X.length ? f(X[i + 1]) : 0; return Math.abs(w) > 1e-9 && v * w < 0 ? [bisect(f, x, X[i + 1])] : []; }); };

export default {
  kat: (d) => {
    // Parçanın katı deneyerek bulunur, sonra tek tek çarpılır.
    if (d.kind === 'sure') { const k = bisect((x) => x ** d.n - d.B, 1, d.B); return seq(1, d.j).reduce((v) => v * k, 1); }
    const a = 1.7; const [m, n] = [d.u, d.v].map((w) => bisect((x) => a ** x - w, 0, 20)); return a ** (d.i * m + d.j * n);
  },
  taban: ({ s, u, v, ask }) => { const base = (m) => (s * m + u) / v; const real = seq(-60, 60).filter((m) => base(m) > 0); if (ask === 'uc') { const M = real.filter((m) => base(m) ** 2 > base(m) + 1e-12); return s > 0 ? M[0] : M.at(-1); } const M = real.filter((m) => base(m) ** 2 < base(m) - 1e-12); return ask === 'say' ? M.length : sum(M); },
  yaris: ({ a, p, q, v, rel, ask }) => { const X = seq(-40, 40).filter((x) => { const [L, R] = [(a[0] / a[1]) ** (p * x + q), v[0] / v[1]]; const eq = near(L / R, 1); return { '<': !eq && L < R, '>': !eq && L > R, '\\le': eq || L < R, '\\ge': eq || L > R }[rel]; }); return ask === 'say' ? X.filter((x) => x > 0).length : X.at(-1); },
  parantez: ({ src, N }) => sole(seq(-6, 14).filter((x) => near(evalTex(src, { x }), N))),
  e: (d) => (d.kind === 'sirala' ? ranked(d.L.map((t) => evalTex(t, { e: Math.E }))) : Math.round(seq(1, d.N).reduce((m) => m + (m * d.r) / (100 * d.per), d.A) * 1e6) / 1e6),
  'taban-esitle': ({ L, R }, q) => { const [f, g] = [L, R].map((t) => compileTex(t, ['x'])); return sole(q.options.map((o) => o.value).filter((x) => near(f(x) / g(x), 1))); },
  'asal-karsilastir': ({ src, rhs, ask }) => { const f = compileTex(src, ['x']); const g = compileTex(rhs, ['y']); const hit = seq(-8, 14).flatMap((x) => seq(-8, 14).filter((y) => Math.abs(f(x) / g(y) - 1) < 1e-12).map((y) => [x, y])); return hit.length === 1 ? (ask === '+' ? hit[0][0] + hit[0][1] : hit[0][0] * hit[0][1]) : NaN; },
  'gizli-ikinci': ({ src, ask }) => { const X = zeros(compileTex(src, ['x']), -6, 8); return ask === 'kac' ? X.length : ask === 'toplam' ? sum(X) : X.reduce((p, x) => p * x, 1); },
  'grafik-oku': ({ icpt, asym, P, k }) => { const hit = seq(1, 6).flatMap((n) => seq(1, 6).map((d) => n / d)).filter((a, i, all) => a !== 1 && all.indexOf(a) === i).flatMap((a) => seq(-12, 12).map((b) => (x) => a ** x + b)).filter((f) => near(f(P[0]), P[1]) && (icpt === null ? near(Math.min(f(60), f(-60)), asym) : near(f(0), icpt))); return hit.length === 1 ? hit[0](k) : NaN; },
  'kat-suresi': (d) => { if (d.kind === 'cogal') { let v = d.A; for (let t = d.T; t <= d.end; t += d.T) v *= d.k; return v; } let m = d.M; let t = 0; while (d.kind === 'yari' ? t < d.end : m > d.m) { m /= 2; t += d.T; } return d.kind === 'yari' ? m : t; },
  // Faiz her dönemde yeniden hesaplanıp paraya eklenir.
  'bilesik-faiz': (d) => Math.round(seq(1, d.N).reduce((m) => m + (m * d.r) / (100 * d.per), d.A) * 1e6) / 1e6,
};
