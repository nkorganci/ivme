import { seq } from '../matematik-cozucu.mjs';

const only = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : NaN; };
const same = (a, b) => Math.abs(a - b) < 1e-7;
/** Dakika dakika yürütür; koşulun ilk sağlandığı dakika. */
const minute = (ok, limit = 6000) => { for (let m = 1; m <= limit; m += 1) if (ok(m)) return m; return NaN; };

export default {
  yol: ({ kind, v, m, D, sn }) => {
    if (kind === 'yol') { let km = 0; for (let i = 0; i < m; i += 1) km += v / 60; return Number(km.toFixed(6)); }
    if (kind === 'sure') return minute((x) => same((v * x) / 60, D));
    let metre = 0; for (let i = 0; i < sn; i += 1) metre += (v * 1000) / 3600; return Number(metre.toFixed(6));
  },
  karsilasma: ({ kind, D, a, b, h }) => {
    if (kind === 'erken') return minute((m) => m > h * 60 && same((a * m) / 60 + (b * (m - h * 60)) / 60, D)) / 60;
    const m = minute((x) => same((a * x) / 60 + (b * x) / 60, D)); return kind === 'sure' ? m / 60 : Number(((a * m) / 60).toFixed(6));
  },
  yetisme: ({ kind, gap, h, a, b }) => { const lead = kind === 'erken' ? b * h : gap; const m = minute((x) => same((a * x) / 60, lead + (b * x) / 60)); return kind === 'yer' ? Number(((a * m) / 60).toFixed(6)) : m / 60; },
  ortalama: ({ kind, v1, v2, avg }) => {
    const mean = (p, q) => { const road = 720; return (2 * road) / (road / p + road / q); };
    if (kind === 'esit-yol') return Number(mean(v1, v2).toFixed(6));
    if (kind === 'esit-sure') return (v1 * 3 + v2 * 3) / 6;
    return only(seq(1, 600).filter((v) => same(mean(v1, v), avg)));
  },
  tren: ({ kind, L, T, v, s }) => {
    const speed = (v * 1000) / 3600; const tick = (path) => { for (let k = 1; k < 4000; k += 1) if (same(speed * k, path)) return k; return NaN; };
    if (kind === 'tunel') return tick(T + L); if (kind === 'direk') return tick(L);
    return only(seq(1, 3000).filter((x) => same(speed * s, T + x)));
  },
  akinti: ({ kind, v, c, D, t }) => (kind === 'toplam' ? Number((D / (v + c) + D / (v - c)).toFixed(6)) : only(seq(1, 2000).filter((d) => same(d / (v + c) + d / (v - c), t)))),
  pist: ({ C, a, b, yon }) => minute((m) => (yon === 'ayni' ? (a - b) * m === C : (a + b) * m === C)),
  'varis-farki': ({ a, b, h }) => only(seq(1, 4000).filter((d) => same(d / a - d / b, h))),
  'karsilasma-sonrasi': ({ kind, p, q }) => { const t = only(seq(1, 900).filter((x) => same(x / p, q / x))); return kind === 'sure' ? t : t / p; },
};
