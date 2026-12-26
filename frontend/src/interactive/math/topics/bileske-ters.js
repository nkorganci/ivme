import { coef, ek, int, pick, quiz, range, rat, say, signed, tex, until } from '../make.js';
import { valueAt } from './fonksiyon-grafikleri.js';

// Sahnelerin sabit fonksiyonları.
export const F = (x) => 2 * x;
export const G = (x) => x + 3;
/** Grafik gezisi: mavi f, kırmızı g. */
export const CF = (x) => x / 2 + 1;
export const CG = (x) => 6 - x;
export const walk = ({ a, once }) => { const [p, q] = once === 'g' ? [CG, CF] : [CF, CG]; const u = p(a); const v = q(u); return [[a, 0], [a, u], [u, u], [u, v], [0, v]]; };
/** Kutu sahnesi: f(□) = 2□ + 3, hedef bileşke kuralları. */
export const GOALS = [[6, -1], [4, 3], [4, 9]];
export const boxed = ({ m, n, hedef }) => 2 * m === GOALS[hedef][0] && 2 * n + 3 === GOALS[hedef][1];
/** Geri sarma: f(x) = 3x − 6. */
export const OPS = { '+6': (v) => v + 6, '−6': (v) => v - 6, '×3': (v) => 3 * v, '÷3': (v) => v / 3 };
export const undone = ({ x, a, b }) => (a && b ? OPS[b](OPS[a](3 * x - 6)) : null);
const rewound = (s) => s.a === '+6' && s.b === '÷3';
export const SHAPES = { dogru: { f: (x) => 2 * x - 2, one: true }, kup: { f: (x) => x ** 3 / 4, one: true }, parabol: { f: (x) => (x * x) / 2 - 2, one: false }, aksi: { f: (x) => 2 - x, one: true } };

const lin = (a, b, v = 'x') => (a ? `${coef(a, v)}${b ? ` ${signed(b)}` : ''}` : tex(b));
const par = (v) => (v < 0 ? `(${v})` : `${v}`);
const whole = (v) => (Number.isInteger(v) ? v : null);
const frac = (p, q, r, s) => `$\\dfrac{${lin(p, q)}}{${lin(r, s)}}$`;

export default {
  id: 'bileske-ters',
  scenes: {
    zincir: { title: 'İki makine', initial: { x: 1, once: 'g' } },
    gezi: { title: 'Grafikte aktarma', initial: { a: 4, once: 'g', adim: 0 }, smooth: ['adim'] },
    kutu: { title: 'Kutunun içinde ne var?', initial: { m: 1, n: 0, hedef: 0 } },
    geri: { title: 'Geri sarma', initial: { x: 5, a: '', b: '' } },
    ayna: { title: 'y = x aynası', initial: { egri: 'dogru', don: 0, a: 3 }, smooth: ['don', 'a'] },
  },
  stops: [
    {
      id: 'zincir', short: 'f∘g', title: 'Önce x’e yakın olan çalışır',
      scene: 'zincir', setup: { x: 1, once: 'g' },
      wonder: {
        say: 'Mavi makine $f$: 2 ile çarpar. Kırmızı makine $g$: 3 ekler.',
        ask: '1 sayısı önce $f$’den mi, önce $g$’den mi geçerse sonuç büyük olur?',
        options: ['Önce $f$', 'Önce $g$', 'Fark etmez'], answer: 1,
        why: 'Önce $g$: $1 + 3 = 4$, sonra $2 \\cdot 4 = 8$. Önce $f$: $2 \\cdot 1 = 2$, sonra $2 + 3 = 5$. Sıra sonucu değiştirir.',
      },
      mission: {
        say: 'Makinelerin sırasını ve $x$’i değiştir.',
        goals: [{ text: '$(f \\circ g)(x) = 10$ olsun.', done: (s) => s.once === 'g' && s.x === 2 }, { text: 'Aynı $x$ ile sırayı çevir: $(g \\circ f)(2)$ kaç?', done: (s) => s.once === 'f' && s.x === 2 }],
        hints: ['Önce 3 eklenecek, sonra 2 ile çarpılacak.', '$x = 2$ kalsın, “önce $f$”yi seç.'],
        sample: { once: 'f', x: 2 },
      },
      story: [
        { say: '$(f \\circ g)(x)$, yani $f(g(x))$. $x$’e yakın olan $g$ önce çalışır: $1 \\to 4 \\to 8$.', set: { x: 1, once: 'g' } },
        { say: 'Sıra değişince $(g \\circ f)(x) = g(f(x))$: $1 \\to 2 \\to 5$.', set: { once: 'f' } },
        { say: 'Aynı $x$, aynı makineler, farklı sonuç: genelde $f \\circ g \\neq g \\circ f$.', set: { x: 4 } },
        { say: 'Üçlü bileşkede de sağdan başla: $(f \\circ g \\circ f)(4) = f(g(8)) = f(11) = 22$.', set: {} },
        { say: 'Harfle: $(f \\circ g)(x) = 2(x + 3) = 2x + 6$, $(g \\circ f)(x) = 2x + 3$.', set: { once: 'g' } },
      ],
      rule: '$(f \\circ g)(x) = f(g(x))$\n\n- Sağdan başla: önce $g$, çıkan sayıyla $f$.\n- $\\circ$ çarpma değildir.\n- Genelde $f \\circ g \\neq g \\circ f$.',
      hook: { icon: '🧦', cue: '$(f \\circ g)(x)$’te hangisi önce?', line: 'Önce çorap, sonra ayakkabı.', means: 'Ayağa yakın olan önce giyilir. $f(g(x))$ yazınca $x$’e yakın olan $g$’dir; önce o çalışır, sonra $f$.' },
      check: (rng) => {
        const [a, b, c, d] = until(rng, () => [pick(rng, [2, 3, 4, -1, -2]), int(rng, -5, 6), pick(rng, [1, 2, 3]), int(rng, -5, 6)], ([v, y, t, w]) => y && w && v * w + y !== t * y + w); const square = rng() < 0.4; const f = (x) => a * x + b; const g = (x) => (square ? x * x + d : c * x + d); const gt = square ? `x^2 ${signed(d)}` : lin(c, d);
        if (rng() < 0.65) {
          const k = until(rng, () => int(rng, -3, 5), (x) => f(g(x)) !== g(f(x)) && Math.abs(f(g(x))) < 90); const right = f(g(k));
          return quiz(rng, {
            stem: `$f(x) = ${lin(a, b)}$ ve $g(x) = ${gt}$ olduğuna göre $(f \\circ g)(${k})$ kaçtır?`, right,
            wrong: [[g(f(k)), 'Sırayı çevirdin: $x$’e yakın olan $g$, önce o.'], [f(k) * g(k), '$\\circ$ çarpma değil; $g$’nin sonucu $f$’ye girer.'], [g(k), 'İlk makinede durdun; $f$’den de geçir.'], [right + 1, null], [right - 2, null]],
            first: `Önce $g(${k})$.`, solution: [`$g(${k}) = ${g(k)}$.`, `$f(${g(k)}) = ${a === -1 ? `-${par(g(k))}` : `${a} \\cdot ${par(g(k))}`} ${signed(b)} = ${right}$.`], data: { kind: 'deger', f: lin(a, b), g: gt, k },
          });
        }
        const [k, m] = until(rng, () => [int(rng, 1, 5), int(rng, -6, 7)], ([x, y]) => y && x + y !== 0); const right = m; const v = f(k + m);
        return quiz(rng, {
          stem: `$f(x) = ${lin(a, b)}$, $g(x) = x + m$ ve $(f \\circ g)(${k}) = ${v}$ olduğuna göre $m$ kaçtır?`, right,
          wrong: [[k + m, `Bu, $g(${k})$. Ondan ${k} çıkar.`], [v - f(k), 'Bileşke toplama değil; $m$ önce $f$’nin içine girer.'], [-m, null], [right + 1, null], [right - 1, null]],
          first: `$g(${k})$ yerine $\\square$ koy: $f(\\square) = ${v}$.`, solution: [`$${lin(a, b, '\\square')} = ${v}$, $\\square = ${k + m}$.`, `$g(${k}) = ${k} + m = ${k + m}$, $m = ${m}$.`], data: { kind: 'param', f: lin(a, b), k, v },
        });
      },
    },
    {
      id: 'grafik', short: 'Grafikte f∘g', title: 'Çıkan yükseklik, yeni x olur',
      scene: 'gezi', setup: { a: 4, once: 'g', adim: 0 },
      wonder: {
        say: 'Grafikten $g(2) = 4$ okudun. Şimdi $f(g(2))$ aranıyor.',
        ask: 'Sırada nereye bakarsın?',
        options: ['$f$ grafiğinde $x = 2$’ye', '$f$ grafiğinde $x = 4$’e', '$f$ grafiğinde yüksekliği 4 olan yere'], answer: 1,
        why: '$g$’den çıkan 4, $f$’nin **girdisidir**. Yükseklik olarak okudun, yatay eksende kullanacaksın.',
      },
      mission: {
        say: 'Başlangıcı ve sırayı seç, “Yürü”ye bas. Kesikli $y = x$ doğrusu, yüksekliği yatay eksene taşır.',
        goals: [{ text: '$(f \\circ g)(a) = 3$ olsun; yolu sonuna kadar yürü.', done: (s) => s.once === 'g' && s.a === 2 && s.adim === 4 }, { text: 'Sırayı çevir, $(g \\circ f)(a) = 5$ olsun.', done: (s) => s.once === 'f' && s.a === 0 && s.adim === 4 }],
        hints: ['Önce $g$; $g(2) = 4$, $f(4) = 3$.', '$f(0) = 1$, $g(1) = 5$.'],
        sample: { once: 'f', a: 0, adim: 4 },
      },
      story: [
        { say: '$x = 2$’den $g$ grafiğine çık: $g(2) = 4$.', set: { a: 2, once: 'g', adim: 1 } },
        { say: 'Yatay git, $y = x$ doğrusuna değ. Burada yükseklik ile $x$ eşit: artık $x = 4$’tesin.', set: { adim: 2 } },
        { say: 'Dikey git, $f$ grafiğine değ: $f(4) = 3$.', set: { adim: 3 } },
        { say: '$y$ ekseninden oku: $(f \\circ g)(2) = 3$.', set: { adim: 4 } },
        { say: 'Sırayı çevir: önce $f$. $f(2) = 2$, $g(2) = 4$: $(g \\circ f)(2) = 4$.', set: { once: 'f', adim: 4 } },
      ],
      rule: '$f(g(a))$ grafikten:\n\n1. $x = a$’dan **g** grafiğine çık, yüksekliği oku.\n2. O sayıyı $x$ ekseninde bul.\n3. Oradan **f** grafiğine git, yüksekliği oku.',
      hook: { icon: '🚉', cue: 'Grafikten $f(g(a))$ okurken kritik adım?', line: 'Aktarma yap: çıkan yükseklik, yeni x.', means: '$g$’nin çıktısı $f$’nin girdisidir. Yükseklik olarak okuduğun sayıyı yatay eksene taşımadan ikinci grafiğe bakamazsın.' },
      check: (rng) => {
        const wave = () => { let y = int(rng, 0, 6); const P = [[0, y]]; for (const x of [2, 4, 6]) { y = until(rng, () => y + pick(rng, [-4, -2, 0, 2, 4]), (v) => v >= 0 && v <= 6); P.push([x, y]); } return P; };
        const [A, B, k, fg] = until(rng, () => [wave(), wave(), int(rng, 0, 6), rng() < 0.6], ([p, q, x, w]) => { const [f, g] = [(t) => valueAt(p, t), (t) => valueAt(q, t)]; const [one, two] = w ? [f(g(x)), g(f(x))] : [g(f(x)), f(g(x))]; return one !== two && one !== (w ? g(x) : f(x)) && [p, q].every((l) => new Set(l.map(([, y]) => y)).size > 2) && p.every(([, y], i) => Math.abs(y - q[i][1]) > 0.5); });
        const f = (x) => valueAt(A, x); const g = (x) => valueAt(B, x); const [i, o, inn, out] = fg ? [g, f, 'g', 'f'] : [f, g, 'f', 'g']; const right = o(i(k));
        const label = (P, text, color) => ({ type: 'text', x: 6, y: P[3][1], text, color, dx: 6, dy: 5 });
        return quiz(rng, {
          stem: `$f$ ve $g$ fonksiyonlarının grafikleri verilmiştir. $(${out} \\circ ${inn})(${k})$ kaçtır?`, right,
          figure: { x: [0, 6.6], y: [0, 6.6], xTickStep: 1, yTickStep: 1, xLabel: 'x', items: [{ type: 'poly', points: A, color: 'blue', width: 3.4 }, { type: 'poly', points: B, color: 'red', width: 3.4 }, label(A, 'f', 'blue'), label(B, 'g', 'red')], ariaLabel: [['f', A], ['g', B]].map(([n, P]) => `${n} grafiği ${P.map(([x, y]) => `(${x}, ${y})`).join(', ')} noktalarını birleştirir`).join('; ') },
          wrong: [[i(o(k)), `Sırayı çevirdin; $x$’e yakın olan $${inn}$.`], [i(k), `Bu, $${inn}(${k})$. Onu $${out}$’ye ver.`], [o(k), `Önce $${inn}$’ye gir.`], [right + 1, null], [right - 1, null]],
          first: `Önce $${inn}(${k})$ yüksekliğini oku.`, solution: [`$${inn}(${k}) = ${i(k)}$.`, `$${out}(${i(k)}) = ${right}$.`], data: { A, B, k, fg },
        });
      },
    },
    {
      id: 'kural', short: 'Bilinmeyen kutu', title: 'f(□) = 2□ + 3: kutunun içini bul',
      scene: 'kutu', setup: { m: 1, n: 0, hedef: 0 },
      wonder: {
        say: '$f(x) = 2x + 3$. Yani $f$, içine ne girerse onu 2 ile çarpıp 3 ekler.',
        ask: '$f(5x)$ hangisidir?',
        options: ['$10x + 3$', '$10x + 15$', '$7x + 3$'], answer: 0,
        why: 'İçeri $5x$ girdi: $2 \\cdot 5x + 3 = 10x + 3$. 3 en son ekleniyor, 5 ile çarpılmaz.',
      },
      mission: {
        say: 'Kutunun içi $g(x) = mx + n$. $m$ ile $n$’yi değiştir, çıkan kural hedefe eşit olsun.',
        goals: [{ text: '$f(g(x)) = 6x - 1$ olsun.', done: (s) => s.hedef === 0 && boxed(s) }, { text: '$f(g(x)) = 4x + 3$ olsun.', done: (s) => s.hedef === 1 && boxed(s) }],
        hints: ['$2 \\cdot mx = 6x$ ve $2n + 3 = -1$.', '3 zaten $f$’den geliyor; kutuda sabit yok.'],
        sample: { m: 2, n: 0, hedef: 1 },
      },
      story: [
        { say: '$f$’yi kutuyla yaz: $f(\\square) = 2\\square + 3$. Kutuya $x$ koyunca $2x + 3$.', set: { m: 1, n: 0, hedef: 0 } },
        { say: 'Çıkan kural $6x - 1$ olmalı: $2\\square + 3 = 6x - 1$.', set: { m: 3, n: 0 } },
        { say: '3’ü çıkar: $2\\square = 6x - 4$. 2’ye böl: $\\square = 3x - 2$. Kutunun içi $g(x)$.', set: { m: 3, n: -2 } },
        { say: 'Tablo da öyle: $x = 2$ iken $g(2) = 4$, $f(4) = 11$ ve $6 \\cdot 2 - 1 = 11$.', set: {} },
        { say: 'Tersine, **içteki** biliniyor **dıştaki** bilinmiyorsa parantezin içine $t$ de, $x$’i $t$ cinsinden yaz.', set: {} },
      ],
      rule: '- $(f \\circ g)(x)$ kuralı: $f$’de $x$ yerine $g(x)$ yaz.\n- **İçteki** bilinmiyorsa: $f(\\square)$ ifadesini verilen kurala eşitle, $\\square$’yi yalnız bırak.\n- **Dıştaki** bilinmiyorsa: içtekine $t$ de.',
      hook: { icon: '📦', cue: '$f$ ve $f \\circ g$ belli, $g$ aranıyor. İlk hamle?', line: 'f’yi kutuyla yaz, kutuyu aç.', means: '$f(\\square) = 2\\square + 3$ yazınca $g(x)$ tek bir bilinmeyen olur. Kalanı bir denklem: önce sabiti, sonra katsayıyı kaldır.' },
      check: (rng) => {
        const [a, b, m, n] = until(rng, () => [pick(rng, [2, 3, 4, 5]), int(rng, -7, 7), pick(rng, [-2, -1, 2, 3, 4]), int(rng, -5, 6)], ([p, q, r, s]) => q && s && r !== p); const o = (p, q) => `$${lin(p, q)}$`;
        if (rng() < 0.4) return quiz(rng, {
          stem: `$f(x) = ${lin(a, b)}$ ve $g(x) = ${lin(m, n)}$ olduğuna göre $(f \\circ g)(x)$ hangisidir?`, right: o(a * m, a * n + b),
          wrong: [[o(a * m, m * b + n), 'Bu $(g \\circ f)(x)$; sırayı çevirdin.'], [o(a * m, n + b), `${a} yalnız $x$’li terimi değil, bütün $g(x)$’i çarpar.`], [o(a + m, n + b), 'Bu $f(x) + g(x)$.'], [o(a * m, n * b), 'İki kuralı çarpma; $g(x)$’i $f$’nin içine yaz.'], [o(a * m, a * n - b), null]],
          first: '$f$’de $x$ gördüğün yere $g(x)$ yaz.', solution: [`$f(g(x)) = ${a}(${lin(m, n)}) ${signed(b)}$.`, `$= ${lin(a * m, a * n)} ${signed(b)} = ${lin(a * m, a * n + b)}$.`], data: { kind: 'bilesik', f: lin(a, b), g: lin(m, n) },
        });
        const [p, q] = [a * m, a * n + b];
        if (rng() < 0.65) return quiz(rng, {
          stem: `$f(x) = ${lin(a, b)}$ ve $(f \\circ g)(x) = ${lin(p, q)}$ olduğuna göre $g(x)$ hangisidir?`, right: o(m, n),
          wrong: [[o(p - a, q - b), 'Çıkarma değil; $f$’nin yaptığını geri al.'], [Number.isInteger((q + b) / a) ? o(m, (q + b) / a) : null, `${b > 0 ? 'Eklenen' : 'Çıkarılan'} ${Math.abs(b)} ${b > 0 ? 'çıkarılmalı' : 'geri eklenmeli'}.`], [o(m, q - b), `${a} ile bölerken sabiti de böl.`], [o(p, n), 'Katsayıyı da böl.'], [o(m, n + 1), null], [o(m, n - 1), null]],
          first: `$${lin(a, b, '\\square')} = ${lin(p, q)}$.`, solution: [`$${coef(a, '\\square')} = ${lin(p, q - b)}$.`, `$g(x) = ${lin(m, n)}$.`], data: { kind: 'ic', f: lin(a, b), h: lin(p, q) },
        });
        const [u, v] = until(rng, () => [int(rng, 2, 6), int(rng, -5, 5)], ([, y]) => y); const [r, s] = until(rng, () => [int(rng, 1, 5), int(rng, -6, 8)], ([, y]) => y && y !== 0); // g(x) = x + v, f(x) = r x + s
        return quiz(rng, {
          stem: `$g(x) = ${lin(1, v)}$ ve $(f \\circ g)(x) = ${lin(r, r * v + s)}$ olduğuna göre $f(${u})$ kaçtır?`, right: r * u + s,
          wrong: [[r * u + r * v + s, `$x$ yerine ${u} yazdın; $f$’ye giren $${lin(1, v)}$.`], [r * (u + v) + r * v + s, `$${lin(1, v)} = ${u}$ için $x = ${u - v}$.`], [u - v, 'Bu, $x$. Onu sağ tarafa yaz.'], [r * u + s + r, null], [r * u + s - 1, null]],
          first: `$${lin(1, v)} = ${u}$ yap.`, solution: [`$${lin(1, v)} = ${u}$, $x = ${u - v}$.`, `$f(${u}) = ${r === 1 ? par(u - v) : `${r} \\cdot ${par(u - v)}`} ${signed(r * v + s || 0)} = ${r * u + s}$.`], data: { kind: 'dis', g: lin(1, v), h: lin(r, r * v + s), u },
        });
      },
    },
    {
      id: 'ters', short: 'Ters', title: 'Son yapılan önce bozulur',
      scene: 'geri', setup: { x: 5, a: '', b: '' },
      wonder: {
        say: '$f(x) = 3x - 6$: sayıyı 3 ile çarpar, sonra 6 çıkarır.',
        ask: 'Çıkan sayıdan başa dönmek için **ilk** ne yaparsın?',
        options: ['3’e bölerim', '6 eklerim'], answer: 1,
        why: 'Son yapılan “6 çıkar”dı; önce o geri alınır. Ayakkabı çorabın üstünden giyildiyse önce ayakkabı çıkar.',
      },
      mission: {
        say: '5 girdi, 9 çıktı. 9’u geri döndürecek iki işlemi sırayla seç.',
        goals: [{ text: '9’u 5’e geri döndür.', done: (s) => s.x === 5 && rewound(s) }, { text: 'Başka bir $x$ seç: aynı iki işlem yine geri döndürüyor mu?', done: (s) => s.x !== 5 && rewound(s) }],
        hints: ['Önce $-6$’yı geri al, sonra $\\times 3$’ü.', 'İşlemler kalsın, $x$’i kaydır.'],
        sample: { x: 2, a: '+6', b: '÷3' },
      },
      story: [
        { say: 'İleri: $5 \\to 15 \\to 9$. Yani $f(5) = 9$.', set: { x: 5, a: '', b: '' } },
        { say: 'Önce 3’e bölersen $9 \\to 3 \\to 9$: başa dönmedi.', set: { a: '÷3', b: '+6' } },
        { say: 'Önce 6 ekle, sonra 3’e böl: $9 \\to 15 \\to 5$. Ters makine: $f^{-1}(9) = 5$.', set: { a: '+6', b: '÷3' } },
        { say: 'Kuralı: $f^{-1}(x) = \\dfrac{x + 6}{3}$. Her $x$ için başa döndürür.', set: { x: 3 } },
        { say: 'Tek değer isteniyorsa kural gerekmez: $f^{-1}(9)$ kaç? $3x - 6 = 9$’u çöz, $x = 5$.', set: { x: 5 } },
      ],
      rule: '- $f(a) = b$ ise $f^{-1}(b) = a$.\n- **Tek değer**: $f(x) = b$ denklemini çöz.\n- **Kural**: $y = f(x)$ yaz, $x$’i yalnız bırak, harfleri değiştir.\n- $(f \\circ g)^{-1} = g^{-1} \\circ f^{-1}$: sıra ters döner.\n\n$f^{-1}$ üs değildir: $\\dfrac{1}{f}$ demek değil. Ters için $f$ bire bir ve örten olmalı.',
      hook: { icon: '👟', cue: '$f^{-1}$ nasıl bulunur?', line: 'Son giyilen önce çıkar.', means: 'Çorap, sonra ayakkabı giydiysen önce ayakkabıyı çıkarırsın. $f$ önce çarpıp sonra çıkardıysa tersi önce ekler, sonra böler.' },
      check: (rng) => {
        const [a, b] = until(rng, () => [pick(rng, [2, 3, 4, 5, -2]), int(rng, -9, 9)], ([, y]) => y);
        if (rng() < 0.55) {
          const x = until(rng, () => int(rng, -5, 8), (v) => a * v + b !== v && v !== 0); const k = a * x + b;
          return quiz(rng, {
            stem: `$f(x) = ${lin(a, b)}$ olduğuna göre $f^{-1}(${k})$ kaçtır?`, right: x,
            wrong: [[a * k + b, `Bu $f(${k})$. Ters sorar: hangi $x$, ${say(k)} verir?`], [whole(k / a - b), 'Önce toplananı geri al, sonra böl.'], [whole((k + b) / a), `Sabiti geri al: iki yana ${b < 0 ? `${-b} ekle` : `−${b} ekle`}.`], [-x, null], [x + 1, null], [x - 1, null]],
            first: `$${lin(a, b)} = ${k}$ denklemini çöz.`, solution: [`$${lin(a, b)} = ${k}$, $${coef(a, 'x')} = ${k - b}$.`, `$x = ${x}$.`], data: { kind: 'deger', f: lin(a, b), k },
          });
        }
        const o = (p, q) => `$\\dfrac{${p}}{${q}}$`; const A = Math.abs(a); const s = a < 0 ? -1 : 1;
        return quiz(rng, {
          stem: `$f(x) = ${lin(a, b)}$ olduğuna göre $f^{-1}(x)$ hangisidir?`, right: o(lin(s, -s * b), A),
          wrong: [[o(lin(s, s * b), A), 'Sabiti geri alırken işareti değişir.'], [o('1', lin(a, b)), '$f^{-1}$ ters fonksiyondur; $\\dfrac{1}{f(x)}$ değil.'], [`$\\dfrac{${lin(s, 0)}}{${A}} ${signed(-b)}$`, 'Önce sabiti geri al, sonra **hepsini** böl.'], [`$${lin(a, -b)}$`, `Çarpmayı da geri al: ${A} ile böl.`]],
          first: '$y = f(x)$ yaz, $x$’i yalnız bırak.', solution: [`$y = ${lin(a, b)}$, $${coef(a, 'x')} = ${lin(1, -b, 'y')}$.`, `$x = \\dfrac{${lin(s, -s * b, 'y')}}{${A}}$; harfleri değiştir.`], data: { kind: 'kural', f: lin(a, b) },
        });
      },
    },
    {
      id: 'ayna', short: 'y = x aynası', title: '(a, b) varsa, terste (b, a) var',
      scene: 'ayna', setup: { egri: 'dogru', don: 0, a: 3 },
      wonder: {
        say: '$f$ grafiği $(3, 4)$ noktasından geçiyor.',
        ask: '$f^{-1}$ grafiği hangi noktadan geçer?',
        options: ['$(4, 3)$', '$(-3, -4)$', '$(3, \\tfrac{1}{4})$'], answer: 0,
        why: '$f(3) = 4$ ise $f^{-1}(4) = 3$. Girdi ile çıktı yer değiştirir, nokta $(4, 3)$ olur.',
      },
      mission: {
        say: 'Eğriyi seç, aynada çevir. Kırmızı kopya ters bağıntıdır.',
        goals: [{ text: '$(2, 2)$ noktasını aynada çevir. Yeri değişti mi?', done: (s) => s.egri === 'dogru' && s.a === 2 && s.don === 1 }, { text: 'Aynadaki kopyası **fonksiyon olmayan** bir eğri bul.', done: (s) => !SHAPES[s.egri].one && s.don === 1 }],
        hints: ['Doğruda noktayı $x = 2$’ye getir, sonra çevir.', 'Bire bir olmayan eğriyi dene.'],
        sample: { egri: 'parabol', don: 1, a: 3 },
      },
      story: [
        { say: '$f(3) = 4$: mavi grafikte $(3, 4)$.', set: { egri: 'dogru', a: 3, don: 0 } },
        { say: 'Girdi ile çıktıyı değiştir: $(4, 3)$. Bu iki nokta $y = x$ doğrusuna göre simetrik.', set: { don: 1 } },
        { say: '$(2, 2)$ aynanın üstünde; yerinden oynamaz. $f(x) = x$ olan yerde $f$ ile $f^{-1}$ buluşur.', set: { a: 2 } },
        { say: 'Eğride de aynı: her $(a, b)$ için $(b, a)$.', set: { egri: 'kup', a: 2.5 } },
        { say: 'Parabol bire bir değil: aynadaki kopyada bir $x$’e iki $y$ düşüyor. Tersi fonksiyon olmaz.', set: { egri: 'parabol', a: 1 } },
      ],
      rule: '- $f$ ile $f^{-1}$ grafikleri $y = x$ doğrusuna göre simetriktir.\n- $(a, b) \\in f \\Leftrightarrow (b, a) \\in f^{-1}$.\n- Artan bir $f$ ile tersi, varsa, $y = x$ üzerinde kesişir: $f(x) = x$.',
      hook: { icon: '🪞', cue: '$f$ ve $f^{-1}$ grafikleri nasıl durur?', line: 'y = x aynasında x ile y yer değiştirir.', means: 'Ters fonksiyon girdiyle çıktıyı değiştirir. $(a, b)$ noktası $(b, a)$ olur; iki nokta $y = x$ doğrusunun iki yanında eşit uzaklıktadır.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const [a, x, m] = until(rng, () => [pick(rng, [2, 3, 4, -2, -3]), int(rng, -4, 6), int(rng, -8, 9)], ([p, q, r]) => q && r && p * q + r !== q && p * q + r !== 0); const y = a * x + m;
          return quiz(rng, {
            stem: `$f(x) = ${coef(a, 'x')} + m$ fonksiyonunun **tersinin** grafiği $(${y}, ${x})$ noktasından geçtiğine göre $m$ kaçtır?`, right: m,
            wrong: [[x - a * y, 'Noktayı $f$’de kullandın; $f$’de sayılar yer değiştirir.'], [y - x, `$x$’i ${say(a)} ile çarpmayı unuttun.`], [y + a * x, null], [m + 1, null], [m - 1, null]],
            first: `$f^{-1}(${y}) = ${x}$ ise $f(${x}) = ${y}$.`, solution: [`$f(${x}) = ${y}$.`, `$${a} \\cdot ${par(x)} + m = ${y}$, $m = ${m}$.`], data: { kind: 'nokta', a, x, y },
          });
        }
        const [a, x] = until(rng, () => [int(rng, 2, 5), int(rng, -5, 7)], ([p, q]) => q && q * (1 - p) !== q); const b = x * (1 - a);
        return quiz(rng, {
          stem: `$f(x) = ${lin(a, b)}$ ile $f^{-1}$ fonksiyonlarının grafikleri hangi $x$ değerinde kesişir?`, right: x,
          wrong: [[whole(-b / a), 'Bu, $f$’nin $x$ eksenini kestiği yer.'], [b, 'Bu, $f$’nin $y$ eksenini kestiği yer.'], [-x, `$${lin(a, b)} = x$ denkleminde işarete bak.`], [0, null], [x + 1, null], [x - 1, null]],
          first: 'Artan $f$ ile tersi $y = x$ üzerinde kesişir: $f(x) = x$.', solution: [`$${lin(a, b)} = x$.`, `${a > 2 ? `$${a - 1}x = ${-b}$, ` : ''}$x = ${x}$. Nokta $(${x}, ${x})$.`], data: { kind: 'kesisim', f: lin(a, b) },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'uclu', title: 'Üçlü bileşke', exam: 'TYT',
      see: '“$f(x) = 2x - 1$, $g(x) = x^2$ ise $(f \\circ g \\circ f)(2)$…”',
      move: 'En sağdakinden başla; her sonucu soldakine ver.',
      trap: 'Soldan başlama; okuma yönü ile çalışma yönü ters.',
      make: (rng) => {
        const [a, b, d, k] = until(rng, () => [pick(rng, [2, 3, -1, -2]), int(rng, -5, 5), int(rng, -6, 6), int(rng, -2, 4)], ([p, q, r, x]) => q && r && Math.abs(p * x + q) < 8 && p * x + q !== x); const f = (x) => a * x + b; const g = (x) => x * x + d; const right = f(g(f(k)));
        return quiz(rng, {
          stem: `$f(x) = ${lin(a, b)}$ ve $g(x) = x^2 ${signed(d)}$ olduğuna göre $(f \\circ g \\circ f)(${k})$ kaçtır?`, right,
          wrong: [[g(f(k)), 'En soldaki $f$ kaldı.'], [f(g(k)), 'En sağdaki $f$ ile başlamalısın.'], [g(f(g(k))), 'Fonksiyonların sırasını karıştırdın.'], [right + 1, null], [right - 1, null]],
          solution: [`$f(${k}) = ${f(k)}$, $g(${f(k)}) = ${g(f(k))}$.`, `$f(${g(f(k))}) = ${right}$.`], data: { f: lin(a, b), g: `x^2 ${signed(d)}`, k },
        });
      },
    },
    {
      id: 'esit-sira', title: '$f \\circ g = g \\circ f$', exam: 'TYT',
      see: '“$f(x) = 2x + 3$, $g(x) = 3x + a$ ve $f \\circ g = g \\circ f$ ise $a$…”',
      move: 'İki sırayı da yaz; $x$’li terimler zaten eşit çıkar, sabitleri eşitle.',
      trap: 'Dağıtırken sabit terimi de çarp.',
      make: (rng) => {
        const [a, b, c] = until(rng, () => [int(rng, 2, 5), int(rng, -6, 8), int(rng, 2, 6)], ([p, q, r]) => q && p !== r && Number.isInteger((q * (r - 1)) / (p - 1)) && Math.abs((q * (r - 1)) / (p - 1)) < 30); const right = (b * (c - 1)) / (a - 1);
        return quiz(rng, {
          stem: `$f(x) = ${lin(a, b)}$, $g(x) = ${c}x + a$ ve her $x$ için $(f \\circ g)(x) = (g \\circ f)(x)$ olduğuna göre $a$ kaçtır?`, right,
          wrong: [[b, 'Sabitlerin eşit olması gerekmez; iki bileşkeyi yaz.'], [whole((b * c - b) / a), `$${a}a - a = ${a - 1 === 1 ? '' : a - 1}a$.`], [b * c, null], [right + 1, null], [right - 1, null]],
          solution: [`$f(g(x)) = ${a}(${c}x + a) ${signed(b)} = ${a * c}x + ${a}a ${signed(b)}$; $g(f(x)) = ${c}(${lin(a, b)}) + a = ${a * c}x ${signed(b * c)} + a$.`, `$${a}a ${signed(b)} = ${b * c} + a$, ${a > 2 ? `$${a - 1}a = ${b * c - b}$, ` : ''}$a = ${right}$.`], data: { a, b, c },
        });
      },
    },
    {
      id: 'ters-kesir', title: 'Kesirli fonksiyonun tersi', exam: 'TYT',
      see: '“$f(x) = \\dfrac{2x + 1}{x - 3}$ ise $f^{-1}(x)$…”',
      move: '$y(cx + d) = ax + b$ yaz, $x$’leri bir yana topla. Kısa yol: $a$ ile $d$ yer değiştirir, işaretleri de değişir.',
      trap: '$b$ ile $c$ yerinde kalır; onların işaretine dokunma.',
      make: (rng) => {
        const [a, b, c, d] = until(rng, () => [int(rng, -5, 6), int(rng, -7, 7), int(rng, 1, 4), int(rng, -6, 6)], ([p, q, r, s]) => p && q && s && p * s !== q * r && Math.abs(p) !== Math.abs(s)); const value = ([p, q, r, s], x) => (p * x + q) / (r * x + s); const good = [-d, b, c, -a];
        if (rng() < 0.45) {
          const p = until(rng, () => int(rng, 1, 8), (v) => v !== c && -v * v !== b * c); // f = f⁻¹ koşulu: a = −d
          return quiz(rng, {
            stem: `$f(x) = \\dfrac{ax ${signed(b)}}{${lin(c, p)}}$ fonksiyonu için $f = f^{-1}$ olduğuna göre $a$ kaçtır?`, right: -p,
            wrong: [[p, 'Yer değiştirince işareti de değişir.'], [b, null], [c, 'Payda katsayısıyla ilgisi yok.'], [-b, null], [-p + 1, null]],
            solution: [`$f^{-1}(x) = \\dfrac{-${p === 1 ? '' : p}x ${signed(b)}}{${coef(c, 'x')} - a}$.`, `$f$ ile aynı olması için $a = -${p}$.`], data: { kind: 'kendi', b, c, d: p },
          });
        }
        const bad = [[[c, d, a, b], 'Bu $\\dfrac{1}{f(x)}$; ters fonksiyon değil.'], [[d, b, c, a], '$a$ ile $d$ yer değiştirirken işaretleri de değişir.'], [[-d, -b, c, -a], '$b$’nin işareti değişmez.'], [[a, -b, c, -d], '$a$ ile $d$ yer değiştirmeli.'], [[-d, c, b, -a], '$b$ ile $c$ yerinde kalır.']].filter(([w]) => [0.37, 1.91, 5.3].some((x) => Math.abs(value(w, x) - value(good, x)) > 1e-6));
        return quiz(rng, {
          stem: `$f(x) = ${frac(a, b, c, d).slice(1, -1)}$ olduğuna göre $f^{-1}(x)$ hangisidir?`, right: frac(...good), wrong: bad.map(([w, t]) => [frac(...w), t]),
          solution: [`$y(${lin(c, d)}) = ${lin(a, b)}$, $x(${lin(c, -a, 'y').replace('y', 'y')}) = ${lin(-d, b, 'y')}$.`, `$f^{-1}(x) = ${frac(...good).slice(1, -1)}$.`], data: { kind: 'kural', f: frac(a, b, c, d).slice(1, -1) },
        });
      },
    },
    {
      id: 'ters-bileske', title: '$(f \\circ g)^{-1}(k)$', exam: 'TYT',
      see: '“$f(x) = 2x + 1$, $g(x) = x - 4$ ise $(f \\circ g)^{-1}(5)$…”',
      move: 'Tersini alma; $f(g(x)) = 5$ denklemini dıştan içe çöz.',
      trap: 'Ters alacaksan sıra döner: $g^{-1} \\circ f^{-1}$.',
      make: (rng) => {
        const [a, b, c, d, x] = until(rng, () => [int(rng, 2, 4), int(rng, -6, 7), int(rng, 1, 3), int(rng, -6, 7), int(rng, -4, 7)], ([p, q, r, s, t]) => q && s && t && p !== r); const f = (t) => a * t + b; const g = (t) => c * t + d; const k = f(g(x)); const fi = (t) => (t - b) / a; const gi = (t) => (t - d) / c;
        return quiz(rng, {
          stem: `$f(x) = ${lin(a, b)}$ ve $g(x) = ${lin(c, d)}$ olduğuna göre $(f \\circ g)^{-1}(${k})$ kaçtır?`, right: x,
          wrong: [[g(x), `Bu $g(x)$’in değeri; $${lin(c, d)} = ${g(x)}$ kaldı.`], [whole(fi(gi(k))), 'Sırayı çevirmedin: önce $f$’yi, sonra $g$’yi geri al.'], [f(g(k)), `Bu $(f \\circ g)(${k})$; tersi soruluyor.`], [x + 1, null], [x - 1, null]],
          solution: [`$f(\\square) = ${k}$: $${lin(a, b, '\\square')} = ${k}$, $\\square = ${g(x)}$.`, `$g(x) = ${g(x)}$: $${lin(c, d)} = ${g(x)}$, $x = ${x}$.`], data: { f: lin(a, b), g: lin(c, d), k },
        });
      },
    },
    {
      id: 'dongu', title: 'Art arda uygulama', exam: 'TYT',
      see: '“$f(x) = 1 - \\dfrac{1}{x}$, 2’ye $f$ art arda 50 kez uygulanıyor…”',
      move: 'Birkaç adım yaz, başa döndüğün yeri bul. 50’yi döngü uzunluğuna böl, kalana bak.',
      trap: 'Kalan 0 ise sonuç başlangıç sayısıdır, son hesapladığın değil.',
      make: (rng) => {
        const kind = pick(rng, ['uc', 'uc2', 'iki', 'dort']); const k = pick(rng, [2, 3, 4, 5]); const n = int(rng, 20, 100);
        const [t, step] = { uc: ['1 - \\dfrac{1}{x}', (v) => rat(v.n - v.d, v.n)], uc2: ['\\dfrac{1}{1 - x}', (v) => rat(v.d, v.d - v.n)], iki: ['\\dfrac{x + 1}{x - 1}', (v) => rat(v.n + v.d, v.n - v.d)], dort: ['\\dfrac{x - 1}{x + 1}', (v) => rat(v.n - v.d, v.n + v.d)] }[kind];
        const chain = [rat(k)]; for (let i = 0; i < 12; i += 1) chain.push(step(chain.at(-1))); const T = range(1, 6).find((i) => chain[i].n === chain[0].n && chain[i].d === chain[0].d); const right = chain[n % T]; const cycle = chain.slice(0, T); const extra = [rat(1, k + 2), rat(-k), rat(k + 1), rat(1, k + 1), rat(1)];
        return quiz(rng, {
          stem: `$f(x) = ${t}$ olmak üzere ${k} sayısına $f$ art arda **${n} kez** uygulanıyor. Sonuç kaçtır?`, right,
          wrong: [...cycle.filter((v) => v !== right).map((v, i) => [v, i === 0 ? `Döngü ${T} adımda bir başa döner; ${ek(n, 'in')} ${T} ile bölümünden kalana bak.` : null]), ...extra.map((v) => [v, null])],
          solution: [`$${chain.slice(0, T + 1).map((v) => tex(v)).join(' \\to ')}$: ${T} adımda başa döndü.`, `$${n} = ${T} \\cdot ${Math.floor(n / T)}${n % T ? ` + ${n % T}` : ''}$: ${n % T ? `${n % T}. adımdaki sayı` : 'başlangıç sayısı'}, $${tex(right)}$.`], data: { kind, k, n },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0785', stop: 'zincir', first: '$f(2) = 1$ belli. $f(g(f(2)))$ ifadesini iki yoldan hesapla.' },
    { code: 'TYT-0783', stop: 'grafik', first: '$a$ 0 ile 1 arasında: önce $g(a)$ ve $f(a)$ hangi iki sayının arasında, grafikten oku.' },
    { code: 'TYT-0791', stop: 'grafik', first: '$f(g(1)) = f(h(1))$: üç doğrudan ikisi $x = 1$’de buluşuyor, onlar $g$ ile $h$.' },
    { code: 'AYT_Sayisal-0073', stop: 'zincir', first: 'İçteki değerler grafikte belli: $g(1) = 5$, $h(1) = 4$. Eşitsizliği yeniden yaz.', steps: ['Verilen: $f(5) < f(4) < g(4)$.', '$f(5) < f(4)$: $f$, 3 ile 6 arasında azalan. III artıyor; $f$ ya I ya II.', '$f(4) < g(4)$: $x = 4$’te $g$, $f$’nin üstünde. Öyleyse $g$ I, $f$ II, kalan $h$ III.', '$g - f - h$.'] },
    { code: 'AYT_Sayisal-0072', first: 'En dıştan geriye yürü: $f(u)$ en büyük değerini hangi $u$’da alıyor?', steps: ['$f$’nin en büyük değeri 5; onu 1 ile 2 arasında bir $u$’da alıyor. $f(f(a)) = u$ olmalı.', '$f(v) = u$: değer 1 ile 2 arasındaysa grafikte $v$, 3 ile 4 arasında.', '$f(a) = v$: değer 3 ile 4 arasındaysa grafikte $a$, 2 ile 3 arasında.', '$a \\in (2, 3)$.'] },
  ],
};
