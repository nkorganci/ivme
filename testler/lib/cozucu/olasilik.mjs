import { seq } from '../matematik-cozucu.mjs';
import { combos } from './kombinasyon.mjs';
import { orders } from './sayma-permutasyon.mjs';

export const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
/** Eş olası sonuçların listesinde koşulu sağlayanların oranı. */
export const share = (list, ok) => list.filter(ok).length / list.length;
/** n ayrı deneyin (her biri options listesinden) bütün sonuçları. */
export const product = (...lists) => lists.reduce((all, l) => all.flatMap((row) => l.map((x) => [...row, x])), [[]]);
export const DIE = seq(1, 6); const COIN = [0, 1]; const v = (p) => p.n / p.d;
/** p olasılıklı bir adımı eş olası d kartla kurar: ilk n kart başarı. */
export const cards = (p) => seq(1, p.d).map((i) => i <= p.n);
export const TWO = product(DIE, DIE);

export default {
  uzay: (d) => {
    if (d.kind === 'toplam') return share(TWO, ([a, b]) => a + b === d.t);
    if (d.kind === 'enaz') return share(TWO, ([a, b]) => a + b >= d.t);
    if (d.kind === 'fark') return share(TWO, ([a, b]) => Math.abs(a - b) === d.d);
    if (d.kind === 'para') return share(product(...Array(d.n).fill(COIN)), (r) => r.reduce((x, y) => x + y, 0) === d.k);
    return share(seq(1, d.N), (x) => x % d.d === 0);
  },
  hafiza: (d) => {
    if (d.kind === 'sonraki') {
      // Seriyi gerçekten kurar: ilk k sonuç verilen gibi olan dizilerde sonraki sonuç
      const k = Math.min(d.k, 4); const rows = product(...Array(k + 1).fill(d.die ? DIE : COIN)).filter((r) => r.slice(0, k).every((x) => (d.die ? x !== 6 : x === 1)));
      return share(rows, (r) => (d.die ? r[k] === 6 : r[k] === 0));
    }
    if (d.kind === 'seri') return share(product(...Array(d.r).fill(cards(d.p))), (r) => r.every(Boolean));
    if (d.kind === 'iki') return share(product(COIN, DIE), ([c, z]) => c === 1 && d.set.includes(z));
    return share(product(cards(d.p), cards(d.q)), ([a, b]) => a !== b);
  },
  birlesim: (d) => {
    if (d.kind === 'kart') return share(seq(1, d.N), (x) => x % d.a === 0 || x % d.b === 0);
    if (d.kind === 'sinif') { const people = seq(1, 100).map((i) => [i <= d.a, i > d.a - d.c && i <= d.a - d.c + d.b]); return 100 * share(people, ([a, b]) => (d.none ? !a && !b : a || b)); }
    if (d.kind === 'zar') return share(DIE, (x) => d.s1.includes(x) || d.s2.includes(x));
    return sole(seq(0, d.d).filter((c) => d.a + d.b - c === d.u && c <= d.a && c <= d.b)) / d.d;
  },
  tumleyen: (d) => {
    if (d.kind === 'zar') return share(product(...Array(d.n).fill(DIE)), (r) => r.includes(d.face));
    if (d.kind === 'para') return share(product(...Array(d.n).fill(COIN)), (r) => r.includes(1));
    if (d.kind === 'secim') return share(combos(d.n, d.r), (s) => s.some((i) => i < d.s));
    if (d.kind === 'atis') return share(product(...Array(d.r).fill(cards(d.p))), (r) => r.some(Boolean));
    return share(product(cards(d.p), cards(d.q)), (r) => r.some(Boolean));
  },
  cekis: ({ kind, k, m }) => {
    const n = k + m; const red = (i) => i < k;
    if (kind === 'geri') return share(product(seq(1, n), seq(1, n)), ([a, b]) => a <= k && b <= k);
    if (kind === 'uc') return share(combos(n, 3), (s) => s.every(red));
    return share(combos(n, 2), ([a, b]) => (kind === 'kk' ? red(a) && red(b) : kind === 'farkli' ? red(a) !== red(b) : red(a) === red(b)));
  },
  zincir: (d) => {
    if (d.kind === 'esit') { const dev = [...Array(d.u / 10).fill(1), ...Array(d.a / 10).fill(-1), ...Array(d.c / 10).fill(0)]; return 100 * share(product(dev, dev), ([x, y]) => x === 1 + y); }
    return share(product(...d.list.map(cards)), (r) => r.every(Boolean));
  },
  'yan-yana': ({ kind, n }) => share(product(seq(1, n), seq(1, n)).filter(([p, q]) => p !== q), ([p, q]) => ({ yan: Math.abs(p - q) === 1, ayri: Math.abs(p - q) > 1, bas: p === 1, uclar: p === 1 && q === n, once: p < q })[kind]),
  tersine: (d) => {
    if (d.kind === 'ekle') return sole(seq(0, 80).filter((x) => Math.abs((d.a + x) / (d.a + d.b + x) - v(d.p)) < 1e-9));
    if (d.kind === 'toplam') return sole(seq(d.g, 200).filter((n) => Math.abs((n - d.g) / n - v(d.p)) < 1e-9));
    return sole(seq(2, d.n).filter((x) => Math.abs((x * (x - 1)) / (d.n * (d.n - 1)) - v(d.p)) < 1e-9));
  },
  'tek-dogru': (d) => {
    if (d.kind === 'kare') return 1 / combos(d.n, d.r).length;
    if (d.kind === 'sifre') return 1 / product(...Array(d.r).fill(seq(1, d.n))).filter((r) => new Set(r).size === d.r).length;
    if (d.kind === 'eslestir') return share(orders(d.n), (o) => o.every((x, i) => x === i));
    const n = d.a + d.b + d.c; const own = (i) => (i < d.a ? 0 : i < d.a + d.b ? 1 : 2); return share(orders(n), (o) => o.every((x, i) => own(x) === own(i)));
  },
  'buyuk-kucuk': ({ kind, n }) => { const all = product(seq(1, n), seq(1, n)); return kind === 'geriyok' ? share(all.filter(([a, b]) => a !== b), ([a, b]) => a > b) : share(all, ([a, b]) => (kind === 'enaz' ? a >= b : a > b)); },
};
