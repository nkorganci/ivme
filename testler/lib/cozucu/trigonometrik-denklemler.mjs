import { seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { bisect, trig } from './trigonometrik-fonksiyonlar.mjs';

const PI = Math.PI;
const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: (x) => 1 / Math.tan(x) };
/** Kökleri derece ızgarasında deneyerek bulur; iki ızgara noktası arasında kaçan kök varsa NaN. */
const scan = ({ src, rhs, ask, last = 360, closed, step = 15, abs, den }) => {
  const gap = (d) => { const x = (d * PI) / 180; if (den && Math.abs(trig(den, { x })) < 1e-9) return NaN; const v = trig(src, { x }); return (abs ? Math.abs(v) : v) - trig(rhs, { x }); };
  const X = seq(0, last, step); const V = X.map(gap); const zero = (v) => Math.abs(v) < 1e-9; const tame = (v) => Math.abs(v) < 1e6 && !zero(v);
  if (V.some((v, i) => i && tame(v) && tame(V[i - 1]) && v * V[i - 1] < 0)) return NaN;
  const hit = X.filter((d, i) => zero(V[i]) && (closed || d < last)); return ask === 'toplam' ? hit.reduce((s, d) => s + d, 0) / 180 : hit.length;
};
/** [a, b] aralığındaki işaret değişimlerinden kökler; n, özel açılar ızgaraya denk gelmesin diye 90 ile aralarında asal seçilir. */
const crossings = (f, a, b, n) => { const X = seq(0, n).map((i) => a + ((b - a) * i) / n); const V = X.map(f); return X.slice(1).flatMap((x, i) => (V[i] * V[i + 1] < 0 ? [bisect(f, X[i], x)] : [])); };

export default {
  'iki-kol': scan, 'kat-aci': scan, kutu: scan, carpan: scan, kontrol: scan, mutlak: scan,
  esitlik: ({ f, g, m, n, p, q }) => sole(seq(1, 89).filter((x) => { const [A, B] = [m * x + p, n * x + q]; return A > 0 && A < 90 && B > 0 && B < 90 && Math.abs(F[f]((A * PI) / 180) - F[g]((B * PI) / 180)) < 1e-9; })),
  homojen: ({ src, k }) => sole(crossings((x) => trig(src, { x }) - k, 1e-7, PI / 2 - 1e-7, 181).map((x) => Math.tan(x))),
  parametre: ({ direct, a, b, c, ask }) => { const S = seq(0, 360).map((d) => Math.sin((d * PI) / 180)); const [lo, hi] = [Math.min(...S), Math.max(...S)]; const M = seq(-60, 60).filter((m) => { const v = direct ? (m - b) / c : (a * m + b) / c; return v >= lo - 1e-9 && v <= hi + 1e-9; }); return ask === 'say' ? M.length : M.at(-1); },
  simetri: ({ src, rhs }) => Number((crossings((x) => trig(src, { x }) - Number(rhs), 0, 2 * PI, 721).reduce((s, x) => s + x, 0) / PI).toFixed(9)),
};
