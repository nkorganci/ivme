import { add, seq } from '../matematik-cozucu.mjs';

const only = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : NaN; };
const near = (a, b) => Math.abs(a - b) < 1e-9;

export default {
  // Kişileri çembere eşit aralıkla dizip dilimin içindekileri sayar.
  daire: ({ kind, N, k, A }) => {
    const inside = (n, angle) => seq(0, n - 1).filter((i) => ((i + 0.5) * 360) / n < angle).length;
    if (kind === 'sayi') return inside(N, A);
    if (kind === 'aci') return only(seq(1, 359).filter((a) => near((N * a) / 360, k)));
    return only(seq(1, 2000).filter((n) => near((n * A) / 360, k)));
  },
  secim: ({ kind, list, i, A, n }) => {
    if (kind === 'aci') return only(seq(1, 359).filter((a) => near(a * add(list), list[i] * 360)));
    const last = 360 - add(A); return only(seq(1, 400).filter((x) => near(x * A[0], n * last)));
  },
  eksen: ({ kind, s, p, q, k }) => {
    if (kind === 'gorunen') { let units = 0; for (let y = s; y < q; y += p - s) units += 1; return units; }
    if (kind === 'yuzde') return only(seq(1, 400).filter((x) => near(p + (p * x) / 100, q)));
    return only(seq(0, p - 1).filter((x) => near(q - x, k * (p - x))));
  },
  artis: ({ kind, v, a0, a1, b0, b1, x, y }) => {
    if (kind === 'sira') { let best = [0, 0]; for (let i = 1; i < v.length; i += 1) { const ratio = v[i] / v[i - 1]; if (ratio > best[0]) best = [ratio, 2021 + i]; } return best[1]; }
    const [old, now] = kind === 'toplam' ? [a0 + b0, a1 + b1] : [x, y]; const sign = now > old ? 1 : -1;
    return only(seq(1, 200).filter((p) => near(old + (sign * old * p) / 100, now)));
  },
  histogram: ({ kind, m, M, k, w, j, list }) => {
    if (kind === 'genislik') { for (let g = 1; ; g += 1) if (seq(m, M).every((x) => Math.floor((x - m) / g) < k)) return g; }
    if (kind === 'aralik') { const inside = seq(m, m + 40 * w).filter((x) => Math.floor((x - m) / w) === j - 1); return `${inside[0]}–${inside.at(-1)}`; }
    const base = Math.min(...list); return list.filter((x) => Math.floor((x - base) / w) === j - 1).length;
  },
  // 720 top ve 3600 gram varsayıp birer topun ağırlığını bulur.
  'iki-grafik': ({ n, w }) => { const one = (i) => (3600 * w[i]) / 360 / ((720 * n[i]) / 360); return one(0) / one(1); },
  'dilim-yuzdesi': ({ A, p, r }) => only(seq(1, 6000).filter((N) => near(((N * A) / 360) * (p / 100), r))),
  'oranli-dilim': ({ a, b, c, diff, ask }) => { const k = only(seq(1, 200).filter((x) => c * x - a * x === diff)); const T = a * k + b * k + c * k; return ask === 'toplam' ? T : ask === 'orta' ? b * k : (360 * c * k) / T; },
  silinen: ({ l, A }) => only(seq(1, 2000).filter((x) => near((360 * x) / (add(l) + x), A))),
};
