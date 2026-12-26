import { evalTex, roman, seq } from '../matematik-cozucu.mjs';
import { PQR, evalLogic, single, table } from './onermeler.mjs';

const divisors = (n) => seq(1, n).filter((d) => n % d === 0);
const isPrime = (n) => divisors(n).length === 2;
const texts = (q) => q.options.map((o) => o.value);
/** “$a = 4$, $b = -5$” yazımından sayılar. */
const numbers = (t) => [...t.matchAll(/= ([^$]+)\$/g)].map((m) => evalTex(m[1], {}));
const truths = (f, want, env) => evalLogic(f, env) === Boolean(want);
const DICT = { 'İspatlanmadan': 'Aksiyom', 'Doğruluğu': 'Teorem', 'anlama': 'Tanım', 'koşula': 'Hipotez', 'çıkarılacak': 'Hüküm' };
/** İki basamaklı sayı önermeleri, rakam rakam. */
const FACT = {
  cift: (n) => n % 2 === 0, asal: isPrime, kare: (n) => seq(1, 10).some((k) => k * k === n), buyuk: (n) => String(n)[0] > String(n)[1], bol: (n, v) => divisors(n).includes(v),
  top: (n, v) => [...String(n)].reduce((a, b) => a + Number(b), 0) === v, carp: (n, v) => [...String(n)].reduce((a, b) => a * Number(b), 1) === v, kat: (n, v) => Number(String(n)[0]) === v * Number(String(n)[1]),
};
const matching = ({ f, want, facts }) => seq(10, 99).filter((n) => truths(f, want, Object.fromEntries(facts.map(([k, v], i) => [PQR[i], FACT[k](n, v)]))));
/** Kümeleri gerçekten kurar: a yalnız A’da, b yalnız B’de, c ortak eleman. */
const build = (a, b, c) => { const A = new Set([...seq(1, a).map((i) => `a${i}`), ...seq(1, c).map((i) => `c${i}`)]); const B = new Set([...seq(1, b).map((i) => `b${i}`), ...seq(1, c).map((i) => `c${i}`)]); return { 's(A)': A.size, 's(B)': B.size, 's(A \\cup B)': new Set([...A, ...B]).size, 's(A \\cap B)': [...A].filter((x) => B.has(x)).length, 's(A \\setminus B)': [...A].filter((x) => !B.has(x)).length, 's(B \\setminus A)': [...B].filter((x) => !A.has(x)).length }; };
const VENNS = seq(0, 13).flatMap((a) => seq(0, 13).flatMap((b) => seq(0, 13).map((c) => build(a, b, c))));
const inSet = (t, e) => { const [x, op, y] = t.split(' '); return op === '\\cup' ? e[x] || e[y] : op === '\\cap' ? e[x] && e[y] : op === '\\setminus' ? e[x] && !e[y] : e[x]; };
const square = (v) => Math.abs(Math.sqrt(v) - Math.round(Math.sqrt(v))) < 1e-9;

export default {
  ornek: (d) => {
    if (d.ask) return Object.entries(DICT).find(([k]) => d.ask.includes(k))[1];
    const list = seq(d.who === 'dogal' ? 0 : 1, 60).filter((n) => d.who !== 'tek' || n % 2 === 1); return list.find((n) => !isPrime(evalTex(d.f, { n })));
  },
  aksine: ({ id }, q) => {
    const div = (a, b) => b % a === 0;
    const claim = { bolen: ([a, b, c]) => [div(a, c) && div(b, c), div(a + b, c)], carpan: ([a, b, c]) => [div(a, b * c), div(a, b) || div(a, c)], kare: ([a, b]) => [a < b, a ** 2 < b ** 2], ters: ([a, b]) => [a < b, 1 / a > 1 / b], cift: ([a, b]) => [(a * b) % 2 === 0, a % 2 === 0], asal: ([a, b]) => [a !== b && isPrime(a) && isPrime(b), (a + b) % 2 === 0] }[id];
    return single(texts(q).filter((t) => { const [p, r] = claim(numbers(t)); return p && !r; }));
  },
  dogrudan: (d) => {
    if (d.kind === 'oncul') return roman(d.items.map(([f, m, r]) => seq(-20, 20).every((n) => (((evalTex(f, { n }) % m) + m) % m) === r)));
    if (d.kind === 'kalan') return single(seq(0, 9).map((k) => ((2 * k + 1) ** 2 + d.c) % 4));
    return single(seq(1, 9).map((n) => seq(n, n + d.m - 1).reduce((a, b) => a + b, 0) % d.m));
  },
  celiski: (d, q) => {
    if (d.kind === 'kok') return single(seq(1, 9).map((c) => ((d.m * c) ** 2 / d.m) / c ** 2));
    // Şıktaki sözü p, q harflerine çevirir: f(n) hakkındaysa p, n hakkındaysa q
    const lit = (t) => { const odd = /tek/.test(t); const about = t.includes(`$${d.f}$`) ? ['p', d.p] : ['q', d.q]; return `${about[0]}${(about[1] === 1) === odd ? '' : "'"}`; };
    const read = (t) => { const op = t.includes(' ise ') ? ' ise ' : ' ve '; const [x, y] = t.split(op); return `${lit(x)} ${op === ' ise ' ? '\\Rightarrow' : '\\wedge'} ${lit(y)}`; };
    const goal = d.kind === 'kabul' ? "(p \\Rightarrow q)'" : 'p \\Rightarrow q';
    return single(texts(q).filter((t) => table(['p', 'q']).every((e) => evalLogic(read(t), e) === evalLogic(goal, e))));
  },
  adim: ({ lines, env }) => { const ok = ([l, r, m]) => { const [x, y] = [evalTex(String(l), env), evalTex(String(m), env)]; return r === '<' ? x < y - 1e-9 : Math.abs(x - y) < 1e-9; }; return lines.findIndex((l) => !ok(l)); },
  coz: (d) => single(matching(d)),
  'sayi-toplami': (d) => matching(d).reduce((a, b) => a + b, 0),
  isaret: ({ f, want, atoms }) => {
    const rows = [2, -2].flatMap((a) => [3, -3].flatMap((b) => [5, -5].map((c) => [a, b, c]))).filter((v) => truths(f, want, Object.fromEntries(atoms.map(({ mask, rel }, i) => { const p = v.reduce((x, y, j) => (mask[j] ? x * y : x), 1); return [PQR[i], rel === '>' ? p > 0 : p < 0]; }))));
    return single(rows.map((v) => `$${v.map((x) => (x > 0 ? '+' : '-')).join(',\\ ')}$`));
  },
  kume: ({ f, want, atoms, ask }) => single(VENNS.filter((s) => truths(f, want, Object.fromEntries(atoms.map(([t, rel, v], i) => [PQR[i], (s[t] === v) === (rel === '=')])))).map((s) => s[ask])),
  eleman: ({ f, want, atoms }) => single(table(['A', 'B', 'C']).filter((e) => truths(f, want, Object.fromEntries(atoms.map(([t, inn], i) => [PQR[i], Boolean(inSet(t, e)) === inn])))).map((e) => roman([e.A, e.B, e.C]))),
  uclu: ({ f, want }, q) => single(texts(q).filter((t) => { const [a, b, c] = t.split(', ').map((x) => evalTex(x.replace(/\$/g, ''), {})); return truths(f, want, { p: !square(a * a), q: square((a * b) ** 2), r: Math.abs(c / b - Math.round(c / b)) < 1e-9 }); })),
};
