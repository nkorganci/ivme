import { seq } from '../matematik-cozucu.mjs';

const only = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : NaN; };
const same = (a, b) => Math.abs(a - b) < 1e-7;
/** Yüzde p: 100 eş kareden p tanesi. */
const part = (n, p) => { const cell = n / 100; let sum = 0; for (let i = 0; i < p; i += 1) sum += cell; return sum; };

export default {
  yuzde: ({ kind, N, p, v }) => (kind === 'bul' ? Number(part(N, p).toFixed(6)) : kind === 'oran' ? only(seq(1, 100).filter((k) => same(part(N, k), v))) : only(seq(1, 5000).filter((n) => same(part(n, kind === 'kalan' ? 100 - p : p), v)))),
  carpan: ({ kind, N, a, b, F }, q) => {
    const run = (x) => { const one = x + (x * a) / 100; return one + (one * b) / 100; };
    if (kind === 'son') return Number(run(N).toFixed(6));
    if (kind === 'bas') return only(seq(1, 5000).filter((n) => same(run(n), F)));
    const end = Number((run(100) - 100).toFixed(6)); const text = end === 0 ? 'Değişmez' : `%${String(Math.abs(end)).replace('.', ',')} ${end > 0 ? 'artar' : 'azalır'}`;
    return q.options.some((o) => o.value === text) ? text : NaN;
  },
  karisim: ({ kind, A, x, B, y, z }) => { const pure = (k, p) => (k * p) / 100; return kind === 'sonuc' ? Number(((100 * (pure(A, x) + pure(B, y))) / (A + B)).toFixed(6)) : only(seq(1, 1000).filter((b) => same(pure(A, x) + pure(b, y), pure(A + b, z)))); },
  sabit: ({ kind, M, p, q, w }) => {
    const salt = (M * p) / 100; const water = M - salt; const rate = (t, s) => (100 * t) / (t + s);
    if (kind === 'oran') return Number(rate(salt, water + w).toFixed(6));
    if (kind === 'su') return only(seq(1, 3000).filter((k) => same(rate(salt, water + k), q)));
    if (kind === 'buhar') return only(seq(1, Math.floor(water)).filter((k) => same(rate(salt, water - k), q)));
    return only(seq(1, 3000).filter((k) => same(rate(salt + k, water), q)));
  },
  'yuzdenin-yuzdesi': ({ kind, p, q, v, N }) => { const inner = (n) => part(part(n, p), q); return kind === 'bul' ? Number(inner(N).toFixed(6)) : only(seq(1, 5000).filter((n) => same(inner(n), v))); },
  'toplam-degisir': ({ p, q, m }) => only(seq(1, 3000).filter((n) => same(part(n, p) + m, ((n + m) * q) / 100))),
  'taban-cevir': ({ kind, a, b, p, up }) => {
    if (kind === 'degisim') { const d = Math.abs(b - a); return only(seq(1, 900).filter((k) => same((a * k) / 100, d))); }
    const price = 100 + (up ? p : -p); return only(seq(1, 1800).map((k) => k / 2).filter((k) => same(price + ((up ? -1 : 1) * price * k) / 100, 100)));
  },
  'dok-doldur': ({ V, p, d, twice }) => { let pure = (V * p) / 100; for (let i = 0; i < (twice ? 2 : 1); i += 1) pure -= (pure / V) * d; return Number(((100 * pure) / V).toFixed(6)); },
  'kuru-yas': ({ M, s1, s2 }) => only(seq(1, M).filter((k) => same(k - (k * s2) / 100, M - (M * s1) / 100))),
};
