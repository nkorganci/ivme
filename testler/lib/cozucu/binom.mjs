import { seq } from '../matematik-cozucu.mjs';

const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
/** Parantezleri gerçekten çarpar. terms: [[katsayı, x üssü, y üssü], …]; sonuç "x,y" → katsayı. */
export function expand(terms, n) {
  let out = new Map([['0,0', 1]]);
  for (let i = 0; i < n; i += 1) {
    const next = new Map();
    for (const [key, c] of out) { const [a, b] = key.split(',').map(Number); for (const [k, x, y = 0] of terms) { const at = `${a + x},${b + y}`; next.set(at, (next.get(at) ?? 0) + c * k); } }
    out = next;
  }
  return out;
}
const at = (map, [x, y = 0]) => map.get(`${x},${y}`) ?? 0;
const sum = (map, ok = () => true) => [...map].filter(([key]) => ok(...key.split(',').map(Number))).reduce((t, [, c]) => t + c, 0);
const AB = [[1, 1, 0], [1, 0, 1]];
const line = (n) => seq(0, n).map((r) => at(expand(AB, n), [n - r, r]));
/** x’in azalan kuvvetlerine göre üsler. */
const powers = (map) => [...map.keys()].map((k) => Number(k.split(',')[0])).sort((a, b) => b - a);

export default {
  yollar: (d) => (d.kind === 'sayi' ? expand(AB, d.n).size : at(expand(AB, d.n), d.at)),
  ucgen: (d) => (d.kind === 'orta' ? Math.max(...line(d.n)) : d.kind === 'toplam' ? sum(expand(AB, d.n)) : line(d.n + 1)[d.r]),
  terim: (d) => at(expand(d.terms, d.n), d.at),
  toplam: (d) => (d.sabit ? at(expand(d.terms, d.n), [0, 0]) : sum(expand(d.terms, d.n))),
  bagimsiz: (d) => {
    if (d.kind === 'enaz') return seq(1, 30).find((n) => expand([[1, d.p], [1, -d.q]], n).has('0,0'));
    if (d.kind === 'sira') return powers(expand(d.terms, d.n)).indexOf(0) + 1;
    return at(expand(d.terms, d.n), d.at);
  },
  'iki-degisken': (d) => { const [key, c] = [...expand(d.terms, d.n)].find(([k]) => Number(k.split(',')[1]) === d.r); return c + Number(key.split(',')[0]); },
  'esit-katsayi': (d) => { const n = sole(seq(d.b, 30).filter((m) => { const l = line(m); return l[d.a] === l[d.b]; })); return d.kind === 'deger' ? line(n)[2] : n; },
  parametre: (d) => (d.kind === 'oran'
    ? sole(seq(1, 40).filter((a) => { const e = expand([[1, 1], [a, -1]], d.n); return at(e, [-2]) === d.K * at(e, [2]); }))
    : sole(seq(1, 40).filter((a) => at(expand([[1, 1], [a, 0]], d.n), [d.n - d.r]) === d.v))),
  'cift-dereceli': (d) => sum(expand(d.terms, d.n), (x) => (x % 2 === 0) === d.even),
  'toplamdan-n': (d) => { const T = [[d.p, 1, 0], [d.q, 0, 1]]; const n = sole(seq(1, 12).filter((m) => sum(expand(T, m)) === d.S)); return d.kind === 'sayi' ? expand(T, n).size : at(expand(T, n), [1, n - 1]); },
};
