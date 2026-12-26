import { add, evalTex, seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';

const PI = Math.PI;
const round = (v) => Number(v.toFixed(9));
/** Tam tur ekleyip çıkararak [0, tur) aralığına getirir. */
const wrapTo = (a, turn) => { let v = a; while (v >= turn - 1e-9) v -= turn; while (v < -1e-9) v += turn; return v; };
/** "\dfrac{3\pi}{4}" gibi radyan yazımı → sayı. */
export const piVal = (t) => evalTex(t.replace(/\$/g, '').replace(/\\pi/g, 'p'), { p: PI });
/** Küçük yay parçalarını toplayarak uzunluk ve alan. */
const N = 2000;
const length = (r, t) => add(seq(1, N).map((i) => Math.hypot(r * Math.cos((t * i) / N) - r * Math.cos((t * (i - 1)) / N), r * Math.sin((t * i) / N) - r * Math.sin((t * (i - 1)) / N))));
const area = (r, t) => add(seq(1, N).map((i) => ((i - 0.5) * (r / N)) * t * (r / N)));
const tidy = (v) => Math.round(v * 1000) / 1000;

export default {
  radyan: (d) => {
    if (d.kind === 'sirala') { const v = { a: (d.x * 180) / PI, b: d.deg, c: (180 * d.k[0]) / d.k[1] }; return `$${Object.keys(v).sort((p, q) => v[p] - v[q]).join(' < ')}$`; }
    if (d.kind === 'aci') return sole(seq(0.5, 12, 0.5).filter((t) => tidy(length(d.r, t)) === d.s));
    return d.kind === 'yay' ? tidy(length(d.r, d.t)) : sole(seq(1, 80).filter((r) => tidy(length(r, d.t)) === d.s));
  },
  cevir: (d) => {
    const deg = ({ n, d: k }) => round((n * PI * 180) / (k * PI)); if (d.kind === 'der') return deg(d); if (d.kind === 'ucgen') return round(180 - deg(d) - d.g);
    return round(add(seq(1, d.g).map(() => 1 / 180)));
  },
  yon: ({ kind, a }) => { const v = wrapTo(a, 360); return kind === 'esas' ? v : v < 90 ? 1 : v < 180 ? 2 : v < 270 ? 3 : 4; },
  esas: ({ n, d }) => round(wrapTo(n / d, 2)),
  dilim: (d) => (d.kind === 'alan' ? tidy(area(d.r, d.t)) : d.kind === 'sr' ? sole(seq(0.001, 7, 0.001).filter((t) => Math.abs(d.r * t - d.s) < d.r * 0.0005).slice(0, 1).map(() => tidy(area(d.r, d.s / d.r)))) : round(tidy(area(d.r, (d.g * PI) / 180) * 1000 / PI) / 1000)),
  saat: ({ big, v }) => round(add(seq(1, big ? v : v * 60).map(() => -(big ? 6 : 0.5) / 180))),
  disli: ({ a, b, k }) => round((k * 2 * PI * a) / b / PI),
  halka: ({ r, R, t }) => tidy(area(R, t) - area(r, t)),
  'dilim-cevre': (d) => { if (d.kind === 'aci') return sole(seq(0.5, 6, 0.5).filter((t) => tidy(2 * d.r + length(d.r, t)) === d.P)); const r = sole(seq(1, 60).filter((x) => tidy(2 * x + length(x, d.t)) === d.P)); return tidy(area(r, d.t)); },
  'ayni-yer': ({ n, d }, q) => { const p = (t) => [Math.cos(t), Math.sin(t)]; const [x, y] = p((n * PI) / d); return sole(q.options.filter((o) => { const [u, v] = p(piVal(o.text)); return Math.hypot(u - x, v - y) < 1e-9; }).map((o) => o.value.n / o.value.d)); },
};
