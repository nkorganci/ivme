import { coef, ek, int, pick, poly, quiz, range, rat, say, shuffle, signed, tex, until } from '../make.js';
import { power } from './ustel-fonksiyon.js';

/** Zincir sahnesi: tabana göre adım aralığı ve yarım adımın katı (yoksa null). */
export const SPAN = { 2: [-3, 5, null], 4: [-2, 3, 2], 9: [-2, 2, 3], 10: [-2, 3, null] };
/** a'nın k. kuvveti; k yarımlı olabilir. */
export const reach = (a, k) => (Number.isInteger(k) ? power(rat(a), k) : power(rat(SPAN[a][2]), 2 * k));
/** Elek sahnesi: log_{x-p}(q-x) yazılabilen tam sayılar, −2 ile 12 arasında. */
export const alive = ({ p, q, ic, tb, bir }) => range(-2, 12).filter((x) => (!ic || x < q) && (!tb || x > p) && (!bir || x !== p + 1));
/** Çit sahnesi: a^k ≤ n < a^(k+1) olan k. */
export const whole = (a, n) => { let k = 0; while (a ** (k + 1) <= n) k += 1; return k; };
/** Ayna sahnesi: tabanlar 2^m, sayılar 2^e. */
export const SIDE = [-2, -1, 1, 2];
export const SPOT = [-2, -1, 0, 1, 2, 3];
/** Tuğla sahnesi: yalnız 2, 3 ve 5 çarpanlı sayılar ve tabanlar. */
export const WALL = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 27, 30, 32, 36, 40, 45, 48, 50, 54, 60, 64, 72, 75, 80, 81, 90, 96, 100];
export const FEET = [2, 3, 5, 6, 10, 12, 15];
export const primes = (n) => [2, 3, 5].flatMap((p) => { const out = []; for (let m = n; m % p === 0; m /= p) out.push(p); return out; });
/** Eşik sahnesinin tabanları. */
export const CLIFF = [rat(1, 3), rat(1, 2), rat(2), rat(3)];

const val = (r) => (r.d === 1 ? r.n : r);
const total = (L) => L.reduce((s, x) => s + x, 0);
const lin = (p, q, v = 'x') => `${coef(p, v)}${q ? ` ${signed(q)}` : ''}`;
/** \log_b yazımı; 10 tabanı yazılmaz. */
const log = (b) => (String(b) === '10' ? '\\log' : /^[\da-z]$/.test(String(b)) ? `\\log_${b}` : `\\log_{${b}}`);
/** Katsayılı logaritma terimleri: 2log_6 2 + log_6 9. */
const sumTex = (b, T) => T.map(([k, n], i) => `${i ? (k < 0 ? ' - ' : ' + ') : k < 0 ? '-' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}${log(b)} ${n}`).join('');
/** a ve b'nin doğrusal ifadesi. */
const mixTex = (T) => { const L = T.filter(([k]) => k); return L.length ? L.map(([k, v], i) => (i ? `${k < 0 ? '-' : '+'} ${v ? coef(Math.abs(k), v) : Math.abs(k)}` : v ? coef(k, v) : tex(k))).join(' ') : '0'; };
const wrap = (t) => `$${t}$`;
const READY = [[6, [[1, 4], [1, 9]]], [6, [[2, 2], [1, 9]]], [6, [[1, 12], [1, 3]]], [6, [[1, 12], [1, 18]]], [10, [[1, 4], [1, 25]]], [10, [[2, 2], [2, 5]]], [10, [[1, 8], [1, 125]]], [10, [[1, 20], [1, 50]]], [2, [[1, 24], [-1, 3]]], [2, [[1, 40], [-1, 5]]], [2, [[1, 80], [-1, 5]]], [3, [[1, 54], [-1, 2]]], [3, [[1, 63], [-1, 7]]], [3, [[1, 45], [-1, 5]]], [5, [[1, 75], [-1, 3]]], [5, [[1, 250], [-1, 2]]], [2, [[1, 12], [1, 6], [-2, 3]]], [2, [[2, 6], [-2, 3]]], [3, [[2, 6], [-2, 2]]], [12, [[1, 9], [1, 16]]], [15, [[1, 9], [1, 25]]], [10, [[3, 2], [1, 125]]]];
/** log_a b = r iken istenen ifade ve değeri. */
const TURN = [['\\log_b a', (r) => rat(r.d, r.n), 'Taban ile sayı yer değiştirince sonuç ters çevrilir.'], ['\\log_{a^2} b', (r) => rat(r.n, 2 * r.d), 'Tabandaki üs paydaya iner.'], ['\\log_a (ab)', (r) => rat(r.n + r.d, r.d), '$\\log_a (ab) = \\log_a a + \\log_a b$.'], ['\\log_{ab} b', (r) => rat(r.n, r.n + r.d), '$a$ tabanına geç: $\\dfrac{\\log_a b}{\\log_a (ab)}$.'], ['\\log_b a^2', (r) => rat(2 * r.d, r.n), 'Önce üssü öne al, sonra ters çevir.'], ['\\log_{a^2} b^3', (r) => rat(3 * r.n, 2 * r.d), 'Sayının üssü paya, tabanın üssü paydaya.'], ['\\log_{ab} a', (r) => rat(r.d, r.n + r.d), '$a$ tabanına geç: $\\dfrac{\\log_a a}{\\log_a (ab)}$.']];

/** Tam kısım ve basamak soruları. */
const floors = (rng, kinds) => {
  const kind = pick(rng, kinds);
  if (kind === 'basamak') { const [p, l, lead] = pick(rng, [[2, 0.301, '\\log 2 \\approx 0{,}301'], [3, 0.477, '\\log 3 \\approx 0{,}477'], [5, 0.699, '\\log 5 \\approx 0{,}699'], [7, 0.845, '\\log 7 \\approx 0{,}845']]); const m = until(rng, () => 5 * int(rng, 2, 12), (x) => Math.floor(x * l) === Math.floor(x * Math.log10(p) + 1e-9)); const right = Math.floor(m * l) + 1; return quiz(rng, { stem: `$${lead}$ olduğuna göre, $${p}^{${m}}$ sayısı kaç basamaklıdır?`, right, valid: (v) => v > 0, wrong: [[right - 1, 'Tam kısma 1 eklenmemiş.'], [m, 'Üs, basamak sayısı değildir.'], [right + 1, null], [right + 2, null], [right - 2, null]], first: `$\\log ${p}^{${m}} = ${m} \\cdot \\log ${p}$.`, solution: [`$${m} \\cdot ${tex(l)} = ${tex(Number((m * l).toFixed(3)))}$; tam kısmı ${right - 1}.`, `$10^{${right - 1}} \\le ${p}^{${m}} < 10^{${right}}$: ${right} basamaklı.`], data: { kind, p, m } }); }
  const [a, k] = pick(rng, [[2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [5, 2], [5, 1], [7, 1], [7, 2], [10, 2]]);
  if (kind === 'kac') { const right = a ** (k + 1) - a ** k; return quiz(rng, { stem: `$${log(a)} n$ sayısının tam kısmı ${k} olduğuna göre, $n$ kaç farklı tam sayı olabilir?`, right, valid: (v) => v > 0, wrong: [[right - 1, `$${a}^{${k}} = ${a ** k}$ de dahil: logaritması tam ${k}.`], [right + 1, `$${a}^{${k + 1}} = ${a ** (k + 1)}$ dahil değil: logaritması ${k + 1}.`], [a ** (k + 1), null], [a ** k, null], [right + a, null]], first: `$${a}^{${k}} \\le n < ${a}^{${k + 1}}$.`, solution: [`${a ** k} ile ${a ** (k + 1) - 1} arası, uçlar dahil.`, `$${a ** (k + 1)} - ${a ** k} = ${right}$.`], data: { kind, a, k } }); }
  const n = until(rng, () => int(rng, a ** k + 1, a ** (k + 1) - 1), (x) => x < 1000); return quiz(rng, { stem: `$${log(a)} ${n}$ sayısının tam kısmı kaçtır?`, right: k, valid: (v) => v >= 0, wrong: [[Math.floor(n / a), 'Logaritma bölme değildir.'], [k + 1, `$${a}^{${k + 1}} = ${a ** (k + 1)}$, ${ek(n, 'i')} geçer.`], [k + 2, null], [k - 1, null], [k + 3, null]], first: `${n}, ${ek(a, 'in')} hangi iki kuvveti arasında?`, solution: [`$${a}^{${k}} = ${a ** k} < ${n} < ${a ** (k + 1)} = ${a}^{${k + 1}}$.`, `Tam kısım ${k}.`], data: { kind, a, n } });
};
/** Hepsi aynı harfe inen toplam: log_4 x + log_8 x = 5. */
const letter = (rng) => {
  const r = pick(rng, [2, 2, 3]); const [i, j, s, t, k] = until(rng, () => [int(rng, 1, 4), int(rng, 1, 4), pick(rng, [1, 1, -1]), int(rng, 1, 12), int(rng, 1, 5)], ([a, b, c, d, g]) => a < b && (r === 2 || b < 4) && Number.isInteger(d / a + (c * d) / b) && g !== a && g !== b && r ** g < 100); const S = t / i + (s * t) / j; const L = (n) => log(r ** n); const src = `${L(i)} x ${s > 0 ? '+' : '-'} ${L(j)} x`;
  return quiz(rng, { stem: `$${src} = ${S}$ olduğuna göre, $${L(k)} x$ kaçtır?`, right: val(rat(t, k)), valid: (v) => v > 0, wrong: [[k > 1 ? t : null, `Bu, $\\log_${r} x$.`], [val(rat(t * k, 1)), 'Tabandaki üs çarpılmaz, bölünür.'], [val(rat(S, k)), null], [val(rat(t + k, k)), null], [val(rat(2 * t, k)), null], [val(rat(t + 2 * k, k)), null], [val(rat(t, k + 1)), null]], first: `Hepsini $\\log_${r} x = t$ ile yaz.`, solution: [`$${i === 1 ? 't' : `\\dfrac{t}{${i}}`} ${s > 0 ? '+' : '-'} \\dfrac{t}{${j}} = ${S}$, $t = ${t}$.`, `$${L(k)} x = ${k === 1 ? 't' : `\\dfrac{t}{${k}}`} = ${tex(val(rat(t, k)))}$.`], data: { kind: 'x', src, S, ask: `${L(k)} x` } });
};
/** log_a b verilir, taban ile içi yer değiştirmiş biçimi sorulur. */
const turn = (rng) => {
  const r = until(rng, () => rat(int(rng, 2, 7), int(rng, 1, 3)), (x) => x.n !== x.d && x.n > x.d); const [src, f, why] = pick(rng, TURN); const R = f(r);
  return quiz(rng, { stem: `$\\log_a b = ${tex(r)}$ olduğuna göre, $${src}$ kaçtır?`, right: val(R), valid: (v) => v > 0, wrong: [[val(rat(R.d, R.n)), 'Pay ile payda ters.'], [val(r), 'Verilen değer değişmeden yazılmış.'], [val(rat(R.n + R.d, R.d)), null], [val(rat(2 * R.n, R.d)), null], [val(rat(R.n, 2 * R.d)), null], [val(rat(R.n + 2 * R.d, R.d)), null], [val(rat(3 * R.n, R.d)), null]], first: 'Her şeyi $a$ tabanında yaz.', solution: [why, `Sonuç $${tex(val(R))}$.`], data: { kind: 'ab', r: [r.n, r.d], ask: src } });
};
const B = [2, 3, 5, 6, 7]; const T = (b, n) => `${log(b)} ${n}`; const F = (n) => `\\dfrac{1}{${n}}`; const G = (n) => `\\frac{1}{${n}}`;
/** Biri negatif, biri 0–1 arası, biri 1’den büyük üç logaritmayı sıralama. */
const order = (rng) => {
  const L = shuffle(rng, [until(rng, () => [pick(rng, B), int(rng, 2, 9)], ([b, n]) => n > b), until(rng, () => [pick(rng, B), int(rng, 2, 6)], ([b, n]) => n < b), null]).map((x) => (x ? T(...x) : rng() < 0.5 ? T(pick(rng, B), F(pick(rng, B))) : T(G(pick(rng, B)), pick(rng, B)))); const size = (t) => { const [, b, n] = t.match(/^\\log_(\{?.+?\}?) (\S+)$/); const read = (s) => (s.includes('frac') ? 1 / Number(s.match(/(\d+)\D*$/)[1]) : Number(s.replace(/\D/g, ''))); return Math.log(read(n)) / Math.log(read(b)); }; const text = (o) => `$${o.map((i) => 'abc'[i]).join(' < ')}$`; const at = [0, 1, 2].sort((i, j) => size(L[i]) - size(L[j]));
  return quiz(rng, { stem: `$a = ${L[0]}$, $b = ${L[1]}$, $c = ${L[2]}$ sayılarının sıralaması hangisidir?`, right: text(at), wrong: [[text([...at].reverse()), 'Sıra ters.'], ...shuffle(rng, [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]).map((o) => [text(o), null])], first: 'Her birini 0 ve 1 ile karşılaştır.', solution: [`$${'abc'[at[0]]}$ negatif: taban ve sayı 1’in ayrı yanında.`, `$${'abc'[at[1]]}$, 0 ile 1 arasında: sayı tabandan küçük. $${'abc'[at[2]]}$, 1’den büyük: sayı tabandan büyük.`], data: { kind: 'sirala', L } });
};

/** Logaritmalı eşitsizlik; flip: taban 1’den küçük. */
const bound = (rng, flip) => {
  const r = pick(rng, [2, 2, 3, 5]); const k = pick(rng, r === 2 ? [2, 3, 4] : r === 3 ? [1, 2] : [1]); const strict = rng() < 0.5; const s = pick(rng, [1, 1, -1]); const p = s > 0 ? int(rng, -7, 7) : int(rng, 3, 12); const N = r ** k; const inner = s > 0 ? lin(1, p) : `${p} - x`; const X = range(-40, 40).filter((x) => { const v = s * x + p; return v > 0 && (strict ? v < N : v <= N); }); const rel = flip ? (strict ? '>' : '\\ge') : strict ? '<' : '\\le'; const ask = pick(rng, ['say', 'toplam']); const of = (l) => (ask === 'say' ? l.length : total(l)); const src = `${log(flip ? `\\frac{1}{${r}}` : r)}(${inner})`; const edge = s > 0 ? N - p : p - N; const zero = s > 0 ? -p : p;
  return quiz(rng, { stem: `$${src} ${rel} ${flip ? -k : k}$ eşitsizliğini sağlayan ${ask === 'say' ? 'kaç farklı **tam sayı** vardır' : '**tam sayıların toplamı** kaçtır'}?`, right: of(X), valid: ask === 'say' ? (v) => v > 0 : undefined, wrong: [[of(strict ? [...X, edge] : X.filter((x) => x !== edge)), strict ? 'Eşitlik dahil değil.' : 'Eşitlik de dahil.'], [of([...X, zero]), 'İçi 0 yapan sayı alınmış; iç pozitif olmalı.'], [of([...X, zero, edge]), null], [of(X) + 3, null], [of(X) - 2, null]], first: `$${flip ? -k : k} = ${log(flip ? `\\frac{1}{${r}}` : r)} ${N}$ yaz.`, solution: [`${flip ? 'Taban 1’den küçük, yön **değişir**' : 'Taban 1’den büyük, yön aynı'}: $${inner} ${strict ? '<' : '\\le'} ${N}$.`, `İç pozitif: $${inner} > 0$. Kalan: ${X.length > 5 ? `${say(X[0])}, …, ${say(X.at(-1))}` : X.map((x) => say(x)).join(', ')}; ${ask === 'say' ? `${X.length} tane` : `toplam ${say(total(X))}`}.`], data: { src, rel, k: flip ? -k : k, ask } });
};
/** (log_a x)² − … = 0: t’ler toplanır, x’ler çarpılır. */
const hidden = (rng) => {
  const a = pick(rng, [2, 2, 3, 5, 10]); const [p, q] = until(rng, () => [int(rng, -3, 5), int(rng, -3, 5)], ([x, y]) => x < y && x * y !== 0 && x + y !== 0 && Math.abs(x + y) <= (a === 2 ? 7 : a === 3 ? 4 : 3) && Math.abs(y) <= (a > 3 ? 3 : 5)); const sum = p + q; const X = (t) => val(power(rat(a), t)); const L = log(a); const big = rng() < 0.35;
  return quiz(rng, { stem: `$(${L} x)^2 ${sum > 0 ? '-' : '+'} ${Math.abs(sum) === 1 ? '' : Math.abs(sum)}${L} x ${signed(p * q)} = 0$ denkleminin ${big ? '**büyük** kökü' : 'köklerinin **çarpımı**'} kaçtır?`, right: X(big ? q : sum), wrong: big ? [[q, `Bu $t$; $x = ${a}^t$’ye dönülmemiş.`], [X(p), 'Bu küçük kök.'], [X(sum), 'Bu, köklerin çarpımı.'], [a * q, 'Üs yerine çarpma yapılmış.'], [X(q + 1), null], [X(q - 1), null], [X(q + 2), null]] : [[sum, 'Bu, $t$’lerin toplamı; $x$’e dönülmemiş.'], [Math.abs(p * q) < 8 ? X(p * q) : null, 'Üsler çarpılmaz, **toplanır**.'], [p * q, 'Bu, $t$’lerin çarpımı.'], [X(-sum), 'Toplamın işareti ters alınmış.'], [X(sum + 1), null], [X(sum - 1), null], [X(sum + 2), null]], first: `$${L} x = t$ yaz.`, solution: [`$t^2 ${sum > 0 ? '-' : '+'} ${Math.abs(sum) === 1 ? '' : Math.abs(sum)}t ${signed(p * q)} = 0$: $t = ${p}$ ya da $t = ${q}$.`, big ? `Büyük kök $${a}^{${q}} = ${tex(X(q))}$.` : `Çarpınca üsler toplanır: $${a}^{${p} ${signed(q)}} = ${a}^{${sum}} = ${tex(X(sum))}$.`], data: { a, sum, prod: p * q, big } });
};
/** f(x) = log_a(x − b) + c verilir, f⁻¹(k) sorulur. */
const back = (rng) => {
  const a = pick(rng, [2, 2, 3, 5]); const [b, c, m] = until(rng, () => [int(rng, -6, 8), int(rng, -3, 4), int(rng, 1, a === 2 ? 5 : a === 3 ? 4 : 2)], ([u, v]) => u !== 0 && v !== 0); const k = c + m; const N = a ** m; const x = N + b; const inner = lin(1, -b); const src = `${log(a)}(${inner}) ${signed(c)}`;
  return quiz(rng, { stem: `$f(x) = ${src}$ olduğuna göre, $f^{-1}(${k})$ kaçtır?`, right: x, wrong: [[k > 0 && k < 7 ? a ** k + b : null, `$${signed(c).replace('+ ', '+')}$ karşıya geçirilmemiş.`], [N, `İç $${inner}$; $x$’e dönülmemiş.`], [N - b, 'İçteki sayı ters işaretle geçirilmiş.'], [a * m + b, 'Üs yerine çarpma yapılmış.'], [x + 1, null], [x - 1, null], [x + a, null], [x - a, null]], first: `$f(x) = ${k}$ yaz, $x$’i bul.`, solution: [`$${log(a)}(${inner}) = ${m}$.`, `$${inner} = ${a}^{${m}} = ${N}$, $x = ${x}$.`], data: { src, k } });
};
/** Üste çıkan logaritma: 9^{log_3 5}, 2^{3 + log_2 5}, 3^{log_9 25}. */
const tower = (rng) => {
  const a = pick(rng, [2, 2, 3, 5]); const n = until(rng, () => int(rng, 2, 9), (v) => v % a !== 0); const kind = pick(rng, ['taban', 'kat', 'topla', 'kok']); const m = kind === 'topla' ? int(rng, 1, a === 2 ? 3 : 2) : a === 2 ? pick(rng, [2, 3]) : 2; const L = `\\log_${a} ${n}`;
  const src = { taban: `${a ** m}^{${L}}`, kat: `${a}^{${m}${L}}`, topla: `${a}^{${m} + ${L}}`, kok: `${a}^{\\log_{${a * a}} ${n * n}}` }[kind]; const right = { taban: n ** m, kat: n ** m, topla: a ** m * n, kok: n }[kind];
  const wrong = { taban: [[n, `Taban ${a ** m}, logaritmanın tabanı ${a}; eşitlemeden silinmez.`], [n * m, 'Çarpan değil, **üs** olur.']], kat: [[n * m, 'Öndeki sayı içe **üs** olarak girer.'], [a ** m * n, 'Üste çarpma var, toplama değil.']], topla: [[a ** m + n, 'Üste toplama, aşağıda **çarpmadır**.'], [m + n, 'Taban hesaba katılmamış.'], [n ** m, null]], kok: [[n * n, `Tabanlar farklı: ${a} ile ${a * a}; eşitlemeden silinmez.`], [n ** 4, null]] }[kind];
  const how = { taban: `$${a ** m} = ${a}^{${m}}$: $${a}^{${m}${L}} = ${n}^{${m}}$.`, kat: `${m} içe üs olarak girer: $${a}^{\\log_${a} ${n}^{${m}}}$.`, topla: `Üsteki toplamı böl: $${a}^{${m}} \\cdot ${a}^{${L}}$.`, kok: `$\\log_{${a * a}} ${n * n} = ${L}$.` }[kind];
  return quiz(rng, { stem: `$${src}$ işleminin sonucu kaçtır?`, right, valid: (v) => v > 0, wrong: [...wrong, [right + a, null], [right + n, null], [right * a, null], [right + 1, null], [right + 2, null]], first: 'Tabanı logaritmanın tabanına eşitle; sonra ikisi birbirini siler.', solution: [how, `Sonuç $${right}$.`], data: { src } });
};

export default {
  id: 'logaritma',
  scenes: {
    zincir: { title: '1’den başla, çarpa çarpa git', initial: { a: 2, k: 0 } },
    elek: { title: 'Üç elekten geçen sayılar', initial: { p: 2, q: 9, ic: false, tb: false, bir: false } },
    cetvel: { title: 'Kayan cetvel', initial: { a: 2, b: 2 }, smooth: ['a', 'b'] },
    adimlar: { title: 'Aynı yol, başka adım boyu', initial: { e: 5, m: 1 } },
    cit: { title: 'Hangi iki kuvvetin arasında?', initial: { a: 2, n: 10 } },
    ayna: { title: 'Üstelin aynası', initial: { t: 2, i: 3 } },
    tugla: { title: 'Sayının asal tuğlaları', initial: { n: 12, b: 10, o: 0 } },
    alan: { title: 'Taban ile içi takas et', initial: { p: 2, q: 3, d: false } },
    esik: { title: 'Eğri çizginin neresinde?', initial: { t: 2, k: 2, y: '<' }, smooth: ['k'] },
    ikiz: { title: 'Üstte topla, altta çarp', initial: { a: 2, p: 1, q: 3 }, smooth: ['p', 'q'] },
    kayma: { title: 'Duvarı kaydır', initial: { t: 1, b: 0, c: 0 }, smooth: ['b', 'c'] },
    olcek: { title: 'Bir adım, on kat', initial: { t: 0, p: 4, q: 6 } },
    ucuca: { title: 'Uç uca sıçramalar', initial: { n: 4 } },
    dal: { title: 'Sahte kök nereden gelir?', initial: { k: 3, b: true } },
    tur: { title: 'Hedefe kaç turda?', initial: { k: 1, T: 3, n: 0, h: 0 }, smooth: ['n'] },
  },
  stops: [
    {
      id: 'kac-kez', short: 'Kaç kez?', title: 'Logaritma “kaç kez çarptım?” diye sorar',
      scene: 'zincir', setup: { a: 2, k: 0 },
      wonder: {
        say: '1’den başla, her adımda 2 ile çarp.',
        ask: 'Kaç adımda 32’ye varırsın?',
        options: ['5', '16', '30'], answer: 0,
        why: '2, 4, 8, 16, 32: beş çarpış. Bunun kısa yazımı $\\log_2 32 = 5$.',
      },
      mission: {
        say: 'Adım sayısını değiştir. Çizginin altında önce vardığın sayı, sonra kaç adım attığın yazıyor.',
        goals: [{ text: 'Taban 2 ile $\\dfrac{1}{8}$’e var.', done: (s) => s.a === 2 && s.k === -3 }, { text: 'Taban 4 ile **8**’e var.', done: (s) => s.a === 4 && s.k === 1.5 }],
        hints: ['1’den geri git: her adımda 2’ye bölünür.', '4’e bir adımda varılıyor, 16’ya iki. 8 ikisinin arasında.'],
        sample: { a: 4, k: 1.5 },
      },
      story: [
        { say: '$\\log_2 32$ şunu sorar: “2’yi kaç kez çarparsam 32 olur?” Beş kez.', set: { a: 2, k: 5 } },
        { say: '$2^5 = 32$ ile $\\log_2 32 = 5$ aynı bilgi. İlki sonucu, ikincisi **üssü** söylüyor.', set: {} },
        { say: 'Geri adım bölmektir: $\\dfrac{1}{8}$’e 3 geri adımda varılır. $\\log_2 \\dfrac{1}{8} = -3$.', set: { k: -3 } },
        { say: 'Hiç adım atmadıysan 1’desin: $\\log_a 1 = 0$. Tek adımda tabandasın: $\\log_a a = 1$.', set: { k: 0 } },
        { say: '4’ten 8’e yarım adım var, çünkü yarım adımın katı 2. $\\log_4 8 = \\dfrac{3}{2}$.', set: { a: 4, k: 1.5 } },
      ],
      rule: '$\\log_a b = c \\Leftrightarrow a^c = b$\n\n- $\\log_a 1 = 0$, $\\log_a a = 1$, $\\log_a a^n = n$\n- $a^{\\log_a b} = b$\n- $\\log b$: taban 10. $\\ln b$: taban $e$.',
      hook: { icon: '👣', cue: '$\\log_2 32$ neyi sorar?', line: 'Log, “kaç kez çarptım?” diye sorar.', means: 'Cevap her zaman bir **üs**. Tabanı o kuvvete kaldırınca içteki sayıya dönersin: $2^5 = 32$.' },
      check: (rng) => {
        const kind = pick(rng, ['deger', 'deger', 'ic-ice', 'taban']);
        if (kind === 'ic-ice') { const [p, q, k] = pick(rng, [[2, 3, 1], [2, 3, 2], [2, 2, 2], [2, 5, 1], [3, 2, 1], [2, 2, 1], [2, 10, 1], [3, 3, 1], [2, 2, 3], [5, 2, 1]]); const m = p ** k; const x = q ** m; return quiz(rng, { stem: `$${log(p)}(${log(q)} x) = ${k}$ olduğuna göre, $x$ kaçtır?`, right: x, valid: (v) => v > 0, wrong: [[m, 'Yalnız dıştaki logaritma açılmış.'], [q * m, 'Üs yerine çarpma yapılmış.'], [m ** q, 'Taban ile üs yer değiştirmiş.'], [q ** (m + 1), null], [2 * x, null], [x + q, null]], first: 'Dıştan içe aç: önce dıştaki logaritmanın sorusunu cevapla.', solution: [`$${log(q)} x = ${p}^{${k}} = ${m}$.`, `$x = ${q}^{${m}} = ${x}$.`], data: { eq: `${log(p)}(${log(q)} x)`, k, top: 1100 } }); }
        if (kind === 'taban') { const [x, k] = pick(rng, [[2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3], [6, 2], [5, 2], [7, 2], [10, 3], [4, 4], [6, 3], [9, 2]]); const N = x ** k; return quiz(rng, { stem: `$\\log_x ${N} = ${k}$ olduğuna göre, $x$ kaçtır?`, right: x, valid: (v) => v > 1, wrong: [[Number.isInteger(N / k) ? N / k : null, 'Logaritma bölme değildir.'], [N - k, null], [x + 1, null], [x * 2, null], [x + 3, null]], first: `$x^{${k}} = ${N}$ demek.`, solution: [`$x^{${k}} = ${N} = ${x}^{${k}}$.`, `Taban pozitif: $x = ${x}$.`], data: { eq: `\\log_x ${N}`, k, top: 40 } }); }
        const [r, n, m] = until(rng, () => [pick(rng, [2, 2, 3, 5]), pick(rng, [1, 2, 3, -1]), pick(rng, [-3, -2, -1, 0.5, 1, 2, 3, 4, 5])], ([a, b, c]) => b !== c && a ** Math.abs(c) < 250 && a ** Math.abs(b) < 30 && !(b === 1 && c === 1)); const base = tex(power(rat(r), n)); const num = m === 0.5 ? `\\sqrt{${r}}` : tex(power(rat(r), m)); const R = rat(2 * m, 2 * n); const V = (a, b) => (b ? val(rat(a, b)) : null);
        return quiz(rng, { stem: `$${log(base)} ${num}$ kaçtır?`, right: val(R), wrong: [[V(2 * n, 2 * m), 'Taban ile sayının üsleri ters bölünmüş.'], [V(-R.n, R.d), 'İşaret hatası.'], [V(2 * m * n, 2), 'Üsler bölünmeli; çarpılmış.'], [V(2 * (m - n), 2), 'Üsler bölünmeli; çıkarılmış.'], [V(R.n + R.d, R.d), null], [V(R.n + 2 * R.d, R.d), null], [V(R.n - R.d, R.d), null]], first: `İkisini de ${ek(r, 'in')} kuvveti olarak yaz.`, solution: [`${n === 1 ? '' : `$${base} = ${r}^{${n}}$, `}$${num} = ${r}^{${m === 0.5 ? '\\frac{1}{2}' : m}}$.`, n === 1 ? `Taban ${r}: cevap üssün kendisi, $${tex(val(R))}$.` : `$${n === -1 ? '-' : n}c = ${m === 0.5 ? '\\dfrac{1}{2}' : m}$, $c = ${tex(val(R))}$.`], data: { src: `${log(base)} ${num}` } });
      },
    },
    {
      id: 'kosul', short: 'Üç koşul', title: 'Her logaritma yazılmaz: üç elek',
      scene: 'elek', setup: { p: 2, q: 9, ic: false, tb: false, bir: false },
      wonder: {
        say: '$\\log_1 5$ sorusu: “1’i kaç kez çarparsam 5 olur?”',
        ask: 'Cevap kaç?',
        options: ['5', '1', 'Böyle bir sayı yok'], answer: 2,
        why: '1’i kaç kez çarparsan çarp 1 kalır. Bu yüzden taban 1 olamaz.',
      },
      mission: {
        say: '$\\log_{x-p}(q - x)$ hangi tam sayılar için yazılır? Elekleri aç, $p$ ve $q$’yu kaydır.',
        goals: [{ text: 'Üç elek açıkken **3 tam sayı** kalsın.', done: (s) => s.ic && s.tb && s.bir && alive(s).length === 3 }, { text: 'Üç elek açıkken **hiç** tam sayı kalmasın.', done: (s) => s.ic && s.tb && s.bir && !alive(s).length }],
        hints: ['Kalanlar $p + 2$’den $q - 1$’e kadar.', '$q$’yu $p$’ye yaklaştır.'],
        sample: { p: 4, q: 6, ic: true, tb: true, bir: true },
      },
      story: [
        { say: '$\\log_{x-2}(9 - x)$. Hangi $x$’ler için yazılır? Şimdilik hepsi duruyor.', set: { p: 2, q: 9, ic: false, tb: false, bir: false } },
        { say: 'İç pozitif olmalı: $9 - x > 0$. Pozitif bir tabanın hiçbir kuvveti 0 ya da eksi çıkmaz.', set: { ic: true } },
        { say: 'Taban pozitif olmalı: $x - 2 > 0$.', set: { tb: true } },
        { say: 'Taban 1 olmamalı: $x - 2 \\neq 1$, yani $x \\neq 3$. 1 hiç kımıldamaz.', set: { bir: true } },
        { say: 'Kalanlar 4, 5, 6, 7, 8. En çok unutulan elek üçüncüsü.', set: {} },
      ],
      rule: '$\\log_a b$ için üçü birden gerekir:\n\n1. $b > 0$\n2. $a > 0$\n3. $a \\neq 1$\n\nHer birini eşitsizlik olarak yaz, **kesişimini** al.',
      hook: { icon: '🚦', cue: '$\\log_a b$’nin üç koşulu?', line: 'İç pozitif, taban pozitif, taban 1 değil.', means: 'Üçü de “$a$’yı kaç kez çarparsam $b$ olur?” sorusundan gelir: pozitif taban hep pozitif sonuç verir, 1 ise hep 1’de kalır.' },
      check: (rng) => {
        const [p, q] = until(rng, () => [int(rng, -4, 6), int(rng, 0, 14)], ([a, b]) => a !== 0 && b - a >= 5 && b - a <= 10); const back = rng() < 0.4; const k = pick(rng, [1, 1, 2]); const base = back ? `${q} - x` : lin(1, -p); const inner = back ? lin(k, -k * p) : `${k * q} - ${coef(k, 'x')}`; const one = back ? q - 1 : p + 1; const X = range(p + 1, q - 1).filter((x) => x !== one); const ask = pick(rng, ['say', 'toplam']); const of = (L) => (ask === 'say' ? L.length : total(L));
        return quiz(rng, { stem: `$f(x) = \\log_{${base}}(${inner})$ fonksiyonunun tanım kümesinde${ask === 'say' ? ' kaç tane **tam sayı** vardır' : 'ki **tam sayıların toplamı** kaçtır'}?`, right: of(X), valid: ask === 'say' ? (v) => v > 0 : undefined, wrong: [[of([...X, one]), `Tabanı 1 yapan $x = ${one}$ atılmamış.`], [of(range(p, q).filter((x) => x !== one)), 'İçi ya da tabanı 0 yapan uçlar alınmış.'], [of(range(p, q)), 'Yalnız aralığa bakılmış; uçlar ve taban 1 atılmamış.'], [of(X.slice(1)), null], [of(X) + 2, null], [of(X) - 3, null]], first: 'Üç koşul: iç $> 0$, taban $> 0$, taban $\\neq 1$.', solution: [`$${base} > 0$ ve $${inner} > 0$: $${p} < x < ${q}$.`, `$${base} \\neq 1$: $x \\neq ${one}$. Kalan: ${X.map((x) => say(x)).join(', ')}${ask === 'say' ? ` (${X.length} tane)` : `; toplam ${say(total(X))}`}.`], data: { base, inner, ask } });
      },
    },
    {
      id: 'cetvel', short: 'Topla, çarp', title: 'Uzunluklar toplanır, sayılar çarpılır',
      scene: 'cetvel', setup: { a: 2, b: 2 },
      wonder: {
        say: 'Elinde iki uzunluk var: $\\log 2$ ve $\\log 3$. Uç uca ekledin.',
        ask: 'Toplam hangisi?',
        options: ['$\\log 5$', '$\\log 6$', '$\\log 2 \\cdot \\log 3$'], answer: 1,
        why: '$10^{\\log 2} \\cdot 10^{\\log 3} = 2 \\cdot 3$. Üsler toplanınca sayılar çarpılır.',
      },
      mission: {
        say: 'Bu cetvelde $n$ sayısı 1’den $\\log n$ uzakta. Alttaki cetveli kaydır, üsttekinden oku.',
        goals: [{ text: '$3 \\cdot 4$’ü yap: **12**’yi oku.', done: (s) => (s.a === 3 && s.b === 4) || (s.a === 4 && s.b === 3) }, { text: 'Mavi ile kırmızı **eşit**, okunan **25** olsun.', done: (s) => s.a === 5 && s.b === 5 }],
        hints: ['Alttaki cetvelin 1’ini 3’ün hizasına getir.', 'Aynı parçayı iki kez kullan.'],
        sample: { a: 5, b: 5 },
      },
      story: [
        { say: '1’den 2’ye ile 2’den 4’e aynı uzaklık: ikisi de “2 katı”. Cetvelde eşit yol, eşit **kat** demek.', set: { a: 2, b: 2 } },
        { say: 'Alttaki cetveli 3’ün hizasına kaydır: mavi parça $\\log 3$.', set: { a: 3, b: 1 } },
        { say: 'Altta 4’ü bul: kırmızı parça $\\log 4$. Üstte 12 okunuyor: $\\log 3 + \\log 4 = \\log 12$.', set: { b: 4 } },
        { say: 'Tersten oku: 12’den $\\log 4$ geri gel, 3’tesin. $\\log 12 - \\log 4 = \\log \\dfrac{12}{4}$.', set: {} },
        { say: 'Aynı parça iki kez: $\\log 5 + \\log 5 = \\log 25$. Demek ki $\\log 5^2 = 2\\log 5$.', set: { a: 5, b: 5 } },
      ],
      rule: '- $\\log_a (b \\cdot c) = \\log_a b + \\log_a c$\n- $\\log_a \\dfrac{b}{c} = \\log_a b - \\log_a c$\n- $\\log_a b^n = n \\cdot \\log_a b$\n\n$\\log(b + c)$ için kural **yok**.',
      hook: { icon: '📏', cue: '$\\log 3 + \\log 4$ ne eder?', line: 'Dışarıda topla, içeride çarp.', means: 'Logaritma bir **üs**; aynı tabanın üsleri toplanınca kuvvetleri çarpılır. $\\log(3 + 4)$ ise bambaşka: $\\log 7$.' },
      check: (rng) => {
        if (rng() < 0.55) { const [b, T] = pick(rng, READY); const N = T.reduce((p, [k, n]) => p * n ** k, 1); const right = Math.round(Math.log(N) / Math.log(b)); const plain = T.reduce((s, [k, n]) => s + k * n, 0); return quiz(rng, { stem: `$${sumTex(b, T)}$ işleminin sonucu kaçtır?`, right, valid: (v) => v >= 0, wrong: [[Math.round(N), 'Bu, içteki çarpım; logaritması alınmamış.'], [plain !== right && plain > 0 ? plain : null, 'Logaritmalar silinip sayılar toplanmış.'], [right + 1, null], [right + 2, null], [right - 1, null]], first: 'Tek logaritmada topla: toplama çarpma, çıkarma bölme olur.', solution: [`$${log(b)} ${Math.round(N)}$.`, `$${b}^{${right}} = ${b ** right}$, sonuç ${right}.`], data: { src: sumTex(b, T) } }); }
        const [u, v, i, j] = until(rng, () => [int(rng, 2, 9), int(rng, 2, 9), pick(rng, [1, 2, 2, 3]), pick(rng, [1, 1, 1, -1])], ([a, c, m, n]) => a !== c && a ** m * c < 1000 && (n > 0 || a ** m % c === 0) && a ** m * c ** n !== 1); const b = pick(rng, [2, 3, 5, 7, 10]); const src = sumTex(b, [[i, u], [j, v]]); const right = Math.round(u ** i * v ** j);
        return quiz(rng, { stem: `$${src} = ${log(b)} x$ olduğuna göre, $x$ kaçtır?`, right, valid: (x) => x > 0, wrong: [[u ** i + j * v, 'Dışarıdaki toplama içeride toplama olmaz.'], [i > 1 ? (j > 0 ? i * u * v : Number.isInteger((i * u) / v) ? (i * u) / v : null) : null, 'Öndeki kat sayı üs olur, çarpan değil.'], [i * u + j * v, null], [right + u, null], [right + v, null], [2 * right, null]], first: 'Kat sayıyı üsse taşı, sonra tek logaritmada topla.', solution: [`${i > 1 ? `$${i}${log(b)} ${u} = ${log(b)} ${u}^${i}$. ` : ''}$x = ${i > 1 ? `${u}^${i}` : u} ${j > 0 ? '\\cdot' : '\\div'} ${v}$.`, `$x = ${right}$.`], data: { src, b, x: true } });
      },
    },
    {
      id: 'taban-degis', short: 'Taban değiştir', title: 'Aynı yol, başka adım boyu',
      scene: 'adimlar', setup: { e: 5, m: 1 },
      wonder: {
        say: '1’den 64’e 2’lik adımlarla **6** adımda varılıyor.',
        ask: '8’lik adımlarla kaç adım sürer?',
        options: ['2', '3', '18'], answer: 0,
        why: '$8 = 2 \\cdot 2 \\cdot 2$: bir büyük adım, üç küçük adım eder. $6 \\div 3 = 2$.',
      },
      mission: {
        say: 'Yol aynı; adımın boyu taban. Küçük adımları büyük adımlara böl.',
        goals: [{ text: '$\\log_8 64 = 2$’yi göster.', done: (s) => s.m === 3 && s.e === 6 }, { text: 'Sonuç $\\dfrac{3}{2}$ olsun.', done: (s) => 2 * s.e === 3 * s.m }],
        hints: ['64’e 6 küçük adım; büyük adım 3 küçük adım.', 'Bir tam, bir de yarım adım.'],
        sample: { e: 3, m: 2 },
      },
      story: [
        { say: '64’e 2’lik adımlarla 6 adım: $\\log_2 64 = 6$.', set: { e: 6, m: 1 } },
        { say: '8’lik bir adım, üç tane 2’lik adım: $\\log_2 8 = 3$. 6 küçük adım, 2 büyük adım eder.', set: { m: 3 } },
        { say: 'Yani $\\log_8 64 = \\dfrac{\\log_2 64}{\\log_2 8} = \\dfrac{6}{3}$. Ölçü birimi 2 yerine 10 ya da $e$ olsa da bölüm değişmez.', set: {} },
        { say: '16’lık adımla bir tam, bir yarım adım: $\\log_{16} 64 = \\dfrac{6}{4} = \\dfrac{3}{2}$.', set: { m: 4 } },
        { say: 'Taban $\\dfrac{1}{2}$ ters yöne adım atar; 64’e varmak için 6 **geri** adım: $\\log_{\\frac{1}{2}} 64 = -6$.', set: { m: -1 } },
      ],
      rule: '- $\\log_a b = \\dfrac{\\log_c b}{\\log_c a}$ ($c$, istediğin taban)\n- $\\log_{a^n} b^m = \\dfrac{m}{n}\\log_a b$\n- $\\log_a b \\cdot \\log_b c = \\log_a c$ (zincir)\n- $\\log_a b = \\dfrac{1}{\\log_b a}$',
      hook: { icon: '👟', cue: '$\\log_8 64$’ü 2 tabanıyla nasıl bulursun?', line: 'Yolu, adımın boyuna böl.', means: '$\\log_2 64 = 6$ yolun uzunluğu, $\\log_2 8 = 3$ büyük adımın boyu. $6 \\div 3 = 2$ adım. Hangi birimle ölçersen ölç, bölüm aynı.' },
      check: (rng) => {
        return rng() < 0.5 ? letter(rng) : turn(rng);
      },
    },
    {
      id: 'arada', short: 'Arada kal', title: 'Tam çıkmıyorsa iki çit arasına al',
      scene: 'cit', setup: { a: 2, n: 10 },
      wonder: {
        say: 'Hesap makinesi yok ama $\\log_2 100$ lazım.',
        ask: 'Hangi iki tam sayının arasında?',
        options: ['6 ile 7', '9 ile 10', '49 ile 51'], answer: 0,
        why: '$2^6 = 64$, $2^7 = 128$. 100 ikisinin arasında; logaritması da 6 ile 7 arasında.',
      },
      mission: {
        say: 'Çitler tabanın kuvvetleri. Sayıyı kaydır, hangi aralıkta olduğuna bak.',
        goals: [{ text: 'Taban 2: tam kısmı 4 olan **en küçük** sayıyı bul.', done: (s) => s.a === 2 && s.n === 16 }, { text: 'Taban 3: tam kısmı 3 olan **en büyük** sayıyı bul.', done: (s) => s.a === 3 && s.n === 80 }],
        hints: ['4 numaralı çitin üstünde dur.', '4 numaralı çit 81’de; bir önceki sayı.'],
        sample: { a: 3, n: 80 },
      },
      story: [
        { say: 'Çitler 2’nin kuvvetleri: 1, 2, 4, 8, 16, … Her çitin numarası kendi logaritması.', set: { a: 2, n: 16 } },
        { say: '100, 64 ile 128 arasında: $6 < \\log_2 100 < 7$. Tam kısmı 6.', set: { n: 100 } },
        { say: 'Tam kısmı 6 olanlar 64’ten 127’ye kadar. 64 tam çitin üstünde: $\\log_2 64 = 6$.', set: { n: 64 } },
        { say: 'Taban 10’da çitler 10, 100, 1000. İki basamaklı her sayıda tam kısım 1.', set: { a: 10, n: 57 } },
        { say: 'Demek ki basamak sayısı, tam kısmın bir fazlası. $2^{20}$ için $20 \\cdot 0{,}301 = 6{,}02$: 7 basamaklı.', set: {} },
      ],
      rule: '$a > 1$ için: $a^k \\le n < a^{k+1} \\Leftrightarrow k \\le \\log_a n < k + 1$\n\n- Tam kısmı $k$ olan tam sayılar $a^k$’den $a^{k+1} - 1$’e kadar.\n- $n$’nin basamak sayısı: $\\log n$’nin tam kısmı artı 1.',
      hook: { icon: '🐑', cue: '$\\log_2 100$ yaklaşık kaç?', line: 'Sayıyı iki kuvvet çitinin arasına sok.', means: '$64 < 100 < 128$, yani $2^6 < 100 < 2^7$. Taban 1’den büyükse sıra bozulmaz: $6 < \\log_2 100 < 7$.' },
      check: (rng) => {
        return floors(rng, ['tam', 'kac', 'basamak']);
      },
    },
    {
      id: 'grafik', short: 'Grafik ve işaret', title: 'Üstelin aynası; 1’in hangi yanındasın?',
      scene: 'ayna', setup: { t: 2, i: 3 },
      wonder: {
        say: 'Hesap yapmadan bak: $\\log_{\\frac{1}{2}} 8$.',
        ask: 'İşareti ne?',
        options: ['Pozitif', 'Negatif', 'Tanımsız'], answer: 1,
        why: '$\\dfrac{1}{2}$ ile çarptıkça küçülürsün. 8’e varmak için **geri** gitmek gerek: $\\left(\\dfrac{1}{2}\\right)^{-3} = 8$.',
      },
      mission: {
        say: 'Mavi eğri $\\log_a x$, yeşil eğri $a^x$. Tabanı ve $x$’i değiştir.',
        goals: [{ text: 'Mavi nokta **(8, 3)** olsun.', done: (s) => SIDE[s.t] === 1 && SPOT[s.i] === 3 }, { text: '$x > 1$ iken logaritma **negatif** olsun.', done: (s) => SIDE[s.t] < 0 && SPOT[s.i] > 0 }],
        hints: ['$2^3 = 8$.', 'Taban 1’in öbür yanında olsun.'],
        sample: { t: 1, i: 5 },
      },
      story: [
        { say: '$2^3 = 8$ yeşil eğride (3, 8). Logaritma girdi ile çıktıyı takas eder: mavi eğride (8, 3).', set: { t: 2, i: 5 } },
        { say: '$2^x$ hep pozitifti; aynada bu $x > 0$ olur. Mavi eğri $y$ eksenine yaklaşır, değmez.', set: { i: 0 } },
        { say: 'Taban ne olursa olsun (1, 0)’dan geçer: $\\log_a 1 = 0$.', set: { i: 2 } },
        { say: 'Taban 2 iken: 1’den büyük sayının logaritması pozitif, 1’den küçüğünki negatif.', set: { i: 1 } },
        { say: 'Taban $\\dfrac{1}{2}$ olunca işaretler ters döner. Taban ile sayı 1’in **aynı yanındaysa** sonuç pozitif.', set: { t: 1, i: 4 } },
      ],
      rule: '- $a > 1$: $\\log_a x$ **artan**; $0 < a < 1$: **azalan**.\n- $(1, 0)$’dan geçer; $y$ ekseni düşey asimptot.\n- Taban ve sayı 1’in aynı yanında: $\\log_a x > 0$. Ayrı yanında: $\\log_a x < 0$.\n- $\\log_{\\frac{1}{a}} x = -\\log_a x$',
      hook: { icon: '🪞', cue: '$\\log_a b$’nin işaretini hesapsız nasıl bilirsin?', line: '1’in aynı yanında artı, ayrı yanında eksi.', means: 'Taban da sayı da 1’den büyükse ya da ikisi de küçükse sonuç pozitif. Biri büyük biri küçükse geri adım gerekir: negatif.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const plus = () => { const [b, n] = [pick(rng, B), int(rng, 2, 12)]; return rng() < 0.6 ? T(b, n) : T(G(b), F(n)); }; const minus = () => { const [b, n] = [pick(rng, B), int(rng, 2, 12)]; return rng() < 0.5 ? T(b, F(n)) : T(G(b), n); }; const neg = rng() < 0.6; const right = wrap((neg ? minus : plus)()); const others = until(rng, () => [...new Set(range(1, 4).map(() => wrap((neg ? plus : minus)())))], (l) => l.length === 4);
          return quiz(rng, { stem: `Aşağıdakilerden hangisi **${neg ? 'negatiftir' : 'pozitiftir'}**?`, right, wrong: others.map((o) => [o, neg ? 'Taban ve sayı 1’in aynı yanında: pozitif.' : 'Taban ve sayı 1’in ayrı yanında: negatif.']), first: 'Hesaplama; taban ve sayı 1’in hangi yanında, ona bak.', solution: [`${right}: taban ile sayı 1’in ${neg ? 'ayrı' : 'aynı'} yanında.`], data: { kind: 'isaret', neg } });
        }
        return order(rng);
      },
    },
  ],
  patterns: [
    {
      id: 'tanim-kumesi', title: 'Tabanda da x var: tanım kümesi', exam: 'AYT',
      see: '“$f(x) = \\log_{x-2}(-x^2 + 9x - 8)$; tanım kümesindeki tam sayıların toplamı”',
      move: 'Üç koşulu yaz: iç $> 0$, taban $> 0$, taban $\\neq 1$. Kesiştir.',
      trap: 'Tabanı 1 yapan sayıyı atmayı unutmak.',
      make: (rng) => {
        const [u, v, p] = until(rng, () => [int(rng, -3, 4), int(rng, 5, 12), int(rng, -2, 7)], ([a, b, c]) => b - Math.max(a, c) >= 4 && b - Math.max(a, c) <= 9 && a * b !== 0 && a + b !== 0 && c > a - 2); const inner = poly([-u * v, u + v, -1]); const base = lin(1, -p); const lo = Math.max(u, p); const X = range(lo + 1, v - 1).filter((x) => x !== p + 1); const ask = pick(rng, ['toplam', 'toplam', 'say']); const of = (L) => (ask === 'say' ? L.length : total(L));
        return quiz(rng, { stem: `$f(x) = \\log_{${base}}(${inner})$ fonksiyonunun tanım kümesinde${ask === 'say' ? ' kaç tane **tam sayı** vardır' : 'ki **tam sayıların toplamı** kaçtır'}?`, right: of(X), valid: ask === 'say' ? (x) => x > 0 : undefined, wrong: [[of(range(lo + 1, v - 1)), `Tabanı 1 yapan $x = ${p + 1}$ atılmamış.`], [p > u ? of(range(u + 1, v - 1).filter((x) => x !== p + 1)) : null, 'Taban $> 0$ koşulu yazılmamış.'], [of([...X, v]), 'İçi 0 yapan uç alınmış.'], [of(X.slice(1)), null], [of(X) + 3, null], [of(X) - 2, null]], first: 'Önce iç $> 0$: çarpanlara ayır.', solution: [`$${inner} > 0$: $${u} < x < ${v}$.`, p ? `$${base} > 0$: $x > ${p}$. $${base} \\neq 1$: $x \\neq ${p + 1}$.` : 'Taban: $x > 0$ ve $x \\neq 1$.', `${X.map((x) => say(x)).join(', ')}: ${ask === 'say' ? `${X.length} tane` : `toplam ${say(total(X))}`}.`], data: { base, inner, ask } });
      },
    },
    {
      id: 'log-denklem', title: 'Logaritmalı denklem', exam: 'AYT',
      see: '“$\\log_2(x - 1) + \\log_2(x + 1) = 3$ ise $x$ kaçtır?”',
      move: 'Tek logaritmada topla, üstele çevir, bulduğun kökü **yerine koyup dene**.',
      trap: 'İçi negatif yapan kökü de cevaba katmak.',
      make: (rng) => {
        const [a, k] = until(rng, () => [pick(rng, [2, 2, 3, 4, 5, 6]), int(rng, 1, 4)], ([b, x]) => b ** x >= 4 && b ** x <= 130); const N = a ** k; const D = range(1, Math.floor(Math.sqrt(N))).filter((x) => N % x === 0 && x * x < N && N / x - x <= 14);
        if (D.length && rng() < 0.65) { const d = pick(rng, D); const e = N / d; const p = until(rng, () => int(rng, -6, 6), (x) => x !== 0 && x !== d && x + e - d !== 0); const q = p + e - d; const x = d - p; const src = `${log(a)}(${lin(1, p)}) + ${log(a)}(${lin(1, q)})`; return quiz(rng, { stem: `$${src} = ${k}$ olduğuna göre, $x$ kaçtır?`, right: x, wrong: [[-e - p, 'Bu değer içleri negatif yapar; logaritma tanımsız.'], [x - e - p, 'İki kök toplanmış; biri geçersiz.'], [x + 1, null], [x + 2, null], [x - 1, null], [-x, null]], first: `$${log(a)}$ altında çarp: $(${lin(1, p)})(${lin(1, q)}) = ${a}^{${k}}$.`, solution: [`$(${lin(1, p)})(${lin(1, q)}) = ${N}$: $x = ${x}$ ya da $x = ${-e - p}$.`, `$x = ${-e - p}$ içleri negatif yapar, atılır. $x = ${x}$.`], data: { src, k } }); }
        const [q, m] = until(rng, () => [int(rng, -6, 6), int(rng, 1, 3)], ([g, h]) => g !== 0 && g !== h && N * h !== h - g); const x = m - q; const p = N * m - x; const src = `${log(a)}(${lin(1, p)}) - ${log(a)}(${lin(1, q)})`; return quiz(rng, { stem: `$${src} = ${k}$ olduğuna göre, $x$ kaçtır?`, right: x, wrong: [[N - p + q, 'Dışarıdaki çıkarma içeride çıkarma olmaz, **bölme** olur.'], [x + 1, null], [x - 1, null], [x + m + 1, null], [-x, null]], first: `Çıkarma, bölme olur: $\\dfrac{${lin(1, p)}}{${lin(1, q)}} = ${a}^{${k}}$.`, solution: [`$${lin(1, p)} = ${N}(${lin(1, q)})$.`, `$x = ${x}$; içler ${N * m} ve ${m}, ikisi de pozitif.`], data: { src, k } });
      },
    },
    {
      id: 'cinsinden', title: 'log 2 = a, log 3 = b türünden', exam: 'AYT',
      see: '“$\\log 2 = a$, $\\log 3 = b$; $\\log 15$’in $a$ ve $b$ türünden eşiti nedir?”',
      move: 'İçteki sayıyı 2, 3 ve 10’un kuvvetlerine ayır. $\\log 5 = \\log \\dfrac{10}{2} = 1 - a$.',
      trap: '$\\log 5$’i “verilmemiş” sanıp takılmak.',
      make: (rng) => {
        const [i, j, k, s] = until(rng, () => [int(rng, 0, 3), int(rng, 0, 2), int(rng, 0, 2), pick(rng, [0, 0, 1])], ([a, b, c, z]) => { const n = 2 ** a * 3 ** b * 5 ** c; return b && n > 5 && n < 500 && n % 10 !== 0 && (a || c) && (!z || n < 100); }); const n = 2 ** i * 3 ** j * 5 ** k / 10 ** s; const T = (a, b, c) => wrap(mixTex([[a, 'a'], [b, 'b'], [c, '']])); const right = T(i - k, j, k - s); const text = tex(n);
        return quiz(rng, { stem: `$\\log 2 = a$ ve $\\log 3 = b$ olduğuna göre, $\\log ${text}$ ifadesinin $a$ ve $b$ türünden eşiti hangisidir?`, right, wrong: [[k ? T(i, j, k - s) : null, '$\\log 5 = 1$ alınmış; doğrusu $1 - a$.'], [k ? T(i + k, j, k - s) : null, '$\\log 5 = 1 - a$; işaret hatası.'], [s ? T(i - k, j, k) : null, 'Virgülden gelen $-1$ unutulmuş.'], [T(j, i - k, k - s), '$a$ ile $b$ yer değiştirmiş.'], [T(i - k + 1, j, k - s), null], [T(i - k, j + 1, k - s), null], [T(i - k, j, k - s + 1), null], [T(i - k - 1, j, k - s), null]], first: `$${text} = ${[[2, i], [3, j], [5, k]].filter(([, e]) => e).map(([b, e]) => (e > 1 ? `${b}^${e}` : b)).join(' \\cdot ')}${s ? ' \\div 10' : ''}$.`, solution: [`${[[2, i, 'a'], [3, j, 'b'], [5, k, '(1 - a)']].filter(([, e]) => e).map(([b, e, v]) => `$\\log ${e > 1 ? `${b}^${e}` : b} = ${e > 1 ? `${e}${v}` : v.replace(/[()]/g, '')}$`).join(', ')}${s ? ', $\\log 10 = 1$ çıkar' : ''}.`, `Toplam ${right}.`], data: { n } });
      },
    },
    {
      id: 'zincir', title: 'Logaritma zinciri', exam: 'AYT',
      see: '“$\\log_2 3 \\cdot \\log_3 5 \\cdot \\log_5 8$ kaçtır?”',
      move: 'Her logaritmanın sayısı, sonrakinin tabanı: ortadakiler sadeleşir. İlk taban ile son sayı kalır.',
      trap: 'Çarpımı toplama kuralıyla karıştırıp içleri çarpmak.',
      make: (rng) => {
        const [r, i, j, mids, w] = until(rng, () => [pick(rng, [2, 2, 3]), int(rng, 1, 3), int(rng, 1, 5), shuffle(rng, [3, 5, 6, 7, 10, 11, 2]).slice(0, pick(rng, [1, 2, 2])), pick(rng, [1, 1, 2])], ([a, b, c, l]) => b !== c && a ** c < 130 && l.every((x) => x !== a && x % a !== 0)); const L = [r ** i, ...mids, r ** j]; const src = L.slice(1).map((x, at) => `${log(L[at])} ${at === 0 && w > 1 ? L[1] ** w : x}`).join(' \\cdot '); const R = rat(w * j, i);
        return quiz(rng, { stem: `$${src}$ çarpımı kaçtır?`, right: val(R), valid: (v) => v > 0, wrong: [[val(rat(i, w * j)), 'İlk taban ile son sayı ters bölünmüş.'], [w > 1 ? val(rat(j, i)) : null, `$${L[1] ** w} = ${L[1]}^${w}$; üs öne çıkar.`], [val(rat(w * j + i, i)), null], [val(rat(2 * w * j, i)), null], [val(rat(w * j, i + 1)), null], [val(rat(w * j + 2 * i, i)), null]], first: w > 1 ? `$${L[1] ** w} = ${L[1]}^${w}$ yaz; ${ek(w, 'i')} öne al.` : 'Ortadaki sayılar sadeleşir.', solution: [`$${w > 1 ? `${w} \\cdot ` : ''}\\log_{${L[0]}} ${L.at(-1)}$ kalır.`, `$${L[0]} = ${r}^${i}$, $${L.at(-1)} = ${r}^${j}$: sonuç $${tex(val(R))}$.`], data: { src } });
      },
    },
    {
      id: 'log-esitsizlik', title: 'Logaritmalı eşitsizlik', exam: 'AYT',
      see: '“$\\log_{\\frac{1}{2}}(x - 3) > -2$; kaç tam sayı $x$ vardır?”',
      move: 'Sağ yanı aynı tabanda logaritmaya çevir. Taban 1’den küçükse yön değişir. İç $> 0$ koşulunu ekle.',
      trap: 'İç $> 0$ koşulunu unutup sonsuz çözüm bulmak.',
      make: (rng) => {
        return bound(rng, true);
      },
    },
    {
      id: 'tam-kisim', title: 'Tam kısım: hangi iki kuvvet arası?', exam: 'AYT',
      see: '“$\\log_3 n$’nin tam kısmı 2 ise $n$ kaç farklı tam sayı olabilir?”',
      move: 'Tabanın kuvvetlerini diz; sayı hangi ikisinin arasındaysa küçük üs tam kısımdır.',
      trap: 'Alt uçtaki kuvveti saymamak ya da üst uçtakini saymak.',
      make: (rng) => floors(rng, ['tam', 'kac', 'kac']),
    },
    {
      id: 'basamak-sayisi', title: 'Kaç basamaklı?', exam: 'AYT',
      see: '“$\\log 2 \\approx 0{,}301$ ise $2^{30}$ kaç basamaklıdır?”',
      move: 'Logaritmasını al, üssü öne indir, tam kısma 1 ekle.',
      trap: 'Tam kısmı yuvarlamak ya da 1 eklemeyi unutmak.',
      make: (rng) => floors(rng, ['basamak']),
    },
    {
      id: 'ters-taban', title: 'Taban ile iç yer değiştirmiş', exam: 'AYT',
      see: '“$\\log_a b = \\dfrac{5}{2}$ ise $\\log_{ab} b$ kaçtır?”',
      move: 'Her şeyi $a$ tabanında yaz; taban ile iç yer değiştiriyorsa kesri ters çevir.',
      trap: 'Pay ile paydayı ters yazmak.',
      make: (rng) => turn(rng),
    },
    {
      id: 'tek-harf', title: 'Hepsini tek harfe indir', exam: 'AYT',
      see: '“$\\log_2 x + \\log_8 x = 12$ ise $\\log_{16} x$ kaçtır?”',
      move: '$\\log_2 x = t$ de; tabandaki üs paydaya iner.',
      trap: 'Tabandaki üssü öne çarpan yazmak.',
      make: (rng) => letter(rng),
    },
    {
      id: 'siralama', title: 'Logaritmaları sırala', exam: 'AYT',
      see: '“$a = \\log_5 6$, $b = \\log_5 \\dfrac{1}{7}$, $c = \\log_5 2$; sıralama?”',
      move: 'Her birini 0 ve 1 ile karşılaştır.',
      trap: 'Hesap yapmaya kalkmak; yalnız yerleri gerekli.',
      make: (rng) => order(rng),
    },
    {
      id: 'esitsizlik-artan', title: 'Eşitsizlik: taban 1’den büyük', exam: 'AYT',
      see: '“$\\log_2(x - 3) < 3$; kaç tam sayı $x$ vardır?”',
      move: 'Sağ yanı kuvvete çevir, yönü **koru**, iç $> 0$ koşulunu ekle.',
      trap: 'İç $> 0$ koşulunu unutmak.',
      make: (rng) => bound(rng, false),
    },
    {
      id: 'gizli-log', title: 'Gizli ikinci derece', exam: 'AYT',
      see: '“$(\\log_3 x)^2 - 4\\log_3 x + 3 = 0$ denkleminin köklerinin çarpımı”',
      move: '$\\log_3 x = t$ yaz. Köklerin çarpımı için $t$’lerin **toplamını** üs yap.',
      trap: '$t$’yi cevap sanmak.',
      make: (rng) => hidden(rng),
    },
    {
      id: 'ters-deger', title: 'Logaritmanın tersi', exam: 'AYT',
      see: '“$f(x) = \\log_2(x - 3) + 1$ ise $f^{-1}(4)$ kaçtır?”',
      move: '$f(x) = 4$ yaz, $x$’i bul; ters kuralı çıkarmana gerek yok.',
      trap: 'Sondaki sayıyı karşıya geçirmeden kuvvete çevirmek.',
      make: (rng) => back(rng),
    },
    {
      id: 'ustu-log', title: 'Üste çıkan logaritma', exam: 'AYT',
      see: '“$9^{\\log_3 5}$ kaçtır?”',
      move: 'Tabanı logaritmanın tabanına eşitle; sonra ikisi birbirini siler.',
      trap: 'Tabanlar farklıyken silmek.',
      make: (rng) => tower(rng),
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0185', stop: 'kac-kez', first: 'Dıştan içe: $\\log_2(\\log_3 n) = k$ ise $\\log_3 n = 2^k$.', steps: ['$k = 1$: $\\log_3 n = 2$, $n = 9$.', '$k = 2$: $\\log_3 n = 4$, $n = 81$. $k = 3$ olursa $3^8$, 100’ü geçer.', '$9 + 81 = 90$.'] },
    { code: 'AYT_Sayisal-0194', stop: 'kac-kez', first: 'Logaritma üs demek: $\\log_a x = k$ ise $x = a^k$, $y = a^{k+1}$, $x + y = a^{k+2}$.', steps: ['$a^k + a^{k+1} = a^{k+2}$; $a^k$’ye böl: $1 + a = a^2$.', '$2a + 1 = a + (1 + a) = a + a^2 = a(1 + a) = a^3$.', '$\\log_a(2a + 1) = 3$.'] },
    { code: 'AYT_Sayisal-0191', stop: 'kosul', first: 'Üç koşul: iç $> 0$, taban $> 0$, taban $\\neq 1$.', steps: ['$-x^2 + 14x - 24 > 0$: $(x - 2)(x - 12) < 0$, $2 < x < 12$.', '$x - 5 > 0$ ve $x - 5 \\neq 1$: $x > 5$, $x \\neq 6$.', '7, 8, 9, 10, 11: toplam 45.'] },
    { code: 'AYT_Sayisal-0178', stop: 'cetvel', first: 'Cetvelde uzaklık $\\log n$. Alttaki cetvel ne kadar sağa kaymış?', steps: ['42 ile 28 aynı hizada: kayma $\\log 42 - \\log 28 = \\log \\dfrac{3}{2}$.', '33 ile $x$ de aynı kayma kadar ayrı: $\\log 33 - \\log x = \\log \\dfrac{3}{2}$.', '$x = 33 \\cdot \\dfrac{2}{3} = 22$.'] },
    { code: 'AYT_Sayisal-0180', stop: 'cetvel', first: 'Kural çarpım içindir: $\\ln(ab) = \\ln a + \\ln b$. Toplam için kural yok.', steps: ['İlk dört adım doğru; 6 yerine $2 + 4$ yazmak serbest.', 'V. adımda $\\ln(2 + 4)$ yerine $\\ln 2 + \\ln 4$ yazılmış; oysa $\\ln 2 + \\ln 4 = \\ln 8$.', 'Hata V. adımda.'] },
    { code: 'AYT_Sayisal-0179', stop: 'taban-degis', first: 'Hepsini $\\log_2 x = t$ ile yaz.', steps: ['$\\log_4 x = \\dfrac{t}{2}$, $\\log_8 \\dfrac{1}{x} = -\\dfrac{t}{3}$.', 'Ortalama $\\dfrac{1}{2}$, toplam 1: $\\dfrac{t}{2} - \\dfrac{t}{3} = \\dfrac{t}{6} = 1$, $t = 6$.', '$\\log_{16} x = \\dfrac{6}{4} = \\dfrac{3}{2}$.'] },
    { code: 'AYT_Sayisal-0198', stop: 'taban-degis', first: 'Taban ne olursa olsun logaritmaların **oranı** aynı. Üç sayıyı ortak bir tabanla yaz.', steps: ['$400 = 20^2$, $8000 = 20^3$, $3\\,200\\,000 = 20^5$.', 'Yükseklikler 2, 3, 5 ile orantılı. Ortadaki 3 birim 6 cm, bir birim 2 cm.', 'Ötekiler 4 cm ve 10 cm: toplam 14.'] },
    { code: 'AYT_Sayisal-0182', stop: 'arada', first: '$2^k \\le n < 2^{k+1}$ ise $\\log_2 n$’nin tam kısmı $k$.', steps: ['$n = 1$: 0. Tam kısmı 1 olan 2 sayı, 2 olan 4, 3 olan 8, 4 olan 16 sayı var. $n = 32$: 5.', '$1 \\cdot 2 + 2 \\cdot 4 + 3 \\cdot 8 + 4 \\cdot 16 + 5 = 103$.'] },
    { code: 'AYT_Sayisal-0189', stop: 'arada', first: '4, 5, 6 aralıkta olmalı; 3 ve 7 olmamalı.', steps: ['$3 < \\log_5 a \\le 4$: $125 < a \\le 625$.', '$6 \\le \\log_2 a < 7$: $64 \\le a < 128$.', 'Ortak olanlar 126 ve 127: toplam 253.'] },
    { code: 'AYT_Sayisal-0186', stop: 'grafik', first: 'Taban ve sayı 1’in ayrı yanındaysa logaritma negatif.', steps: ['$\\log_a 2 < 0$ ve $2 > 1$: $0 < a < 1$. $\\log_2 b > 0$: $b > 1$.', 'I: $a + b > 1$, doğru. II: $b > 1 > a$, doğru.', 'III: $a = 0{,}1$, $b = 2$ için $a \\cdot b = 0{,}2$; her zaman değil. Cevap I ve II.'] },
    { code: 'AYT_Sayisal-0192', stop: 'grafik', first: '$x = 4$’te $\\log_2 4 = 2$ ve $\\log_{\\frac{1}{4}} 4 = -1$: $|AB| = 3$.', steps: ['$ABC$’nin alanı 6, tabanı 3: yükseklik 4. $C$ ve $D$, $x = 8$’de.', '$\\log_2 8 = 3$, $\\log_{\\frac{1}{4}} 8 = -\\dfrac{3}{2}$: $|CD| = \\dfrac{9}{2}$.', '$ACD$: $\\dfrac{1}{2} \\cdot \\dfrac{9}{2} \\cdot 4 = 9$.'] },
    { code: 'AYT_Sayisal-0181', first: '$\\dfrac{\\ln 64}{\\ln x} = \\log_x 64$ ve $x$, 64’ün böleni.', steps: ['$x$: 2, 4, 8, 16, 32, 64; yani $x = 2^k$.', '$\\log_x 64 = \\dfrac{6}{k}$; tam sayı **olmayanlar** $k = 4$ ve $k = 5$.', '$16 + 32 = 48$.'] },
    { code: 'AYT_Sayisal-0184', first: 'Çubuğun boyu iki hesapta da aynı: $4\\log_5 x = 10\\log_5 \\dfrac{x^2}{25}$.', steps: ['$\\log_5 x = t$ de: $\\log_5 \\dfrac{x^2}{25} = 2t - 2$.', '$4t = 20t - 20$, $t = \\dfrac{5}{4}$.', 'Çubuk $4t = 5$ birim.'] },
    { code: 'AYT_Sayisal-0187', first: '0,5’i eldeki iki sayıdan kur: $\\dfrac{9{,}6}{0{,}3} = 32 = 2^5$.', steps: ['$5\\ln 2 = \\ln 9{,}6 - \\ln 0{,}3 \\approx 2{,}26 + 1{,}20 = 3{,}46$.', '$\\ln 2 \\approx 0{,}692$.', '$\\ln 0{,}5 = -\\ln 2$; ekranda $-0{,}69$ görünür.'] },
    { code: 'AYT_Sayisal-0188', first: 'Karede $x = y$ ve alan $x^2$: $\\ln x^2 = 2\\ln x$.', steps: ['$\\ln x = t$ de: $2t = t^2 + 1$.', '$(t - 1)^2 = 0$, $t = 1$, $x = e$.', 'Çevre $4e$.'] },
    { code: 'AYT_Sayisal-0193', first: 'Sağı 4 tabanına çevir: $\\log_2 3 = \\log_4 9$.', steps: ['Solu topla: $\\dfrac{(x+5)(x+4)}{x+3} = 9$.', '$x^2 + 9x + 20 = 9x + 27$, $x^2 = 7$.', '$x$ pozitif: $x = \\sqrt{7}$.'] },
    { code: 'AYT_Sayisal-0195', first: 'Logaritmaları tek yanda topla: $\\ln \\dfrac{a!}{b!} = \\ln(2^3 \\cdot 3^2 \\cdot 7)$.', steps: ['$\\dfrac{a!}{b!} = 504$.', '$504 = 9 \\cdot 8 \\cdot 7$: $a = 9$, $b = 6$. ($a = 504$, $b = 503$ ardışık olurdu.)', '$a + b = 15$.'] },
    { code: 'AYT_Sayisal-0196', first: '$\\log_{\\frac{1}{2}} a = -\\log_2 a$: $B$, $A$’nın elemanlarının ters işaretlileri.', steps: ['3 ortak eleman, yani tek sayıda: biri 0, ikisi $t$ ve $-t$. Sayılar $1$, $m$, $\\dfrac{1}{m}$ ve $d$.', 'Çarpım: $d = \\dfrac{7}{5}$. Toplam: $m + \\dfrac{1}{m} = \\dfrac{38}{5} - 1 - \\dfrac{7}{5} = \\dfrac{26}{5}$, $m = 5$.', 'Kareler: $1 + 25 + \\dfrac{1}{25} + \\dfrac{49}{25} = 28$.'] },
    { code: 'AYT_Sayisal-0197', first: 'Paydayı karşıya al: $\\log(10!) - \\log M = 2\\log(6!)$.', steps: ['$\\dfrac{10!}{M} = (6!)^2$.', '$M = \\dfrac{10!}{6! \\cdot 6!} = \\dfrac{10 \\cdot 9 \\cdot 8 \\cdot 7}{720} = 7$.'] },
  ],
};
