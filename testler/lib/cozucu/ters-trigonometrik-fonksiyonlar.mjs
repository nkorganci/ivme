import { seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { bisect, trig } from './trigonometrik-fonksiyonlar.mjs';

const PI = Math.PI;
const RAD = PI / 180;
const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: (x) => 1 / Math.tan(x) };
const SPAN = { sin: [-PI / 2, PI / 2], cos: [0, PI], tan: [-PI / 2 + 1e-12, PI / 2 - 1e-12] };
/** Esas aralıkta f(açı) = v olan açı; hazır arcsin yerine aralık ikiye bölünerek aranır. */
export const inv = (f, v) => { const [a, b] = SPAN[f]; const end = [a, b].find((e) => Math.abs(F[f](e) - v) < 1e-13); return end ?? bisect((x) => F[f](x) - v, a, b); };
const part = (x) => Math.round((x / PI) * 1e9) / 1e9;
const near = (a, b, e = 1e-7) => Math.abs(a - b) < e;
/** "[a, b]" şıkkının uçları. */
const ends = (text) => text.replace(/\$|\\left\[|\\right\]/g, '').split(', ').map((t) => trig(t));
const pick = (q, ok) => sole(q.options.filter((o) => ok(o.text)).map((o) => o.value));

export default {
  pencere: ({ f, d }) => part(inv(f, F[f](d * RAD))),
  takas: (d, q) => {
    if (d.kind === 'tanim') return pick(q, (t) => { const [lo, hi] = ends(t); return seq(-1200, 1200).map((i) => i / 100 + 0.0037).every((x) => (x > lo && x < hi) === (Math.abs(d.b * x + d.c) < 1)); });
    const v = seq(-200, 200).map((i) => d.a * inv(d.f, i / 200) + d.c * PI);
    return pick(q, (t) => { const [lo, hi] = ends(t); return near(lo, Math.min(...v)) && near(hi, Math.max(...v)); });
  },
  geri: ({ f, d }) => Math.round((inv(f, F[f](d * RAD)) / RAD) * 1e5) / 1e5,
  ucgen: ({ f, g, x }) => F[g](inv(f, x)),
  deger: ({ A, B, s }) => { const [a, b] = [A, B].map(([f, d]) => inv(f, F[f](d * RAD))); return part(a + s * b); },
  bilesik: ({ f, g, x }, q) => { const v = F[g](inv(f, x)); return pick(q, (t) => near(trig(t), v)); },
  'geri-sar': ({ f, d }) => part(inv(f, F[f](d * RAD))),
  tanim: ({ a, b, c }) => seq(-90, 90).filter((x) => { const u = (a * x + b) / c; return u >= -1 && u <= 1; }).length,
  denklem: (d) => (d.kind === 'esit' ? F[d.f](inv(d.g, d.v)) : sole(seq(-90, 90).filter((x) => { const u = (x + d.b) / d.c; return (d.f === 'tan' || Math.abs(u) <= 1) && near(inv(d.f, u), d.d * RAD); }))),
};
