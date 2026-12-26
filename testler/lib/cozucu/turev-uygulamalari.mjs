import { compileTex, roman, seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { slope } from './turev.mjs';

const near = (a, b, e = 1e-6) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b));
const tidy = (v) => Math.round(v * 1e6) / 1e6;
const fn = (src) => compileTex(src, ['x']);
/** Aralıkta en büyük (sign = 1) ya da en küçük değer ve yeri: sık tarama, sonra üçe bölerek daraltma. */
export const best = (f, lo, hi, sign = 1) => {
  const N = 4000; let at = lo; for (let i = 0; i <= N; i += 1) { const x = lo + ((hi - lo) * i) / N; if (sign * (f(x) - f(at)) > 0) at = x; }
  let [a, b] = [Math.max(lo, at - (hi - lo) / N), Math.min(hi, at + (hi - lo) / N)]; for (let i = 0; i < 80; i += 1) { const [m, n] = [a + (b - a) / 3, b - (b - a) / 3]; if (sign * (f(m) - f(n)) < 0) a = m; else b = n; }
  const x = (a + b) / 2; return { x, y: [f(x), f(lo), f(hi)].reduce((u, v) => (sign * (v - u) > 0 ? v : u)) };
};
/** Koşulu sağlayan tek tam sayı çifti. */
const pair = (ok, R = 60) => { const hit = seq(-R, R).flatMap((a) => seq(-3 * R, 3 * R).map((b) => [a, b])).filter(([a, b]) => ok(a, b)); return hit.length === 1 ? hit[0] : [NaN, NaN]; };
/** Türevin işareti üç aralıkta verilince ona uyan, eğim büyüklükleri farklı yollar. */
const roads = ({ k, p, q }) => [0.2, 6].flatMap((u) => [0.2, 6].flatMap((v) => [0.2, 6].flatMap((w) => [-50, 7].map((c) => (x) => (x < p ? c + k * u * (x - p) : x < q ? c - k * v * (x - p) : c - k * v * (q - p) + k * w * (x - q))))));
const CLAIM = { lt: (f, a, b) => f(a) < f(b), max: (f, a) => f(a) > f(a - 0.1) && f(a) > f(a + 0.1), min: (f, a) => f(a) < f(a - 0.1) && f(a) < f(a + 0.1), pos: (f, a) => f(a) > 0, enb: (f, a) => seq(-60, 60).every((x) => f(x) <= f(a)), enk: (f, a) => seq(-60, 60).every((x) => f(x) >= f(a)) };
/** Kırık çizgi grafiğinin yüksekliği ve altında biriken değişim (türevden fonksiyona). */
const height = (P) => (x) => { const i = Math.min(P.length - 2, Math.max(0, P.findIndex(([u], j) => j && x <= u) - 1)); const [[a, u], [b, v]] = [P[i], P[i + 1]]; return u + ((v - u) * (x - a)) / (b - a); };
const gather = (g, a, b, n = 800) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i += 1) s += g(a + (i + 0.5) * h) * h; return s; };
const never = (d) => seq(-60, 60, 0.05).every((x) => d(x) > -1e-7);

export default {
  yon: (d, q) => {
    if (d.kind === 'oncul') { const L = roads(d); return roman(d.claims.map(([id, ...a]) => L.every((f) => CLAIM[id](f, ...a)))); }
    const f = fn(d.src); return sole(q.options.map((o) => o.value).filter((t) => { const [a, b] = t.replace(/[$()]/g, '').split(', ').map((v) => ({ '-\\infty': -20, '\\infty': 20 }[v] ?? Number(v))); return seq(1, 19).every((i) => { const m = slope(f, a + ((b - a) * i) / 20); return d.down ? m < 0 : m > 0; }); }));
  },
  'turev-grafigi': ({ kind, X }, q) => {
    const P = q.figure.items[0].points; const g = height(P); const [lo, hi] = [P[0][0], P.at(-1)[0]]; const f = (x) => gather(g, lo, x);
    if (kind === 'sirala') { const v = X.map((x) => [x, f(x)]).sort((a, b) => a[1] - b[1]); return `$${v.map(([x]) => `f(${x})`).join(' < ')}$`; }
    const Z = seq(lo + 1, hi - 1).filter((x) => Math.abs(g(x)) < 1e-9); const type = (z) => { const [l, c, r] = [f(z - 0.3), f(z), f(z + 0.3)]; return c > l && c > r ? 'max' : c < l && c < r ? 'min' : 'yok'; };
    return kind === 'say' ? Z.filter((z) => type(z) !== 'yok').length : sole(Z.filter((z) => type(z) === kind));
  },
  kubik: (d) => {
    if (d.kind === 'daima') return seq(-30, 30).filter((m) => never((x) => 3 * x * x + 2 * m * x + d.n)).length;
    const f = fn(d.src); return sole(seq(-12, 12).filter((x) => (d.top ? f(x) > f(x - 0.05) && f(x) > f(x + 0.05) : f(x) < f(x - 0.05) && f(x) < f(x + 0.05))).map(f));
  },
  'kapali-aralik': ({ src, lo, hi, big }) => tidy(best(fn(src), lo, hi, big ? 1 : -1).y),
  kutu: (d) => {
    if (d.kind === 'duvar') { const m = best((x) => x * (d.L - 2 * x), 0, d.L / 2); return Math.round((d.side ? d.L - 2 * m.x : m.y) * 1e4) / 1e4; }
    if (d.kind === 'kutu') { const m = best((x) => x * (d.L - 2 * x) ** 2, 0, d.L / 2); return Math.round((d.cut ? m.x : m.y) * 1e4) / 1e4; }
    if (d.kind === 'parabol') return tidy(best((x) => 2 * x * (d.c - x * x), 0, Math.sqrt(d.c)).y);
    const m = best((x) => x * x * (d.S - x), 0, d.S); return Math.round((d.first ? m.x : m.y) * 1e4) / 1e4;
  },
  'aralik-katsayi': ({ r, s, c, k, sum }) => { const [a, b] = pair((u, v) => [r, s].every((x) => near(slope((t) => t ** 3 + u * t * t + v * t, x), 0))); return sum ? a + b : k ** 3 + a * k * k + b * k + c; },
  'daima-artan': ({ e, K, c, sum }) => { const ok = seq(-40, 40).filter((m) => { const n = (K - c - e ** 3 - m * e * e) / e; return never((x) => 3 * x * x + 2 * m * x + n); }); return sum ? ok.reduce((a, b) => a + b, 0) : ok.length; },
  // Dönüş noktası her yarım birimde denenir; iki verilen değeri birden tutturan tek nokta aranır.
  'sabit-turev': ({ u, v, A, B, L, R }) => sole(seq(u + 0.5, v - 0.5, 0.5).filter((c) => near(A + L * (c - u) + R * (v - c), B)).map((c) => A + L * (c - u))),
  'yerel-uc': ({ p, c, v, ask }) => { const [a, b] = pair((m, n) => { const f = (x) => x ** 3 + m * x * x + n * x + c; return f(p) === v && near(slope(f, p), 0); }); return ask === 'a + b' ? a + b : a * b; },
  gelir: ({ P, N, d, e, money }) => { const m = best((x) => (P + d * x) * (N - e * x), 0, N / e); return Math.round((money ? m.y : P + d * m.x) * 1e3) / 1e3; },
};
