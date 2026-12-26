import { PQR, ROWS, form, not, truth } from '../logic.js';
import { ek, int, pick, quiz, range, shuffle, statements, until } from '../make.js';

export const prime = (v) => v > 1 && range(2, Math.floor(Math.sqrt(v))).every((d) => v % d !== 0);
const tr = (v) => (v < 0 ? `(${v})` : `${v}`);

/** Harita sahnesinin iddiaları: p koşul, q sonuç; yaz: ikisinin sayılı hâli. */
export const CLAIMS = {
  kare: { ad: '$a < b$ ise $a^2 < b^2$', lo: -5, hi: 5, p: (a, b) => a < b, q: (a, b) => a * a < b * b, yaz: (a, b) => [`$${a} < ${b}$`, `$${a * a} < ${b * b}$`] },
  carpim: { ad: '$a \\cdot b > 0$ ise $a > 0$', lo: -5, hi: 5, p: (a, b) => a * b > 0, q: (a) => a > 0, yaz: (a, b) => [`$${tr(a)} \\cdot ${tr(b)} > 0$`, `$${a} > 0$`] },
  bolen: { ad: '$a \\mid 12$ ve $b \\mid 12$ ise $(a + b) \\mid 12$', lo: 1, hi: 12, p: (a, b) => 12 % a === 0 && 12 % b === 0, q: (a, b) => 12 % (a + b) === 0, yaz: (a, b) => [`$${a} \\mid 12$ ve $${b} \\mid 12$`, `$${a + b} \\mid 12$`] },
};
const breaks = (s) => CLAIMS[s.iddia].p(s.a, s.b) && !CLAIMS[s.iddia].q(s.a, s.b);

/** Hatalı ispatlar: [satır, gerekçe, sayılar(v) → [sol, sağ]]; bad: hatanın yapıldığı satır. */
export const PROOFS = {
  bir: { ad: '2 = 1', sayi: 'a = b', bad: 4, why: '$a = b$ iken $a - b = 0$; sıfıra bölünmez.', rel: '=', lines: [
    ['a = b', 'başlangıç', (v) => [v, v]], ['a² = a · b', 'a ile çarp', (v) => [v * v, v * v]], ['a² − b² = a · b − b²', 'b² çıkar', () => [0, 0]],
    ['(a − b)(a + b) = b(a − b)', 'çarpanlara ayır', () => [0, 0]], ['a + b = b', 'a − b ile böl', (v) => [2 * v, v]], ['2b = b, yani 2 = 1', 'b ile böl', () => [2, 1]]] },
  kok: { ad: '4 = 5', sayi: null, bad: 3, why: '$\\sqrt{x^2} = |x|$: $\\left|4 - \\dfrac{9}{2}\\right| = \\left|5 - \\dfrac{9}{2}\\right|$ yazılmalıydı.', rel: '=', lines: [
    ['16 − 36 = 25 − 45', 'başlangıç', () => [-20, -20]], ['4² − 9 · 4 + 81/4 = 5² − 9 · 5 + 81/4', '81/4 ekle', () => [0.25, 0.25]], ['(4 − 9/2)² = (5 − 9/2)²', 'kare olarak yaz', () => [0.25, 0.25]],
    ['4 − 9/2 = 5 − 9/2', 'karekök al', () => [-0.5, 0.5]], ['4 = 5', '9/2 ekle', () => [4, 5]]] },
  yon: { ad: '(a − b)² < 0', sayi: 'a', bad: 1, why: '$a < b$ iken $a - b$ negatif; negatifle çarpınca yön değişmeliydi.', rel: '<', lines: [
    ['a < b', 'başlangıç', (v) => [v, v + 1]], ['a(a − b) < b(a − b)', 'a − b ile çarp', (v) => [-v, -v - 1]], ['a² − ab < ab − b²', 'dağıt', (v) => [-v, -v - 1]],
    ['a² − 2ab + b² < 0', 'sola topla', () => [1, 0]], ['(a − b)² < 0', 'kare olarak yaz', () => [1, 0]]] },
};

/** Sayı tablosu sahnesi: AB iki basamaklı. */
export const FACTS = { p: ['AB 4’ün katı', (A, B) => (10 * A + B) % 4 === 0], q: ['A + B = 10', (A, B) => A + B === 10], r: ['A > B', (A, B) => A > B] };
export const FORMS = [
  [['ise', 'p', ['ise', 'q', 'r']], 0], [['ve', not(['ise', 'p', 'q']), 'r'], 1], [['veya', ['ise', 'p', 'q'], 'r'], 0],
  [['ise', ['ve', 'p', 'q'], 'r'], 0], [['ve', 'p', not(['veya', 'q', 'r'])], 1], [['veya', ['ise', 'p', not('r')], 'q'], 0],
  [['ise', not('p'), ['veya', 'q', 'r']], 0], [['veya', ['ise', not('p'), 'q'], not('r')], 0], [['ise', ['ve', 'p', 'q'], not('r')], 0], [['ve', ['ise', 'p', 'q'], ['ve', not('q'), 'r']], 1],
];
const OUTER = { ise: '“İse” yalnız $1 \\Rightarrow 0$ iken yanlıştır.', ve: '“Ve” doğruysa iki yanı da 1’dir.', veya: '“Veya” yanlışsa iki yanı da 0’dır.' };
const rename = (x, map) => (typeof x === 'string' ? map[x] ?? x : Array.isArray(x) ? x.map((y, i) => (i ? rename(y, map) : y)) : x);
/** Tek doğruluk yerleşimi olan bir bileşik önerme: { f, want, env }. */
function locked(rng) {
  const [base, want] = pick(rng, FORMS); const names = shuffle(rng, PQR); const f = rename(base, Object.fromEntries(PQR.map((n, i) => [n, names[i]])));
  return { f, want, env: ROWS.find((e) => truth(f, e) === Boolean(want)) };
}
const told = ({ f, want }) => `$${form(f)}$ önermesi **${want ? 'doğru' : 'yanlış'}** olduğuna göre`;
const values = (env) => `${PQR.map((n) => `$${n} \\equiv ${+env[n]}$`).join(', ')}.`;

const FACT = {
  cift: ['AB sayısı çifttir.', (A, B) => B % 2 === 0], asal: ['AB sayısı asaldır.', (A, B) => prime(10 * A + B)], kare: ['AB sayısı bir tam karedir.', (A, B) => Number.isInteger(Math.sqrt(10 * A + B))],
  buyuk: ['$A > B$', (A, B) => A > B], bol: [(v) => `AB sayısı ${ek(v, 'e')} tam bölünür.`, (A, B, v) => (10 * A + B) % v === 0], top: [(v) => `$A + B = ${v}$`, (A, B, v) => A + B === v],
  carp: [(v) => `$A \\cdot B = ${v}$`, (A, B, v) => A * B === v], kat: [(v) => `$A = ${v}B$`, (A, B, v) => A === v * B],
};
const fact = (kind, v) => ({ id: [kind, v ?? 0], text: typeof FACT[kind][0] === 'string' ? FACT[kind][0] : FACT[kind][0](v), ok: (n) => FACT[kind][1](Math.floor(n / 10), n % 10, v) });
const wide = (rng) => pick(rng, [() => fact('cift'), () => fact('asal'), () => fact('buyuk'), () => fact('bol', pick(rng, [3, 4, 5, 6, 9])), () => fact('bol', pick(rng, [3, 4]))])();
const tight = (rng) => pick(rng, [() => fact('kare'), () => fact('top', int(rng, 5, 13)), () => fact('top', int(rng, 5, 13)), () => fact('carp', pick(rng, [6, 8, 12, 18, 24])), () => fact('kat', pick(rng, [2, 3]))])();
const TWO = range(10, 99);

/** Tek satırda tek–çift önermesi: f(n) ile n’nin paritesi; [metin, f(n) çiftken n çift mi?]. */
const PAR = [['çift', 'çifttir'], ['tek', 'tektir']];
function parity(rng) {
  const [a, b, sq] = [pick(rng, [1, 3, 5, 7]), int(rng, 1, 9), rng() < 0.4]; const f = sq ? `n^2 + ${b}` : `${a === 1 ? '' : a}n + ${b}`; const p = int(rng, 0, 1); const q = (p + b) % 2; // 0 çift, 1 tek
  return { f, p, q, F: (k) => `$${f}$ ${PAR[k][0]}`, Fd: (k) => `$${f}$ ${PAR[k][1]}`, N: (k) => `$n$ ${PAR[k][0]}`, Nd: (k) => `$n$ ${PAR[k][1]}` };
}

const GUESS = [
  ...[5, 11, 17, 41].map((c) => [`n^2 + n + ${c}`, 'dogal', c - 1, 1, `${c - 1} \\cdot ${c} + ${c} = ${c} \\cdot ${c}`]), ...[5, 11, 17, 41].map((c) => [`n^2 - n + ${c}`, 'pozitif', c, 1, `${c}^2 - ${c} + ${c} = ${c}^2`]),
  ...[3, 5, 11, 29].map((c) => [`2n^2 + ${c}`, 'dogal', c, 1, `2 \\cdot ${c}^2 + ${c} = ${c} \\cdot ${2 * c + 1}`]),
  ['6n + 1', 'pozitif', 4, 1, '6 \\cdot 4 + 1 = 25'], ['6n - 1', 'pozitif', 6, 1, '6 \\cdot 6 - 1 = 35'], ['4n + 3', 'dogal', 3, 1, '4 \\cdot 3 + 3 = 15'], ['30n + 1', 'pozitif', 3, 1, '30 \\cdot 3 + 1 = 91 = 7 \\cdot 13'], ['n^2 + 4', 'tek', 9, 2, '9^2 + 4 = 85 = 5 \\cdot 17'],
];
const WHO = { dogal: 'doğal sayısı', pozitif: 'pozitif tam sayısı', tek: 'pozitif tek sayısı' };
const WORDS = [['İspatlanmadan doğru kabul edilen önermeye', 'Aksiyom'], ['Doğruluğu ispatlanan önermeye', 'Teorem'], ['Bir terimin ne anlama geldiğini belirten ifadeye', 'Tanım'], ['Bir teoremde doğru kabul edilen koşula', 'Hipotez'], ['Bir teoremde hipotezden çıkarılacak sonuca', 'Hüküm']];

/** Aksine örnek soruları: iddia, sayı havuzu, koşul p, sonuç q; fit yalnız yazım sırasıdır, koşula karışmaz. */
const REFUTE = [
  { id: 'bolen', ad: '$a \\mid c$ ve $b \\mid c$ ise $(a + b) \\mid c$', pool: (r) => [int(r, 1, 6), int(r, 1, 6), pick(r, [12, 18, 20, 24, 30, 36, 60])], fit: ([a, b]) => a < b, p: ([a, b, c]) => c % a === 0 && c % b === 0, q: ([a, b, c]) => c % (a + b) === 0, all: true },
  { id: 'carpan', ad: '$a \\mid (b \\cdot c)$ ise $a \\mid b$ ya da $a \\mid c$', pool: (r) => [pick(r, [4, 6, 8, 10, 12]), int(r, 2, 15), int(r, 2, 15)], fit: ([, b, c]) => b < c, p: ([a, b, c]) => (b * c) % a === 0, q: ([a, b, c]) => b % a === 0 || c % a === 0 },
  { id: 'kare', ad: '$a < b$ ise $a^2 < b^2$', pool: (r) => [int(r, -7, 7), int(r, -7, 7)], p: ([a, b]) => a < b, q: ([a, b]) => a * a < b * b },
  { id: 'ters', ad: '$a < b$ ise $\\dfrac{1}{a} > \\dfrac{1}{b}$', pool: (r) => [pick(r, [-6, -4, -3, -2, 2, 3, 4, 5]), pick(r, [-5, -3, -2, 2, 3, 6, 8])], p: ([a, b]) => a < b, q: ([a, b]) => 1 / a > 1 / b },
  { id: 'cift', ad: '$a \\cdot b$ çift ise $a$ çifttir', pool: (r) => [int(r, 1, 12), int(r, 1, 12)], p: ([a, b]) => (a * b) % 2 === 0, q: ([a]) => a % 2 === 0 },
  { id: 'asal', ad: '$a$ ve $b$ farklı asal sayılar ise $a + b$ çifttir', pool: (r) => [pick(r, [2, 2, 3, 5, 7, 9]), pick(r, [3, 5, 7, 11, 13, 15])], fit: ([a, b]) => a < b, p: ([a, b]) => prime(a) && prime(b), q: ([a, b]) => (a + b) % 2 === 0 },
];

const BANK = [
  ['$n^2 + n$ çifttir.', true, '$n(n + 1)$: ardışık iki sayıdan biri çifttir.', ['n^2 + n', 2, 0]], ['$n^2 + n + 1$ tektir.', true, '$n(n + 1)$ çift; 1 eklenince tek olur.', ['n^2 + n + 1', 2, 1]],
  ['$n^3 - n$ sayısı 3’ün katıdır.', true, '$(n - 1)n(n + 1)$: ardışık üç sayıdan biri 3’ün katıdır.', ['n^3 - n', 3, 0]], ['$(n + 1)^2 - n^2$ tektir.', true, 'Geriye $2n + 1$ kalır.', ['(n + 1)^2 - n^2', 2, 1]],
  ['$(2n + 1)^2$ sayısının 4’e bölümünden kalan 1’dir.', true, '$4n^2 + 4n + 1 = 4(n^2 + n) + 1$.', ['(2n + 1)^2', 4, 1]], ['$n^2 + 1$ tektir.', false, '$n = 1$ için 2.', ['n^2 + 1', 2, 1]],
  ['$3n$ çifttir.', false, '$n = 1$ için 3.', ['3n', 2, 0]], ['$n^2$ sayısı 4’ün katıdır.', false, '$n = 1$ için 1.', ['n^2', 4, 0]], ['$n^2 + 2n$ sayısı 3’ün katıdır.', false, '$n = 2$ için 8.', ['n^2 + 2n', 3, 0]],
  ['$n^2 - n$ sayısı 4’ün katıdır.', false, '$n = 2$ için 2.', ['n^2 - n', 4, 0]], ['$n^2 + n + 3$ sayısı 3’ün katıdır.', false, '$n = 1$ için 5.', ['n^2 + n + 3', 3, 0]],
];

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
/** Hatalı çözümler: ilk satır verilen; bad: hatanın yapıldığı adım (0’dan). env: satırları sınayan değer. */
const FLAWS = [
  (rng) => { const c = int(rng, 2, 9); return { env: { x: c }, bad: 3, why: `$x = ${c}$ iken $x - ${c} = 0$; sıfıra bölünmüş.`, lines: [['x', '=', c], ['x^2', '=', `${c}x`], [`x^2 - ${c * c}`, '=', `${c}x - ${c * c}`], [`(x - ${c})(x + ${c})`, '=', `${c}(x - ${c})`], [`x + ${c}`, '=', c], ['x', '=', 0]] }; },
  (rng) => { const m = int(rng, 1, 6); const n = m + int(rng, 1, 3); const s = m + n; const h = s % 2 ? `\\dfrac{${s}}{2}` : `${s / 2}`; const k = s % 2 ? `\\dfrac{${s * s}}{4}` : `${(s * s) / 4}`; return { env: {}, bad: 2, why: '$x^2 = y^2$ ise $x = y$ ya da $x = -y$; işaret atlanmış.', lines: [[`${m}^2 - ${s} \\cdot ${m}`, '=', `${n}^2 - ${s} \\cdot ${n}`], [`${m}^2 - ${s} \\cdot ${m} + ${k}`, '=', `${n}^2 - ${s} \\cdot ${n} + ${k}`], [`\\left(${m} - ${h}\\right)^2`, '=', `\\left(${n} - ${h}\\right)^2`], [`${m} - ${h}`, '=', `${n} - ${h}`], [m, '=', n]] }; },
  (rng) => { const [a, b, d, t] = [int(rng, 2, 5), int(rng, 1, 9), int(rng, 1, 4), int(rng, 1, 6)]; const e = b + a * d + a * t; return { env: { x: 0 }, bad: 3, why: `$-${a}$ ile bölününce yön değişmeliydi: $x > -${t}$.`, lines: [[`${b} - ${a}(x - ${d})`, '<', e], [`${b} - ${a}x + ${a * d}`, '<', e], [`${b + a * d} - ${a}x`, '<', e], [`-${a}x`, '<', a * t], ['x', '<', -t]] }; },
  (rng) => { const [a, b, d, x] = [int(rng, 2, 5), int(rng, 1, 9), int(rng, 1, 4), int(rng, 1, 9)]; const e = b - a * (x - d); return { env: { x }, bad: 1, why: `$-${a} \\cdot (-${d}) = +${a * d}$ olmalıydı.`, lines: [[`2(${b} - ${a}(x - ${d}))`, '=', 2 * e], [`${b} - ${a}(x - ${d})`, '=', e], [`${b} - ${a}x - ${a * d}`, '=', e], [`-${a}x`, '=', e - b + a * d], ['x', '=', x - 2 * d]] }; },
  (rng) => { const [q, k, r, s] = [int(rng, 2, 6), int(rng, 1, 5), int(rng, 6, 12), int(rng, 1, 9)]; const x = q * r - q * k; return { env: { x }, bad: 1, why: 'Payda bütün paya bölünür; $x$ de bölünmeliydi.', lines: [[`\\dfrac{x + ${q * k}}{${q}} + ${s}`, '=', r + s], [`\\dfrac{x + ${q * k}}{${q}}`, '=', r], [`x + ${k}`, '=', r], ['x', '=', r - k]] }; },
  (rng) => { const [d, c] = until(rng, () => [int(rng, 4, 9), int(rng, 1, 7)], ([x, y]) => y < x); const g = d - c; return { env: { x: c }, bad: 3, why: `$\\sqrt{(x - ${d})^2} = |x - ${d}|$; $x < ${d}$ iken $${d} - x$ olur.`, lines: [['x', '=', c], [`x - ${d}`, '=', -g], [`(x - ${d})^2`, '=', g * g], [`\\sqrt{(x - ${d})^2}`, '=', g], [`x - ${d}`, '=', g], ['x', '=', d + g]] }; },
];

const MASKS = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]];
const SIGNS = [1, -1].flatMap((a) => [1, -1].flatMap((b) => [1, -1].map((c) => [a, b, c])));
const signText = (s) => `$${s.map((x) => (x > 0 ? '+' : '-')).join(',\\ ')}$`;
const signOf = (mask, s) => mask.reduce((p, m, i) => (m ? p * s[i] : p), 1);

const VENN = [['s(A)', (x, y, z) => x + z], ['s(B)', (x, y, z) => y + z], ['s(A \\cup B)', (x, y, z) => x + y + z], ['s(A \\cap B)', (x, y, z) => z], ['s(A \\setminus B)', (x) => x], ['s(B \\setminus A)', (x, y) => y]];
const SETS = [['A \\cup B', (e) => e.A || e.B], ['A \\cap B', (e) => e.A && e.B], ['A \\cap C', (e) => e.A && e.C], ['B \\cup C', (e) => e.B || e.C], ['A \\setminus B', (e) => e.A && !e.B], ['B \\cap C', (e) => e.B && e.C], ['C \\setminus A', (e) => e.C && !e.A], ['C', (e) => e.C], ['A', (e) => e.A], ['B', (e) => e.B]];
const PLACES = [1, 0].flatMap((A) => [1, 0].flatMap((B) => [1, 0].map((C) => ({ A, B, C }))));

/** k√m; ÖSYM’deki gibi tek kök içinde yazılır. */
const surd = ([k, m]) => (m === 1 ? `${k}` : `\\sqrt{${k * k * m}}`);
const NUMS = { p: ['$a$ sayısı irrasyoneldir.', ([a]) => a[1] !== 1], q: ['$a \\cdot b$ sayısı rasyoneldir.', ([a, b]) => a[1] === b[1]], r: ['$\\dfrac{c}{b}$ sayısı bir tam sayıdır.', ([, b, c]) => b[1] === c[1] && c[0] % b[0] === 0] };

export default {
  id: 'ispat-yontemleri',
  scenes: {
    asal: { title: 'Hep asal mı?', initial: { c: 41, n: 0 }, smooth: ['n'] },
    harita: { title: 'Aksine örnek avı', initial: { iddia: 'kare', a: 2, b: 4, acik: 0 } },
    nokta: { title: 'Resimle ispat', initial: { iddia: 'iki', k: 2, es: 0 } },
    kok2: { title: 'İki kare bir kareye eşit olur mu?', initial: { a: 5, b: 4 } },
    satir: { title: 'Hatalı ispat', initial: { ispat: 'bir', v: 3, koy: 0, sec: -1 } },
    coz: { title: 'Önermeden sayıya', initial: { f: 0, p: 1, q: 1, r: 1 } },
  },
  stops: [
    {
      id: 'ornek', short: 'Örnek yetmez', title: 'Bin örnek ispat değildir',
      scene: 'asal', setup: { c: 41, n: 0 },
      wonder: {
        say: '$n^2 + n + 41$ ifadesinde $n$ yerine 0’dan 39’a kadar bütün sayılar yazıldı. 40 denemenin 40’ında da **asal** sayı çıktı.',
        ask: '“Her doğal sayı için asaldır” diyebilir miyiz?',
        options: ['Evet, 40 örnek yeter', 'Hayır, 100 örnek gerekir', 'Hayır, hiçbir sayıda örnek yetmez'], answer: 2,
        why: '$n = 40$ için $40 \\cdot 41 + 41 = 41 \\cdot 41$: asal değil. Kaç örnek denersen dene, denenmeyen sayılar kalır.',
      },
      mission: {
        say: 'Yeşil: asal çıktı. Kırmızı: iddia bozuldu.',
        goals: [{ text: '$n^2 + n + 11$ için iddiayı bozan **ilk** $n$’yi bul.', done: (s) => s.c === 11 && s.n === 10 }, { text: '$n^2 + n + 41$ için iddiayı bozan **ilk** $n$’yi bul.', done: (s) => s.c === 41 && s.n === 40 }],
        hints: ['$c = 11$ seç, $n$’yi birer birer artır.', 'İlkinde $n = 10$ bozdu: $c$’nin bir eksiği.'],
        sample: { c: 41, n: 40 },
      },
      story: [
        { say: 'Sırayla dene: 41, 43, 47, 53, 61, … Hepsi asal.', set: { c: 41, n: 4 } },
        { say: '39’a kadar geldik: 40 denemenin 40’ı da asal. İddia doğru **görünüyor**.', set: { n: 39 } },
        { say: '$n = 40$: $40 \\cdot 41 + 41 = 41 \\cdot 41$. Tek örnek iddiayı **çürüttü**.', set: { n: 40 } },
        { say: 'Neden tam burada? $n(n + 1) + c$ ifadesinde $n = c - 1$ yazınca $(c - 1)c + c = c^2$ çıkar. $c = 11$ için $n = 10$.', set: { c: 11, n: 10 } },
        { say: 'Örnek, denenen sayılar için konuşur. “**Her** $n$ için” demek gerekçe ister: işte ispat budur.', set: {} },
      ],
      rule: '- “Her $n$ için” diyen bir iddia örnekle **ispatlanmaz**.\n- Tek **aksine örnek** onu çürütür.\n- **Aksiyom** ispatsız kabul edilir; **teorem** ispatlanır.\n- Teorem $p \\Rightarrow q$ biçimindedir: $p$ hipotez, $q$ hüküm.',
      hook: { icon: '🦢', cue: 'Bin örnek neden ispat değildir?', line: 'Bin beyaz kuğu yetmez, bir siyah kuğu yıkar.', means: '“Bütün kuğular beyazdır” sözünü bin beyaz kuğu ispatlamaz; göremediklerin kalır. Ama bir siyah kuğu sözü yıkar.' },
      check: (rng) => {
        if (rng() < 0.2) {
          const [ask, right] = pick(rng, WORDS);
          return quiz(rng, { stem: `${ask} ne ad verilir?`, right, wrong: WORDS.filter(([, w]) => w !== right).map(([a, w]) => [w, `${a} ${w.toLocaleLowerCase('tr')} denir.`]), first: 'Kabul mü, ispat mı, anlam mı soruluyor?', solution: [`${ask} **${right.toLocaleLowerCase('tr')}** denir.`], data: { ask } });
        }
        const [f, who, n, step, why] = pick(rng, GUESS);
        return quiz(rng, {
          stem: `“Her $n$ ${WHO[who]} için $${f}$ asaldır.” iddiasını çürüten **en küçük** $n$ kaçtır?`, right: n, valid: (v) => v >= 0, step,
          wrong: [[n - step, 'Bu değerde sonuç hâlâ asal.'], [n + step, 'Daha küçük bir $n$ de iddiayı bozuyor.'], [n + 2 * step, null], [n - 2 * step, 'Bu değerde sonuç hâlâ asal.']],
          first: 'Sırayla dene; ortak çarpan çıkaran $n$’yi ara.', solution: [`$${why}$: asal değil.`, 'Daha küçük değerlerde sonuç hep asal çıkar.'], data: { f, who },
        });
      },
    },
    {
      id: 'aksine', short: 'Aksine örnek', title: 'Koşulu tut, sonucu boz',
      scene: 'harita', setup: { iddia: 'kare', a: 2, b: 4, acik: 0 },
      wonder: {
        say: 'İddia: “$a < b$ ise $a^2 < b^2$.” Doğal sayılarda hep tuttu; $a$ ve $b$ artık **tam sayı**.',
        ask: 'Hangi çift iddiayı çürütür?',
        options: ['$a = 5$, $b = 3$', '$a = -3$, $b = 2$', '$a = 2$, $b = 6$'], answer: 1,
        why: '$-3 < 2$ koşulu **sağlanıyor**, ama $9 < 4$ yanlış. $(5, 3)$ koşulu sağlamadığı için iddia hakkında bir şey söylemez.',
      },
      mission: {
        say: 'Bir kutuya dokun: yatay $a$, dikey $b$. Koşul ve sonuç ışıklarına bak.',
        goals: [{ text: '“$a < b$ ise $a^2 < b^2$” iddiasını çürüt.', done: (s) => s.iddia === 'kare' && breaks(s) }, { text: '“$a \\mid 12$ ve $b \\mid 12$ ise $(a + b) \\mid 12$” iddiasını çürüt.', done: (s) => s.iddia === 'bolen' && breaks(s) }],
        hints: ['Negatif bir $a$ dene.', '12’nin iki bölenini seç; toplamları 12’yi bölmesin.'],
        sample: { iddia: 'bolen', a: 4, b: 1 },
      },
      story: [
        { say: '$(5, 3)$: $5 < 3$ değil. Koşul sağlanmadı; iddia bu çift için **susuyor**.', set: { iddia: 'kare', a: 5, b: 3, acik: 0 } },
        { say: '$(2, 4)$: koşul tamam, $4 < 16$ da doğru. İddiaya uyuyor; ama bu bir ispat değil.', set: { a: 2, b: 4 } },
        { say: '$(-3, 2)$: koşul tamam, $9 < 4$ yanlış. **Aksine örnek** bulundu, iddia çürüdü.', set: { a: -3, b: 2 } },
        { say: 'Haritanın tamamı: kırmızılarda koşul tutuyor, sonuç bozuluyor. İddia negatifleri unutmuş.', set: { acik: 1 } },
        { say: 'Bölen iddiası: $4 \\mid 12$ ve $1 \\mid 12$, ama $5 \\nmid 12$. Bir kırmızı kutu yeter.', set: { iddia: 'bolen', a: 4, b: 1 } },
      ],
      rule: 'Aksine örnek iki işi birden yapar:\n\n1. **Koşulu** sağlar.\n2. **Sonucu** bozar.\n\nŞıklarda önce koşulu denetle; sağlamayanı ele. Aramaya 0, 1, negatifler ve kesirlerle başla.',
      hook: { icon: '🎯', cue: 'Aksine örnek hangi iki işi birden yapar?', line: 'Koşulu tut, sonucu boz.', means: '“Yağmur yağarsa maç olmaz” sözünü ancak yağmurlu **ve** maçlı bir gün çürütür. Güneşli gün söz hakkında bir şey söylemez.' },
      check: (rng) => {
        const c = pick(rng, REFUTE); const names = ['a', 'b', 'c']; const show = (t) => t.map((v, i) => `$${names[i]} = ${v}$`).join(', '); const fit = c.fit ?? (() => true);
        const right = until(rng, c.pool, (t) => fit(t) && c.p(t) && !c.q(t)); const used = new Set([show(right)]); const wrong = [];
        while (wrong.length < 4) { const dull = !c.all && wrong.length % 2 === 0; const t = until(rng, c.pool, (x) => fit(x) && !used.has(show(x)) && (dull ? !c.p(x) : c.p(x) && c.q(x))); used.add(show(t)); wrong.push([show(t), dull ? 'Koşul sağlanmıyor; iddia bu sayılar için bir şey söylemez.' : 'Koşul da sonuç da sağlanıyor; bu örnek iddiaya uyar.']); }
        return quiz(rng, { stem: `“${c.ad}.” önermesinin yanlış olduğu **aksine örnekle** gösterilecektir. Aşağıdakilerden hangisi bu örnek olabilir?`, right: show(right), wrong, first: 'Koşulu sağlayan, sonucu bozan sayıları ara.', solution: [`${show(right)}: koşul sağlanır, sonuç sağlanmaz.`], data: { id: c.id } });
      },
    },
    {
      id: 'dogrudan', short: 'Doğrudan ispat', title: 'Harf, bütün sayılar adına konuşur',
      scene: 'nokta', setup: { iddia: 'iki', k: 2, es: 0 },
      wonder: {
        say: 'İddia: “İki tek sayının toplamı çifttir.” $3 + 5 = 8$, $7 + 9 = 16$, $11 + 1 = 12$, …',
        ask: 'Hangisi bunu **bütün** tek sayılar için gösterir?',
        options: ['1000 örnek daha denemek', '$(2a + 1) + (2b + 1) = 2(a + b + 1)$ yazmak', 'Aksine örnek bulamamak'], answer: 1,
        why: '$a$ ve $b$ hangi tam sayı olursa olsun sonuç 2’nin katı. Harf, bütün tek sayıları aynı anda temsil eder.',
      },
      mission: {
        say: 'Resmi yeniden düzenle; gerekçe sayıya bağlı mı, değil mi bak.',
        goals: [{ text: 'Ardışık üç sayıyı **eşit** üç sütuna çevir.', done: (s) => s.iddia === 'uc' && s.es === 1 }, { text: 'Kenarı **9** olan karenin noktalarını ikişerle.', done: (s) => s.iddia === 'kare' && s.k === 4 && s.es === 1 }],
        hints: ['“Üç ardışık” resmini aç, düzenle düğmesine bas.', 'Kenar $2k + 1$: $k$ kaç olmalı?'],
        sample: { iddia: 'kare', k: 4, es: 1 },
      },
      story: [
        { say: 'Tek sayının tanımı: ikililer ve **bir** artan. $2a + 1$ ve $2b + 1$.', set: { iddia: 'iki', k: 2, es: 0 } },
        { say: 'İki artan birleşti, bir ikili daha oldu: $(2a + 1) + (2b + 1) = 2(a + b + 1)$.', set: { es: 1 } },
        { say: 'Sayılar değişti, gerekçe değişmedi. İspatı yapan örnek değil, **tanım**.', set: { k: 4 } },
        { say: 'Ardışık üç sayı: $(n - 1) + n + (n + 1) = 3n$. Büyükten bir kare küçüğe geçince sütunlar eşitlenir.', set: { iddia: 'uc', k: 3, es: 1 } },
        { say: 'Tek sayının karesi: $(2k + 1)^2 = 2(2k^2 + 2k) + 1$. İkişerlenince hep bir nokta kalır.', set: { iddia: 'kare', k: 3, es: 1 } },
      ],
      rule: '**Doğrudan ispat:** hipotezi doğru kabul et, tanımı harfle yaz, işlemle hükme ulaş.\n\n- Çift $2k$, tek $2k + 1$\n- 3’ün katı $3k$\n- Ardışık: $n$, $n + 1$, $n + 2$\n- İki ayrı sayı için **iki ayrı harf**: $2a + 1$ ve $2b + 1$',
      hook: { icon: '🔤', cue: 'Bir iddia bütün sayılar için nasıl gösterilir?', line: 'Örnek bir sayıyı, harf hepsini konuşturur.', means: '$2k + 1$ yazdığında 1, 3, 5, 7, … aynı anda masadadır. Harfle yapılan işlem hepsi için bir kerede yapılmış olur.' },
      check: (rng) => {
        const kind = pick(rng, ['oncul', 'oncul', 'kalan', 'ardisik']);
        if (kind === 'oncul') {
          const items = until(rng, () => shuffle(rng, BANK).slice(0, 3), (l) => l.some(([, ok]) => ok) && l.some(([, ok]) => !ok));
          return statements(rng, { stem: '$n$ bir tam sayı olmak üzere,', items: items.map(([t, ok, why]) => [t, ok, why]), first: 'Doğru görüneni harfle göster, şüphelendiğini sayıyla dene.', data: { kind, items: items.map((x) => x[3]) } });
        }
        if (kind === 'kalan') {
          const c = int(rng, 1, 14);
          return quiz(rng, { stem: `$n$ bir tek sayı olduğuna göre, $n^2 + ${c}$ sayısının 4 ile bölümünden kalan kaçtır?`, right: (1 + c) % 4, wrong: [0, 1, 2, 3].map((v) => [v, v === c % 4 ? '$n^2$’nin kalanı 0 değil, 1.' : null]), count: 4, valid: (v) => v < 4 && v >= 0, first: '$n = 2k + 1$ yaz.', solution: ['$n^2 = 4(k^2 + k) + 1$: kalan 1.', `$1 + ${c} = ${1 + c}$; 4 ile bölümünden kalan ${(1 + c) % 4}.`], data: { kind, c } });
        }
        const m = int(rng, 3, 12); const right = m % 2 ? 0 : m / 2;
        return quiz(rng, { stem: `Ardışık ${m} tam sayının toplamının ${m} ile bölümünden kalan kaçtır?`, right, valid: (v) => v >= 0 && v < m, wrong: [[m % 2 ? 1 : 0, m % 2 ? 'Örneğin 1’den başlayıp dene.' : 'Sayı adedi çift olunca toplam ortadaki sayının katı olmaz.'], [m - 1, null], [1, null], [2, null]], first: 'Sayıları $n, n + 1, \\ldots$ diye yaz.', solution: [`Toplam $${m}n + (1 + 2 + \\cdots + ${m - 1}) = ${m}n + ${(m * (m - 1)) / 2}$.`, `${(m * (m - 1)) / 2} sayısının ${m} ile bölümünden kalan ${right}.`], data: { kind, m } });
      },
    },
    {
      id: 'celiski', short: 'Çelişki ve karşıt ters', title: 'Olsun de, çıkmaza var',
      scene: 'kok2', setup: { a: 5, b: 4 },
      wonder: {
        say: '$\\dfrac{7}{5} = 1{,}4$ ve $\\dfrac{17}{12} \\approx 1{,}4167$. İkisi de $\\sqrt{2} \\approx 1{,}4142$’ye çok yakın.',
        ask: 'Yeterince büyük tam sayılarla $\\dfrac{a}{b} = \\sqrt{2}$ **tam** tutar mı?',
        options: ['Evet, aranırsa bulunur', 'Hayır, hiçbir çift tutmaz', 'Yalnız çok büyük sayılarda tutar'], answer: 1,
        why: 'Tuttuğunu kabul edince işlem bizi kendisiyle çelişen bir sonuca götürüyor. Demek ki böyle bir çift yok.',
      },
      mission: {
        say: 'Büyük karenin alanı $a^2$, iki mavi karenin toplamı $2b^2$. Eşitleyebilir misin?',
        goals: [{ text: 'Farkı ne kadar küçültebilirsin? **1** birimkareye indir.', done: (s) => s.a > 2 && Math.abs(s.a ** 2 - 2 * s.b ** 2) === 1 }, { text: 'Kenarı **10’dan büyük** bir karede de farkı 1 yap.', done: (s) => s.a > 10 && Math.abs(s.a ** 2 - 2 * s.b ** 2) === 1 }],
        hints: ['$a = 3$, $b = 2$ dene.', '$(3, 2)$, $(7, 5)$, … Yeni $b$: $a + b$. Yeni $a$: $a + 2b$.'],
        sample: { a: 17, b: 12 },
      },
      story: [
        { say: '$\\sqrt{2} = \\dfrac{a}{b}$ olsaydı $a^2 = 2b^2$ olurdu: büyük kare, iki mavi kareye **eşit**.', set: { a: 7, b: 5 } },
        { say: 'Fark hep kaldı: $49 - 50 = -1$, $289 - 288 = 1$. Ama denemek ispat değildir.', set: { a: 17, b: 12 } },
        { say: '**Olsun diyelim**, kesir de en sade hâlinde olsun. $a^2 = 2b^2$ çift; öyleyse $a$ da çift: $a = 2c$.', set: {} },
        { say: '$4c^2 = 2b^2$, yani $b^2 = 2c^2$: $b$ de çift. İkisi de çiftse kesir **sade değildi**. Çelişki!', set: {} },
        { say: 'Kabulümüz bizi imkânsıza götürdü; kabul yanlış. $\\sqrt{2}$ iki tam sayının oranı olamaz.', set: { a: 7, b: 5 } },
      ],
      rule: '$p \\Rightarrow q$ doğrudan gösterilemiyorsa:\n\n- **Çelişki:** $p$ doğru, $q$ yanlış olsun de; bir çelişkiye var.\n- **Karşıt ters:** ona denk olan $q^{\\prime} \\Rightarrow p^{\\prime}$’yi göster. “$n^2$ çift ise $n$ çift” yerine “$n$ tek ise $n^2$ tek”.',
      hook: { icon: '🕵️', cue: 'Çelişki yöntemi nasıl başlar?', line: 'Olsun de, çıkmaza var.', means: 'Dedektif gibi: “Diyelim ki öyle olmadı.” İpuçları bu varsayımla çelişirse varsayım düşer, geriye ispatlamak istediğin kalır.' },
      check: (rng) => {
        const kind = pick(rng, ['karsit', 'kabul', 'karsit', 'kabul', 'kok']);
        if (kind === 'kok') {
          const m = pick(rng, [2, 3, 5, 7, 11, 13]); return quiz(rng, { stem: `“$\\sqrt{${m}}$ irrasyoneldir.” ispatında $\\sqrt{${m}} = \\dfrac{a}{b}$ kabul ediliyor ve $a = ${m}c$ olduğu bulunuyor. Buna göre $\\dfrac{b^2}{c^2}$ kaçtır?`, right: m, valid: (v) => v > 0, wrong: [[m * m, `$(${m}c)^2 = ${m * m}c^2$; bunu ${ek(m, 'e')} böl.`], [1, null], [2 * m, null], [m + 1, null]], first: `$a^2 = ${m}b^2$ yaz.`, solution: [`$(${m}c)^2 = ${m}b^2$, yani $${m * m}c^2 = ${m}b^2$.`, `$b^2 = ${m}c^2$: $b$ de ${ek(m, 'in')} katı, kesir sade değilmiş.`], data: { kind, m } });
        }
        const { f, p, q, F, Fd, N, Nd } = parity(rng); const claim = `${F(p)} ise ${Nd(q)}`; const [P, Q] = [1 - p, 1 - q];
        if (kind === 'karsit') {
          return quiz(rng, {
            stem: `$n$ bir tam sayıdır. “${claim}.” önermesi **karşıt ters** yöntemiyle ispatlanacaktır. Buna göre hangisi gösterilmelidir?`, right: `${N(Q)} ise ${Fd(P)}`,
            wrong: [[`${N(q)} ise ${Fd(p)}`, 'Bu karşıtı: yalnız yer değiştirdi.'], [`${F(P)} ise ${Nd(Q)}`, 'Bu tersi: yalnız değilleri alındı.'], [`${F(p)} ve ${Nd(Q)}`, 'Bu, çelişki yönteminin başlangıç kabulü.'], [`${N(Q)} ise ${Fd(p)}`, 'Hüküm de değiline dönmeliydi.']],
            first: 'Yer değiştir, ikisinin de değilini al.', solution: ['$p \\Rightarrow q \\equiv q^{\\prime} \\Rightarrow p^{\\prime}$.', `${N(Q)} ise ${Fd(P)}.`], data: { kind, f, p, q },
          });
        }
        return quiz(rng, {
          stem: `$n$ bir tam sayıdır. “${claim}.” önermesi **çelişki** yöntemiyle ispatlanacaktır. Başlangıçta hangisi kabul edilir?`, right: `${F(p)} ve ${Nd(Q)}`,
          wrong: [[`${F(P)} ve ${Nd(Q)}`, 'Hipotezin değili alınmaz; yalnız hükmün değili alınır.'], [`${F(p)} ve ${Nd(q)}`, 'Bu, önermenin doğru olduğu durum.'], [`${N(Q)} ise ${Fd(P)}`, 'Bu, karşıt ters; çelişki yönteminde kabul edilmez.'], [`${F(P)} ve ${Nd(q)}`, 'Hipotez doğru, hüküm yanlış kabul edilir.']],
          first: 'Hipotez doğru, hüküm yanlış olsun.', solution: ['$p \\Rightarrow q$ yalnız $p \\equiv 1$, $q \\equiv 0$ iken yanlıştır.', `Kabul: ${F(p)} ve ${Nd(Q)}.`], data: { kind, f, p, q },
        });
      },
    },
    {
      id: 'adim', short: 'Hatalı adım', title: 'Sayı koy, ilk kırılan halkayı bul',
      scene: 'satir', setup: { ispat: 'bir', v: 3, koy: 0, sec: -1 },
      wonder: {
        say: '$a = b$ ile başlandı, beş adım sonra $2 = 1$ bulundu. Satırların hepsi makul görünüyor.',
        ask: 'Hatalı adımı bulmanın en kısa yolu hangisi?',
        options: ['Satırları tekrar tekrar okumak', 'Harflere sayı verip her satırı denetlemek', 'Son satırı düzeltmek'], answer: 1,
        why: '$a = b = 3$ koy: satırlar $9 = 9$, $0 = 0$ diye doğru gider. **İlk** bozulan satır, hatanın yapıldığı yerdir.',
      },
      mission: {
        say: 'Hatanın yapıldığını düşündüğün satıra dokun. Emin değilsen sayı koy.',
        goals: [{ text: '“2 = 1” ispatındaki hatalı satırı seç.', done: (s) => s.ispat === 'bir' && s.sec === 4 }, { text: '“4 = 5” ispatındaki hatalı satırı seç.', done: (s) => s.ispat === 'kok' && s.sec === 3 }],
        hints: ['Sayı koyunca hangi satır ilk bozuluyor?', 'Karekök alınan satıra bak.'],
        sample: { ispat: 'kok', sec: 3 },
      },
      story: [
        { say: '$a = b = 3$ koyalım: $3 = 3$, $9 = 9$, $0 = 0$, $0 = 0$. Buraya kadar sorun yok.', set: { ispat: 'bir', v: 3, koy: 1, sec: 3 } },
        { say: 'Beşinci satır $6 = 3$ oldu. Hata bu geçişte: iki yan $a - b$’ye, yani **sıfıra** bölündü.', set: { sec: 4 } },
        { say: '“$4 = 5$” ispatı: karelere kadar her satır doğru, iki yan da 0,25.', set: { ispat: 'kok', sec: 2 } },
        { say: 'Karekökte bozuldu: $-0{,}5 = 0{,}5$. $\\sqrt{x^2} = |x|$ unutulmuş.', set: { sec: 3 } },
        { say: 'Eşitsizlikte $a - b$ ile çarpıldı. $a < b$ iken bu sayı negatif; yön **dönmeliydi**.', set: { ispat: 'yon', sec: 1 } },
      ],
      rule: '1. Harflere koşula uyan **kolay bir sayı** ver.\n2. Satırları sırayla hesapla.\n3. **İlk bozulan** satıra geçerken hata yapılmıştır.\n\nEn sık hatalar: sıfıra bölmek, $\\sqrt{x^2} = x$ yazmak, negatifle çarpınca yönü çevirmemek, eksiyi paranteze dağıtmamak.',
      hook: { icon: '🔎', cue: 'Uzun bir ispatta hatalı adım nasıl bulunur?', line: 'Sayı koy, ilk kırılan halkayı bul.', means: 'Zincir en zayıf halkadan kopar. Sayı koymak zinciri çekmektir: hangi satırda “$6 = 3$” gibi bir şey çıkarsa halka oradan kırılmıştır.' },
      check: (rng) => {
        const { env, bad, why, lines } = pick(rng, FLAWS)(rng); const row = ([l, r, m]) => `$${l} ${r} ${m}$`; const steps = lines.slice(1);
        return quiz(rng, {
          stem: `${row(lines[0])} verilip şu adımlar yazılıyor:`, lines: steps.map((l, i) => `**${ROMAN[i]}.** ${row(l)}`), ask: 'İlk hata hangi adımda yapılmıştır?', right: bad + 1, format: (v) => ROMAN[v - 1], count: steps.length, valid: (v) => v >= 1 && v <= steps.length,
          wrong: steps.map((l, i) => [i + 1, i < bad ? 'Bu adım doğru.' : 'Bu satır da bozuk, ama hata daha önce yapılmış.']),
          first: env.x === undefined ? 'İki yanı satır satır hesapla; ilk eşit çıkmayan hangisi?' : `$x = ${env.x}$ verileni sağlar; satırlara sırayla koy.`, solution: [`${ROMAN[bad]}. adım: ${why}`], data: { lines, env },
        });
      },
    },
    {
      id: 'coz', short: 'Önermeyi çöz', title: 'Dıştan içe soy, matematiğe çevir',
      scene: 'coz', setup: { f: 0, p: 1, q: 1, r: 1 },
      wonder: {
        say: 'Yalnız şu biliniyor: $p \\Rightarrow (q \\Rightarrow r)$ önermesi **yanlış**.',
        ask: '$p$, $q$, $r$’nin doğruluk değerleri bulunabilir mi?',
        options: ['Hayır, bilgi yetmez', 'Evet: 1, 1, 0', 'Evet: 0, 0, 0'], answer: 1,
        why: '“İse” yalnız $1 \\Rightarrow 0$ iken yanlıştır. Dışarıdan: $p \\equiv 1$, parantez 0. İçeriden: $q \\equiv 1$, $r \\equiv 0$.',
      },
      mission: {
        say: 'Işıkları aç kapat. Tabloda yalnız bu değerlere **tam uyan** iki basamaklı AB sayıları yanar.',
        goals: [{ text: '$p \\Rightarrow (q \\Rightarrow r)$ önermesini **yanlış** yap.', done: (s) => s.f === 0 && s.p === 1 && s.q === 1 && s.r === 0 }, { text: '$(p \\Rightarrow q)^{\\prime} \\wedge r$ önermesini **doğru** yap.', done: (s) => s.f === 1 && s.p === 1 && s.q === 0 && s.r === 1 }],
        hints: ['“İse” yalnız $1 \\Rightarrow 0$ iken yanlış.', '“Ve” doğruysa $r \\equiv 1$ ve $p \\Rightarrow q$ yanlış.'],
        sample: { f: 1, p: 1, q: 0, r: 1 },
      },
      story: [
        { say: 'En dıştaki bağlaç “ise” ve sonuç 0: tek yol $1 \\Rightarrow 0$. Demek $p \\equiv 1$, parantez 0.', set: { f: 0, p: 1, q: 1, r: 1 } },
        { say: 'Parantezin içi de “ise” ve 0: $q \\equiv 1$, $r \\equiv 0$.', set: { r: 0 } },
        { say: 'Şimdi matematiğe çevir: 4’ün katı, rakamları toplamı 10, $A > B$ **değil**. Geriye 28 kaldı.', set: {} },
        { say: '$(p \\Rightarrow q)^{\\prime} \\wedge r$ doğruysa “ve”nin iki yanı da 1: $r \\equiv 1$ ve $p \\Rightarrow q$ yanlış.', set: { f: 1, p: 1, q: 0, r: 1 } },
        { say: '$(p \\Rightarrow q) \\vee r$ yanlışsa iki yanı da 0: $r \\equiv 0$, $p \\equiv 1$, $q \\equiv 0$.', set: { f: 2, r: 0 } },
      ],
      rule: '**En dıştaki** bağlaçtan başla:\n\n- “ise” yanlış: önü 1, arkası 0\n- “ve” doğru: ikisi de 1\n- “veya” yanlış: ikisi de 0\n\nSonra 1 olanı aynen, 0 olanı **değiliyle** matematiğe çevir.',
      hook: { icon: '🧅', cue: 'Bileşik önermenin değeri verilince nereden başlanır?', line: 'Soğan gibi: dıştan içe soy.', means: 'En dıştaki bağlaç, içeridekilerin alabileceği değerleri belirler. Her kabukta bir harf ortaya çıkar; en son sayıların diline geçilir.' },
      check: (rng) => {
        const { f, want, env, facts, hits } = until(rng, () => { const l = locked(rng); const list = PQR.map((n) => (l.env[n] && rng() < 0.6 ? tight(rng) : wide(rng))); return { ...l, facts: list, hits: TWO.filter((n) => list.every((x, i) => x.ok(n) === l.env[PQR[i]])) }; }, (x) => x.hits.length === 1 && new Set(x.facts.map((y) => y.id[0])).size === 3);
        const all = shuffle(rng, TWO).map((n) => [n, facts.map((x, i) => x.ok(n) !== env[PQR[i]])]); const count = ([, m]) => m.filter(Boolean).length; const near = [0, 1, 2].map((i) => all.find((x) => count(x) === 1 && x[1][i])).filter(Boolean);
        const wrong = [...near, ...all.filter((x) => count(x) === 1 && !near.includes(x)), ...all.filter((x) => count(x) === 2)].slice(0, 4);
        return quiz(rng, {
          stem: 'İki basamaklı bir AB doğal sayısı ile ilgili,', lines: PQR.map((n, i) => `$${n}$: ${facts[i].text}`), ask: `önermeleri veriliyor. ${told({ f, want })}, AB sayısı kaçtır?`, right: hits[0], valid: (v) => v > 9 && v < 100,
          wrong: wrong.map(([n, m]) => { const x = PQR[m.indexOf(true)]; return [n, `Bu sayıda $${x} \\equiv ${+!env[x]}$ olur; ${env[x] ? '1' : '0'} olmalıydı.`]; }),
          first: OUTER[f[0]], solution: [values(env), `1 olanları sağlayan, 0 olanları sağlamayan tek sayı ${hits[0]}.`], data: { f: form(f), want, facts: facts.map((x) => x.id) },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'sayi-toplami', title: 'Birden çok sayı uyuyorsa', exam: 'AYT',
      see: '“$(p \\vee q) \\Rightarrow (p \\wedge q)$ önermesi yanlış olduğuna göre, AB sayısının alabileceği değerlerin toplamı…”',
      move: 'Önce hangi doğruluk satırlarının uyduğunu bul, sonra iki listeyi yaz ve ele.',
      trap: 'İki koşulu birden sağlayan sayıları listede unutmak.',
      make: (rng) => {
        const [f, want, sym] = pick(rng, [[['ise', ['veya', 'p', 'q'], ['ve', 'p', 'q']], 0, true], [['denk', 'p', 'q'], 0, true], [['ise', 'p', 'q'], 0, false], [['veya', not('p'), 'q'], 0, false], [['ve', 'p', not('q')], 1, false]]);
        const [x, y, hits] = until(rng, () => { const a = tight(rng); const b = sym ? tight(rng) : wide(rng); return [a, b, TWO.filter((n) => (sym ? a.ok(n) !== b.ok(n) : a.ok(n) && !b.ok(n)))]; }, ([a, b, l]) => a.id[0] !== b.id[0] && l.length > 1 && l.length < 8 && TWO.some((n) => a.ok(n) && b.ok(n))); const sum = (l) => l.reduce((a, b) => a + b, 0); const [X, Y] = [x, y].map((z) => TWO.filter((n) => z.ok(n))); const both = X.filter((n) => Y.includes(n)); const right = sum(hits);
        return quiz(rng, {
          stem: 'İki basamaklı bir AB doğal sayısı için,', lines: [`$p$: ${x.text}`, `$q$: ${y.text}`], ask: `önermeleri veriliyor. ${told({ f, want })}, AB sayısının alabileceği değerlerin toplamı kaçtır?`, right, valid: (v) => v > 9,
          wrong: [[sum(X), sym ? '$q$’nun doğru, $p$’nin yanlış olduğu sayılar da uyar.' : '$q$’yu sağlayanlar elenmeliydi.'], [sum(both), 'Bunlar iki önermeyi birden sağlıyor.'], [sym ? right + sum(both) : null, 'İkisini birden sağlayanlar elenmeliydi.'], [right - hits[0], 'Bir sayı eksik kaldı.'], [right + 9, null], [right - 9, null], [right + 11, null]],
          first: sym ? 'Tam olarak **biri** doğru olmalı.' : '$p \\equiv 1$, $q \\equiv 0$ olmalı.', solution: [`$p$’yi sağlayanlar: ${X.join(', ')}.`, sym ? `$q$’yu sağlayanlar: ${Y.join(', ')}. Ortak olanları (${both.join(', ')}) at.` : `İçlerinden $q$’yu sağlayanları (${both.join(', ')}) at.`, `$${hits.join(' + ')} = ${right}$.`], data: { f: form(f), want, facts: [x.id, y.id] },
        });
      },
    },
    {
      id: 'isaret', title: 'Önermeden işaret bulma', exam: 'AYT',
      see: '“$(p \\wedge q) \\Rightarrow r$ yanlış olduğuna göre $a$, $b$, $c$ sayılarının işaretleri…”',
      move: 'Değerleri bul, 0 olanların eşitsizliğini ters çevir, sonra işareti kesin olandan başla.',
      trap: '0 olan önermeyi değilini almadan kullanmak.',
      make: (rng) => {
        const { f, want, env } = locked(rng);
        const { atoms, hits } = until(rng, () => { const l = shuffle(rng, MASKS).slice(0, 3).map((mask) => ({ mask, rel: rng() < 0.5 ? '>' : '<' })); const need = l.map((a, i) => (a.rel === '>') === env[PQR[i]]); return { atoms: l, hits: SIGNS.filter((s) => l.every((a, i) => (signOf(a.mask, s) > 0) === need[i])) }; }, (x) => x.hits.length === 1 && x.atoms.filter((a) => a.mask.reduce((p, m) => p + m, 0) === 1).length === 1);
        const letters = (mask) => ['a', 'b', 'c'].filter((_, i) => mask[i]).join(' \\cdot '); const right = hits[0]; const holds = (s) => atoms.map((a) => (signOf(a.mask, s) > 0) === (a.rel === '>'));
        const others = shuffle(rng, SIGNS.filter((s) => s !== right)).slice(0, 4);
        return quiz(rng, {
          stem: '$a$, $b$ ve $c$ sıfırdan farklı gerçel sayılar olmak üzere,', lines: atoms.map((a, i) => `$${PQR[i]}$: $${letters(a.mask)} ${a.rel} 0$`), ask: `önermeleri veriliyor. ${told({ f, want })}; $a$, $b$ ve $c$ sayılarının işaretleri sırasıyla hangisidir?`, right: signText(right),
          wrong: others.map((s) => { const i = holds(s).findIndex((v, j) => v !== env[PQR[j]]); return [signText(s), `Bu işaretlerle $${PQR[i]} \\equiv ${+holds(s)[i]}$ olur; ${env[PQR[i]] ? 1 : 0} olmalıydı.`]; }),
          first: OUTER[f[0]], solution: [values(env), `${atoms.map((a, i) => `$${letters(a.mask)} ${(a.rel === '>') === env[PQR[i]] ? '>' : '<'} 0$`).join(', ')}.`, `İşaretler: ${signText(right)}.`], data: { f: form(f), want, atoms },
        });
      },
    },
    {
      id: 'kume', title: 'Önermeden eleman sayısı bulma', exam: 'AYT',
      see: '“$(p \\Rightarrow r^{\\prime}) \\vee (q \\wedge p)$ önermesinin yanlış olduğu biliniyor. $A \\cap B$ kümesinin eleman sayısı…”',
      move: 'Doğruluk değerlerini bul; $\\ne$ yazan ve 0 çıkan önerme, eşitliktir.',
      trap: '0 çıkan önermeyi atmak: değili de bir bilgidir.',
      make: (rng) => {
        const { f, want, env } = locked(rng); const [x, y, z] = until(rng, () => [int(rng, 1, 7), int(rng, 1, 7), int(rng, 1, 6)], ([a, b]) => a !== b);
        const [q1, q2, q3, ask] = until(rng, () => shuffle(rng, VENN).slice(0, 4), (l) => { const v = l.map(([, g]) => g); let n = 0; for (const a of range(0, 13)) for (const b of range(0, 13)) for (const c of range(0, 13)) if (v.slice(0, 3).every((g) => g(a, b, c) === g(x, y, z))) n += 1; return n === 1; });
        const at = ([, g]) => g(x, y, z); const given = [q1, q2, q3]; const right = at(ask);
        return quiz(rng, {
          stem: '$A$ ve $B$ kümeleri ile ilgili,', lines: given.map((g, i) => `$${PQR[i]}$: $${g[0]} ${env[PQR[i]] ? '=' : '\\ne'} ${at(g)}$`), ask: `önermeleri veriliyor. ${told({ f, want })}, $${ask[0]}$ kaçtır?`, right, valid: (v) => v >= 0,
          wrong: [[at(q1) + at(q2), 'Ortak elemanlar iki kez sayılmış olabilir; şemaya yerleştir.'], [Math.abs(at(q3) - at(q1)), null], [Math.abs(at(q1) - at(q2)), null], [at(q3), `Bu, $${q3[0]}$.`], [x + y + z === right ? null : x + y + z, null]],
          first: OUTER[f[0]], solution: [values(env), `${given.map((g) => `$${g[0]} = ${at(g)}$`).join(', ')}.`, `Şemada yalnız $A$: ${x}, ortak: ${z}, yalnız $B$: ${y}. $${ask[0]} = ${right}$.`], data: { f: form(f), want, atoms: given.map((g, i) => [g[0], env[PQR[i]] ? '=' : '\\ne', at(g)]), ask: ask[0] },
        });
      },
    },
    {
      id: 'eleman', title: 'Eleman hangi kümede?', exam: 'AYT',
      see: '“$(p \\Rightarrow q)^{\\prime} \\wedge r^{\\prime}$ doğru olduğuna göre, $9 \\in A$, $9 \\in B$, $9 \\in C$ ifadelerinden hangileri doğrudur?”',
      move: 'Üç önermeyi “içinde / dışında” diline çevir; tek kümeyle ilgili olandan başla.',
      trap: '$A \\cap C$’de olmamak, $A$’da olmamak demek değildir; $C$’de olduğu biliniyorsa öyledir.',
      make: (rng) => {
        const { f, want, env } = locked(rng); const x = int(rng, 1, 9);
        const { atoms, hits } = until(rng, () => { const l = shuffle(rng, SETS).slice(0, 3).map(([t, g]) => ({ t, g, inn: rng() < 0.6 })); return { atoms: l, hits: PLACES.filter((e) => l.every((a, i) => (Boolean(a.g(e)) === a.inn) === env[PQR[i]])) }; }, (r) => r.hits.length === 1 && (r.hits[0].A || r.hits[0].B || r.hits[0].C) && r.atoms.filter((a) => a.t.length === 1).length <= 1);
        const e = hits[0]; const all = e.A && e.B && e.C; const real = atoms.map((a, i) => `$${x} ${a.inn === env[PQR[i]] ? '\\in' : '\\notin'} ${a.t}$`); const inside = ['A', 'B', 'C'].filter((n) => e[n]);
        return statements(rng, {
          stem: `$A$, $B$ ve $C$ kümeleri ile ilgili $p$: “$${x} ${atoms[0].inn ? '\\in' : '\\notin'} ${atoms[0].t}$”, $q$: “$${x} ${atoms[1].inn ? '\\in' : '\\notin'} ${atoms[1].t}$”, $r$: “$${x} ${atoms[2].inn ? '\\in' : '\\notin'} ${atoms[2].t}$” önermeleri veriliyor. ${told({ f, want })},`,
          items: ['A', 'B', 'C'].map((n) => [`$${x} \\in ${n}$`, Boolean(e[n]), e[n] ? `üç koşulu birden sağlayan tek yerleşimde ${x} bu kümede.` : `${x} bu kümede olsaydı koşullardan biri bozulurdu.`]), ask: 'ifadelerinden hangileri doğrudur?',
          first: OUTER[f[0]], solution: [values(env), `${real.join(', ')}.`, all ? `${x} üç kümenin de elemanı.` : `${x} yalnız ${inside.map((n) => `$${n}$`).join(' ve ')} ${inside.length > 1 ? 'kümelerinde' : 'kümesinde'}.`], data: { f: form(f), want, atoms: atoms.map((a) => [a.t, a.inn]) },
        });
      },
    },
    {
      id: 'uclu', title: 'Koşula uyan sayı üçlüsü', exam: 'AYT',
      see: '“$(p^{\\prime} \\Rightarrow q) \\vee r^{\\prime}$ yanlış olduğuna göre $a$, $b$ ve $c$ sayıları hangisi olabilir?”',
      move: 'Değerleri bul, her şıkta üç önermeyi sırayla sına; ilk uymayanda şıkkı ele.',
      trap: 'İki irrasyonel sayının çarpımını hep irrasyonel sanmak: $\\sqrt{2} \\cdot \\sqrt{8} = 4$.',
      make: (rng) => {
        const { f, want, env } = locked(rng); const draw = () => [0, 0, 0].map(() => [int(rng, 1, 4), pick(rng, [1, 1, 2, 3, 5, 6])]); const row = (t) => t.map((v) => `$${surd(v)}$`).join(', '); const at = (t) => PQR.map((n) => NUMS[n][1](t)); const need = PQR.map((n) => env[n]); const good = (t) => at(t).every((v, i) => v === need[i]);
        const right = until(rng, draw, good); const used = new Set([row(right)]); const wrong = [];
        while (wrong.length < 4) { const t = until(rng, draw, (v) => !good(v) && !used.has(row(v)) && at(v).filter((b, i) => b !== need[i]).length === (wrong.length < 3 ? 1 : 2)); used.add(row(t)); const i = at(t).findIndex((v, j) => v !== need[j]); wrong.push([row(t), `Burada $${PQR[i]} \\equiv ${+at(t)[i]}$; ${+need[i]} olmalıydı.`]); }
        return quiz(rng, {
          stem: '$a$, $b$ ve $c$ gerçel sayıları ile ilgili,', lines: PQR.map((n) => `$${n}$: ${NUMS[n][0]}`), ask: `önermeleri veriliyor. ${told({ f, want })}; $a$, $b$ ve $c$ sırasıyla hangisi olabilir?`, right: row(right), wrong,
          first: OUTER[f[0]], solution: [values(env), `$a$ ${env.p ? 'irrasyonel' : 'rasyonel'}, $a \\cdot b$ ${env.q ? 'rasyonel' : 'irrasyonel'}, $\\dfrac{c}{b}$ ${env.r ? 'tam sayı' : 'tam sayı değil'}.`], data: { f: form(f), want },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0044', stop: 'aksine', first: 'Koşulu sağlayan, sonucu bozan satırı ara.', steps: ['Beş satırda da $a$ ve $b$, $c$’yi bölüyor: koşul hepsinde sağlanıyor.', '$a + b$ toplamları sırasıyla 4, 6, 5, 9, 6. $9 \\nmid 60$; ötekiler $c$’yi bölüyor.', 'Aksine örnek: $a = 4$, $b = 5$, $c = 60$.'] },
    { code: 'AYT_Sayisal-0047', stop: 'coz', first: '“İse” yanlış: $q \\equiv 1$ ve $p \\Rightarrow r \\equiv 0$.', steps: ['$p \\Rightarrow r \\equiv 0$: $p \\equiv 1$, $r \\equiv 0$.', 'Rakamlar toplamı hem 3’ün hem 5’in katı: 15. Adaylar 69, 78, 87, 96.', 'Rakamlar çarpımı 7’nin katı olmamalı: 69 ve 96. $6 \\cdot 9 = 54$.'] },
    { code: 'AYT_Sayisal-0046', stop: 'coz', first: '“Ve” doğru: iki parantez de 1.', steps: ['$q^{\\prime} \\wedge r \\equiv 1$: $q \\equiv 0$, $r \\equiv 1$. $p \\Rightarrow 0 \\equiv 1$ olduğundan $p \\equiv 0$.', 'AB tek, asal değil, rakamları toplamı 11. Tekler 29, 47, 65, 83; asal olmayan yalnız 65.', '$6 \\cdot 5 = 30$.'] },
    { code: 'AYT_Sayisal-0048', first: 'Sol 1, sağ 0: $p$ ile $q$’dan tam olarak biri doğru.', steps: ['$A + B = 5$: 14, 23, 32, 41, 50. $A \\cdot B = 6$: 16, 23, 32, 61.', 'İkisini birden sağlayan 23 ve 32 elenir.', '$14 + 41 + 50 + 16 + 61 = 182$.'] },
    { code: 'AYT_Sayisal-0043', first: '“İse” yanlış: $p \\wedge q \\equiv 1$, $r \\equiv 0$.', steps: ['$a + b = 0$, $a + c < 0$ ve $c < 0$ değil. $c$ sıfır olmadığına göre $c > 0$.', '$a + c < 0$ ve $c > 0$: $a < 0$. $a + b = 0$: $b > 0$.', 'İşaretler: $-,\\ +,\\ +$.'] },
    { code: 'AYT_Sayisal-0045', first: '“Ve” doğru: $p \\equiv 1$ ve $(q \\vee r)^{\\prime} \\equiv 1$.', steps: ['$q \\vee r \\equiv 0$: $q \\equiv 0$, $r \\equiv 0$.', 'A’da kırmızı yok; B’de mavi yok; “C’de sarı yoktur” yanlış, yani C’de sarı **var**.', 'A mavi, B kırmızı, C sarı.'] },
    { code: 'AYT_Sayisal-0049', first: '“Veya” yanlış: iki parantez de 0.', steps: ['$p \\Rightarrow r^{\\prime} \\equiv 0$: $p \\equiv 1$, $r \\equiv 1$. $q \\wedge p \\equiv 0$: $q \\equiv 0$.', '$s(B \\setminus A) = 1$, $s(A \\cup B) = 8$, $s(A) < s(B)$.', '$s(A) = 8 - 1 = 7$. $s(B)$ bundan büyük, en çok 8: $s(B) = 8$ ve $s(A \\cap B) = 8 - 1 = 7$.'] },
    { code: 'AYT_Sayisal-0050', first: '$(p \\Rightarrow q)^{\\prime} \\equiv 1$: $p \\equiv 1$, $q \\equiv 0$. $r^{\\prime} \\equiv 1$: $r \\equiv 0$.', steps: ['$r \\equiv 0$: $9 \\in C$.', '$9 \\notin A \\cap C$ ve $9 \\in C$: $9 \\notin A$.', '$9 \\in A \\cup B$ ve $9 \\notin A$: $9 \\in B$. Doğru olanlar II ve III.'] },
    { code: 'AYT_Sayisal-0051', first: '“Veya” yanlış: $p^{\\prime} \\Rightarrow q \\equiv 0$ ve $r^{\\prime} \\equiv 0$.', steps: ['$p \\equiv 0$, $q \\equiv 0$, $r \\equiv 1$: $a$ rasyonel, $a \\cdot b$ irrasyonel, $\\dfrac{c}{b}$ tam sayı.', '$a = \\dfrac{1}{2}$, $b = \\sqrt{6}$, $c = \\sqrt{54}$: $\\dfrac{c}{b} = \\sqrt{9} = 3$.', '$4, \\sqrt{27}, \\sqrt{75}$ elenir: $\\dfrac{c}{b} = \\dfrac{5}{3}$.'] },
  ],
};
