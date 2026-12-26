import { evalTex, seq } from '../matematik-cozucu.mjs';

const sole = (list) => { const l = [...new Set(list.map((v) => (typeof v === 'number' ? Number(v.toFixed(7)) : v)))]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
/** Gerçek kökler: ızgarada sıfır ya da işaret değişimi; değişimde ikiye bölerek yaklaşır. */
export function realRoots(f, lo = -40, hi = 40, step = 1 / 16) {
  const out = []; let [a, fa] = [lo, f(lo)];
  for (let b = lo; b <= hi + 1e-9; b += step) {
    const fb = f(b);
    if (Math.abs(fb) < 1e-11) out.push(b);
    else if (fa * fb < 0 && Math.abs(fa) >= 1e-11) { let [p, q, fp] = [a, b, fa]; for (let i = 0; i < 80; i += 1) { const m = (p + q) / 2; const fm = f(m); if (fp * fm <= 0) q = m; else [p, fp] = [m, fm]; } out.push((p + q) / 2); }
    [a, fa] = [b, fb];
  }
  return out;
}
const quad = (a, b, c) => (x) => a * x * x + b * x + c;
/** Şıktaki "… = 0" denkleminin sol tarafı. */
const left = (o) => { const t = o.replace(/\$/g, '').split('=')[0]; return (x) => evalTex(t, { x }); };
const optionWhere = (q, ok) => sole(q.options.map((o) => o.value).filter(ok));
/** Parabolün en küçük değeri; tepe yarım ya da çeyrek noktada olduğundan ızgara kesindir. */
const low = (f) => Math.min(...seq(-20, 20, 0.25).map(f));

export default {
  carpan: (d) => {
    const f = { kok: (x) => x * x + d.b * x + d.c, sag: (x) => (x - d.p) * (x - d.q) - d.k, bolme: (x) => (x - d.p) * (x + d.q) - d.k * (x - d.p) }[d.kind];
    const r = seq(-60, 60).filter((x) => f(x) === 0); return r.length !== 2 ? 'belirsiz' : d.kind === 'bolme' ? r[0] + r[1] : Math.max(...r);
  },
  kare: (d, q) => {
    if (d.kind === 'ekle') return sole(seq(0, 80, 0.25).filter((k) => low((x) => x * x + d.b * x + k) === 0));
    if (d.kind === 'pq') return sole(seq(-20, 20).flatMap((p) => seq(-80, 80).filter((r) => [0, 1, 5].every((x) => (x + p) ** 2 - r === x * x + d.b * x + d.c)).map((r) => p + r)));
    const big = Math.max(...realRoots(quad(1, d.b, d.c))); return optionWhere(q, (o) => near(evalTex(o.replace(/\$/g, '')), big));
  },
  delta: (d, q) => {
    if (d.kind === 'yok') return optionWhere(q, (o) => low(left(o)) > 0 && realRoots(left(o)).length === 0);
    if (d.kind === 'cakisik') return sole(seq(1, 400).filter((m) => low(d.mid ? (x) => x * x - m * x + d.k : (x) => x * x + d.k * x + m) === 0));
    const ok = seq(-60, 60).filter((m) => { const v = low((x) => x * x + d.b * x + m); return d.none ? v > 0 : v < 0; }); return d.none ? Math.min(...ok) : Math.max(...ok);
  },
  vieta: (d) => {
    if (d.kind === 'oku') { const [u, v] = realRoots(quad(d.a, d.b, d.c)); return d.sum ? u + v : u * v; }
    if (d.kind === 'param') return sole(seq(-40, 40).map((m) => realRoots(quad(1, -(m + d.p), d.k * m + d.q))).filter((r) => r.length === 2 && near(r[0] + r[1], d.sum)).map(([u, v]) => u * v));
    return sole(seq(-60, 60).filter((t) => t && t + d.k * t === d.S).map((t) => d.k * t * t));
  },
  yol: (d) => {
    if (d.kind === 'yol') return sole(seq(0.5, 12, 0.5).filter((x) => (d.p + 2 * x) * (d.q + 2 * x) - d.p * d.q === d.A));
    if (d.kind === 'kutu') return sole(seq(2 * d.h + 1, 60).filter((a) => (a - 2 * d.h) * (a - 2 * d.h) * d.h === d.V));
    return sole(seq(1, 60).filter((w) => w * (w + d.d) === d.A).map((w) => w + w + d.d + w + w + d.d));
  },
  'oteki-kok': (d) => sole(seq(-90, 90).flatMap((m) => { const r = realRoots(quad(1, d.product ? m : d.b, d.product ? d.c : m)); return r.some((x) => near(x, d.u)) ? [d.askM ? m : r.find((x) => !near(x, d.u))] : []; })),
  simetrik: ({ S, P, expr }) => { const [u, v] = realRoots(quad(1, -S, P)); return evalTex(expr, { u, v }); },
  'yeni-denklem': ({ kind, S, P, k }, q) => { const r = realRoots(quad(1, -S, P)).map((x) => (kind === 'fazla' ? x + k : kind === 'kat' ? k * x : -x)); return optionWhere(q, (o) => { const f = left(o); return r.every((x) => near(f(x), 0, 1e-4)); }); },
  'tek-eleman': ({ p, n, ask }) => { const ok = seq(-60, 60).filter((m) => low((x) => x * x + (m + p) * x + n * n) === 0); return ask === 'toplamı' ? ok.reduce((x, y) => x + y, 0) : ok.reduce((x, y) => x * y, 1); },
  'gizli-ikinci': (d) => {
    if (d.kind === 'dort') return realRoots((x) => x ** 4 - (d.A + d.B) * x * x + d.A * d.B, -6, 6).length;
    if (d.kind === 'karekok') return realRoots((x) => x - (d.a + d.b) * Math.sqrt(x) + d.a * d.b, 0, 80).reduce((x, y) => x + y, 0);
    const f = (x) => { const t = x * x - d.S * x; return t * t - (d.t1 + d.t2) * t + d.t1 * d.t2; }; return Number(realRoots(f, -14, 14).reduce((x, y) => x + y, 0).toFixed(6));
  },
};
