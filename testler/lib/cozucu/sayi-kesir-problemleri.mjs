import { seq } from '../matematik-cozucu.mjs';

const only = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : NaN; };
const same = (a, b) => Math.abs(a - b) < 1e-9;
/** Sayfaları tek tek işaretleyerek iki okuma: her adımda eldeki kalanın kesri okunur. */
const read = (N, p, a, q, b) => { const first = (N / a) * p; const rest = N - first; const second = (rest / b) * q; return { rest, second, left: rest - second }; };

export default {
  cumle: ({ kind, p, q, T, d, big }) => {
    if (kind === 'fazla') return only(seq(1, 400).filter((x) => x * p + q === T));
    if (kind === 'paket') return only(seq(1, 400).filter((x) => (x + q) * p === T));
    if (kind === 'kisi') return only(seq(1, 400).filter((x) => x + (x * p - q) === T).map((x) => (big ? x * p - q : x)));
    return only(seq(1, 400).filter((m) => m + (m + d) + (m + 2 * d) === T && (d === 1 || m % 2 === 0)).map((m) => (big ? m + 2 * d : m)));
  },
  kalan: ({ kind, p, a, q, b, N, L }) => (kind === 'oran' ? read(N, p, a, q, b).left / N : kind === 'ikinci' ? read(N, p, a, q, b).second : only(seq(1, 1500).filter((n) => n % a === 0 && same(read(n, p, a, q, b).left, L)))),
  'ucuz-say': ({ n, T, lo, hi, big }) => only(seq(0, n).filter((x) => x * hi + (n - x) * lo === T).map((x) => (big ? x : n - x))),
  'geri-sar': ({ kind, p, q, r, T, plus, a, c, b }) => (kind === 'makine' ? only(seq(1, 300).filter((x) => (x * p + (plus ? q : -q)) === T * r)) : only(seq(1, 2000).filter((x) => { const one = x - (x / a) * p; const two = one - c; return same(two - (two / b) * q, T); }))),
  'kesir-farki': ({ p, a, q, b, D }) => only(seq(1, 2000).filter((n) => same((n * q) / b - (n * p) / a, D))),
  sira: ({ kind, a, b, m, n }) => {
    // Kuyruk gerçekten dizilir: baştan ve sondan sıralar sayılır.
    if (kind === 'toplam') return only(seq(1, 200).filter((len) => len - a + 1 === b));
    if (kind === 'sondan') { let count = 0; for (let i = n; i >= a; i -= 1) count += 1; return count; }
    return only(seq(1, 200).filter((len) => { const mert = len - b + 1; return mert > a && mert - a - 1 === m; }));
  },
  'direk-aralik': ({ kind, L, d, m, n, t }) => {
    if (kind === 'kesim') { const one = t / (m - 1); let pieces = 1; let time = 0; while (pieces < n) { pieces += 1; time += one; } return time; }
    let posts = 0; for (let x = 0; kind === 'cevre' ? x < L : x <= L; x += d) posts += 1; return kind === 'iki' ? 2 * posts : posts;
  },
  'fazla-eksik': ({ a, b, r, s, u, people }) => only(seq(1, 400).filter((k) => a * k + r === (u ? b * k - s : b * k + s)).map((k) => (people ? k : a * k + r))),
  'orta-nokta': ({ p, q, back, shift, N }) => { const move = (n) => n / 2 - (n - (n / q) * p) / 2; return back ? only(seq(1, 400).filter((n) => same(move(n), shift))) : move(N); },
};
