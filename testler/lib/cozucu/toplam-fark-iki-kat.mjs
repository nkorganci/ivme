import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { bisect, same, trig } from './trigonometrik-fonksiyonlar.mjs';

const PI = Math.PI;
const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
/** İstenen bölgede f(x) = v olan açı. Dar açı: 1. bölge. */
const angle = (f, v, reg = 1) => bisect((x) => F[f](x) - v, ((reg - 1) * PI) / 2 + 1e-10, (reg * PI) / 2 - 1e-10);
const turn = (v) => bisect((x) => Math.cos(x) - v, 0, PI);
/** Sayısal değeri ifadeninkiyle aynı olan tek şık. */
const value = ({ src }, q) => { const v = trig(src); return sole(q.options.filter((o) => Math.abs(trig(o.text) - v) < 1e-9).map((o) => o.value)); };

export default {
  toplam: ({ s, A, B }) => Math.sin(angle(...A) + s * angle(...B)),
  fark: (d) => { if (d.kind === 'oran') return Math.cos(angle(...d.A) + d.s * angle(...d.B)); const [u, v] = [turn(d.m), turn(d.n)]; return Math.tan((u + v) / 2) * Math.tan((u - v) / 2); },
  tanjant: (d) => {
    if (d.kind === 'nokta') { const at = ([x, y]) => Math.atan2(y, x); return Math.tan(at(d.K) - at(d.L)); }
    if (d.kind === 'bul') { const a = angle('tan', d.m); return Math.tan(bisect((b) => Math.tan(a + b) - d.T, 0, PI / 2 - a - 1e-10)); }
    return Math.tan(angle('tan', d.m) + d.s * angle('tan', d.n));
  },
  'iki-kat': (d) => {
    if (d.kind === 'oran') return Math.sin(2 * angle(...d.A));
    // Tepe (0, h), taban ±B/2: tepe açısı iki kolun yön farkı.
    if (d.kind === 'taban') { const h = Math.sqrt(d.L ** 2 - (d.B / 2) ** 2); return Math.sin(Math.atan2(-h, d.B / 2) - Math.atan2(-h, -d.B / 2)); }
    const area = (a, b, t) => 0.5 * a * b * Math.sin(t); return Math.cos(bisect((t) => area(d.p, d.q, 2 * t) - area(d.r, d.t, t), 1e-6, PI / 2));
  },
  kilik: (d) => {
    if (d.kind === 'geri') return F[d.ask](turn(d.c) / 2) ** 2;
    return Math.cos(2 * (d.f === 'cos' ? turn(d.v) : bisect((x) => Math.sin(x) - d.v, -PI / 2, PI / 2)));
  },
  tani: value,
  ozel: value,
  oran: ({ reg, g, v, ask }) => F[ask](2 * angle(g, v, reg)),
  sadelestir: ({ src }, q) => same(src, q, [0.21, 0.37, 0.62]),
  zincir: value,
};
