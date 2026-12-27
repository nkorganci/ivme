import { gcd, int, pick, quiz, rat, shuffle, signed, tex, until } from '../make.js';
import { rest } from './trigonometri-acilar.js';
import { exactTex } from './trigonometrik-fonksiyonlar.js';

const wrap = (t) => `$${t}$`;
/** Rampa sahnesindeki eğimler. */
export const SLOPE = [[1, 4], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [4, 1]].map(([n, d]) => rat(n, d));
const mul = (a, b) => rat(a.n * b.n, a.d * b.d);
const add = (a, b, s = 1) => rat(a.n * b.d + s * b.n * a.d, a.d * b.d);
/** tan(a ± b) kesrinin payı ve paydası. */
export const mix = ({ i, j, fark }) => { const [m, n] = [SLOPE[i], SLOPE[j]]; const top = add(m, n, fark ? -1 : 1); return [rat(Math.abs(top.n), top.d), add(rat(1), mul(m, n), fark ? 1 : -1)]; };
const over = (a, b) => rat(a.n * b.d, a.d * b.n);
/** Yarım açı sahnesinin dik üçgenleri: [komşu, karşı, hipotenüs]. */
export const HALF = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [15, 8, 17]];
/** Gölge sahnesinin a cos x + b sin x ifadeleri; r, en büyük değer. */
export const STICK = [
  { a: 3, b: 4, r: 5, rTex: '5', rSay: '5', f: (t) => `3\\cos ${t} + 4\\sin ${t}` },
  { a: 5, b: 12, r: 13, rTex: '13', rSay: '13', f: (t) => `5\\cos ${t} + 12\\sin ${t}` },
  { a: 1, b: 1, r: Math.SQRT2, rTex: '\\sqrt{2}', rSay: '√2', f: (t) => `\\cos ${t} + \\sin ${t}` },
  { a: Math.sqrt(3), b: 1, r: 2, rTex: '2', rSay: '2', f: (t) => `\\sqrt{3}\\cos ${t} + \\sin ${t}` },
];

const TRIPLES = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];
/** Dik üçgenin (karşı, komşu, hipotenüs) oranları. */
const R = ([o, a, h]) => ({ sin: rat(o, h), cos: rat(a, h), tan: rat(o, a) });
const TWO = (rng) => until(rng, () => [pick(rng, TRIPLES), pick(rng, TRIPLES)], ([p, q]) => p[2] !== q[2]);
const given = (rng, S, name) => { const f = pick(rng, ['sin', 'cos', 'tan']); return [`\\${f} ${name} = ${tex(S[f])}`, [f, S[f].n / S[f].d]]; };
/** Bölge aralıkları. */
const SPAN = ['', '0 < x < \\dfrac{\\pi}{2}', '\\dfrac{\\pi}{2} < x < \\pi', '\\pi < x < \\dfrac{3\\pi}{2}', '\\dfrac{3\\pi}{2} < x < 2\\pi'];
const neg = (v) => rat(-v.n, v.d);
const par = (v) => (v.n < 0 ? `\\left(${tex(v)}\\right)` : tex(v));
/** (√6 ± √2)/4 ailesi: [işaret, ara işaret] ya da tan için [a, b]: a + b√3. */
const SPECIAL = {
  sin: { 15: '\\dfrac{\\sqrt{6} - \\sqrt{2}}{4}', 75: '\\dfrac{\\sqrt{6} + \\sqrt{2}}{4}', 105: '\\dfrac{\\sqrt{6} + \\sqrt{2}}{4}', 165: '\\dfrac{\\sqrt{6} - \\sqrt{2}}{4}' },
  cos: { 15: '\\dfrac{\\sqrt{6} + \\sqrt{2}}{4}', 75: '\\dfrac{\\sqrt{6} - \\sqrt{2}}{4}', 105: '\\dfrac{\\sqrt{2} - \\sqrt{6}}{4}', 165: '-\\dfrac{\\sqrt{6} + \\sqrt{2}}{4}' },
  tan: { 15: '2 - \\sqrt{3}', 75: '2 + \\sqrt{3}', 105: '-2 - \\sqrt{3}', 165: '\\sqrt{3} - 2' },
};
const SPLIT = { 15: [45, 30, -1], 75: [45, 30, 1], 105: [60, 45, 1], 165: [120, 45, 1] };
const expand = (f, a, b, s) => { const v = (g, x) => { const t = exactTex(g, x); return t.startsWith('-') ? `\\left(${t}\\right)` : t; }; return f === 'sin' ? `${v('sin', a)} \\cdot ${v('cos', b)} ${s > 0 ? '+' : '-'} ${v('cos', a)} \\cdot ${v('sin', b)}` : f === 'cos' ? `${v('cos', a)} \\cdot ${v('cos', b)} ${s > 0 ? '-' : '+'} ${v('sin', a)} \\cdot ${v('sin', b)}` : `\\dfrac{${exactTex('tan', a)} ${s > 0 ? '+' : '-'} ${exactTex('tan', b)}}{1 ${s > 0 ? '-' : '+'} ${v('tan', a)} \\cdot ${v('tan', b)}}`; };

/** Kısalan ifadeler: [ifade, karşılığı, tuzaklar, ilk hamle, çözüm]. A = n katlı açı, D = onun iki katı. */
const SHORT = (n) => {
  const w = (k) => (k === 1 ? ' x' : ` ${k}x`); const [A, D, T, Q] = [w(n), w(2 * n), w(3 * n), w(4 * n)]; const S = (f, x) => `\\${f}${x}`; const [s, c, s2, c2] = [S('sin', A), S('cos', A), S('sin', D), S('cos', D)];
  const less = `$1 - ${c2} = 2\\sin^2${A}$`; const more = `$1 + ${c2} = 2\\cos^2${A}$`; const dbl = `$${s2} = 2${s}${c}$`;
  return [
    [`\\dfrac{1 - ${c2}}{${s2}}`, `\\tan${A}`, [[`\\cot${A}`, 'Pay ile payda yer değişmiş.'], [`\\tan${D}`, 'Açı yarıya iner.']], less, [`${less}, ${dbl}.`, `$${s}$ sadeleşir: $\\dfrac{${s}}{${c}} = \\tan${A}$.`]],
    [`\\dfrac{${s2}}{1 - ${c2}}`, `\\cot${A}`, [[`\\tan${A}`, 'Pay ile payda yer değişmiş.'], [`\\cot${D}`, 'Açı yarıya iner.']], less, [`${less}, ${dbl}.`, `$${s}$ sadeleşir: $\\dfrac{${c}}{${s}} = \\cot${A}$.`]],
    [`\\dfrac{${s2}}{1 + ${c2}}`, `\\tan${A}`, [[`\\cot${A}`, 'Pay ile payda yer değişmiş.'], [`\\tan${D}`, 'Açı yarıya iner.']], more, [`${more}, ${dbl}.`, `$${c}$ sadeleşir: $\\tan${A}$.`]],
    [`\\dfrac{1 - ${c2}}{1 + ${c2}}`, `\\tan^2${A}`, [[`\\tan${A}`, 'Kareler kalır.'], [`\\cot^2${A}`, 'Pay ile payda yer değişmiş.']], `${less}, ${more}.`, [`$\\dfrac{2\\sin^2${A}}{2\\cos^2${A}} = \\tan^2${A}$.`]],
    [`(${s} + ${c})^2 - 1`, s2, [[c2, 'Ortadaki terim $2\\sin\\cos$.'], [`2${s2}`, '$2\\sin\\cos$ zaten $\\sin 2a$ eder.']], '$\\sin^2 + \\cos^2 = 1$ kareyi açınca çıkar.', [`Açılım: $1 + 2${s}${c} - 1$.`, `${dbl}.`]],
    [`\\cos^4${A} - \\sin^4${A}`, c2, [[`\\cos${Q}`, 'Üs açıya geçmez.'], ['1', 'İki kare farkının öteki çarpanı 1.']], 'İki kare farkı.', [`$(\\cos^2${A} + \\sin^2${A})(\\cos^2${A} - \\sin^2${A})$.`, `İlk çarpan 1, ikincisi $${c2}$.`]],
    [`\\dfrac{${c2}}{${c} - ${s}}`, `${s} + ${c}`, [[`${c} - ${s}`, 'Sadeleşen çarpan bu; öteki kalır.'], [`2${c}`, null]], `$${c2} = \\cos^2${A} - \\sin^2${A}$: iki kare farkı.`, [`$\\dfrac{(${c} - ${s})(${c} + ${s})}{${c} - ${s}} = ${s} + ${c}$.`]],
    [`\\dfrac{1 + ${s2}}{${s} + ${c}}`, `${s} + ${c}`, [[`${c} - ${s}`, 'Pay bir tam kare; işareti artı.'], ['1', null]], `$1 + ${s2} = (${s} + ${c})^2$.`, [`$\\dfrac{(${s} + ${c})^2}{${s} + ${c}} = ${s} + ${c}$.`]],
    [`\\cot${A} - \\tan${A}`, `2\\cot${D}`, [[`\\cot${D}`, 'Payda $\\sin\\cos$, $\\sin 2a$’nın yarısı.'], [`2\\tan${D}`, 'Pay $\\cos 2a$, payda $\\sin 2a$.']], 'Payda eşitle.', [`$\\dfrac{\\cos^2${A} - \\sin^2${A}}{${s}${c}} = \\dfrac{${c2}}{\\frac{1}{2}${s2}}$.`, `$2\\cot${D}$.`]],
    [`\\dfrac{\\sin${T}}{${s}} - \\dfrac{\\cos${T}}{${c}}`, '2', [[`2${c2}`, null], ['1', 'Payda $\\sin\\cos$, $\\sin 2a$’nın yarısı.']], 'Payda eşitle; üstte $\\sin(a - b)$ açılımı çıkar.', [`Pay: $\\sin${T}${c} - \\cos${T}${s} = ${s2}$.`, `$\\dfrac{${s2}}{${s}${c}} = 2$.`]],
    [`\\dfrac{${s2} \\cdot ${c}}{1 + ${c2}}`, s, [[c, 'Sadeleşen kosinüs; sinüs kalır.'], [`\\tan${A}`, 'Paydaki öteki $\\cos$’u da sadeleştir.']], more, [`$\\dfrac{2${s}\\cos^2${A}}{2\\cos^2${A}} = ${s}$.`]],
    [`\\dfrac{\\sin${Q}}{${s2}}`, `2${c2}`, [[`2${c}`, 'İç açı yarıya iner: açıya dikkat.'], ['2', 'Sinüste açılar sadeleşmez.']], `$\\sin${Q} = 2${s2}${c2}$.`, [`$${s2}$ sadeleşir: $2${c2}$.`]],
    [`\\dfrac{2\\tan${A}}{1 + \\tan^2${A}}`, s2, [[`\\tan${D}`, 'Paydada eksi olsaydı $\\tan 2a$ olurdu.'], [c2, null]], `$1 + \\tan^2${A} = \\dfrac{1}{\\cos^2${A}}$.`, [`$2\\tan${A}\\cos^2${A} = 2${s}${c} = ${s2}$.`]],
    [`\\dfrac{1 - \\tan^2${A}}{1 + \\tan^2${A}}`, c2, [['1', null], [`\\cot${D}`, 'Paydayı da kosinüse çevir.']], `Payı ve paydayı $\\cos^2${A}$ ile çarp.`, [`$\\dfrac{\\cos^2${A} - \\sin^2${A}}{\\cos^2${A} + \\sin^2${A}} = ${c2}$.`]],
  ].map(([src, right, traps, first, solution]) => ({ src, right, traps, first: first.startsWith('$') && !first.endsWith('.') ? `${first}.` : first, solution, pool: [`\\tan${A}`, `\\cot${A}`, s, c, s2, c2, `\\tan${D}`, `\\cot${D}`, `2${s}`, `2${c}`] }));
};

export default {
  id: 'toplam-fark-iki-kat',
  scenes: {
    yigin: { title: 'Üst üste iki üçgen', initial: { a: 45, b: 30, adim: 4 }, smooth: ['a', 'b'] },
    cift: { title: 'Birlikte dönen iki nokta', initial: { d: 60, t: 30 }, smooth: ['d', 't'] },
    rampa: { title: 'Rampa üstüne rampa', initial: { i: 2, j: 2, fark: false } },
    ikizkenar: { title: 'Aynı alan, iki hesap', initial: { a: 35 }, smooth: ['a'] },
    ucyol: { title: 'Üç yol, aynı durak', initial: { a: 25, k: 'fark' }, smooth: ['a'] },
    pano: { title: 'Panoyu en geniş nereden görürsün?', initial: { d: 16, alt: 4, boy: 12 }, smooth: ['d', 'alt', 'boy'] },
    yarim: { title: 'Tabanı uzat, açı yarılansın', initial: { i: 0, u: 0 }, smooth: ['u'] },
    kareler: { title: 'Kare içinde eğik kare', initial: { a: 30, u: 0 }, smooth: ['a', 'u'] },
    golge: { title: 'Dönen doğruya düşen gölge', initial: { i: 0, x: 20, c: 0 }, smooth: ['x'] },
  },
  stops: [
    {
      id: 'toplam', short: 'sin(a + b)', title: 'Açılar toplanır, sinüsler toplanmaz',
      scene: 'yigin', setup: { a: 45, b: 30, adim: 4 },
      wonder: {
        say: '$\\sin 45^\\circ \\approx 0{,}71$ ve $\\sin 30^\\circ = 0{,}5$. Toplamları $1{,}21$.',
        ask: '$\\sin 75^\\circ$ bu toplama eşit olabilir mi?',
        options: ['Evet, açılar toplanınca sinüsler de toplanır', 'Hayır, sinüs 1’i geçemez', 'Ancak hesap makinesiyle anlaşılır'], answer: 1,
        why: 'Sinüs, uzunluğu 1 olan kolun ucunun yüksekliğidir; kolun kendisinden uzun olamaz.',
      },
      mission: {
        say: 'Lacivert kol 1 birim, açısı $a + b$. Ucunun yüksekliği iki parçadan oluşuyor: kırmızı ve mor.',
        goals: [{ text: '$\\sin(a + b) = 1$ olsun.', done: (s) => s.a + s.b === 90 }, { text: 'Kırmızı ile mor parça **eşit** olsun.', done: (s) => s.a === s.b }],
        hints: ['Kol dimdik dursun.', 'Kırmızı $\\sin a\\cos b$, mor $\\cos a\\sin b$. Hangi açılar bunları eşitler?'],
        sample: { a: 35, b: 35 },
      },
      story: [
        { say: '1 birimlik kol yerden $a + b$ kadar kalkık. Aranan, ucunun yüksekliği: $\\sin(a + b)$.', set: { a: 45, b: 30, adim: 1 } },
        { say: 'Uçtan, $a$ açılı doğruya dikme in. Üstteki dik üçgende doğru boyunca $\\cos b$, dikme $\\sin b$.', set: { adim: 2 } },
        { say: '$\\cos b$ uzunluğundaki parça $a$ kadar eğik: yüksekliği $\\sin a\\cos b$ (kırmızı).', set: { adim: 3 } },
        { say: '$\\sin b$ uzunluğundaki dikme düşeyden $a$ kadar sapmış: yüksekliği $\\cos a\\sin b$ (mor). Üst üste: $\\sin(a + b) = \\sin a\\cos b + \\cos a\\sin b$.', set: { adim: 4 } },
        { say: '$b = 0$ iken $\\sin a + \\sin b$ de doğru sonucu verir. Bir örneğin tutması ispat değildir; tutmayan tek örnek ise çürütür.', set: { b: 0 } },
      ],
      rule: '$\\sin(a + b) = \\sin a\\cos b + \\cos a\\sin b$\n\n$\\sin(a - b) = \\sin a\\cos b - \\cos a\\sin b$\n\nAçıyı bildiğin iki açıya ayır: $75^\\circ = 45^\\circ + 30^\\circ$, $15^\\circ = 45^\\circ - 30^\\circ$.',
      hook: { icon: '🔀', cue: '$\\sin(a + b)$ nasıl açılır?', line: 'Sinüs karıştırır: sin·cos, cos·sin. İşareti bozmaz.', means: 'Yükseklik iki eğik parçadan gelir. Her parçada bir açının sinüsü ile ötekinin kosinüsü çarpılır; aradaki işaret açıdakiyle aynıdır.' },
      check: (rng) => {
        const [p, q] = TWO(rng); const [A, B] = [R(p), R(q)]; const s = rng() < 0.6 || A.tan.n * B.tan.d < B.tan.n * A.tan.d ? 1 : -1; const [ga, da] = given(rng, A, 'a'); const [gb, db] = given(rng, B, 'b'); const [u, v] = [mul(A.sin, B.cos), mul(A.cos, B.sin)]; const right = add(u, v, s); const op = s > 0 ? '+' : '-';
        return quiz(rng, { stem: `$a$ ve $b$ dar açılardır. $${ga}$ ve $${gb}$ olduğuna göre, $\\sin(a ${op} b)$ kaçtır?`, right, wrong: [[add(A.sin, B.sin, s), 'Sinüsler doğrudan toplanıp çıkarılmaz.'], [add(u, v, -s), 'Sinüste aradaki işaret açıdakiyle aynı kalır.'], [add(mul(A.cos, B.cos), mul(A.sin, B.sin), s), 'Bunlar kosinüs açılımının çarpımları.'], [u, 'İkinci çarpım unutulmuş.'], [v, 'İlk çarpım unutulmuş.']], first: 'İki üçgen çiz, eksik oranları tamamla.', solution: [`$\\sin a = ${tex(A.sin)}$, $\\cos a = ${tex(A.cos)}$; $\\sin b = ${tex(B.sin)}$, $\\cos b = ${tex(B.cos)}$.`, `$${tex(A.sin)} \\cdot ${tex(B.cos)} ${op} ${tex(A.cos)} \\cdot ${tex(B.sin)} = ${tex(right)}$.`], data: { s, A: da, B: db } });
      },
    },
    {
      id: 'fark', short: 'cos(a ± b)', title: 'Birlikte dönen iki nokta: kosinüsün işareti',
      scene: 'cift', setup: { d: 60, t: 30 },
      wonder: {
        say: 'Birim çemberde iki nokta, aralarında hep 60° kalacak biçimde birlikte dönüyor. $x$’lerini çarpıyor, $y$’lerini çarpıyor, sonra topluyorsun.',
        ask: 'Noktalar döndükçe bu toplam ne yapar?',
        options: ['Sürekli değişir', 'Hep aynı kalır', 'Bir büyür bir küçülür'], answer: 1,
        why: 'Toplam yalnız **aradaki açıya** bağlı. İki nokta birlikte dönünce ara açı değişmez.',
      },
      mission: {
        say: 'Önce yalnız **dönüşü** oynat; yeşil çubuğa bak. Sonra aradaki açıyı değiştir.',
        goals: [{ text: 'Öyle döndür ki kırmızı çarpım **sıfır** olsun.', done: (s) => rest(s.t, 180) === 0 || rest(s.t + s.d, 180) === 0 }, { text: 'Toplam **0** olsun.', done: (s) => s.d === 90 }],
        hints: ['Noktalardan biri yatay eksene gelsin.', 'Kosinüsü 0 olan açı hangisi?'],
        sample: { d: 90, t: 30 },
      },
      story: [
        { say: 'A’nın açısı $a$, B’ninki $b$. Koordinatları $(\\cos a, \\sin a)$ ve $(\\cos b, \\sin b)$; aralarındaki açı $a - b$.', set: { d: 45, t: 30 } },
        { say: 'Birlikte döndür: çarpımlar değişti, toplam yerinde. $|AB|$ uzunluğu da hiç değişmedi.', set: { t: 75 } },
        { say: 'Nedeni bu uzunluk: $|AB|^2 = 2 - 2(\\cos a\\cos b + \\sin a\\sin b)$. Uzunluk sabitse parantez de sabit.', set: {} },
        { say: 'B’yi $(1, 0)$’a getir: toplamdan geriye A’nın yatay uzaklığı kalır. Demek ki toplam $\\cos(a - b)$.', set: { t: 0 } },
        { say: 'B eksenin altına inerse açısı $-b$ olur, sinüsü eksiye geçer: $\\cos(a + b) = \\cos a\\cos b - \\sin a\\sin b$.', set: { t: -30, d: 75 } },
      ],
      rule: '$\\cos(a - b) = \\cos a\\cos b + \\sin a\\sin b$\n\n$\\cos(a + b) = \\cos a\\cos b - \\sin a\\sin b$\n\nKosinüste aradaki işaret **ters döner**.',
      hook: { icon: '🧲', cue: '$\\cos(a + b)$ açılımında aradaki işaret ne olur?', line: 'Kosinüs kendi cinsiyle eşleşir, işareti ters çevirir.', means: '$\\cos\\cdot\\cos$ ile $\\sin\\cdot\\sin$ yan yana gelir. Dar açılar toplanınca açı büyür, kosinüs küçülür; o yüzden $\\cos(a + b)$’de eksi vardır.' },
      check: (rng) => {
        if (rng() < 0.65) {
          const [p, q] = TWO(rng); const [A, B] = [R(p), R(q)]; const s = pick(rng, [1, -1]); const [ga, da] = given(rng, A, 'a'); const [gb, db] = given(rng, B, 'b'); const [u, v] = [mul(A.cos, B.cos), mul(A.sin, B.sin)]; const right = add(u, v, -s); const op = s > 0 ? '+' : '-';
          return quiz(rng, { stem: `$a$ ve $b$ dar açılardır. $${ga}$ ve $${gb}$ olduğuna göre, $\\cos(a ${op} b)$ kaçtır?`, right, wrong: [[add(u, v, s), 'Kosinüste aradaki işaret ters döner.'], [add(A.cos, B.cos, s), 'Kosinüsler doğrudan toplanıp çıkarılmaz.'], [add(mul(A.sin, B.cos), mul(A.cos, B.sin), s), 'Bu, sinüs açılımı.'], [u, 'Sinüslerin çarpımı unutulmuş.'], [v, null]], first: 'İki üçgen çiz, eksik oranları tamamla.', solution: [`$\\cos a = ${tex(A.cos)}$, $\\sin a = ${tex(A.sin)}$; $\\cos b = ${tex(B.cos)}$, $\\sin b = ${tex(B.sin)}$.`, `$${tex(A.cos)} \\cdot ${tex(B.cos)} ${s > 0 ? '-' : '+'} ${tex(A.sin)} \\cdot ${tex(B.sin)} = ${tex(right)}$.`], data: { kind: 'oran', s, A: da, B: db } });
        }
        const [k, m, n] = until(rng, () => { const d = pick(rng, [3, 4, 5, 6, 7, 8]); return [d, int(rng, 1 - d, d - 1), int(rng, 1, d - 1)]; }, ([, x, y]) => x && y > x && y > -x); const [M, N] = [rat(m, k), rat(n, k)]; const right = rat(n - m, n + m);
        return quiz(rng, { stem: `$a$ ve $b$ dar açılar, $\\cos(a + b) = ${tex(M)}$ ve $\\cos(a - b) = ${tex(N)}$ olduğuna göre, $\\tan a \\cdot \\tan b$ kaçtır?`, right, wrong: [[rat(n + m, n - m), 'Pay ile payda ters: $\\tan$’da sinüsler üstte.'], [rat(n - m, k), 'Bu, $2\\sin a\\sin b$; kosinüslerin çarpımına bölünmedi.'], [rat(n + m, k), 'Bu, $2\\cos a\\cos b$.'], [rat(Math.abs(m), n), 'İki eşitliği önce topla, sonra çıkar.'], [rat(1, k), null], [rat(n, k), null], [rat(2 * n, k), null]], first: 'İki açılımı alt alta yaz; bir kez topla, bir kez çıkar.', solution: [`Toplam: $2\\cos a\\cos b = ${tex(rat(n + m, k))}$. Fark: $2\\sin a\\sin b = ${tex(rat(n - m, k))}$.`, `Oranları: $\\tan a \\cdot \\tan b = ${tex(right)}$.`], data: { kind: 'sistem', m: m / k, n: n / k } });
      },
    },
    {
      id: 'tanjant', short: 'tan ve eğimler', title: 'Eğimler neden düz toplanmaz?',
      scene: 'rampa', setup: { i: 2, j: 2, fark: false },
      wonder: {
        say: 'Eğimi 1 olan rampa yerle 45° yapar. Üstüne aynısından bir tane daha koydun.',
        ask: 'Yeni yolun eğimi kaç?',
        options: ['2', '1', 'Dimdik: eğimi yok'], answer: 2,
        why: '$45^\\circ + 45^\\circ = 90^\\circ$. Eğimler toplansaydı 2 çıkardı; oysa yol dümdüz yukarı bakıyor.',
      },
      mission: {
        say: 'Mavi birinci, kırmızı ikinci rampa; yeşil, ikisinin sonucu. Sağda kesrin payı ve paydası var.',
        goals: [{ text: 'İki eğim de 1’den küçükken sonuç tam **45°** olsun.', done: (s) => !s.fark && s.i < 3 && s.j < 3 && mix(s)[0].n * mix(s)[1].d === mix(s)[1].n * mix(s)[0].d }, { text: '**Payda 0** olsun: yol dimdik.', done: (s) => mix(s)[1].n === 0 }],
        hints: ['$\\tan 45^\\circ = 1$: pay ile payda eşit olmalı.', 'Payda $1 - mn$; eğimlerin çarpımı 1 olsun.'],
        sample: { i: 4, j: 2, fark: false },
      },
      story: [
        { say: '$\\tan(a + b) = \\dfrac{\\sin(a + b)}{\\cos(a + b)}$. Payı ve paydayı açılımlarıyla yaz.', set: { i: 2, j: 1, fark: false } },
        { say: 'Her terimi $\\cos a\\cos b$’ye böl; sinüsler tanjanta döner: $\\tan(a + b) = \\dfrac{\\tan a + \\tan b}{1 - \\tan a\\tan b}$.', set: {} },
        { say: 'Eğimler $\\dfrac{1}{2}$ ve $\\dfrac{1}{3}$: pay $\\dfrac{5}{6}$, payda $1 - \\dfrac{1}{6} = \\dfrac{5}{6}$. Sonuç 1, açı tam 45°.', set: {} },
        { say: 'Eğimler 2 ve $\\dfrac{1}{2}$: çarpımları 1, payda 0. Yol 90°.', set: { i: 4, j: 2 } },
        { say: 'Aynı köşeden çıkan iki doğrunun arası için farkı kullan: $\\dfrac{m - n}{1 + mn}$. Eğimler 3 ve $\\dfrac{1}{2}$ ise sonuç 1.', set: { i: 5, j: 2, fark: true } },
      ],
      rule: '$\\tan(a + b) = \\dfrac{\\tan a + \\tan b}{1 - \\tan a\\tan b}$\n\n$\\tan(a - b) = \\dfrac{\\tan a - \\tan b}{1 + \\tan a\\tan b}$\n\nEğimleri $m$ ve $n$ olan iki doğrunun arasındaki dar açı: $\\tan\\theta = \\left|\\dfrac{m - n}{1 + mn}\\right|$. Payda 0 ise doğrular dik.',
      hook: { icon: '🛹', cue: '$\\tan(a + b)$’nin paydası?', line: 'Üstte topla, altta 1’den çarpımı çıkar.', means: 'Paydadaki eksi, kosinüs açılımındaki eksidir. Çarpım 1 olunca payda biter: iki rampa üst üste dimdik olur.' },
      check: (rng) => {
        const kind = pick(rng, ['deger', 'nokta', 'bul']);
        if (kind === 'nokta') {
          const [x1, y1, x2, y2] = until(rng, () => [int(rng, 1, 5), int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 5)], ([a, b, c, d]) => b * c - a * d > 0 && gcd(a, b) === 1 && gcd(c, d) === 1 && (a !== c || b !== d) && Math.hypot(a, b) > 2 && Math.hypot(c, d) > 2 && (b * c - a * d) / (a * c + b * d) > 0.25); const [m, n] = [rat(y1, x1), rat(y2, x2)]; const right = rat(y1 * x2 - x1 * y2, x1 * x2 + y1 * y2);
          return quiz(rng, {
            stem: 'Birim karelere ayrılmış düzlemde $O$ başlangıç noktasıdır. $K$ ve $L$ noktalarının yerleri şekilde verilmiştir. $m(\\widehat{KOL}) = \\alpha$ olduğuna göre, $\\tan\\alpha$ kaçtır?', right, wrong: [[add(m, n, -1), 'Eğimler farkı yetmez; $1 + mn$’ye bölünür.'], [mul(add(m, n, -1), rat(1, 2)), null], [rat(y1 * x2 + x1 * y2, Math.abs(x1 * x2 - y1 * y2) || 7), 'Açılar toplanmıyor: aradaki açı fark.'], [rat(right.d, right.n), 'Kesir ters.'], [m, 'Bu, yalnız $OK$’nin eğimi.'], [n, 'Bu, yalnız $OL$’nin eğimi.'], [rat(right.n, right.d + 1), null]],
            figure: { x: [-0.6, 6.7], y: [-0.6, 6.7], equal: true, height: 300, items: [{ type: 'segment', from: [0, 0], to: [x1, y1], color: 'blue', width: 3 }, { type: 'segment', from: [0, 0], to: [x2, y2], color: 'red', width: 3 }, { type: 'angle', at: [0, 0], from: [x2, y2], to: [x1, y1], r: 34, color: 'green', label: 'α' }, { type: 'point', x: x1, y: y1, label: 'K', color: 'blue', dx: 0, dy: -11, anchor: 'middle' }, { type: 'point', x: x2, y: y2, label: 'L', color: 'red', dx: 12, dy: 5, anchor: 'start' }], ariaLabel: `Başlangıç noktası O; K (${x1}, ${y1}), L (${x2}, ${y2})` },
            first: 'Önce iki doğrunun eğimini oku.', solution: [`Eğimler $${tex(m)}$ ve $${tex(n)}$.`, `$\\tan\\alpha = \\dfrac{m - n}{1 + mn} = ${tex(right)}$.`], data: { kind, K: [x1, y1], L: [x2, y2] },
          });
        }
        const frac = () => rat(int(rng, 1, 5), int(rng, 1, 5));
        if (kind === 'bul') { const [m, T] = until(rng, () => [frac(), frac()], ([x, t]) => t.n * x.d > x.n * t.d && Math.max(x.n, x.d) > 1); const right = over(add(T, m, -1), add(rat(1), mul(T, m))); return quiz(rng, { stem: `$a$, $b$ ve $a + b$ dar açılardır. $\\tan(a + b) = ${tex(T)}$ ve $\\tan a = ${tex(m)}$ olduğuna göre, $\\tan b$ kaçtır?`, right, wrong: [[add(T, m, -1), 'Tanjantlar düz çıkarılmaz.'], [over(add(T, m), add(rat(1), mul(T, m))), 'Pay fark olmalı.'], [mul(T, m), null], [rat(right.d, right.n), 'Kesir ters.'], [rat(right.n, right.d + right.n), null], [T, null]], first: '$b = (a + b) - a$ yaz.', solution: [`$\\tan b = \\dfrac{${tex(T)} - ${tex(m)}}{1 + ${tex(T)} \\cdot ${tex(m)}} = ${tex(right)}$.`], data: { kind, T: T.n / T.d, m: m.n / m.d } }); }
        const [m, n, s] = until(rng, () => [frac(), frac(), pick(rng, [1, 1, -1])], ([x, y, z]) => (z > 0 ? x.n * y.n !== x.d * y.d : x.n * y.d > y.n * x.d)); const low = add(rat(1), mul(m, n), -s); const right = over(add(m, n, s), low); const op = s > 0 ? '+' : '-';
        return quiz(rng, { stem: `$\\tan a = ${tex(m)}$ ve $\\tan b = ${tex(n)}$ olduğuna göre, $\\tan(a ${op} b)$ kaçtır?`, right, wrong: [[add(m, n, s), 'Payda unutulmuş: tanjantlar düz toplanmaz.'], [over(add(m, n, s), add(rat(1), mul(m, n), s)), 'Paydadaki işaret, paydakinin tersi.'], [neg(right), 'İşarete dikkat.'], [rat(right.d, right.n), 'Kesir ters.'], [mul(m, n), null], [low, 'Bu yalnız payda.']], first: `Pay $m ${op} n$, payda $1 ${s > 0 ? '-' : '+'} mn$.`, solution: [`Pay $${tex(add(m, n, s))}$, payda $1 ${s > 0 ? '-' : '+'} ${tex(mul(m, n))} = ${tex(low)}$.`, `$\\tan(a ${op} b) = ${tex(right)}$.`], data: { kind, s, m: m.n / m.d, n: n.n / n.d } });
      },
    },
    {
      id: 'iki-kat', short: 'sin 2a', title: 'İki kat açı: alan iki yoldan aynı çıkar',
      scene: 'ikizkenar', setup: { a: 35 },
      wonder: {
        say: '$\\sin 30^\\circ = \\dfrac{1}{2}$.',
        ask: 'Açıyı 2 katına çıkarınca sinüs de 2 katına çıkar mı?',
        options: ['Evet, $\\sin 60^\\circ = 1$', 'Hayır, 2 katından az olur', 'Hayır, 2 katından çok olur'], answer: 1,
        why: '$\\sin 60^\\circ \\approx 0{,}87$. 1’i ancak 90° verir. Aradaki eksik çarpan $\\cos 30^\\circ$.',
      },
      mission: {
        say: 'Kolları 1 birim olan ikizkenar üçgenin tepe açısı $2a$. Kolu açıp kapa.',
        goals: [{ text: '$\\sin 2a = 1$ olsun.', done: (s) => s.a === 45 }, { text: '$\\sin 2a = \\dfrac{1}{2}$ olsun ama tepe açısı **geniş** olsun.', done: (s) => s.a === 75 }],
        hints: ['Tepe açısı dik olsun.', 'Sinüsü $\\dfrac{1}{2}$ olan geniş açı 150°.'],
        sample: { a: 75 },
      },
      story: [
        { say: 'Tepeden dikme in: tepe açısı ikiye bölünür. Yükseklik $\\cos a$, tabanın yarısı $\\sin a$.', set: { a: 35 } },
        { say: 'Alan, taban ve yükseklikle: $\\dfrac{1}{2} \\cdot 2\\sin a \\cdot \\cos a = \\sin a\\cos a$.', set: {} },
        { say: 'Aynı alan, iki kol ve tepe açısıyla: $\\dfrac{1}{2} \\cdot 1 \\cdot 1 \\cdot \\sin 2a$.', set: {} },
        { say: 'Üçgen aynı, alan aynı: $\\sin 2a = 2\\sin a\\cos a$. Yalnız $2\\sin a$ ise tabanın uzunluğu.', set: { a: 60 } },
        { say: 'Toplam formüllerinde $b = a$ yazınca da çıkar. Kosinüsten de: $\\cos 2a = \\cos^2 a - \\sin^2 a$.', set: { a: 45 } },
      ],
      rule: '- $\\sin 2a = 2\\sin a\\cos a$\n- $\\cos 2a = \\cos^2 a - \\sin^2 a$\n- $\\tan 2a = \\dfrac{2\\tan a}{1 - \\tan^2 a}$\n\nAçı ne olursa olsun yarısına iner: $\\sin 4x = 2\\sin 2x\\cos 2x$, $\\sin 40^\\circ = 2\\sin 20^\\circ\\cos 20^\\circ$.',
      hook: { icon: '👯', cue: '$\\sin 2a$ neye eşit?', line: 'İki katını alan sinüs, kosinüsü de yanına çağırır.', means: '$2\\sin a$ yalnız tabandır. Alana ulaşmak için yükseklik de gerekir, o da $\\cos a$.' },
      check: (rng) => {
        const kind = pick(rng, ['oran', 'kenar', 'taban']);
        if (kind === 'oran') { const T = pick(rng, TRIPLES); const A = R(T); const [g, d] = given(rng, A, 'x'); const right = mul(rat(2), mul(A.sin, A.cos)); return quiz(rng, { stem: `$x$ dar açıdır. $${g}$ olduğuna göre, $\\sin 2x$ kaçtır?`, right, wrong: [[mul(rat(2), A.sin), '$\\cos x$ çarpanı unutulmuş.'], [mul(A.sin, A.cos), 'Başındaki 2 unutulmuş.'], [add(mul(A.cos, A.cos), mul(A.sin, A.sin), -1), 'Bu, $\\cos 2x$.'], [mul(rat(2), A.cos), '$\\sin x$ çarpanı unutulmuş.'], [mul(A.sin, A.sin), null]], first: 'Üçgeni çiz: hem $\\sin x$ hem $\\cos x$ gerekecek.', solution: [`$\\sin x = ${tex(A.sin)}$, $\\cos x = ${tex(A.cos)}$.`, `$\\sin 2x = 2 \\cdot ${tex(A.sin)} \\cdot ${tex(A.cos)} = ${tex(right)}$.`], data: { kind, A: d } }); }
        if (kind === 'taban') { const [o, a, h] = pick(rng, TRIPLES); const right = rat(2 * o * a, h * h); return quiz(rng, { stem: `Kenar uzunlukları ${h}, ${h} ve ${2 * o} birim olan ikizkenar üçgenin eşit kenarları arasındaki açı $\\alpha$ olduğuna göre, $\\sin\\alpha$ kaçtır?`, right, wrong: [[rat(o, h), 'Bu, tepe açısının **yarısının** sinüsü.'], [rat(2 * o, h), 'Yarım açının sinüsünü 2 ile çarpmak yetmez.'], [rat(a, h), 'Bu, yarım açının kosinüsü.'], [rat(o * a, h * h), 'Başındaki 2 unutulmuş.'], [rat(Math.abs(a * a - o * o), h * h), 'Bu, $\\cos\\alpha$’nın büyüklüğü.']], first: 'Tepeden dikme in; taban ve açı ikiye bölünür.', solution: [`Yarım açıda: karşı ${o}, hipotenüs ${h}, komşu ${a}.`, `$\\sin\\alpha = 2 \\cdot ${tex(rat(o, h))} \\cdot ${tex(rat(a, h))} = ${tex(right)}$.`], data: { kind, L: h, B: 2 * o } }); }
        const [p, q, r, t] = until(rng, () => [int(rng, 3, 12), int(rng, 3, 12), int(rng, 2, 12), int(rng, 2, 12)], ([a, b, c, d]) => a !== b && c !== d && c * d < 2 * a * b && gcd(c * d, 2 * a * b) > 5 && (2 * a * b) / gcd(c * d, 2 * a * b) < 13); const right = rat(r * t, 2 * p * q);
        return quiz(rng, { stem: `Birinci üçgenin ${p} ve ${q} birimlik kenarları arasındaki açı $2\\theta$, ikinci üçgenin ${r} ve ${t} birimlik kenarları arasındaki açı $\\theta$’dır. İki üçgenin alanları eşit olduğuna göre, $\\cos\\theta$ kaçtır?`, right, valid: (v) => v > 0, wrong: [[rat(r * t, p * q), '$\\sin 2\\theta$ açılınca gelen 2 unutulmuş.'], [rat(p * q, 2 * r * t), 'Oran ters kurulmuş.'], [rat(right.d - right.n, right.d), null], [rat(right.n, right.d + 1), null], [rat(right.n + 1, right.d + 1), null], [rat(right.n, 2 * right.d), null]], first: 'İki alanı da $\\dfrac{1}{2} \\cdot$ kenar $\\cdot$ kenar $\\cdot \\sin$ ile yaz.', solution: [`$${p} \\cdot ${q} \\cdot 2\\sin\\theta\\cos\\theta = ${r} \\cdot ${t} \\cdot \\sin\\theta$.`, `$\\sin\\theta$ sadeleşir: $\\cos\\theta = \\dfrac{${r * t}}{${2 * p * q}}${gcd(r * t, 2 * p * q) > 1 ? ` = ${tex(right)}` : ''}$.`], data: { kind, p, q, r, t } });
      },
    },
    {
      id: 'kilik', short: 'cos 2a’nın üç kılığı', title: '1’i yok eden kılığı seç',
      scene: 'ucyol', setup: { a: 25, k: 'fark' },
      wonder: {
        say: '$\\cos 2a$ üç biçimde yazılabilir. $1 - \\cos 2a$ ifadesinde **1’i yok etmek** istiyorsun.',
        ask: '$\\cos 2a$ yerine hangisini yazarsın?',
        options: ['$\\cos^2 a - \\sin^2 a$', '$2\\cos^2 a - 1$', '$1 - 2\\sin^2 a$'], answer: 2,
        why: '$1 - (1 - 2\\sin^2 a) = 2\\sin^2 a$. 1’ler birbirini götürür, tek terim kalır.',
      },
      mission: {
        say: 'Üç satır da 0’dan yola çıkıp $\\cos 2a$’da duruyor. Açıyı değiştir, sonra bir satır seç.',
        goals: [{ text: 'Üç yol da **0**’da dursun.', done: (s) => s.a === 45 }, { text: '$\\cos 2a = \\dfrac{1}{2}$ olsun ve $1 + \\cos 2a$’daki 1’i **yok eden** satırı seç.', done: (s) => s.a === 30 && s.k === 'cos' }],
        hints: ['Kosinüsü 0 olan açı 90°; yarısını al.', '$2a = 60^\\circ$. Seçeceğin satırda $-1$ olmalı.'],
        sample: { a: 30, k: 'cos' },
      },
      story: [
        { say: 'Birinci yol: $\\cos^2 a$ kadar git, $\\sin^2 a$ kadar dön. Durduğun yer $\\cos 2a$.', set: { a: 25, k: 'fark' } },
        { say: '$\\sin^2 a$ yerine $1 - \\cos^2 a$ yaz: $2\\cos^2 a - 1$. İki mavi git, 1 dön.', set: { k: 'cos' } },
        { say: '$\\cos^2 a$ yerine $1 - \\sin^2 a$ yaz: $1 - 2\\sin^2 a$. 1 git, iki kırmızı dön.', set: { k: 'sin' } },
        { say: 'Seçim, ifadedeki 1’e bakar: $1 + \\cos 2a$ için $-1$’li olan; geriye $2\\cos^2 a$ kalır.', set: { k: 'cos' } },
        { say: 'Geniş açıda da yollar buluşur; durak eksi tarafta. $\\sin^2 a = \\dfrac{1 - \\cos 2a}{2}$: kare gider, açı 2 katına çıkar.', set: { a: 60, k: 'sin' } },
      ],
      rule: '$\\cos 2a = \\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a$\n\n- $1 - \\cos 2a = 2\\sin^2 a$\n- $1 + \\cos 2a = 2\\cos^2 a$\n- Yalnız $\\sin a$ biliniyorsa sinüslü, yalnız $\\cos a$ biliniyorsa kosinüslü kılığı yaz.',
      hook: { icon: '🎭', cue: '$\\cos 2a$’nın hangi kılığı seçilir?', line: 'Kostümü sahneye göre seç: 1’i yok eden kazanır.', means: 'Üç kılık da aynı sayıdır. $1 - \\cos 2a$’da $1 - 2\\sin^2 a$, $1 + \\cos 2a$’da $2\\cos^2 a - 1$ ifadeyi tek terime indirir.' },
      check: (rng) => {
        const [n, d] = until(rng, () => [int(rng, 1, 6), int(rng, 2, 7)], ([x, y]) => x < y && gcd(x, y) === 1); const sq = rat(n * n, d * d);
        if (rng() < 0.6) {
          const f = pick(rng, ['sin', 'cos']); const minus = rng() < 0.35; const double = mul(rat(2), sq); const right = f === 'sin' ? add(rat(1), double, -1) : add(double, rat(1), -1); const v = minus ? neg(rat(n, d)) : rat(n, d);
          return quiz(rng, { stem: `$\\${f} x = ${tex(v)}$ olduğuna göre, $\\cos 2x$ kaçtır?`, right, wrong: [[neg(right), f === 'sin' ? '$\\cos^2 x = 1 - \\sin^2 x$; kılık $1 - 2\\sin^2 x$.' : 'Kılık $2\\cos^2 x - 1$.'], [mul(rat(2), v), `$\\cos 2x$ yerine $2\\${f} x$ yazılmış.`], [f === 'sin' ? add(rat(1), sq, -1) : sq, 'Kareyi 2 ile çarpmayı unutma.'], [double, '1 unutulmuş.'], [add(rat(1), v, -1), null], [rat(n, d * d), null]], first: `Yalnız $\\${f} x$ biliniyor: ${f === 'sin' ? '$1 - 2\\sin^2 x$' : '$2\\cos^2 x - 1$'} kılığı.`, solution: [f === 'sin' ? `$1 - 2 \\cdot ${tex(sq)} = ${tex(right)}$.` : `$2 \\cdot ${tex(sq)} - 1 = ${tex(right)}$.`], data: { kind: 'kilik', f, v: v.n / v.d } });
        }
        const ask = pick(rng, ['sin', 'cos', 'tan']); const c = rng() < 0.3 ? rat(-n, d) : rat(n, d); const [S, C] = [mul(add(rat(1), c, -1), rat(1, 2)), mul(add(rat(1), c), rat(1, 2))]; const right = { sin: S, cos: C, tan: over(S, C) }[ask];
        return quiz(rng, { stem: `$\\cos 2x = ${tex(c)}$ olduğuna göre, $\\${ask}^2 x$ kaçtır?`, right, wrong: [[{ sin: C, cos: S, tan: over(C, S) }[ask], ask === 'tan' ? 'Oran ters.' : 'İki kılık karışmış.'], [mul(right, rat(2)), ask === 'tan' ? null : '2’ye bölme unutulmuş.'], [mul(c, c), '$\\cos 2x$’in karesi başka bir şey.'], [mul(c, rat(1, 2)), 'Açı 2’ye bölünür, değer değil.'], [add(rat(1), right, -1), null], [mul(right, rat(1, 2)), null]], valid: (v) => v > 0, first: ask === 'tan' ? '$\\tan^2 x = \\dfrac{1 - \\cos 2x}{1 + \\cos 2x}$.' : ask === 'sin' ? '$\\cos 2x = 1 - 2\\sin^2 x$ kılığı.' : '$\\cos 2x = 2\\cos^2 x - 1$ kılığı.', solution: [ask === 'tan' ? `$\\dfrac{${tex(add(rat(1), c, -1))}}{${tex(add(rat(1), c))}} = ${tex(right)}$.` : ask === 'sin' ? `$2\\sin^2 x = 1 ${signed(neg(c))} = ${tex(add(rat(1), c, -1))}$, $\\sin^2 x = ${tex(right)}$.` : `$2\\cos^2 x = 1 ${signed(c)} = ${tex(add(rat(1), c))}$, $\\cos^2 x = ${tex(right)}$.`], data: { kind: 'geri', ask, c: c.n / c.d } });
      },
    },
  ],
  patterns: [
    {
      id: 'tani', title: 'Açılımı tersten tanı', exam: 'AYT',
      see: '“$\\sin 70^\\circ\\cos 10^\\circ - \\cos 70^\\circ\\sin 10^\\circ$ işleminin sonucu”',
      move: 'Karışık çarpımlar sinüsün, aynı cins çarpımlar kosinüsün. Tek açıya indir.',
      trap: 'Kosinüste işaretin ters döndüğünü unutmak.',
      make: (rng) => {
        const f = pick(rng, ['sin', 'cos', 'tan']); const T = pick(rng, { sin: [30, 45, 60, 90, 120, 135, 150], cos: [30, 45, 60, 90, 120, 135, 150], tan: [30, 45, 60, 120, 135, 150] }[f]); const [A, B, s] = until(rng, () => { const [b, z] = [int(rng, 3, 85), pick(rng, [1, -1])]; return [T - z * b, b, z]; }, ([x, b]) => x > 5 && x < 89 && x % 15 && b % 15 && x !== b); const t = (g, x) => `\\${g} ${x}^\\circ`; const swap = f !== 'tan' && rng() < 0.4; const O = { sin: 'cos', cos: 'sin' };
        // Gizli biçim: ikinci çarpımdaki ilk oran tümler açıyla yazılır.
        const last = f === 'tan' ? '' : swap ? t(f, 90 - A) : t(O[f], A); const src = f === 'sin' ? `${t('sin', A)}${t('cos', B)} ${s > 0 ? '+' : '-'} ${last}${t('sin', B)}` : f === 'cos' ? `${t('cos', A)}${t('cos', B)} ${s > 0 ? '-' : '+'} ${last}${t('sin', B)}` : `\\dfrac{${t('tan', A)} ${s > 0 ? '+' : '-'} ${t('tan', B)}}{1 ${s > 0 ? '-' : '+'} ${t('tan', A)}${t('tan', B)}}`;
        const V = (g, x) => { const e = exactTex(g, x); return e === null || e.includes('text') ? null : wrap(e); }; const op = s > 0 ? '+' : '-';
        return quiz(rng, { stem: `$${src}$ işleminin sonucu kaçtır?`, right: V(f, T), wrong: [[V(f, 180 - T), f === 'sin' ? null : 'Açının hangi bölgede olduğuna bak.'], ...(f === 'tan' ? [['$1$', null]] : [[V(O[f], T), `Bu, ${f === 'sin' ? 'kosinüs' : 'sinüs'} açılımı olurdu.`]]), ...shuffle(rng, f === 'tan' ? ['\\dfrac{\\sqrt{3}}{3}', '\\sqrt{3}', '-1', '-\\sqrt{3}'] : ['\\dfrac{1}{2}', '\\dfrac{\\sqrt{2}}{2}', '\\dfrac{\\sqrt{3}}{2}', '0', '1', '-\\dfrac{1}{2}']).map((x) => [wrap(x), null])], first: f === 'tan' ? 'Tanjant açılımının ta kendisi.' : swap ? `$${last} = ${t(O[f], A)}$: tümler açı.` : f === 'sin' ? 'Karışık çarpımlar: sinüs açılımı.' : 'Aynı cins çarpımlar: kosinüs açılımı.', solution: [...(swap ? [`$${last} = ${t(O[f], A)}$.`] : []), `$\\${f}(${A}^\\circ ${op} ${B}^\\circ) = ${t(f, T)}$.`, `Değer $${exactTex(f, T)}$.`], data: { src } });
      },
    },
    {
      id: 'ozel', title: '15°, 75°, 105°: özel açılara ayır', exam: 'AYT',
      see: '“$\\cos 105^\\circ$ kaçtır?”',
      move: '$105^\\circ = 60^\\circ + 45^\\circ$ gibi ayır; değerleri açılımda yerine koy.',
      trap: '“$\\cos 60^\\circ + \\cos 45^\\circ$” yazmak.',
      make: (rng) => {
        if (rng() < 0.45) {
          const [h, x, side] = [4 * int(rng, 1, 6), pick(rng, [15, 75]), pick(rng, ['karşı', 'komşu'])]; const small = (x === 15) === (side === 'karşı'); const k = h / 4; const E = (p) => wrap(k === 1 ? `\\sqrt{6} ${p} \\sqrt{2}` : `${k}(\\sqrt{6} ${p} \\sqrt{2})`); const f = side === 'karşı' ? 'sin' : 'cos'; const [a, b, s] = SPLIT[x];
          return quiz(rng, { stem: `Hipotenüsü ${h} birim olan bir dik üçgende ${x}°’lik açının ${side === 'karşı' ? '**karşısındaki** dik kenar' : '**yanındaki** (komşu) dik kenar'} kaç birimdir?`, right: E(small ? '-' : '+'), wrong: [[E(small ? '+' : '-'), 'Öteki dik kenarın uzunluğu; aradaki işarete bak.'], [wrap(`${2 * k}\\sqrt{2}`), null], [wrap(`${2 * k}\\sqrt{3}`), null], [wrap(`${2 * k}(\\sqrt{3} - 1)`), null], [wrap(`${h}(\\sqrt{6} ${small ? '-' : '+'} \\sqrt{2})`), 'Paydadaki 4 unutulmuş.']], first: `Kenar $= ${h}\\${f} ${x}^\\circ$ ve $${x}^\\circ = ${a}^\\circ ${s > 0 ? '+' : '-'} ${b}^\\circ$.`, solution: [`$\\${f} ${x}^\\circ = ${SPECIAL[f][x]}$.`, `${h} ile çarp: ${E(small ? '-' : '+')}.`], data: { src: `${h} \\cdot \\${f} ${x}^\\circ` } });
        }
        const f = pick(rng, ['sin', 'cos', 'tan']); const x = pick(rng, [15, 75, 105, 165]); const [a, b, s] = SPLIT[x]; const right = SPECIAL[f][x]; const all = [...new Set([...Object.values(SPECIAL[f]), ...(f === 'tan' ? ['\\sqrt{3} - 1', '1 + \\sqrt{3}'] : ['-\\dfrac{\\sqrt{6} + \\sqrt{2}}{4}', '\\dfrac{\\sqrt{2} - \\sqrt{6}}{4}', '\\dfrac{\\sqrt{3} + \\sqrt{2}}{2}', '\\dfrac{\\sqrt{3} + \\sqrt{2}}{4}'])])];
        return quiz(rng, { stem: `$\\${f} ${x}^\\circ$ kaçtır?`, right: wrap(right), wrong: [...(f === 'tan' ? [] : [[wrap('\\dfrac{\\sqrt{3} + \\sqrt{2}}{2}'), `$\\${f}$ değerleri düz toplanmaz.`]]), ...shuffle(rng, all.filter((t) => t !== right)).map((t) => [wrap(t), 'Aradaki işarete ve bölgeye bak.'])], first: `$${x}^\\circ = ${a}^\\circ ${s > 0 ? '+' : '-'} ${b}^\\circ$.`, solution: [`$${expand(f, a, b, s)}$.`, `Sonuç $${right}$.`], data: { src: `\\${f} ${x}^\\circ` } });
      },
    },
    {
      id: 'oran', title: 'Tek orandan iki kat açıya', exam: 'AYT',
      see: '“$\\dfrac{\\pi}{2} < x < \\pi$ ve $\\sin x = \\dfrac{3}{5}$ ise $\\sin 2x$ kaçtır?”',
      move: 'Üçgenden öteki oranı bul, bölgenin işaretini koy, sonra formülü kullan.',
      trap: 'Bölgeyi unutup kosinüsü artı almak.',
      make: (rng) => {
        const reg = pick(rng, [2, 2, 3, 4, 1]); const A = R(pick(rng, TRIPLES)); const [ss, cs] = [[1, 1], [1, -1], [-1, -1], [-1, 1]][reg - 1]; const [S, C] = [ss < 0 ? neg(A.sin) : A.sin, cs < 0 ? neg(A.cos) : A.cos]; const V = { sin: S, cos: C, tan: over(S, C) }; const g = pick(rng, ['sin', 'cos', 'tan']); const ask = pick(rng, ['sin', 'cos', 'tan']); const two = (p, q) => { const s = mul(rat(2), mul(p, q)); const c = add(mul(q, q), mul(p, p), -1); return { sin: s, cos: c, tan: over(s, c) }; }; const D = two(S, C); const right = D[ask]; const other = ['sin', 'cos', 'tan'].filter((x) => x !== ask);
        return quiz(rng, { stem: `$${SPAN[reg]}$ ve $\\${g} x = ${tex(V[g])}$ olduğuna göre, $\\${ask} 2x$ kaçtır?`, right, wrong: [[neg(right), ask === 'cos' ? 'Kılığı kontrol et: $\\cos^2 x - \\sin^2 x$.' : 'Bölgenin işareti gözden kaçmış.'], [mul(rat(2), V[ask]), `$\\${ask} 2x$, $2\\${ask} x$ değildir.`], ...other.map((x) => [D[x], `Bu, $\\${x} 2x$.`]), [mul(S, C), null]], first: `$x$, ${['', 'I.', 'II.', 'III.', 'IV.'][reg]} bölgede: $\\sin x$ ${ss > 0 ? 'artı' : 'eksi'}, $\\cos x$ ${cs > 0 ? 'artı' : 'eksi'}.`, solution: [`$\\sin x = ${tex(S)}$, $\\cos x = ${tex(C)}$.`, ask === 'sin' ? `$2 \\cdot ${par(S)} \\cdot ${par(C)} = ${tex(right)}$.` : ask === 'cos' ? `$${tex(mul(C, C))} - ${tex(mul(S, S))} = ${tex(right)}$.` : `$\\tan x = ${tex(V.tan)}$, $\\tan 2x = \\dfrac{2\\tan x}{1 - \\tan^2 x} = ${tex(right)}$.`], data: { reg, g, v: V[g].n / V[g].d, ask } });
      },
    },
    {
      id: 'sadelestir', title: 'Uzun ifade, kısa karşılık', exam: 'AYT',
      see: '“$\\dfrac{1 - \\cos 2x}{\\sin 2x}$ ifadesinin sadeleştirilmiş biçimi”',
      move: '$1 \\pm \\cos 2x$ gördün mü 1’i yok et; $\\sin 2x$’i aç; ortak çarpanı sadeleştir.',
      trap: '$\\sin 2x$’i $2\\sin x$ sanmak.',
      make: (rng) => { const { src, right, traps, first, solution, pool } = pick(rng, SHORT(pick(rng, [1, 1, 2]))); return quiz(rng, { stem: `$${src}$ ifadesinin sadeleştirilmiş biçimi aşağıdakilerden hangisidir?`, right: wrap(right), wrong: [...traps.map(([t, note]) => [wrap(t), note]), ...shuffle(rng, pool).map((t) => [wrap(t), null])], first, solution, data: { src } }); },
    },
    {
      id: 'zincir', title: 'Dereceli ifade: tümler ve yarım açı', exam: 'AYT',
      see: '“$\\dfrac{\\cos 50^\\circ}{\\sin 20^\\circ}$ ifadesinin eşiti”',
      move: 'Önce tümler açıyla aynı aileye getir: $\\cos 50^\\circ = \\sin 40^\\circ$. Sonra 40° = 2 · 20°.',
      trap: 'Açıları sayı gibi sadeleştirmek.',
      make: (rng) => {
        if (rng() < 0.55) {
          const a = until(rng, () => int(rng, 11, 43), (x) => x % 15 !== 0); const t = (f, x) => `\\${f} ${x}^\\circ`; const [top, low, f] = pick(rng, [[t('cos', 90 - 2 * a), t('sin', a), 'cos'], [t('cos', 90 - 2 * a), t('cos', a), 'sin'], [t('sin', 2 * a), t('cos', 90 - a), 'cos'], [t('sin', 2 * a), t('sin', 90 - a), 'sin'], [t('sin', 180 - 2 * a), t('sin', a), 'cos']]); const g = f === 'sin' ? 'cos' : 'sin'; const src = `\\dfrac{${top}}{${low}}`; const plain = top.includes(` ${2 * a}^`) && top.includes('sin');
          return quiz(rng, { stem: `$${src}$ ifadesinin eşiti aşağıdakilerden hangisidir?`, right: wrap(`2${t(f, a)}`), wrong: [[wrap(`2${t(g, a)}`), 'Sadeleşen çarpan bu; öteki kalır.'], [wrap(t(f, a)), 'Baştaki 2 unutulmuş.'], [wrap(`2${t(f, 2 * a)}`), 'Açı yarıya iner.'], [wrap(t('tan', a)), null], ['2', 'Açılar sayı gibi sadeleşmez.']], first: plain ? `$${low} = ${low.includes('cos') ? t('sin', a) : t('cos', a)}$: tümler açı.` : `$${top} = ${t('sin', 2 * a)}$.`, solution: [`Pay: $${plain ? '' : `${top} = `}${t('sin', 2 * a)} = 2${t('sin', a)}${t('cos', a)}$.`, `${plain ? `Payda: $${low} = ${t(g, a)}$. ` : ''}$${t(g, a)}$ sadeleşir: $2${t(f, a)}$.`], data: { src } });
        }
        const V = [['\\sin 15^\\circ\\cos 15^\\circ', '\\dfrac{1}{4}', '$\\dfrac{1}{2}\\sin 30^\\circ$'], ['\\cos^2 15^\\circ - \\sin^2 15^\\circ', '\\dfrac{\\sqrt{3}}{2}', '$\\cos 30^\\circ$'], ['\\sin^2 15^\\circ - \\cos^2 15^\\circ', '-\\dfrac{\\sqrt{3}}{2}', '$-\\cos 30^\\circ$'], ['2\\cos^2 75^\\circ - 1', '-\\dfrac{\\sqrt{3}}{2}', '$\\cos 150^\\circ$'], ['1 - 2\\sin^2 22{,}5^\\circ', '\\dfrac{\\sqrt{2}}{2}', '$\\cos 45^\\circ$'], ['(\\sin 15^\\circ + \\cos 15^\\circ)^2', '\\dfrac{3}{2}', '$1 + \\sin 30^\\circ$'], ['(\\sin 75^\\circ - \\cos 75^\\circ)^2', '\\dfrac{1}{2}', '$1 - \\sin 150^\\circ$'], ['\\dfrac{2\\tan 15^\\circ}{1 - \\tan^2 15^\\circ}', '\\dfrac{\\sqrt{3}}{3}', '$\\tan 30^\\circ$'], ['\\sin 22{,}5^\\circ\\cos 22{,}5^\\circ', '\\dfrac{\\sqrt{2}}{4}', '$\\dfrac{1}{2}\\sin 45^\\circ$'], ['4\\sin 15^\\circ\\cos 15^\\circ\\cos 30^\\circ', '\\dfrac{\\sqrt{3}}{2}', '$2\\sin 30^\\circ\\cos 30^\\circ = \\sin 60^\\circ$'], ['\\cos^4 15^\\circ - \\sin^4 15^\\circ', '\\dfrac{\\sqrt{3}}{2}', '$\\cos 30^\\circ$; öteki çarpan 1']]; const [src, right, how] = pick(rng, V);
        return quiz(rng, { stem: `$${src}$ işleminin sonucu kaçtır?`, right: wrap(right), wrong: shuffle(rng, ['\\dfrac{1}{4}', '\\dfrac{1}{2}', '\\dfrac{\\sqrt{3}}{2}', '-\\dfrac{\\sqrt{3}}{2}', '\\dfrac{\\sqrt{2}}{2}', '\\dfrac{3}{2}', '\\dfrac{\\sqrt{3}}{3}', '\\dfrac{\\sqrt{2}}{4}', '1']).map((t) => [wrap(t), null]), first: 'Hangi iki kat formülüne benziyor?', solution: [`İfade ${how}.`, `Sonuç $${right}$.`], data: { src } });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0166', stop: 'toplam', first: 'Payı aç: $\\cos(2x + y)$ ve $\\sin(2x - y)$.', steps: ['$\\cos 2x\\cos y - \\sin 2x\\sin y + \\sin 2x\\cos y - \\cos 2x\\sin y$.', '$\\cos y$’li ve $\\sin y$’li terimleri topla: $(\\cos 2x + \\sin 2x)(\\cos y - \\sin y)$.', 'Payda sadeleşir: $\\cos y - \\sin y$.'] },
    { code: 'AYT_Sayisal-0170', stop: 'fark', first: 'Verilen iki çarpımın farkı $\\cos(x + y)$; istenen $\\sin(x + y)$.', steps: ['$\\cos(x + y) = \\dfrac{3}{14} - \\dfrac{10}{14} = -\\dfrac{1}{2}$.', 'İki dar açının toplamı 0 ile $\\pi$ arasında: $x + y = 120^\\circ$.', '$\\sin 120^\\circ = \\dfrac{\\sqrt{3}}{2}$.'] },
    { code: 'AYT_Sayisal-0160', stop: 'tanjant', first: '$OK$ ve $OL$’nin eğimlerini oku.', steps: ['$K(1, 1)$: eğim 1. $L\\left(2, \\dfrac{1}{2}\\right)$: eğim $\\dfrac{1}{4}$.', '$\\tan a = \\dfrac{1 - \\frac{1}{4}}{1 + \\frac{1}{4}} = \\dfrac{3}{5}$.'] },
    { code: 'AYT_Sayisal-0156', stop: 'iki-kat', first: '$\\sin 44^\\circ = 2\\sin 22^\\circ\\cos 22^\\circ$; $\\sin 22^\\circ$ sadeleşir.', steps: ['$\\sin 56^\\circ = \\cos 34^\\circ$ olduğundan $\\dfrac{\\cot 34^\\circ}{\\sin 56^\\circ} = \\dfrac{1}{\\sin 34^\\circ}$.', 'Kalan: $\\dfrac{2\\cos 22^\\circ}{\\sin 34^\\circ}$. $\\cos 22^\\circ = \\sin 68^\\circ = 2\\sin 34^\\circ\\cos 34^\\circ$.', '$4\\cos 34^\\circ$.'] },
    { code: 'AYT_Sayisal-0165', stop: 'iki-kat', first: 'Yarıçap $r$. $O$’dan $EF$’ye dikme in; açı $\\dfrac{x}{2}$ olur.', steps: ['Dikdörtgen: taban $2r$, yükseklik $r\\cos\\dfrac{x}{2}$; alan $2r^2\\cos\\dfrac{x}{2}$.', 'Üçgen: $\\dfrac{1}{2}r^2\\sin x = r^2\\sin\\dfrac{x}{2}\\cos\\dfrac{x}{2}$.', 'Oran $\\dfrac{2}{\\sin\\frac{x}{2}}$, yani 2 kosekant $\\dfrac{x}{2}$.'] },
    { code: 'AYT_Sayisal-0167', stop: 'kilik', first: '$1 - \\cos 4x = 2\\sin^2 2x$: 1 yok olur.', steps: ['Payda: $\\sin 4x + 2\\sin 2x = 2\\sin 2x(\\cos 2x + 1) = 2\\sin 2x \\cdot 2\\cos^2 x$.', '$\\dfrac{2\\sin^2 2x}{4\\sin 2x\\cos^2 x} = \\dfrac{\\sin 2x}{2\\cos^2 x}$.', '$\\sin 2x = 2\\sin x\\cos x$: sonuç $\\tan x$.'] },
    { code: 'AYT_Sayisal-0158', stop: 'kilik', first: '$\\cos^2 80^\\circ + \\sin^2 80^\\circ = 1$; geriye $4\\sin^2 80^\\circ - 2$ kalır.', steps: ['$4\\sin^2 80^\\circ - 2 = -2(1 - 2\\sin^2 80^\\circ) = -2\\cos 160^\\circ = 2\\cos 20^\\circ$.', '$\\cos 50^\\circ = \\sin 40^\\circ = 2\\sin 20^\\circ\\cos 20^\\circ$.', 'Bölüm $\\dfrac{1}{\\sin 20^\\circ}$, yani kosekant 20°.'] },
    { code: 'AYT_Sayisal-0157', first: '$\\sin 2x = 2\\sin x\\cos x = 2\\tan x\\cos^2 x$.', steps: ['Pay: $2\\tan x(1 - \\cos^2 x) = 2\\tan x\\sin^2 x$.', '$\\sin^2 x$ sadeleşir: $2\\tan x$.'] },
    { code: 'AYT_Sayisal-0161', first: '$\\sec^2 x - \\tan^2 x = 1$; pay $1 - \\cos 2x$ olur.', steps: ['$1 - \\cos 2x = 2\\sin^2 x$.', '$\\dfrac{2\\sin^2 x}{\\tan x} = 2\\sin x\\cos x = \\sin 2x$.'] },
    { code: 'AYT_Sayisal-0163', first: '$\\dfrac{1}{1 + \\cot x} = \\dfrac{\\sin x}{\\sin x + \\cos x}$.', steps: ['Payda eşitle: pay $\\sin x(\\sin x - \\cos x) - \\sin x(\\sin x + \\cos x) = -2\\sin x\\cos x$.', 'Payda: $\\sin^2 x - \\cos^2 x = -\\cos 2x$.', '$\\dfrac{-\\sin 2x}{-\\cos 2x} = \\tan 2x$.'] },
    { code: 'AYT_Sayisal-0169', first: '$\\sin^2 2x = 4\\sin^2 x\\cos^2 x$: pay bir tam kare.', steps: ['Pay: $2(\\cos^2 x + \\sin^2 x)^2 = 2$.', 'Payda: $2(\\cos^2 x - \\sin^2 x)(\\cos^2 x + \\sin^2 x) = 2\\cos 2x$.', 'Bölüm $\\dfrac{1}{\\cos 2x} = \\sec 2x$.'] },
    { code: 'AYT_Sayisal-0159', first: 'İki kirişin karesini kosinüs teoremiyle yaz.', steps: ['$|RS|^2 = 2 - 2\\cos\\theta$. $PR$’yi gören açı $90^\\circ - \\theta$: $|RP|^2 = 2 - 2\\sin\\theta$.', 'İfade: $\\dfrac{2 - 2\\cos\\theta}{2\\sin\\theta} = \\dfrac{1 - \\cos\\theta}{\\sin\\theta}$.', '$\\dfrac{2\\sin^2\\frac{\\theta}{2}}{2\\sin\\frac{\\theta}{2}\\cos\\frac{\\theta}{2}} = \\tan\\dfrac{\\theta}{2}$.'] },
    { code: 'AYT_Sayisal-0162', first: 'Alanları eşitle: $\\dfrac{1}{2} \\cdot 12 \\cdot 18 \\cdot \\sin 2\\theta = \\dfrac{1}{2} \\cdot 8 \\cdot 9 \\cdot \\sin\\theta$.', steps: ['$216 \\cdot 2\\sin\\theta\\cos\\theta = 72\\sin\\theta$: $\\cos\\theta = \\dfrac{1}{6}$.', 'Kırmızı üçgenin üçüncü kenarı: $8^2 + 9^2 - 2 \\cdot 8 \\cdot 9 \\cdot \\dfrac{1}{6} = 121$, yani 11.', 'Çevre $8 + 9 + 11 = 28$.'] },
    { code: 'AYT_Sayisal-0164', first: 'Birinci alandan $\\sin x$’i bul: $4 \\cdot 8 \\cdot \\sin x = 24$.', steps: ['$\\sin x = \\dfrac{3}{4}$, $\\cos x = \\dfrac{\\sqrt{7}}{4}$.', '$\\sin 2x = 2 \\cdot \\dfrac{3}{4} \\cdot \\dfrac{\\sqrt{7}}{4} = \\dfrac{3\\sqrt{7}}{8}$.', 'İkinci alan $4 \\cdot 6 \\cdot \\dfrac{3\\sqrt{7}}{8} = 9\\sqrt{7}$.'] },
    { code: 'AYT_Sayisal-0171', first: '$\\sin x = \\dfrac{41h}{a}$ ve $\\sin 2x = \\dfrac{80h}{a}$: oranlarını al.', steps: ['$\\dfrac{\\sin 2x}{\\sin x} = 2\\cos x = \\dfrac{80}{41}$, $\\cos x = \\dfrac{40}{41}$.', 'Şekil 1’de $\\cos x = \\dfrac{120}{a}$.', '$a = 123$ cm.'] },
    { code: 'AYT_Sayisal-0168', first: '9’u $9\\sin^2 x + 9\\cos^2 x$ diye yaz.', steps: ['$2\\sin 2x = 7\\cos^2 x$, yani $4\\sin x\\cos x = 7\\cos^2 x$.', 'Aralıkta $\\cos x \\neq 0$: $4\\sin x = 7\\cos x$.', '$\\cot x = \\dfrac{\\cos x}{\\sin x} = \\dfrac{4}{7}$.'] },
  ],
};
