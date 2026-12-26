import { seq } from '../matematik-cozucu.mjs';
import { sole } from './ikinci-derece-esitsizlikler.mjs';
import { bisect, trig } from './trigonometrik-fonksiyonlar.mjs';

const RAD = Math.PI / 180;
const P = (r, deg) => [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)];
const dist = ([a, b], [c, d]) => Math.hypot(a - c, b - d);
const tidy = (v) => Math.round(v * 1e6) / 1e6;
/** İki kenarı menteşe gibi koordinata koyar, uçların uzaklığını ölçer. */
export const gap = (a, b, deg) => dist([a, 0], P(b, deg));
/** Üç kenardan tepe açısı: menteşe, uçlar c kadar açılana dek açılır. */
export const hinge = (a, b, c) => bisect((g) => gap(a, b, g) - c, 0, 180);
const shoelace = ([a, b], [c, d]) => Math.abs(a * d - b * c) / 2;
const fits = (a, b, c) => c < a + b && a < b + c && b < a + c;
/** Köşe açısı A, karşı kenarı a olan ikizkenar üçgenin üç köşesine eşit uzaklıktaki nokta. */
const radius = (a, A) => { const h = a / 2 / Math.tan((A / 2) * RAD); return Math.abs(h - bisect((y) => (h - y) ** 2 - (a * a) / 4 - y * y, -200, 200)); };

export default {
  kosinus: (d) => tidy(gap(d.a, d.b, d.kind === 'aci' ? d.g : Math.acos(d.n / d.d) / RAD) ** 2),
  aci: (d) => {
    if (d.kind === 'cos') return Math.cos(hinge(d.a, d.b, d.c) * RAD);
    if (d.kind === 'tur') { const [a, b, c] = [...d.S].sort((x, y) => x - y); if (!fits(a, b, c)) return 4; const g = hinge(a, b, c); return Math.abs(g - 90) < 1e-7 ? 2 : g < 90 ? 1 : 3; }
    return seq(1, 60).filter((c) => fits(d.a, d.b, c)).filter((c) => { const g = hinge(d.a, d.b, c) - 90; return d.big ? g > 1e-7 : g < -1e-7; }).length;
  },
  sinus: (d) => {
    // B = (0, 0), C = (a, 0): iki ışının kesişimi A.
    if (d.kind === 'kenar') { const C = 180 - d.A - d.B; const t = bisect((r) => { const [x, y] = P(r, d.B); return Math.atan2(y, d.a - x) / RAD - C; }, 1e-6, 5000); return tidy(dist(P(t, d.B), [d.a, 0]) ** 2); }
    if (d.kind === 'yaricap') return tidy(radius(d.a, d.A) ** 2);
    const A = Math.asin(d.n / d.d) / RAD; const C = P(d.b, A); const x = bisect((v) => dist([v, 0], C) - d.a, C[0], C[0] + 99); return C[1] / dist([x, 0], C);
  },
  alan: (d) => {
    const S = (g) => shoelace([d.a, 0], P(d.b, g));
    if (d.kind === 'aci') return sole(seq(1, 179).filter((g) => Math.abs(S(g) - d.S * Math.sqrt(d.k)) < 1e-9 && (d.big ? g > 90 : g < 90)));
    return tidy(((d.kind === 'paralel' ? 2 : 1) * S(d.g)) / Math.sqrt(d.k));
  },
  secim: (d, q) => {
    if (d.kind === 'kac') { const C = P(d.b, d.A); const g = (x) => dist([x, 0], C) - d.a; const low = Math.max(0, C[0]); return [g(low) > 1e-9 ? 0 : Math.abs(g(low)) < 1e-9 ? +(low > 0) : +(low > 0 && g(0) > 1e-9) + 1].at(0); }
    const pair = (text) => { const S = [...text.matchAll(/\$([abc])\$/g)].map((m) => m[1]); const G = [...text.matchAll(/widehat\{([ABC])\}/g)].map((m) => m[1].toLowerCase()); const known = G.length === 2 ? ['a', 'b', 'c'] : G; return S.some((x) => known.includes(x)); };
    return sole(q.options.filter((o) => pair(o.text) !== d.want).map((o) => o.value));
  },
  kollar: (d) => (d.kind === 'aci' ? tidy(hinge(d.a, d.b, d.c)) : tidy(gap(d.a, d.b, (() => { const w = (Number(d.h.slice(0, 2)) * 30) % 360; return Math.min(w, 360 - w); })()) ** 2)),
  cebirsel: ({ lhs, rhs, x, y, z }, q) => sole(q.options.map((o) => o.value).filter((g) => [[2, 3], [5, 4]].every(([b, c]) => { const v = { [x]: gap(b, c, g), [y]: b, [z]: c }; return Math.abs(trig(lhs, v) - trig(rhs, v)) < 1e-9; }))),
  donus: ({ p, q, t }) => { const [x, y] = P(q, t); return tidy((p + x) ** 2 + y ** 2); },
  'ortak-aci': ({ c, m, d, n }) => tidy(dist(P(c, hinge(c, m, d)), [m + n, 0])),
  'alan-orani': ({ p, q, u, v }) => { const g = 47; return shoelace([p, 0], P(u, g)) / shoelace([p + q, 0], P(u + v, g)); },
};
