import { evalTex, seq } from '../matematik-cozucu.mjs';

const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
const at = (c, x) => c.reduce((s, k, i) => s + k * x ** i, 0);
/** Polinom bölmesi (katsayılar sabit terimden başlar): [bölüm, kalan]. */
export function divide(p, d) {
  const rest = [...p]; const out = Array(Math.max(0, p.length - d.length + 1)).fill(0); const lead = d.at(-1);
  for (let i = out.length - 1; i >= 0; i -= 1) { out[i] = rest[i + d.length - 1] / lead; d.forEach((k, j) => { rest[i + j] -= out[i] * k; }); }
  return [out, rest.slice(0, d.length - 1)];
}
/** Değerlerinden katsayıları bulur (Newton bölünmüş farkları). */
export function fit(f, degree) {
  const xs = seq(0, degree); let row = xs.map(f); let base = [1]; const out = Array(degree + 1).fill(0);
  for (let i = 0; i <= degree; i += 1) {
    base.forEach((k, j) => { out[j] += k * row[0]; });
    base = [...base, 0].map((_, j) => (base[j - 1] ?? 0) - i * (base[j] ?? 0));
    row = row.slice(1).map((v, j) => (v - row[j]) / (i + 1));
  }
  return out.map((v) => Number(v.toFixed(6)) + 0);
}
/** Terim terim çarpım: her terim, öbürünün her terimiyle. */
const times = (p, q) => { const out = Array(p.length + q.length - 1).fill(0); p.forEach((u, i) => q.forEach((v, j) => { out[i + j] += u * v; })); return out; };
/** (x^k)^n + 1 polinomunun t. kuvveti: gerçek katsayı dizisi. */
const power = (n, k, t) => { const one = [1, ...Array(n * k - 1).fill(0), 1]; return seq(1, t).reduce((p) => times(p, one), [1]); };
const near = (a, b) => Math.abs(a - b) < 1e-7;

export default {
  deger: (d) => {
    const c = d.kind === 'kayma' ? fit((x) => at(d.Q, x - d.s), 2) : fit((x) => (d.a * x + d.b) ** d.n * (x * x + d.c), d.n + 2);
    return d.kind === 'sabit' || (d.kind === 'kayma' && !d.one) ? c[0] : c.reduce((x, y) => x + y, 0);
  },
  carp: (d) => (d.kind === 'katsayi' ? fit((x) => at(d.A, x) * at(d.B, x), 4)[d.k]
    // Derece: x^m + 1 ve x^n + 1 polinomları gerçekten çarpılır, son sıfır olmayan katsayının yeri okunur.
    : times(power(d.m, d.p, d.r), power(d.n, d.q, d.t)).findLastIndex((k) => k !== 0)),
  bolme: (d, q) => {
    if (d.kind === 'kur') { const c = fit((x) => at(d.B, x) * at(d.Q, x) + at(d.K, x), 3); const [Q, K] = divide(c, d.B); return Q.join() === d.Q.join() && K.every((v, i) => near(v, d.K[i])) ? at(c, d.k) : 'bölüm ya da kalan tutmuyor'; }
    if (d.kind === 'derece') { const trial = seq(1, 40).map((s) => divide(seq(0, d.n).map((i) => ((s * (i + 3) * 7) % 11) + 1), seq(0, d.d).map((i) => ((s * (i + 2) * 5) % 7) + 1))); return d.q ? Math.max(...trial.map(([Q]) => Q.length - 1)) : Math.max(...trial.map(([, K]) => K.length - 1)); }
    const [Q, K] = divide(d.c, [d.d, 1]); return d.kind === 'kalan' ? K[0] : sole(q.options.map((o) => o.value).filter((o) => [2, 5, -3].every((x) => near(evalTex(o.replace(/\$/g, ''), { x }), at(Q, x)))));
  },
  kalan: (d) => {
    if (d.kind === 'kalan') return divide(d.C, [-d.r, 1])[1][0];
    if (d.kind === 'param') return sole(seq(-80, 80).filter((m) => near(divide([d.c, m, d.a, 1], [-d.r, 1])[1][0], d.v)));
    return divide(d.C, [-d.w, 2])[1][0];
  },
  carpan: (d) => {
    if (d.kind === 'cift') return sole(seq(-60, 0).flatMap((u) => seq(0, 700).filter((w) => [d.p, d.q].every((x) => x ** 4 + u * x * x + w === 0)).map((w) => d.k ** 4 + u * d.k ** 2 + w)));
    const monic = (x) => (x - d.r[0]) * (x - d.r[1]) * (x - d.r[2]); return d.kind === 'kur' ? at(fit(monic, 3), d.k) : sole(seq(-12, 12).filter((a) => a && a * monic(0) === d.zero).map((a) => a * monic(d.k)));
  },
  'polinom-olma': ({ K, c }) => seq(1, 400).filter((n) => n - c >= 0 && Number.isInteger(K / n)).reduce((x, y) => x + y, 0),
  'ic-kalan': ({ C, a, b, r }) => divide(fit((x) => at(C, a * x + b), 2), [-r, 1])[1][0],
  'ikili-bolen': ({ a, b, u, v }, q) => sole(q.options.map((o) => o.value).filter((o) => { const f = (x) => evalTex(o.replace(/\$/g, ''), { x }); return near(f(a), u) && near(f(b), v); })),
  ayristir: ({ a, b, c, t }) => sole(seq(-15, 15).flatMap((A) => seq(-15, 15).filter((B) => [17, 23].every((x) => near(at(c, x) / ((x - a) * (x - b)), A / (x - a) + B / (x - b)))).map((B) => evalTex(t, { A, B })))),
  // Kesin katsayı araması yerine üçüncü dereceden polinomun sabit üçüncü farkı: Δ³P = 6a.
  'fark-polinomu': ({ a, ys }) => { const [p, q, r] = ys; const second = r - 2 * q + p; return r + (r - q) + second + 6 * a; },
};
