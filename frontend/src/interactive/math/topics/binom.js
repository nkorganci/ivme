import { coef, ek, gcd, int, pick, poly, polyMul, quiz, range, until } from '../make.js';
import { C } from './kombinasyon.js';

/** (px + q)^n katsayıları; sabit terimden başlar. */
export const row = (p, q, n) => (n ? polyMul(...Array(n).fill([q, p])) : [1]);
/** (x^p + 1/x^q)^n açılımında r kez 1/x^q alınınca x’in üssü. */
export const level = ({ p, q, n, r }) => p * (n - r) - q * r;

const sum = (list) => list.reduce((a, b) => a + b, 0);
const xp = (e, v = 'x') => (e === 1 ? v : `${v}^{${e}}`);
/** ax + by biçiminde iki değişkenli taban. */
const two = (a, b, x = 'x', y = 'y') => `${coef(a, x)} ${b < 0 ? '-' : '+'} ${coef(Math.abs(b), y)}`;
const base = (p, k, q) => `\\left(${xp(p)} ${k < 0 ? '-' : '+'} \\dfrac{${Math.abs(k)}}{${xp(q)}}\\right)`;
/** x^4’lü, x^5’li: ek üsse göre. */
const nth = (e, v = 'x') => `$${xp(e, v)}$’${ek(e, 'li').split('’')[1]}`;
const par = (v) => (v < 0 ? `(${v})` : `${v}`);
const pow = (v, e) => (e === 1 ? par(v) : `${par(v)}^{${e}}`);
const over = (n, r) => (r > 1 && r < n ? `\\dfrac{${range(0, r - 1).map((i) => n - i).join(' \\cdot ')}}{${range(1, r).reverse().join(' \\cdot ')}} = ` : '');
const small = (n, r) => { const k = Math.min(r, n - r); return `$C(${n}, ${r}) = ${k === r ? '' : `C(${n}, ${k}) = `}${over(n, k)}${C(n, r)}$`; };
/** (x^p + k/x^q)^n: sabit terimi olan ölçüler. */
const FREE = [[2, 1, 6], [1, 1, 6], [1, 1, 8], [2, 1, 9], [3, 1, 8], [1, 2, 6], [1, 2, 9], [3, 2, 5], [2, 3, 5], [3, 1, 4], [1, 3, 8], [2, 2, 6]];

export default {
  id: 'binom',
  scenes: {
    parantez: { title: 'Her parantezden bir harf', initial: { n: 3, sec: [] } },
    pascal: { title: 'Pascal üçgeni', initial: { n: 4, r: 2 } },
    genel: { title: 'Bir terim nasıl oluşur?', initial: { n: 5, k: 1, r: 2 } },
    yerine: { title: 'x yerine sayı yaz', initial: { p: 2, q: 1, n: 3, x: 1 } },
    basamak: { title: 'Üs basamak basamak iner', initial: { p: 2, q: 1, n: 6, r: 0 } },
  },
  stops: [
    {
      id: 'yollar', short: 'Katsayı = seçim sayısı', title: 'Her parantez bir harf verir',
      scene: 'parantez', setup: { n: 3, sec: [] },
      wonder: {
        say: '$(a + b)^3$ açılırken $(a + b)(a + b)(a + b)$ çarpılıyor.',
        ask: '$a^2b$ kaç kez ortaya çıkar?',
        options: ['1', '2', '3'], answer: 2,
        why: 'Tek $b$ üç parantezden birinden gelir: aab, aba, baa. Hangisinden? $C(3, 1) = 3$.',
      },
      mission: {
        say: 'Her parantezde a’ya ya da b’ye dokun. Kurduğun kelime aşağıda yanıyor.',
        goals: [{ text: '$a^2b$ veren bir seçim yap.', done: (s) => s.n === 3 && s.sec.length === 1 }, { text: '**4** parantezle $a^2b^2$ veren bir seçim yap.', done: (s) => s.n === 4 && s.sec.length === 2 }],
        hints: ['Yalnız bir parantezden b al.', 'Parantez sayısını 4 yap; ikisinden b al.'],
        sample: { n: 4, sec: [0, 1] },
      },
      story: [
        { say: 'İki parantez: her birinden bir harf. aa, ab, ba, bb. ab ile ba aynı terim: $a^2 + 2ab + b^2$.', set: { n: 2, sec: [1] } },
        { say: 'Üç parantez, $2 \\cdot 2 \\cdot 2 = 8$ kelime. Aynı terimi veren kelimeler aynı sütunda.', set: { n: 3, sec: [] } },
        { say: '$a^2b$ için b verecek **bir** parantez seçilir: $C(3, 1) = 3$ kelime.', set: { sec: [1] } },
        { say: 'Dört parantezde $a^2b^2$ için b verecek **iki** parantez seçilir: $C(4, 2) = 6$ kelime.', set: { n: 4, sec: [0, 2] } },
        { say: 'Genel: $a^{n-r}b^r$ teriminin katsayısı $C(n, r)$. Soru hep aynı: b’yi hangi $r$ parantezden aldın?', set: {} },
      ],
      rule: '$(a + b)^n$ açılımında:\n\n- $n + 1$ terim vardır ($b$’nin üssü 0’dan $n$’ye).\n- Her terimde üslerin toplamı $n$.\n- $a^{n-r}b^r$ teriminin katsayısı $C(n, r)$.',
      hook: { icon: '✋', cue: '$(a + b)^n$ açılımında katsayılar neden $C(n, r)$?', line: 'Her parantez bir harf verir.', means: 'Açmak, her parantezden bir harf alıp çarpmaktır. $r$ tane $b$ için $b$ veren $r$ parantez seçilir; aynı terime $C(n, r)$ yoldan varılır.' },
      check: (rng) => {
        const kind = pick(rng, ['katsayi', 'katsayi', 'sayi', 'us']);
        if (kind === 'sayi') {
          const n = int(rng, 5, 24); const b = pick(rng, ['a + b', 'x + 2y', 'x^2 - 3y', '2x + 5']);
          return quiz(rng, {
            stem: `$(${b})^{${n}}$ açılımında, benzer terimler toplandığında kaç terim vardır?`, right: n + 1, valid: (v) => v > 0,
            wrong: [[n, `İkinci harfin üssü 0’dan ${ek(n, 'e')} kadar ${n + 1} değer alır.`], [2 * n, null], [2 ** n < 600 ? 2 ** n : null, 'Bu, benzer terimler toplanmadan önceki sayı.'], [n + 2, null], [n - 1, null]],
            first: 'İkinci harfin üssü hangi değerleri alır?', solution: [`Üs 0, 1, …, ${n}: ${n + 1} terim.`], data: { kind, n },
          });
        }
        if (kind === 'us') {
          const [s, t] = until(rng, () => [int(rng, 2, 6), int(rng, 2, 4)], ([x, y]) => x + y <= 9); const n = s + t;
          return quiz(rng, {
            stem: `$(a + b)^n$ açılımındaki terimlerden biri $k \\cdot ${xp(s, 'a')}${xp(t, 'b')}$ olduğuna göre $k$ kaçtır?`, right: C(n, t), valid: (v) => v > 0,
            wrong: [[n, `Bu, $n$; katsayı $C(${n}, ${t})$.`], [s * t, 'Üsler çarpılmaz; b veren parantezler seçilir.'], [C(n, t - 1), null], [C(n - 1, t), null], [C(n, t) + n, null]],
            first: 'Üslerin toplamı $n$’yi verir.', solution: [`$n = ${s} + ${t} = ${n}$.`, `${small(n, t)}.`], data: { kind, n, at: [s, t] },
          });
        }
        const [n, r] = until(rng, () => [int(rng, 4, 9), int(rng, 2, 5)], ([x, y]) => y < x - 1);
        return quiz(rng, {
          stem: `$(a + b)^{${n}}$ açılımında $${xp(n - r, 'a')}${xp(r, 'b')}$ teriminin katsayısı kaçtır?`, right: C(n, r), valid: (v) => v > 0,
          wrong: [[r * (n - r), 'Üsler çarpılmaz; b veren parantezler seçilir.'], [n, `Bu, $${xp(n - 1, 'a')}b$ teriminin katsayısı.`], [C(n, r - 1), null], [C(n - 1, r), null], [C(n, r) * 2, null]],
          first: `${n} parantezden b verecek ${r} tanesini seç.`, solution: [`${small(n, r)}.`], data: { kind, n, at: [n - r, r] },
        });
      },
    },
    {
      id: 'ucgen', short: 'Pascal üçgeni', title: 'Her sayı iki üst komşunun toplamı',
      scene: 'pascal', setup: { n: 4, r: 2 },
      wonder: {
        say: '$(a + b)^4$ satırı: 1, 4, 6, 4, 1. Bir alt satır $(a + b)^5$.',
        ask: 'Alt satırın üçüncü sayısı kaç?',
        options: ['7', '10', '24'], answer: 1,
        why: '$(a + b)^5 = (a + b)^4 \\cdot (a + b)$. $a^3b^2$ iki yoldan gelir: $a^2b^2 \\cdot a$ ve $a^3b \\cdot b$. $6 + 4 = 10$.',
      },
      mission: {
        say: 'Bir sayıya dokun; onu veren iki üst komşu yanar. En tepedeki 1, 0. satır.',
        goals: [{ text: '**10** sayısını bul.', done: (s) => C(s.n, s.r) === 10 }, { text: '7. satırın **en büyük** sayısını bul.', done: (s) => s.n === 7 && C(s.n, s.r) === 35 }],
        hints: ['$6 + 4$’ün altında.', 'En büyük sayılar satırın ortasında.'],
        sample: { n: 7, r: 3 },
      },
      story: [
        { say: '$(a + b)^2$ satırı 1, 2, 1. Ortadaki 2, üstündeki iki 1’in toplamı.', set: { n: 2, r: 1 } },
        { say: '$(a + b)^5$ içinde $a^3b^2$: $4a^3b$’yi $b$ ile, $6a^2b^2$’yi $a$ ile çarp. $4 + 6 = 10$.', set: { n: 5, r: 2 } },
        { say: 'Kenarlar hep 1: hepsinden $a$ ya da hepsinden $b$ almanın tek yolu var.', set: { n: 5, r: 0 } },
        { say: 'Satır simetrik: $a$ ile $b$ yer değiştirse açılım aynı kalır. $C(6, 2) = C(6, 4) = 15$.', set: { n: 6, r: 4 } },
        { say: 'Harfle: $C(n, r) = C(n - 1, r - 1) + C(n - 1, r)$. En büyük sayı ortada.', set: { n: 7, r: 3 } },
      ],
      rule: '- Kenarlar 1; içerideki sayı, üstündeki ikisinin toplamı.\n- $n$. satır: $C(n, 0), C(n, 1), \\ldots, C(n, n)$\n- Satır simetrik, toplamı $2^n$.\n- Baştan ve sondan aynı uzaklıktaki terimlerin katsayıları eşit.',
      hook: { icon: '🔺', cue: 'Pascal üçgeninde bir sayı nereden gelir?', line: 'Biri a ile iner, biri b ile.', means: 'Üst satırı bir kez daha $(a + b)$ ile çarpınca her terime iki yoldan varılır: birine $a$, öbürüne $b$ eklenir. İki yolun sayıları toplanır.' },
      check: (rng) => {
        const kind = pick(rng, ['sonraki', 'sonraki', 'orta', 'toplam']);
        if (kind === 'orta') {
          const n = int(rng, 4, 11); const m = Math.floor(n / 2);
          return quiz(rng, {
            stem: `$(x + y)^{${n}}$ açılımındaki **en büyük** katsayı kaçtır?`, right: C(n, m), valid: (v) => v > 0,
            wrong: [[C(n, m - 1), 'Ortadaki değil, yanındaki terim.'], [n, 'Bu, ikinci terimin katsayısı.'], [2 ** (n - 1), null], [2 ** n, 'Bu, katsayılar toplamı.']],
            first: 'En büyük katsayı satırın ortasında.', solution: [n % 2 ? `${n + 1} terim var; ortadaki iki terimin katsayısı eşit ve en büyük.` : `${n + 1} terim var; ortadaki terim $r = ${m}$.`, `${small(n, m)}.`], data: { kind, n },
          });
        }
        if (kind === 'toplam') {
          const n = int(rng, 4, 10);
          return quiz(rng, {
            stem: `Pascal üçgeninde $(a + b)^{${n}}$ açılımını veren satırdaki **bütün** sayıların toplamı kaçtır?`, right: 2 ** n, valid: (v) => v > 0,
            wrong: [[2 ** n - 2, 'Kenardaki 1’ler de toplanacak.'], [2 * n, 'Satır toplamı her adımda 2 **katına** çıkar.'], [n * n === 2 ** n ? null : n * n, null], [2 ** (n - 1), 'Bu, bir üst satırın toplamı.']],
            first: 'Her satırın toplamı üsttekinin 2 katı.', solution: [`$2^{${n}} = ${2 ** n}$.`], data: { kind, n },
          });
        }
        const n = int(rng, 4, 8); const r = int(rng, 2, n - 1); const list = range(0, n).map((i) => C(n, i));
        return quiz(rng, {
          stem: `Pascal üçgeninin bir satırı ${list.join(', ')}. **Bir alt satırın** baştan ${r + 1}. sayısı kaçtır?`, right: C(n + 1, r), valid: (v) => v > 0,
          wrong: [[C(n, r - 1) * C(n, r), 'İki üst komşu çarpılmaz, toplanır.'], [C(n, r) + C(n, r + 1), `Bu, ${r + 2}. sayı.`], [C(n, r) * 2 === C(n + 1, r) ? null : C(n, r) * 2, 'Bir üst komşu öbüründen farklı.'], [C(n, r), null]],
          first: `Üstteki ${r}. ve ${r + 1}. sayıyı topla.`, solution: [`$${C(n, r - 1)} + ${C(n, r)} = ${C(n + 1, r)}$.`], data: { kind, n, r },
        });
      },
    },
    {
      id: 'terim', short: 'Genel terim', title: 'Sayı da kuvvetiyle girer',
      scene: 'genel', setup: { n: 5, k: 1, r: 2 },
      wonder: {
        say: '$(x + 2)^5$ açılıyor; $x^3$’lü terim aranıyor.',
        ask: 'Katsayısı $C(5, 2) = 10$ mudur?',
        options: ['Evet', 'Hayır: 2’nin kuvveti de girer', 'Hayır: 5 olmalı'], answer: 1,
        why: '$x^3$ için üç parantez $x$, kalan **iki** parantez 2 verir. 10 yolun her biri $2^2 = 4$ getirir: $10 \\cdot 4 = 40$.',
      },
      mission: {
        say: 'Mavi kutular $x$, kırmızı kutular sayı veriyor. $r$: kaç parantezden sayı aldın?',
        goals: [{ text: '$(x + 2)^5$ açılımında $x^3$’lü terimi kur.', done: (s) => s.n === 5 && s.k === 2 && s.r === 2 }, { text: '$(x - 1)^4$ açılımında katsayısı **−4** olan bir terim kur.', done: (s) => s.n === 4 && s.k === -1 && (s.r === 1 || s.r === 3) }],
        hints: ['Sayıyı 2 yap; $x^3$ için kaç kutu kırmızı olmalı?', 'Eksi sayının tek kuvveti eksidir.'],
        sample: { n: 4, k: -1, r: 1 },
      },
      story: [
        { say: '$(x + 2)^5$ içinde $x^3$: üç kutu $x$, iki kutu 2 veriyor.', set: { n: 5, k: 2, r: 2 } },
        { say: 'Hangi iki kutu? $C(5, 2) = 10$ yol. Her yol $2 \\cdot 2 = 4$ getirir: $10 \\cdot 4 \\cdot x^3 = 40x^3$.', set: {} },
        { say: 'Bir kutu daha 2 versin: $C(5, 3) \\cdot 2^3 \\cdot x^2 = 80x^2$.', set: { r: 3 } },
        { say: '$(x - 2)^5$: sayı **işaretiyle** girer. $C(5, 3) \\cdot (-2)^3 = -80$. İşaretler sırayla değişir.', set: { k: -2 } },
        { say: 'Genel terim: $C(n, r) \\cdot x^{n-r} \\cdot y^r$. İlk terimde $r = 0$ olduğu için bu, baştan $(r + 1)$. terimdir.', set: {} },
      ],
      rule: '$(x + y)^n$ açılımında baştan $(r + 1)$. terim: $C(n, r) \\cdot x^{n-r} \\cdot y^r$\n\n1. İstenen üsten $r$’yi bul.\n2. $C(n, r)$’yi yaz.\n3. Sayıları **işaretiyle ve kuvvetiyle** çarp.',
      hook: { icon: '🪑', cue: 'Baştan 3. terimde $r$ kaç?', line: 'Sıra 1’den, r 0’dan başlar.', means: '$r$, ikinci harfi veren parantez sayısıdır. İlk terimde hiç yoktur: $r = 0$. Üçüncü terimde iki tane vardır: $r = 2$.' },
      check: (rng) => {
        const kind = pick(rng, ['katsayi', 'katsayi', 'on', 'sira']);
        if (kind === 'on') {
          const [p, k, n, r] = until(rng, () => [int(rng, 2, 3), pick(rng, [-3, -2, -1, 1, 2, 3]), int(rng, 3, 5), int(rng, 1, 3)], ([a, b, c, d]) => d < c && Math.abs(b) !== a && C(c, d) * a ** (c - d) * Math.abs(b) ** d < 900); const m = n - r; const right = C(n, r) * p ** m * k ** r;
          return quiz(rng, {
            stem: `$(${poly([k, p])})^{${n}}$ açılımında ${nth(m)} terimin katsayısı kaçtır?`, right,
            wrong: [[C(n, r) * k ** r, `$${coef(p, 'x')}$ içindeki ${ek(p, 'in')} kuvvetini unuttun.`], [C(n, r) * p ** m, Math.abs(k) === 1 ? 'Eksinin tek kuvveti eksidir.' : `${k < 0 ? 'İkinci terimin' : `${ek(k, 'in')}`} kuvvetini unuttun.`], [-right, 'İşareti yeniden kontrol et.'], [C(n, r) * p * k, 'Sayılar kuvvetleriyle girer.'], [p ** m * k ** r, `Kaç yoldan geldiğini de say: $C(${n}, ${r})$.`]],
            first: `$${xp(m)}$ için ikinci terim ${r} kez alınır: $r = ${r}$.`, solution: [`$C(${n}, ${r}) \\cdot ${p}^{${m}} \\cdot ${pow(k, r)} = ${C(n, r)} \\cdot ${p ** m} \\cdot ${par(k ** r)} = ${right}$.`], data: { terms: [[p, 1], [k, 0]], n, at: [m, 0] },
          });
        }
        const [k, n, r] = until(rng, () => [pick(rng, [-3, -2, -1, 1, 2, 3]), int(rng, 4, 8), int(rng, 1, 3)], ([a, b, c]) => C(b, c) * Math.abs(a) ** c < 900 && (Math.abs(a) > 1 || a < 0)); const m = n - r; const right = C(n, r) * k ** r;
        if (kind === 'sira') {
          return quiz(rng, {
            stem: `$(${poly([k, 1])})^{${n}}$ açılımı $x$’in azalan kuvvetlerine göre yazılıyor. **Baştan ${r + 1}. terimin** katsayısı kaçtır?`, right,
            wrong: [[C(n, r + 1) * k ** (r + 1), `İlk terimde $r = 0$; baştan ${r + 1}. terimde $r = ${r}$.`], [C(n, r), 'Sayının kuvvetini de kat.'], [-right, 'İşareti yeniden kontrol et.'], [C(n, r - 1) * k ** (r - 1), null]],
            first: `Baştan ${r + 1}. terim: $r = ${r}$.`, solution: [`$C(${n}, ${r}) \\cdot x^{${m}} \\cdot ${pow(k, r)}$.`, `Katsayı $${C(n, r)} \\cdot ${par(k ** r)} = ${right}$.`], data: { terms: [[1, 1], [k, 0]], n, at: [m, 0] },
          });
        }
        return quiz(rng, {
          stem: `$(${poly([k, 1])})^{${n}}$ açılımında ${nth(m)} terimin katsayısı kaçtır?`, right,
          wrong: [[C(n, r), 'Sayının kuvvetini de kat.'], [-right, k < 0 ? (r % 2 ? 'Eksinin tek kuvveti eksidir.' : 'Eksinin çift kuvveti artıdır.') : null], [C(n, r) * k, r > 1 ? `Sayı ${r} parantezden geliyor: ${r}. kuvvetini al.` : null], [k ** r, `Kaç yoldan geldiğini de say: $C(${n}, ${r})$.`], [C(n, r) * k * r, null], [C(n, r + 1) * k ** r, null]],
          first: `$${xp(m)}$ için sayı ${r} parantezden gelir: $r = ${r}$.`, solution: [`$C(${n}, ${r}) \\cdot ${pow(k, r)} = ${C(n, r)} \\cdot ${par(k ** r)} = ${right}$.`], data: { terms: [[1, 1], [k, 0]], n, at: [m, 0] },
        });
      },
    },
    {
      id: 'toplam', short: 'x = 1, x = 0', title: 'x’e 1 ver, harfler silinsin',
      scene: 'yerine', setup: { p: 2, q: 1, n: 3, x: 1 },
      wonder: {
        say: '$(2x - 1)^{10}$ açılacak; 11 terimin katsayıları toplanacak.',
        ask: 'Bütün terimleri yazmak gerekir mi?',
        options: ['Evet', 'Hayır: $x$ yerine 1 yazmak yeter', 'Hayır: 2 ile −1’i toplayıp 10’la çarpmak yeter'], answer: 1,
        why: '$x = 1$ olunca her terim yalnız katsayısına iner. Toplam $(2 \\cdot 1 - 1)^{10} = 1$.',
      },
      mission: {
        say: 'Üstte açılım, altta $x$ yerine sayı yazılınca kalanlar.',
        goals: [{ text: 'Katsayılar toplamı **0** olan bir ifade kur.', done: (s) => s.x === 1 && s.p + s.q === 0 }, { text: '$x = 0$ ver; sabit terim **−8** olsun.', done: (s) => s.x === 0 && s.q ** s.n === -8 }],
        hints: ['Parantezin içi $x = 1$ için 0 olsun.', '$(-2)^3 = -8$.'],
        sample: { p: 2, q: -2, n: 3, x: 0 },
      },
      story: [
        { say: '$(2x - 1)^3$ açılımı: $8x^3 - 12x^2 + 6x - 1$.', set: { p: 2, q: -1, n: 3, x: 1 } },
        { say: '$x = 1$: her kuvvet 1 olur, geriye katsayılar kalır. $8 - 12 + 6 - 1 = 1$.', set: {} },
        { say: 'Kısa yol: açmadan yerine yaz, $(2 \\cdot 1 - 1)^3 = 1$. Aynı sayı.', set: {} },
        { say: '$x = 0$: $x$’li terimler silinir, yalnız sabit terim kalır. $(-1)^3 = -1$.', set: { x: 0 } },
        { say: '$x = -1$: tek kuvvetler işaret değiştirir. $P(1)$ ile $P(-1)$ toplanınca tekler gider, çiftler 2 katına çıkar.', set: { x: -1 } },
      ],
      rule: '- Katsayılar toplamı: bütün değişkenlere **1** ver.\n- Sabit terim: $x = 0$ ver ($x$ paydadaysa verilemez).\n- Çift dereceli terimlerin katsayıları toplamı: $\\dfrac{P(1) + P(-1)}{2}$',
      hook: { icon: '🫧', cue: 'Açmadan katsayılar toplamı nasıl bulunur?', line: 'x’e 1 ver, harfler silinsin.', means: '1’in her kuvveti 1’dir. $x = 1$ yazınca terimlerden geriye yalnız katsayılar kalır ve kendiliğinden toplanır.' },
      check: (rng) => {
        const kind = pick(rng, ['toplam', 'iki', 'sabit', 'uc']);
        if (kind === 'uc') {
          const [a, b, c, n] = until(rng, () => [int(rng, 1, 3), int(rng, 1, 4), pick(rng, [-3, -2, 2, 3, 4]), int(rng, 3, 5)], ([x, y, z]) => Math.abs(x - y + z) <= 3 && x - y + z !== 0); const all = (a - b + c) ** n; const free = c ** n; const zero = rng() < 0.5;
          return quiz(rng, {
            stem: `$(${two(a, -b)} ${c < 0 ? '-' : '+'} ${Math.abs(c)})^{${n}}$ açılımında ${zero ? '**sabit terim**' : '**katsayılar toplamı** (sabit terim dahil)'} kaçtır?`, right: zero ? free : all,
            wrong: [[zero ? all : free, zero ? 'Bu, katsayılar toplamı ($x = y = 1$).' : 'Bu, sabit terim ($x = y = 0$).'], [zero ? c : (a + b + c) ** n, zero ? 'Kuvvetini de al.' : 'Katsayının işareti eksi.'], [zero ? c * n : (a - b + c) * n, 'Kuvvet alınır, çarpılmaz.'], [zero ? -free : a ** n - b ** n + c ** n, zero ? null : 'Kuvvet toplama dağılmaz.']],
            first: zero ? '$x = 0$, $y = 0$ ver.' : '$x = 1$, $y = 1$ ver.', solution: [zero ? `$${pow(c, n)} = ${free}$.` : `$(${a} - ${b} ${c < 0 ? '-' : '+'} ${Math.abs(c)})^{${n}} = ${pow(a - b + c, n)} = ${all}$.`], data: { terms: [[a, 1, 0], [-b, 0, 1], [c, 0, 0]], n, sabit: zero },
          });
        }
        const [p, q, n] = until(rng, () => [int(rng, 1, 5), pick(rng, [-6, -5, -4, -3, -2, -1, 1, 2]), int(rng, 3, 7)], ([x, y, z]) => x + y !== 0 && Math.abs(x + y) <= 3 && (y < 0 || x > 1) && Math.abs(y) ** z < 3000); const all = (p + q) ** n; const letter = kind === 'iki' ? two(p, q) : poly([q, p]);
        if (kind === 'sabit') {
          return quiz(rng, {
            stem: `$(${letter})^{${n}}$ açılımındaki **sabit terim** kaçtır?`, right: q ** n,
            wrong: [[all, 'Bu, katsayılar toplamı ($x = 1$).'], [q, 'Kuvvetini de al.'], [-(q ** n), 'İşareti yeniden kontrol et.'], [q * n, 'Kuvvet alınır, çarpılmaz.'], [p ** n, 'Bu, $x$’in en büyük kuvvetinin katsayısı.']],
            first: '$x = 0$ ver.', solution: [`$${pow(q, n)} = ${q ** n}$.`], data: { terms: [[p, 1, 0], [q, 0, 0]], n, sabit: true },
          });
        }
        return quiz(rng, {
          stem: `$(${letter})^{${n}}$ açılımındaki **katsayılar toplamı** kaçtır?`, right: all,
          wrong: [[p ** n + q ** n, 'Kuvvet toplama dağılmaz; önce içeriyi topla.'], [(p + q) * n, 'Kuvvet alınır, çarpılmaz.'], [(p + Math.abs(q)) ** n === all || (p + Math.abs(q)) ** n > 20000 ? null : (p + Math.abs(q)) ** n, 'Katsayının işareti eksi.'], [kind === 'iki' ? null : q ** n, 'Bu, sabit terim ($x = 0$).'], [n + 1, 'Bu, terim sayısı.'], [-all, null]],
          first: kind === 'iki' ? '$x = 1$, $y = 1$ ver.' : '$x = 1$ ver.', solution: [`$(${p} ${q < 0 ? '-' : '+'} ${Math.abs(q)})^{${n}} = ${pow(p + q, n)} = ${all}$.`], data: { terms: [[p, 1, 0], kind === 'iki' ? [q, 0, 1] : [q, 0, 0]], n, sabit: false },
        });
      },
    },
    {
      id: 'bagimsiz', short: 'x’ten bağımsız terim', title: 'Üssü sıfıra indir',
      scene: 'basamak', setup: { p: 2, q: 1, n: 6, r: 0 },
      wonder: {
        say: '$\\left(x^2 + \\dfrac{1}{x}\\right)^6$ açılıyor. Bir parantezden $x^2$ yerine $\\dfrac{1}{x}$ alındı.',
        ask: 'Terimdeki $x$’in üssü ne kadar değişir?',
        options: ['1 azalır', '2 azalır', '3 azalır'], answer: 2,
        why: '$x^2$ gitti: üs 2 azaldı. $\\dfrac{1}{x} = x^{-1}$ geldi: 1 daha azaldı. Toplam 3.',
      },
      mission: {
        say: '$r$ arttıkça üs basamak basamak iniyor.',
        goals: [{ text: 'Üssü **0** yap: $x$’ten bağımsız terim.', done: (s) => s.p === 2 && s.q === 1 && s.n === 6 && s.r === 4 }, { text: '$\\left(x^3 + \\dfrac{1}{x}\\right)^8$ açılımında $x^4$’lü terime in.', done: (s) => s.p === 3 && s.q === 1 && s.n === 8 && s.r === 5 }],
        hints: ['12’den 3’er 3’er in.', '24’ten 4’er 4’er in.'],
        sample: { p: 3, q: 1, n: 8, r: 5 },
      },
      story: [
        { say: 'Altı parantezden de $x^2$: üs $2 \\cdot 6 = 12$.', set: { p: 2, q: 1, n: 6, r: 0 } },
        { say: 'Birinden $\\dfrac{1}{x}$ al: $2 \\cdot 5 - 1 = 9$. Her değişim üssü 3 düşürüyor.', set: { r: 1 } },
        { say: 'Dört değişimde 0’a indi: $12 - 3 \\cdot 4 = 0$. Bağımsız terim $C(6, 4) = 15$.', set: { r: 4 } },
        { say: 'Üs yalnız 12, 9, 6, 3, 0, −3, −6 olabiliyor. Bu açılımda $x^4$’lü terim **yok**.', set: { r: 6 } },
        { say: 'Kural: $x$’in üssünü $r$ ile yaz, istenen üsse eşitle. $2(6 - r) - r = 0$, $r = 4$.', set: { r: 4 } },
      ],
      rule: '$\\left(x^p + \\dfrac{k}{x^q}\\right)^n$ açılımında:\n\n1. Üs: $p(n - r) - q \\cdot r$\n2. İstenen üsse eşitle (bağımsız terim için 0), $r$’yi bul.\n3. Katsayı: $C(n, r) \\cdot k^r$\n\n$r$ tam sayı çıkmazsa o terim yoktur.',
      hook: { icon: '🪜', cue: '$x$’ten bağımsız terim nasıl bulunur?', line: 'Üssü basamak basamak sıfıra indir.', means: '$x^p$ yerine $\\dfrac{1}{x^q}$ almak üssü her seferinde $p + q$ düşürür. En üst basamak $p \\cdot n$’dir; kaç adımda 0’a inildiği $r$’yi verir.' },
      check: (rng) => {
        const kind = pick(rng, ['bagimsiz', 'bagimsiz', 'us', 'sira', 'enaz']);
        if (kind === 'enaz') {
          const [p, q] = until(rng, () => [int(rng, 1, 5), int(rng, 1, 5)], ([x, y]) => x !== y); const right = (p + q) / gcd(p, q);
          return quiz(rng, {
            stem: `$${base(p, 1, q)}^{n}$ açılımında $x$’ten bağımsız bir terim bulunduğuna göre, $n$ pozitif tam sayısı en az kaçtır?`, right, valid: (v) => v > 0,
            wrong: [[gcd(p, q) > 1 ? p + q : null, `${p} ile ${ek(p + q, 'in')} ortak böleni var; daha küçüğü olur.`], [p * q, null], [q, `$r = ${q}$ olabilir; $n$ daha büyük.`], [p, null], [right + 1, null]],
            first: `Üs: $${coef(p, 'n')} - ${p + q}r$.`, solution: [`$${coef(p, 'n')} = ${p + q}r$ olmalı.`, `En küçük $n = ${right}$ ($r = ${(p * right) / (p + q)}$).`], data: { kind, p, q },
          });
        }
        const lift = (p) => (p === 1 ? '' : p);
        if (kind === 'sira') {
          const [p, q, n] = pick(rng, FREE); const r = (p * n) / (p + q);
          return quiz(rng, {
            stem: `$${base(p, pick(rng, [1, 2, 3, -1, -2]), q)}^{${n}}$ açılımı $x$’in azalan kuvvetlerine göre yazılıyor. $x$’ten bağımsız terim **baştan kaçıncı** terimdir?`, right: r + 1, valid: (v) => v > 0,
            wrong: [[r, `$r = ${r}$; ilk terimde $r = 0$ olduğu için sıra ${r + 1}.`], [n - r + 1 === r + 1 ? null : n - r + 1, 'Sondan sayılmış.'], [r + 2, null], [n, null], [r - 1, null]],
            first: 'Üssü 0 yapan $r$’yi bul.', solution: [`$${lift(p)}(${n} - r) - ${lift(q)}r = 0$, $r = ${r}$.`, `Baştan ${r + 1}. terim.`], data: { kind, terms: [[1, p], [1, -q]], n },
          });
        }
        const [p, q, n, k, r] = until(rng, () => { const [a, b, c] = pick(rng, FREE); return [a, b, c, pick(rng, [1, 2, -1, -2, 3]), kind === 'us' ? int(rng, 1, Math.min(4, c - 1)) : (a * c) / (a + b)]; }, ([a, b, c, v, t]) => C(c, t) * Math.abs(v) ** t <= 9000 && (kind !== 'us' || a * c !== (a + b) * t));
        const step = p + q; const e = p * n - step * r; const right = C(n, r) * k ** r;
        return quiz(rng, {
          stem: `$${base(p, k, q)}^{${n}}$ açılımında ${kind === 'us' ? `${nth(e)} terimin katsayısı` : '$x$’ten **bağımsız** terim'} kaçtır?`, right,
          wrong: [[C(n, r) === right ? null : C(n, r), `${Math.abs(k) === 1 ? 'İşareti' : 'Paydaki sayının kuvvetini'} de kat.`], [C(n, r + 1) * k ** (r + 1), null], [C(n, r - 1) * k ** (r - 1), `$r = ${r - 1}$ için üs $${e + step}$ olur.`], [-right, 'İşareti yeniden kontrol et.'], [kind === 'us' ? null : 0, `Üs 0’a iniyor: $r = ${r}$.`]],
          first: `Üs: $${lift(p)}(${n} - r) - ${lift(q)}r$.`, solution: [`$${p * n} - ${step}r = ${e}$, $r = ${r}$.`, `$C(${n}, ${r}) \\cdot ${pow(k, r)} = ${C(n, r)} \\cdot ${par(k ** r)} = ${right}$.`], data: { terms: [[1, p], [k, -q]], n, at: [e, 0] },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'iki-degisken', title: 'Terimlerden biri verilmiş', exam: 'AYT',
      see: '“$(x^2 + 2y)^7$ açılımında terimlerden biri $m x^n y^2$; $m + n$ kaçtır?”',
      move: '$y$’nin üssü doğrudan $r$’yi verir: $r = 2$. Sonra $x$’in üssü ve katsayı: $C(7, 2) \\cdot (x^2)^5 \\cdot (2y)^2$.',
      trap: '$(x^2)^5 = x^{10}$; 2’nin karesi de katsayıya girer.',
      make: (rng) => {
        const [p, k, n, r] = until(rng, () => [int(rng, 1, 3), pick(rng, [-2, -1, 2, 3]), int(rng, 4, 8), int(rng, 1, 3)], ([a, b, c, d]) => d < c - 1 && !(a === 1 && Math.abs(b) === 1) && C(c, d) * Math.abs(b) ** d < 700); const m = C(n, r) * k ** r; const e = p * (n - r);
        return quiz(rng, {
          stem: `$m$ ve $n$ tam sayı olmak üzere, $(${two(1, k, xp(p))})^{${n}}$ açılımındaki terimlerden biri $m \\cdot x^{n} \\cdot ${xp(r, 'y')}$ olduğuna göre $m + n$ kaçtır?`, right: m + e,
          wrong: [[C(n, r) + e, '$y$’nin katsayısının kuvveti de girer.'], [m + n - r, p > 1 ? `$(${xp(p)})^{${n - r}} = x^{${e}}$.` : null], [m, 'Bu yalnız $m$; $n$’yi de ekle.'], [C(n, r) * k + e, r > 1 ? `$(${coef(k, 'y')})^{${r}}$: katsayının da kuvveti alınır.` : null], [-m + e, 'İşareti yeniden kontrol et.']],
          first: `$y$’nin üssünden $r = ${r}$.`, solution: [`$C(${n}, ${r}) \\cdot ${p === 1 ? xp(n - r) : `(${xp(p)})^{${n - r}}`} \\cdot (${coef(k, 'y')})${r === 1 ? '' : `^{${r}}`}$.`, `$m = ${C(n, r)} \\cdot ${par(k ** r)} = ${m}$, $x$’in üssü ${e}.`, `Toplam $${m + e}$.`], data: { terms: [[1, p, 0], [k, 0, 1]], n, r },
        });
      },
    },
    {
      id: 'esit-katsayi', title: 'İki terimin katsayısı eşit', exam: 'AYT',
      see: '“$(x + 1)^n$ açılımında $x^4$’lü ve $x^9$’lu terimlerin katsayıları eşittir…”',
      move: '$C(n, a) = C(n, b)$ ve $a \\ne b$: $n = a + b$.',
      trap: '“Baştan 4. terim” $r = 3$ demektir; sıraları değil $r$’leri topla.',
      make: (rng) => {
        const kind = pick(rng, ['us', 'sira', 'deger']); const [a, b] = until(rng, () => [int(rng, 2, 6), int(rng, 4, 9)], ([x, y]) => y > x + 1 && x + y <= 13); const n = a + b;
        if (kind === 'sira') {
          return quiz(rng, {
            stem: `$(x + y)^n$ açılımında baştan ${a + 1}. ve ${b + 1}. terimlerin katsayıları birbirine eşittir. Buna göre $n$ kaçtır?`, right: n, valid: (v) => v > 0,
            wrong: [[n + 2, `Sıralar toplanmış; $r$’ler ${a} ve ${b}.`], [n + 1, `$n$ istenmiş; terim sayısı ${n + 1}.`], [n - 1, null], [b, null]],
            first: `$r$’ler ${a} ve ${b}.`, solution: [`$C(n, ${a}) = C(n, ${b})$.`, `$n = ${a} + ${b} = ${n}$.`], data: { kind, a, b },
          });
        }
        if (kind === 'deger') {
          return quiz(rng, {
            stem: `$(x + 1)^n$ açılımında ${nth(a)} ve ${nth(b)} terimlerin katsayıları eşittir. Buna göre $x^2$’li terimin katsayısı kaçtır?`, right: C(n, 2), valid: (v) => v > 0,
            wrong: [[n, 'Bu, $n$; katsayıyı da bul.'], [n * (n - 1), '$C(n, 2)$’nin paydasındaki 2’yi unuttun.'], [C(n + 1, 2), null], [C(n - 1, 2), null], [2 * n, null]],
            first: 'Önce $n$’yi bul.', solution: [`$n = ${a} + ${b} = ${n}$.`, `$C(${n}, 2) = \\dfrac{${n} \\cdot ${n - 1}}{2} = ${C(n, 2)}$.`], data: { kind, a, b },
          });
        }
        return quiz(rng, {
          stem: `$(x + 1)^n$ açılımında ${nth(a)} ve ${nth(b)} terimlerin katsayıları birbirine eşittir. Buna göre $n$ kaçtır?`, right: n, valid: (v) => v > 0,
          wrong: [[a * b, 'Çarpım değil, toplam.'], [b - a, null], [n + 1, `Bu, terim sayısı.`], [n - 1, null], [n + 2, null]],
          first: '$C(n, a) = C(n, b)$.', solution: [`$C(n, ${a}) = C(n, ${b})$ ve $${a} \\ne ${b}$.`, `$n = ${a} + ${b} = ${n}$.`], data: { kind, a, b },
        });
      },
    },
    {
      id: 'parametre', title: 'Katsayı verilmiş, a isteniyor', exam: 'AYT',
      see: '“$\\left(x + \\dfrac{a}{x}\\right)^{10}$ açılımında $x^{-2}$’li terimin katsayısı, $x^2$’li terimin katsayısının 16 katı…”',
      move: 'İki terimin $r$’sini ayrı bul, katsayıları $a$’lı yaz, oranla.',
      trap: '$C(n, r)$’ler eşitse sadeleşir; kalan $a^2$’dir, $a$ değil.',
      make: (rng) => {
        const kind = pick(rng, ['oran', 'kare', 'kup']); const a = int(rng, 2, 5);
        if (kind === 'oran') {
          const n = 2 * int(rng, 3, 6); const h = n / 2; const e = 2;
          return quiz(rng, {
            stem: `$a$ pozitif bir gerçel sayı olmak üzere, $\\left(x + \\dfrac{a}{x}\\right)^{${n}}$ açılımında $x^{-${e}}$’li terimin katsayısı, $x^{${e}}$’li terimin katsayısının **${a * a} katıdır**. Buna göre $a$ kaçtır?`, right: a, valid: (v) => v > 0,
            wrong: [[a * a, 'Oran $a^2$; karekökünü al.'], [2 * a, null], [a + 1, null], [a % 2 ? null : (a * a) / 2, null], [a - 1, null]],
            first: `$x^{${e}}$ için $r = ${h - 1}$, $x^{-${e}}$ için $r = ${h + 1}$.`, solution: [`Katsayılar $C(${n}, ${h - 1})a^{${h - 1}}$ ve $C(${n}, ${h + 1})a^{${h + 1}}$; kombinasyonlar eşit.`, `Oran $a^2 = ${a * a}$, $a = ${a}$.`], data: { kind, n, K: a * a },
          });
        }
        const r = kind === 'kare' ? 2 : 3; const n = kind === 'kare' ? int(rng, 4, 10) : int(rng, 4, 6); const v = C(n, r) * a ** r;
        return quiz(rng, {
          stem: `$a$ pozitif bir gerçel sayı olmak üzere, $(x + a)^{${n}}$ açılımında ${nth(n - r)} terimin katsayısı ${v} olduğuna göre $a$ kaçtır?`, right: a, valid: (x) => x > 0,
          wrong: [[a ** r, `$a^{${r}} = ${a ** r}$; kökünü al.`], [v % n ? null : v / n, `Katsayı $C(${n}, ${r})$, ${n} değil.`], [a + 1, null], [a - 1, null], [a + 2, null]],
          first: `$C(${n}, ${r}) \\cdot a^{${r}}$.`, solution: [`$${C(n, r)}a^{${r}} = ${v}$.`, `$a^{${r}} = ${a ** r}$, $a = ${a}$.`], data: { kind, n, r, v },
        });
      },
    },
    {
      id: 'cift-dereceli', title: 'Yalnız çift dereceli terimler', exam: 'AYT',
      see: '“$(2x - 1)^6$ açılımında çift dereceli terimlerin katsayıları toplamı…”',
      move: '$\\dfrac{P(1) + P(-1)}{2}$: toplayınca tek dereceliler birbirini götürür.',
      trap: 'Sabit terim de çift derecelidir (derecesi 0). Tek dereceliler için **çıkar**, yine 2’ye böl.',
      make: (rng) => {
        const [p, q, n] = until(rng, () => [int(rng, 1, 3), pick(rng, [-3, -2, -1, 1, 2, 3]), int(rng, 3, 5)], ([x, y, z]) => Math.abs(x) + Math.abs(y) <= 5 && (Math.abs(x) + Math.abs(y)) ** z <= 1100); const [A, B] = [(p + q) ** n, (q - p) ** n]; const even = rng() < 0.65; const right = even ? (A + B) / 2 : (A - B) / 2;
        return quiz(rng, {
          stem: `$P(x) = (${poly([q, p])})^{${n}}$ polinomunun **${even ? 'çift' : 'tek'} dereceli** terimlerinin katsayıları toplamı kaçtır?`, right,
          wrong: [[even ? (A - B) / 2 : (A + B) / 2, even ? 'Bu, tek dereceli terimlerin toplamı.' : 'Bu, çift dereceli terimlerin toplamı (sabit terim dahil).'], [even ? A + B : A - B, '2’ye bölmeyi unuttun.'], [A, 'Bu, bütün katsayıların toplamı: $P(1)$.'], [B, 'Bu, $P(-1)$.'], [even ? right - q ** n : null, 'Sabit terim de çift derecelidir.']],
          first: '$P(1)$ ve $P(-1)$’i bul.', solution: [`$P(1) = ${pow(p + q, n)} = ${A}$, $P(-1) = ${pow(q - p, n)} = ${B}$.`, `$\\dfrac{${A} ${even ? '+' : '-'} ${par(B)}}{2} = ${right}$.`], data: { terms: [[p, 1], [q, 0]], n, even },
        });
      },
    },
    {
      id: 'toplamdan-n', title: 'Katsayılar toplamı verilmiş', exam: 'AYT',
      see: '“$(2x + y)^n$ açılımının katsayıları toplamı 729 olduğuna göre…”',
      move: '$x = y = 1$: $3^n = 729$, $n = 6$. Sonra istenen terime geç.',
      trap: 'Terim sayısı $n$ değil, $n + 1$.',
      make: (rng) => {
        const [p, q, n] = until(rng, () => [int(rng, 1, 4), int(rng, 1, 3), int(rng, 3, 7)], ([x, y, z]) => (x + y) ** z <= 1100 && x + y > 1 && !(x === y && x > 1)); const S = (p + q) ** n; const kind = pick(rng, ['sayi', 'terim']); const r = n - 1; const c = n * p * q ** (n - 1);
        return quiz(rng, {
          stem: `$(${two(p, q)})^n$ açılımındaki terimlerin katsayıları toplamı ${S} olduğuna göre, ${kind === 'sayi' ? 'açılımda kaç terim vardır?' : `açılımdaki $x \\cdot ${xp(r, 'y')}$ teriminin katsayısı kaçtır?`}`, right: kind === 'sayi' ? n + 1 : c, valid: (v) => v > 0,
          wrong: kind === 'sayi' ? [[n, `Bu, $n$; terim sayısı $n + 1$.`], [n + 2, null], [n - 1, null], [2 * n, null]] : [[n, p * q ** (n - 1) === 1 ? null : 'Katsayılardaki sayıları da kuvvetleriyle kat.'], [n * p === c ? null : n * p, null], [n * q ** (n - 1) === c ? null : n * q ** (n - 1), `$${coef(p, 'x')}$ içindeki ${ek(p, 'i')} unuttun.`], [c + n, null], [p * q ** (n - 1), `Kaç yoldan geldiğini de say: ${n}.`]],
          first: '$x = y = 1$ ver.', solution: [`$${p + q}^n = ${S}$, $n = ${n}$.`, kind === 'sayi' ? `Terim sayısı ${n + 1}.` : `$C(${n}, ${r}) \\cdot ${p} \\cdot ${q}^{${r}} = ${c}$.`], data: { kind, p, q, S },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0129', stop: 'ucgen', first: 'Eşit katsayı: $r$’lerin toplamı $n$.', steps: ['$(x^2 + x)^n$ açılımında $x$’in üssü $2(n - r) + r = 2n - r$.', '$2n - r = 19 - n$ için $r = 3n - 19$; $2n - r = 16 - n$ için $r = 3n - 16$.', 'Katsayılar eşit, $r$’ler farklı: $(3n - 19) + (3n - 16) = n$, $n = 7$.', '$r = 2$: $k = C(7, 2) = 21$.'] },
    { code: 'AYT_Sayisal-0124', stop: 'terim', first: '$y$’nin üssü 2: $r = 2$.', steps: ['$C(7, 2) \\cdot (x^2)^5 \\cdot (2y)^2 = 21 \\cdot 4 \\cdot x^{10}y^2$.', '$m = 84$, $n = 10$: $m + n = 94$.'] },
    { code: 'AYT_Sayisal-0127', stop: 'terim', first: '$x^{13}$’ten $x^{11}$’e bir adımda inilir.', steps: ['Üs $13 - 2r = 11$, $r = 1$. Katsayı $13(a - 7)$.', '$13(a - 7) = \\dfrac{234}{a}$, yani $a(a - 7) = 18$.', '$a > 0$ için $a = 9$.'] },
    { code: 'AYT_Sayisal-0125', stop: 'toplam', first: 'Ortalama = katsayılar toplamı : terim sayısı.', steps: ['$x = 1$: toplam $(1 - 2)^n = (-1)^n$. Terim sayısı $n + 1$.', '$\\dfrac{(-1)^n}{n + 1} = \\dfrac{1}{5}$: $n = 4$.', '$x$’in üssü $3(4 - r) - 2r = 2$, $r = 2$: $C(4, 2) \\cdot (-2)^2 = 24$.'] },
    { code: 'AYT_Sayisal-0128', stop: 'bagimsiz', first: '60 sayısı $C(n, r) \\cdot 5^r$ biçiminde.', steps: ['60’ta tek 5 çarpanı var; $r = 0$ sabit terim vermez. $r = 1$: $5n = 60$, $n = 12$.', 'Üs $(12 - 1) - m = 0$: $m = 11$.', '$m + n = 23$.'] },
    { code: 'AYT_Sayisal-0126', stop: 'bagimsiz', first: 'Üs $10 - 2r$: iki terimin $r$’sini bul.', steps: ['$x^{-2}$ için $r = 6$: $C(10, 6)a^6 = 210a^6$. $x^2$ için $r = 4$: $C(10, 4)a^4 = 210a^4$.', '$210a^6 = 16 \\cdot 210a^4$: $a^2 = 16$, $a = 4$.'] },
    { code: 'AYT_Sayisal-0130', first: 'İki açılımda da üssü 0 yapan $r$’yi bul.', steps: ['$2(12 - r) - r = 0$: $r = 8$, sabit terim $C(12, 8)a^8 = 495a^8$.', '$3(12 - r) - r = 0$: $r = 9$, sabit terim $C(12, 9)(-a)^9 = -220a^9$.', '$495a^8 = 220a^9$: $a = \\dfrac{495}{220} = \\dfrac{9}{4}$.'] },
  ],
};
