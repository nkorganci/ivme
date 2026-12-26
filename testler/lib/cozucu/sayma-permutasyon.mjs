import { seq } from '../matematik-cozucu.mjs';

const sole = (list) => { const l = [...new Set(list)]; return l.length === 1 ? l[0] : `belirsiz (${l.length})`; };
const memo = new Map();
/** 0 … n−1 sayılarının bütün sıralanışları. */
export function orders(n) {
  if (memo.has(n)) return memo.get(n);
  const out = []; const walk = (row, rest) => { if (!rest.length) out.push(row); rest.forEach((x, i) => walk([...row, x], [...rest.slice(0, i), ...rest.slice(i + 1)])); };
  walk([], seq(0, n - 1)); memo.set(n, out); return out;
}
/** slots yerin her birine options seçenekten biri; distinct: aynı seçenek bir kez. Tek tek kurarak sayar. */
export function fillings(slots, options, distinct) {
  let n = 0; const walk = (used, left) => { if (!left) { n += 1; return; } for (let i = 0; i < options; i += 1) if (!distinct || !used.includes(i)) walk([...used, i], left - 1); };
  walk([], slots); return n;
}
const numbers = (digits, ok, repeat) => seq(100, 999).filter((v) => { const d = [...String(v)].map(Number); return d.every((x) => digits.includes(x)) && (repeat || new Set(d).size === 3) && ok(v); }).length;
const factorial = (n) => seq(1, n).reduce((p, k) => p * k, 1);
const distinctWords = (letters) => new Set(orders(letters.length).map((o) => o.map((i) => letters[i]).join(''))).size;
/** Sağa ve yukarı adımlarla yürüyerek yolları sayar; via verilirse o noktadan geçenleri. */
function walks(a, b, via) { let n = 0; const go = (x, y, seen) => { const hit = seen || (via && x === via[0] && y === via[1]); if (x === a && y === b) { n += via && !hit ? 0 : 1; return; } if (x < a) go(x + 1, y, hit); if (y < b) go(x, y + 1, hit); }; go(0, 0, false); return n; }

export default {
  agac: ({ kind, a, b, c }) => {
    const [A, B, C] = [seq(1, a), seq(1, b), seq(1, c)];
    if (kind === 've') return A.flatMap((x) => B.flatMap((y) => C.map((z) => [x, y, z]))).length;
    if (kind === 'veya') return [...A.map((x) => `r${x}`), ...B.map((x) => `s${x}`), ...C.map((x) => `o${x}`)].length;
    if (kind === 'karisik') return A.flatMap((x) => [...B.map((y) => [x, 'ç', y]), ...C.map((y) => [x, 't', y])]).length;
    if (kind === 'yol') return [...A.flatMap((x) => B.map((y) => [x, y])), ...C].length;
    return A.flatMap((x) => B.flatMap((y) => B.flatMap((z) => A.map((w) => [x, y, z, w])))).filter(([x, y, z, w]) => y !== z && x !== w).length;
  },
  kutu: ({ kind, k, h }) => numbers(seq(kind === 'sifir' || kind === 'tekrar' ? 0 : 1, k), (v) => (kind === 'tek' ? v % 2 === 1 : kind === 'buyuk' ? v > 100 * h : true), kind === 'tekrar'),
  siralama: (d) => (d.kind === 'denklem' ? sole(seq(2, 30).filter((n) => fillings(2, n, true) === d.v)) : d.kind === 'sade' ? sole(seq(1, 18).filter((n) => factorial(n + 1) / factorial(n - 1) === d.v)) : fillings(d.r, d.n, true)),
  yanyana: (d) => {
    if (d.kind === 'blok' || d.kind === 'ayri') return orders(d.n).filter((o) => (Math.abs(o.indexOf(0) - o.indexOf(1)) === 1) === (d.kind === 'blok')).length;
    if (d.kind === 'kitap') return orders(d.m + d.f).filter((o) => { const at = o.flatMap((x, i) => (x < d.m ? [i] : [])); return at.at(-1) - at[0] === d.m - 1; }).length;
    return orders(d.e + d.k).filter((o) => o.every((x, i) => !i || x < d.e || o[i - 1] < d.e)).length;
  },
  tekrar: (d) => {
    if (d.kind === 'kelime') return distinctWords([...d.word]);
    if (d.kind === 'top') return distinctWords([...'K'.repeat(d.a), ...'M'.repeat(d.b)]);
    return new Set(orders(d.n).map((o) => { const i = o.indexOf(0); return [...o.slice(i), ...o.slice(0, i)].join(); })).size;
  },
  'mektup-kutu': ({ m, k, one }) => fillings(m, k, one),
  'sifirli-cift': ({ K, five }) => numbers(seq(0, K), (v) => v % (five ? 5 : 2) === 0),
  'sirasi-belli': ({ n, g, h }) => orders(n).filter((o) => { const up = (list) => list.every((x, i) => !i || o.indexOf(x) > o.indexOf(list[i - 1])); return up(seq(0, g - 1)) && (!h || up(seq(g, g + h - 1))); }).length,
  'en-kisa-yol': ({ a, b, via }) => walks(a, b, via),
  faktoriyel: ({ text }) => Function(`return ${text.replace(/F(\d+)/g, (_, n) => `(${factorial(Number(n))})`)};`)(),
};
