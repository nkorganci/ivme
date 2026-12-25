import { seq } from '../matematik-cozucu.mjs';

const only = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : NaN; };
/** İşi ortak kata bölüp gün gün düşer; tam gün sonunda biterse gün sayısı. */
const days = (work, rate) => { let left = work; let d = 0; while (left > 1e-9 && d < 5000) { left -= rate; d += 1; } return Math.abs(left) < 1e-6 ? d : NaN; };

export default {
  'yas-farki': ({ kind, A, B, b, c, n }) => {
    if (kind === 'gelince') { let [ece, mert] = [A, B]; while (mert < A) { mert += 1; ece += 1; } return ece + mert; }
    const step = kind === 'sonra' ? 1 : -1; for (let t = 1; t < 200; t += 1) if (b + step * t === n * (c + step * t)) return t; return NaN;
  },
  toplam: ({ kind, x, y, z, t, n, S, S2 }) => {
    if (kind === 'dogmamis') return [x, y, z].map((a) => a - t).filter((a) => a >= 0).reduce((p, a) => p + a, 0);
    if (kind === 'sonra') { let sum = S; for (let i = 0; i < t; i += 1) for (let k = 0; k < n; k += 1) sum += 1; return sum; }
    if (kind === 'zaman') return only(seq(1, 200).filter((k) => S + n * k === S2));
    return only(seq(1, 60).filter((k) => S + k * t === S2));
  },
  birlikte: ({ kind, a, b, c, t }) => {
    if (kind === 'biri') return only(seq(1, 4000).filter((x) => t * (x + a) === a * x));
    const list = kind === 'uc' ? [a, b, c] : [a, b]; const work = list.reduce((p, v) => p * v, 1); return days(work, list.reduce((sum, v) => sum + work / v, 0));
  },
  havuz: ({ kind, a, b, c, h }) => {
    if (kind === 'seviye') { let water = 0; for (let i = 0; i < h; i += 1) water += b - a; return water / (a * b); }
    if (kind === 'uclu') return days(a * b * c, b * c + a * c - a * b); return days(a * b, b - a);
  },
  'senin-yasindayken': ({ p, q, old }) => only(seq(1, 80).flatMap((e) => seq(1, e - 1).filter((m) => m - (e - m) === p && e + (e - m) === q).map((m) => (old ? e : m)))),
  'oran-yas': ({ p, q, t, r, s, small }) => only(seq(1, 120).flatMap((big) => seq(1, big - 1).filter((lit) => lit * q === big * p && (lit + t) * s === (big + t) * r).map((lit) => (small ? lit : big)))),
  'kalan-is': ({ joins, a, b, m }) => { let left = a * b; for (let i = 0; i < m; i += 1) left -= joins ? b : a + b; return days(left, joins ? a + b : a); },
  'hiz-kati': ({ k, t, slow }) => { let work = 0; for (let i = 0; i < t; i += 1) work += 1 + k; return days(work, slow ? 1 : k); },
};
