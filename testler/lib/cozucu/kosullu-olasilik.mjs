import { seq } from '../matematik-cozucu.mjs';
import { DIE, TWO, cards, product, share, sole } from './olasilik.mjs';
import { orders } from './sayma-permutasyon.mjs';

/** Koşullu oran: önce bilgiye uymayanlar listeden gerçekten silinir. */
const given = (list, known, ok) => share(list.filter(known), ok);
/** [adet, etiket] çiftlerinden tek tek kişi listesi. */
const crowd = (...groups) => groups.flatMap(([count, tag]) => Array(count).fill(tag));
const school = ({ n1, n2, s1, s2 }) => crowd([s1, { y: 11, has: true }], [n1 - s1, { y: 11 }], [s2, { y: 12, has: true }], [n2 - s2, { y: 12 }]);
/** İki torba: her torbadan aynı sayıda eş olası bilet olsun diye toplar çoğaltılır. */
const tickets = ({ a, b, c, d }) => crowd([a * (c + d), 'Ak'], [b * (c + d), 'Am'], [c * (a + b), 'Bk'], [d * (a + b), 'Bm']);
const cache = {}; const all = (n) => (cache[n] ??= orders(n));
const DICE = { toplam: (t) => ([x, y]) => x + y === t, farkli: () => ([x, y]) => x !== y, cift: () => ([x, y]) => x % 2 + y % 2 === 0, tek: () => ([x, y]) => x % 2 + y % 2 === 2, ayni: () => ([x, y]) => x === y, var: (v) => (r) => r.includes(v) };

export default {
  evren: (d) => {
    if (d.kind === 'zar') return given(DIE, (x) => d.B.includes(x), (x) => d.A.includes(x));
    if (d.kind === 'kart') return given(seq(1, d.N), (x) => x % d.a === 0, (x) => x % d.b === 0);
    return given(school(d), (p) => p.y === 12, (p) => p.has);
  },
  yon: (d) => {
    if (d.kind === 'test') return given(crowd([d.h, 'hasta+'], [d.f, 'saglam+'], [100 - d.h - d.f, 'saglam-']), (p) => p.endsWith('+'), (p) => p.startsWith('hasta'));
    if (d.kind === 'ters') return given(school(d), (p) => p.has, (p) => p.y === 12);
    const list = crowd([d.c, 'AB'], [d.a - d.c, 'A'], [d.b - d.c, 'B'], [d.N - d.a - d.b + d.c, '']); const has = (k) => (p) => p.includes(k); return d.AB ? given(list, has('B'), has('A')) : given(list, has('A'), has('B'));
  },
  zincir: (d) => {
    if (d.kind === 'deneme') return share(all(d.n), (o) => o[d.k - 1] === o.length - 1);
    if (d.kind === 'carpim') { const list = product(cards(d.p), cards(d.q)); return d.back ? given(list, ([x]) => x, ([, y]) => y) : share(list, ([x, y]) => x && y); }
    const n = d.k + d.m; const red = (i) => i <= d.k;
    return share(product(seq(1, n), seq(1, n)).filter(([x, y]) => x !== y), ([x, y]) => red(x) && (d.kind === 'ikisi' ? red(y) : !red(y)));
  },
  bagimsiz: (d) => {
    // Tanım: P(A ∩ B) = P(A) · P(B). x: satranç bilmeyen gözlüklü sayısı
    if (d.kind === 'menu') return sole(seq(0, d.N - d.a).filter((x) => d.c * d.N === d.a * (d.c + x)));
    if (d.kind === 'birlesim') return share(product(cards(d.p), cards(d.q)), (r) => r.some(Boolean));
    return sole(seq(2, 12).flatMap((m) => seq(1, m - 1).map((n) => ({ n, d: m }))).filter((q) => Math.abs(share(product(cards(d.p), cards(q)), (r) => r.some(Boolean)) - d.u.n / d.u.d) < 1e-9).map((q) => q.n / q.d));
  },
  agac: (d) => {
    if (d.kind === 'yuzde') return 100 * share(product(seq(1, 10), seq(1, 20)), ([g, k]) => k * 5 <= (g * 10 <= d.p ? d.x : d.y));
    return d.kind === 'geri' ? given(tickets(d), (t) => t[1] === 'k', (t) => t[0] === 'A') : share(tickets(d), (t) => t[1] === 'k');
  },
  tablo: (d) => { const list = d.x.flatMap(([o, y], j) => crowd([o, [j, 'o']], [y, [j, 'y']])); const film = ([j]) => j === d.i; const stu = ([, w]) => w === 'o'; return d.row ? given(list, film, stu) : given(list, stu, film); },
  'iki-zar-bilgi': ({ known: [k, a], ask: [q, b] }) => given(TWO, DICE[k](a), DICE[q](b)),
  'ilk-basari': ({ k, m, t }) => share(product(...Array(t).fill(seq(1, k + m))).filter((r) => new Set(r).size === t), (r) => r.findIndex((i) => i <= k) === t - 1),
  'sonuc-biliniyor': ({ p, x, y }) => given(product(seq(1, 10), seq(1, 100)), ([g, k]) => k <= (g * 10 <= p ? x : y), ([g]) => g * 10 <= p),
  'ayni-yer': ({ n, m }) => { const list = [...seq(1, n).flatMap((i) => Array(m).fill(`1-${i}`)), ...seq(1, m).flatMap((i) => Array(n).fill(`2-${i}`))]; return share(product(list, list), ([x, y]) => x === y); },
};
