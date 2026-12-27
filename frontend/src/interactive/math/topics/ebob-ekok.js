import { ek, gcd, int, lcm, pick, quiz, range, until } from '../make.js';

const coprime = (a, b) => gcd(a, b) === 1;
/** 60 → [2, 2, 3, 5] */
export const primesOf = (n) => { const out = []; let m = n; for (let p = 2; m > 1; p += 1) while (m % p === 0) { out.push(p); m /= p; } return out; };
/** {2: 3, 3: 2} → 2^{3} \cdot 3^{2} */
const powers = (n) => { const e = {}; primesOf(n).forEach((p) => { e[p] = (e[p] ?? 0) + 1; }); return e; };
const texPowers = (n) => Object.entries(powers(n)).map(([p, k]) => (k > 1 ? `${p}^{${k}}` : p)).join(' \\cdot ');

export default {
  id: 'ebob-ekok',
  scenes: {
    bolenler: { title: 'Bölen tablosu', initial: { a: 1, b: 0 } },
    fayans: { title: 'Kare fayans', initial: { A: 36, B: 24, d: 5 } },
    ziplama: { title: 'İki zıplayan', initial: { p: 4, q: 6, r: 0, x: 0 }, smooth: ['x'] },
    ortak: { title: 'Asal çarpan kümeleri', initial: { A: 24, B: 60 } },
    kule: { title: 'Kısa kule, uzun kule', initial: { a2: 4, a3: 1, b2: 2, b3: 3, v: 'ebob' } },
    kimlik: { title: 'Sayının kimliği', initial: { N: 84, m: 'hepsi' } },
    secim: { title: 'Her satırdan bir kutu', initial: { c: 'hepsi', e: false } },
    ciftler: { title: 'Bölenler çift gezer', initial: { lo: 1, hi: 96 } },
    tam: { title: 'Sıraları tamamla', initial: { a: 4, b: 3, c: 1, m: 2 } },
    faktor: { title: 'Ortak faktöriyel bloğu', initial: { n: 7 } },
    takas: { title: 'Kısalar sola, uzunlar sağa', initial: { i: 0, t: 0 }, smooth: ['t'] },
    bolucu: { title: 'EBOB + EKOK şeridi', initial: { Z: 65, i: 0 } },
    zincir: { title: 'Üç eşit şerit', initial: { i: 1, k: 1 } },
    ucgen: { title: 'Kenarlar köşeye yük bindirir', initial: { i: 0 } },
    cubuk: { title: 'Çubukları eşit kes', initial: { d: 5 } },
    artanli: { title: 'Artanı ayır, ortak böl', initial: { d: 12, cut: false } },
    bahce: { title: 'Bahçeye ağaç dik', initial: { m: 'cevre', d: 4 } },
    oklid: { title: 'Kareleri kes', initial: { i: 0, m: 'es' } },
    yigin: { title: 'Aynı yığın, iki paket', initial: { k: 1 } },
    kur: { title: 'Karolardan kare', initial: { c: 1, r: 1 } },
    sira: { title: 'Üç şerit, tek bitiş', initial: { m: 'artan', e: 3, k: 1 } },
    zil: { title: 'Kaçıncı buluşma?', initial: { n: 2, week: false } },
    denge: { title: 'Kısa kalana ekle', initial: { a: 1, b: 1 } },
    kesir: { title: 'Kesirli adımlar', initial: { i: 0, x: 0 }, smooth: ['x'] },
    kat: { title: 'Bloklarla toplam ve fark', initial: { a: 4, b: 2, m: 'toplam' } },
    liste: { title: 'Bölenler mi, katlar mı?', initial: { i: 0, m: 'bol' } },
  },
  stops: [
    {
      id: 'bolenler', short: 'Bölenler', title: 'Bölen kurmak, asallardan seçim yapmaktır',
      scene: 'bolenler', setup: { a: 1, b: 0 },
      wonder: {
        say: '12 öğrenci eş gruplara ayrılacak: 1’erli, 2’şerli, 3’erli, 4’erli, 6’şarlı ya da 12’li.',
        ask: 'Bazı sayıların bölen sayısı tek çıkar. Bunlar nasıl sayılardır?',
        options: ['Tek sayılar', 'Asal sayılar', 'Tam kareler'], answer: 2,
        why: 'Bölenler çift çift eşleşir: $2 \\cdot 6$, $3 \\cdot 4$. Yalnız tam karede bir bölen kendisiyle eşleşir ($3 \\cdot 3 = 9$) ve sayı tek kalır.',
      },
      mission: {
        say: 'Tabloda sütun, kaç tane 2 aldığını; satır, kaç tane 3 aldığını gösterir. Her kutu bir bölendir.',
        goals: [{ text: 'Tam **6** böleni olan bir sayı kur.', done: (s) => (s.a + 1) * (s.b + 1) === 6 }, { text: 'Tam **3** böleni olan bir sayı kur.', done: (s) => (s.a + 1) * (s.b + 1) === 3 }],
        hints: ['Bölen sayısı = sütun · satır. $6 = 3 \\cdot 2$.', 'Tek satır ve üç sütun olsun: 1, 2, 4. Bu sayı bir tam kare.'],
        sample: { a: 2, b: 0 },
      },
      story: [
        { say: '$12 = 2^2 \\cdot 3$. Bir bölen kurarken 2’den 0, 1 ya da 2 tane alabilirsin: 3 seçenek.', set: { a: 2, b: 0 } },
        { say: '3’ten 0 ya da 1 tane: 2 seçenek. Tablo $3 \\cdot 2 = 6$ kutu.', set: { a: 2, b: 1 } },
        { say: '$72 = 2^3 \\cdot 3^2$: 4 sütun, 3 satır, 12 bölen.', set: { a: 3, b: 2 } },
        { say: '$36 = 2^2 \\cdot 3^2$: 3 · 3 = 9 bölen. Üsler çift olunca satır ve sütun tek, bölen sayısı da tek.', set: { a: 2, b: 2 } },
        { say: 'Harfle: $N = p^a \\cdot q^b$ ise bölen sayısı $(a + 1)(b + 1)$. +1, “hiç alma” seçeneğidir.', set: {} },
      ],
      rule: '$N = p^a \\cdot q^b \\cdot r^c$ ise pozitif bölen sayısı:\n$$(a+1)(b+1)(c+1)$$\nTam sayı bölenleri bunun 2 katıdır (eksi işaretliler de girer).',
      hook: { icon: '🍕', cue: 'Bölen sayısında üsse neden 1 eklenir?', line: 'Hiç almamak da bir seçimdir.', means: '$2^3$’ten 0, 1, 2 ya da 3 tane alabilirsin: 4 seçenek. Üsten bir fazla.' },
      check: (rng) => {
        const [a, b, c] = until(rng, () => [int(rng, 1, 4), int(rng, 0, 3), int(rng, 0, 2)], ([x, y, z]) => 2 ** x * 3 ** y * 5 ** z >= 24 && 2 ** x * 3 ** y * 5 ** z <= 900 && (y > 0 || z > 0));
        const N = 2 ** a * 3 ** b * 5 ** c; const total = (a + 1) * (b + 1) * (c + 1); const only = rng() < 0.4; const right = only ? (b + 1) * (c + 1) : total;
        return quiz(rng, {
          stem: only ? `${N} sayısının pozitif bölenlerinden kaç tanesi **tek** sayıdır?` : `${N} sayısının kaç tane pozitif böleni vardır?`, right, valid: (v) => v > 0,
          wrong: [[only ? total : a * Math.max(b, 1) * Math.max(c, 1), only ? 'Bütün bölenleri saydın; çift olanları çıkar.' : 'Üslere 1 eklemeyi unuttun.'], [only ? total - right : 2 * total, only ? 'Bu, çift bölenlerin sayısı.' : 'Eksi bölenleri de saydın; pozitif olanlar soruluyor.'], [a + b + c, 'Üsleri topladın; seçenekler çarpılır.'], [only ? b * c + 1 : (b + 1) * (c + 1), only ? 'Seçenek sayısı üsten bir fazladır.' : 'Yalnız tek bölenleri saydın.']],
          first: `${ek(N, 'i')} asal çarpanlarına ayır.`,
          solution: [`$${N} = ${texPowers(N)}$.`, only ? 'Tek bölende hiç 2 yoktur: 2 için tek seçenek (hiç alma).' : 'Her asal için seçenek sayısı üssün bir fazlası.', only ? `Kalan asallardan $${[b, c].filter((v) => v > 0).map((v) => v + 1).join(' \\cdot ') || 1} = ${right}$ seçim.` : `$${[a, b, c].filter((v) => v > 0).map((v) => `(${v}+1)`).join('')} = ${total}$.`],
          lab: c === 0 ? { scene: 'bolenler', state: { a, b } } : undefined, data: { N, only },
        });
      },
    },
    {
      id: 'ebob', short: 'EBOB', title: 'EBOB, iki kenarı da tam ölçen en büyük parçadır',
      scene: 'fayans', setup: { A: 36, B: 24, d: 5 },
      wonder: {
        say: '36 cm’ye 24 cm’lik bir tepsi eş kare fayanslarla kaplanacak. Fayans kesilmeyecek, boşluk kalmayacak.',
        ask: 'En büyük fayansın kenarı kaç santim olur?',
        options: ['24 cm: kısa kenar kadar', '12 cm', '6 cm'], answer: 1,
        why: 'Kenar hem 36’yı hem 24’ü tam bölmeli. Ortak bölenler 1, 2, 3, 4, 6, 12. En büyüğü 12.',
      },
      mission: {
        say: 'Fayans kenarını kaydır. Kırmızı bölge fayansın sığmadığı yerdir.',
        goals: [{ text: 'Boşluk bırakmayan bir kenar bul (1 cm’den büyük).', done: (s) => s.d > 1 && s.A % s.d === 0 && s.B % s.d === 0 }, { text: 'Boşluk bırakmayan **en büyük** kenarı bul (36 × 24 tepside).', done: (s) => s.A === 36 && s.B === 24 && s.d === 12 }],
        hints: ['Kenar iki uzunluğu da tam bölmeli: 2 cm’yi dene.', '24 sığmıyor, 18 sığmıyor. 36 ve 24’ün ortak bölenlerini yukarıdan aşağı dene.'],
        sample: { d: 12 },
      },
      story: [
        { say: '24 cm’lik fayans kısa kenara oturur; uzun kenarda 12 cm artar.', set: { A: 36, B: 24, d: 24 } },
        { say: 'Artan şerit 12 cm. Fayans bu 12’yi de ölçmek zorunda.', set: { d: 8 } },
        { say: '12 cm: uzun kenarda 3, kısa kenarda 2 fayans. Boşluk yok.', set: { d: 12 } },
        { say: 'Asallarla: $36 = 2^2 \\cdot 3^2$, $24 = 2^3 \\cdot 3$. Ortak olan $2^2 \\cdot 3 = 12$.', set: {} },
        { say: 'Fayans sayısı $3 \\cdot 2 = 6$. “En az kaç parça” sorusu en büyük parçayı ister.', set: {} },
      ],
      rule: 'EBOB: ortak asalların **küçük** üslüleri çarpılır.\n\n“Eş parçalara ayır”, “en büyük”, “en az sayıda”, “artmayacak biçimde” cümleleri EBOB’a götürür. Parça sayısı = toplam ÷ EBOB.',
      hook: { icon: '🧱', cue: 'Büyükten küçük eş parçalar çıkarılıyorsa ne aranır?', line: 'Bölüyorsan EBOB, birleştiriyorsan EKOK.', means: 'Parça, bütünün **bölenidir**: bütünden küçüktür. Buluşma noktası adımların **katıdır**: adımlardan büyüktür.' },
      check: (rng) => {
        const [g, x, y] = until(rng, () => [int(rng, 4, 15), int(rng, 2, 9), int(rng, 2, 9)], ([, a, b]) => a !== b && coprime(a, b)); const A = g * x; const B = g * y; const kind = pick(rng, ['kare', 'cubuk']);
        return quiz(rng, {
          stem: kind === 'kare' ? `Kenarları ${A} cm ve ${B} cm olan dikdörtgen bir karton, hiç artmayacak biçimde eş karelere ayrılıyor. En **az** kaç kare elde edilir?` : `${A} cm ve ${B} cm uzunluğunda iki çubuk, hiç artmayacak biçimde eş uzunlukta parçalara ayrılıyor. En **az** kaç parça elde edilir?`,
          right: kind === 'kare' ? x * y : x + y, valid: (v) => v > 0,
          wrong: [[g, 'Bu bir parçanın uzunluğu; parça sayısı soruluyor.'], [kind === 'kare' ? x + y : x * y, kind === 'kare' ? 'Uzun ve kısa kenardaki kare sayıları çarpılır.' : 'İki çubuğun parçaları toplanır.'], [2 * (kind === 'kare' ? x * y : x + y), 'Parça daha büyük olabilir.'], [lcm(A, B), 'Bu EKOK; parça bütünden büyük olamaz.']],
          first: 'En az parça için parçayı en büyük seç. Parça, iki uzunluğu da tam bölmeli.',
          solution: [`EBOB$(${A}, ${B}) = ${g}$ cm.`, `$${A} : ${g} = ${x}$ ve $${B} : ${g} = ${y}$.`, kind === 'kare' ? `$${x} \\cdot ${y} = ${x * y}$ kare.` : `$${x} + ${y} = ${x + y}$ parça.`], data: { A, B, kind },
        });
      },
    },
    {
      id: 'ekok', short: 'EKOK', title: 'EKOK, iki ritmin ilk buluşmasıdır',
      scene: 'ziplama', setup: { p: 4, q: 6, r: 0, x: 0 },
      wonder: {
        say: 'Bir lamba 4 saniyede bir, öbürü 6 saniyede bir yanıyor. Şimdi birlikte yandılar.',
        ask: 'Bir daha ilk kez kaç saniye sonra birlikte yanarlar?',
        options: ['10', '12', '24'], answer: 1,
        why: 'Birinci: 4, 8, **12**, 16… İkinci: 6, **12**, 18… İlk ortak kat 12. 24 de ortaktır ama ilk değildir.',
      },
      mission: {
        say: 'Mavi 4’er, kırmızı 6’şar zıplıyor. Zamanı kaydır; ikisinin bastığı taş mor olur.',
        goals: [{ text: 'Adımlar 4 ve 6 iken ilk ortak taşta dur.', done: (s) => s.p === 4 && s.q === 6 && s.r === 0 && Math.round(s.x) === 12 }, { text: 'Adımları öyle seç ki ilk buluşma, adımların **çarpımında** olsun; o taşta dur.', done: (s) => s.p !== s.q && coprime(s.p, s.q) && s.r === 0 && Math.round(s.x) === s.p * s.q }],
        hints: ['4, 8, 12 ile 6, 12’yi karşılaştır.', '4 ile 6’nın ortak çarpanı 2, buluşma erken oldu. Ortak çarpanı olmayan iki adım seç: 3 ile 5.'],
        sample: { p: 3, q: 5, x: 15 },
      },
      story: [
        { say: 'İkisi de 0’dan başlıyor.', set: { p: 4, q: 6, r: 0, x: 0 } },
        { say: '6. taşta yalnız kırmızı, 8. taşta yalnız mavi var.', set: { x: 8 } },
        { say: '12. taş: mavi 3 kez, kırmızı 2 kez zıpladı. İlk ortak kat.', set: { x: 12 } },
        { say: 'Sonraki buluşmalar 24, 36, 48: hepsi 12’nin katı.', set: { x: 48 } },
        { say: 'Asallarla: $4 = 2^2$, $6 = 2 \\cdot 3$. İkisini de içeren en küçük sayı $2^2 \\cdot 3 = 12$.', set: {} },
      ],
      rule: 'EKOK: bütün asalların **büyük** üslüleri çarpılır.\n\n“Birlikte ne zaman”, “ilk kez aynı anda”, “küçüklerden büyük kur” cümleleri EKOK’a götürür. Bütün ortak katlar EKOK’un katlarıdır.',
      hook: { icon: '🚦', cue: 'İki ritim ne zaman birlikte çalar?', line: 'Ortak çarpan buluşmayı öne çeker.', means: 'Ortak çarpan yoksa buluşma tam çarpımdadır ($3 \\cdot 5 = 15$). Ortak çarpan varsa o kadar kat erken olur ($4 \\cdot 6 : 2 = 12$).' },
      check: (rng) => {
        const [p, q] = until(rng, () => [int(rng, 6, 24), int(rng, 6, 24)], ([a, b]) => a < b && b % a && lcm(a, b) <= 180 && !coprime(a, b)); const L = lcm(p, q); const k = int(rng, 2, 5); const count = rng() < 0.4;
        const T = L * k + int(rng, 1, L - 1);
        return quiz(rng, {
          stem: count ? `Bir zil ${p} dakikada bir, öbürü ${q} dakikada bir çalıyor. Birlikte çaldıktan sonraki ${T} dakika içinde kaç kez daha birlikte çalarlar?` : `Bir otobüs ${p} dakikada bir, öbürü ${q} dakikada bir aynı duraktan kalkıyor. İkisi birlikte kalktıktan en az kaç dakika sonra yine birlikte kalkarlar?`,
          right: count ? k : L, valid: (v) => v > 0,
          wrong: count ? [[k + 1, 'Baştaki çalmayı da saydın; “sonraki” deniyor.'], [Math.floor(T / (p * q)), 'Çarpımı kullandın; ilk buluşma daha erken.'], [Math.floor(T / q), 'Yalnız ikinci zili saydın.'], [Math.floor(T / p), 'Yalnız birinci zili saydın.']]
            : [[p * q, 'Çarpım da ortak kattır ama en küçüğü değil.'], [gcd(p, q), 'Bu EBOB; buluşma adımlardan büyüktür.'], [p + q, 'Süreler toplanmaz.'], [2 * L, 'Bu ikinci buluşma.']],
          first: 'İki sürenin en küçük ortak katını bul.',
          solution: [`$${p} = ${texPowers(p)}$, $${q} = ${texPowers(q)}$.`, `EKOK = $${texPowers(L)} = ${L}$.`, ...(count ? [`$${T} : ${L}$: bölüm ${k}. ${k} kez.`] : [])],
          lab: L <= 60 && p <= 12 && q <= 12 ? { scene: 'ziplama', state: { p, q, r: 0, x: L } } : undefined, data: { p, q, T: count ? T : null },
        });
      },
    },
    {
      id: 'iliski', short: 'İkisi birden', title: 'Ortak asallar EBOB, hepsi birlikte EKOK',
      scene: 'ortak', setup: { A: 24, B: 60 },
      wonder: {
        say: 'İki sayının asal çarpanlarını iki halkaya yazıyoruz. Ortak olanlar ortada, bir kez.',
        ask: 'EBOB ile EKOK’u çarparsan ne çıkar?',
        options: ['İki sayının toplamı', 'İki sayının çarpımı', 'Belli olmaz'], answer: 1,
        why: 'EBOB orta bölge, EKOK üç bölgenin tamamı. Çarpınca orta bölge iki kez girer: tam $A \\cdot B$ kadar.',
      },
      mission: {
        say: 'Mavi halka $A$’nın, kırmızı halka $B$’nin asalları. İki sayıyı seç.',
        goals: [{ text: 'EBOB’u **6** olan iki farklı sayı seç.', done: (s) => s.A !== s.B && gcd(s.A, s.B) === 6 }, { text: 'Orta bölge **boş** kalsın.', done: (s) => gcd(s.A, s.B) === 1 }],
        hints: ['Ortada bir 2 ve bir 3 kalmalı: 18 ile 24 olur mu?', '35 = 5 · 7. İçinde 5 ve 7 olmayan bir sayı seç.'],
        sample: { A: 24, B: 35 },
      },
      story: [
        { say: '$24 = 2 \\cdot 2 \\cdot 2 \\cdot 3$ ve $60 = 2 \\cdot 2 \\cdot 3 \\cdot 5$.', set: { A: 24, B: 60 } },
        { say: 'Ortada $2 \\cdot 2 \\cdot 3 = 12$: EBOB.', set: {} },
        { say: 'Bütün taşlar: $2 \\cdot 12 \\cdot 5 = 120$: EKOK.', set: {} },
        { say: '$12 \\cdot 120 = 1440 = 24 \\cdot 60$. Orta bölge iki sayıda da var, bu yüzden iki kez sayılır.', set: {} },
        { say: 'Orta boşsa EBOB 1, EKOK çarpıma eşit. Bu sayılara **aralarında asal** denir.', set: { A: 24, B: 35 } },
      ],
      rule: '$A$ ve $B$ pozitif tam sayıysa:\n$$\\text{EBOB} \\cdot \\text{EKOK} = A \\cdot B$$\nSayıları $A = d \\cdot x$, $B = d \\cdot y$ yaz; $d$ EBOB, $x$ ile $y$ aralarında asal. EKOK $= d \\cdot x \\cdot y$.',
      hook: { icon: '⭕', cue: 'EBOB, EKOK ve iki sayının çarpımı nasıl bağlı?', line: 'Orta EBOB, tamamı EKOK; ikisinin çarpımı iki sayının çarpımı.', means: 'Orta bölge hem $A$’da hem $B$’de sayılır. EBOB · EKOK de onu iki kez sayar.' },
      check: (rng) => {
        const [d, x, y] = until(rng, () => [int(rng, 3, 14), int(rng, 2, 9), int(rng, 2, 9)], ([, a, b]) => a < b && coprime(a, b)); const A = d * x; const B = d * y; const L = d * x * y;
        return quiz(rng, {
          stem: `İki doğal sayının EBOB’u ${d}, EKOK’u ${L}. Sayılardan biri ${A} olduğuna göre öbürü kaçtır?`, right: B, valid: (v) => v > 0 && Number.isInteger(v),
          wrong: [[L / d, 'EKOK’u EBOB’a böldün; verilen sayıyı kullanmadın.'], [L / A, `Bu yalnız $B$’nin fazlalığı; EBOB ile çarp.`], [L - A, 'Toplam değil çarpım ilişkisi var.'], [B + d, `$${A} \\cdot B = ${d} \\cdot ${L}$ eşitliğini denetle.`], [d * (x + y), 'Parçaları topladın.']],
          first: 'EBOB · EKOK, iki sayının çarpımına eşittir.',
          solution: [`$${A} \\cdot B = ${d} \\cdot ${L} = ${d * L}$.`, `$B = ${d * L} : ${A} = ${B}$.`], data: { d, L, A },
        });
      },
    },
    {
      id: 'ayni-kalan', short: 'Aynı kalan', title: 'Kalanı ayır, tam bölünen kısım ortak kattır',
      scene: 'ziplama', setup: { p: 3, q: 4, r: 0, x: 0 },
      wonder: {
        say: 'Bir sepetteki cevizler 3’er de sayılsa 4’er de sayılsa hep 2 tane artıyor.',
        ask: '2’den çok ceviz olduğuna göre sepette en az kaç ceviz var?',
        options: ['12', '14', '24'], answer: 1,
        why: '2 cevizi kenara koy: kalan ceviz sayısı hem 3’ün hem 4’ün katıdır, en az 12. 2’yi geri ekle: 14.',
      },
      mission: {
        say: 'Başlangıç taşı **kalandır**. İki zıplayan da oradan başlar.',
        goals: [{ text: 'Adımlar 3 ve 4, kalan 2: ilk buluşma taşında dur.', done: (s) => s.p === 3 && s.q === 4 && s.r === 2 && Math.round(s.x) === 14 }, { text: 'Adımlar 5 ve 6, kalan 3: ilk buluşma taşında dur.', done: (s) => s.p === 5 && s.q === 6 && s.r === 3 && Math.round(s.x) === 33 }],
        hints: ['Kalanı 2 yap. İki zıplayan 2’den başlar; 12 taş sonra buluşurlar.', 'EKOK 30. Üstüne kalanı ekle.'],
        sample: { p: 5, q: 6, r: 3, x: 33 },
      },
      story: [
        { say: 'Kalan 2: ikisi de 2. taştan başlar.', set: { p: 3, q: 4, r: 2, x: 2 } },
        { say: 'Mavi 5, 8, 11, 14… 3 ile bölününce hep 2 kalanlar.', set: { x: 11 } },
        { say: 'Kırmızı 6, 10, 14… 4 ile bölününce hep 2 kalanlar. Buluşma 14.', set: { x: 14 } },
        { say: '$14 = 12 + 2$. Sayı – kalan, EKOK’un katıdır: $N - 2 = 12k$.', set: {} },
        { say: 'Sonrakiler 26, 38, 50: her biri 12 fazla.', set: { x: 50 } },
      ],
      rule: '$$N = \\text{EKOK} \\cdot k + r$$\nKalanlar aynıysa önce **çıkar**, sonra EKOK al, sonra **ekle**. “Hepsinde bölenden 1 eksik kalıyor” denirse 1 ekleyip aynısını yap.',
      hook: { icon: '🧺', cue: 'Farklı bölenlerde aynı kalan çıkıyorsa ilk hamle ne?', line: 'Fazlalığı kenara koy, işi bitir, geri koy.', means: 'Kalan çıkarılınca sayı bütün bölenlere tam bölünür; yani ortak kat olur.' },
      check: (rng) => {
        const [p, q, m] = until(rng, () => [int(rng, 3, 9), int(rng, 4, 10), int(rng, 5, 12)], ([a, b, c]) => a < b && b < c && lcm(lcm(a, b), c) <= 180 && lcm(lcm(a, b), c) > c); const L = lcm(lcm(p, q), m); const r = int(rng, 1, p - 1);
        const min = pick(rng, [100, 200, 300]); const right = Math.ceil((min - r) / L) * L + r;
        return quiz(rng, {
          stem: `${p}, ${q} ve ${m} ile bölündüğünde her seferinde ${r} kalanını veren, ${ek(min, 'den')} küçük olmayan en küçük doğal sayı kaçtır?`, right, step: L, valid: (v) => v >= min - L,
          wrong: [[right - r, 'Kalanı geri eklemeyi unuttun.'], [right + L, 'Bir önceki de koşula uyuyor.'], [right - 2 * r, 'Kalanı çıkardın; eklemelisin.'], [p * q * m + r, 'Çarpım yerine EKOK kullan.']],
          first: `Sayıdan ${ek(r, 'i')} çıkar: geriye ${p}, ${q} ve ${ek(m, 'in')} ortak katı kalır.`,
          solution: [`EKOK$(${p}, ${q}, ${m}) = ${L}$.`, `$N = ${L}k + ${r}$.`, `$k = ${(right - r) / L}$: $N = ${right - r} + ${r} = ${right}$.`], data: { list: [p, q, m], r, min },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'agac', title: 'Çevreye eşit aralıkla dikme', exam: 'TYT',
      see: 'Dikdörtgen bahçenin çevresine, köşelere de gelecek biçimde eşit aralıklarla ağaç ya da direk.',
      move: 'Aralık iki kenarı da tam bölmeli: en büyük aralık EBOB. Ağaç sayısı = çevre ÷ aralık.',
      trap: 'Kapalı çevrede ağaç sayısı aralık sayısına **eşittir**; 1 ekleme. (Açık yol boyunca olsaydı 1 fazla olurdu.)',
      make: (rng) => {
        const [g, x, y] = until(rng, () => [int(rng, 4, 15), int(rng, 3, 9), int(rng, 2, 8)], ([, a, b]) => a > b && coprime(a, b)); const A = g * x; const B = g * y;
        return quiz(rng, {
          stem: `Kenarları ${A} m ve ${B} m olan dikdörtgen bir bahçenin çevresine, köşelere de birer tane gelmek üzere eşit aralıklarla ağaç dikilecek. En **az** kaç ağaç gerekir?`, right: 2 * (x + y), valid: (v) => v > 0,
          wrong: [[2 * (x + y) + 1, 'Çevre kapalı: ilk ağaçla son ağaç aynı, 1 ekleme.'], [x + y, 'Yalnız iki kenarı saydın; dört kenar var.'], [2 * (x + y) + 4, 'Köşeleri iki kez saydın.'], [2 * (x + y) - 4, 'Köşeleri iki kez çıkardın.'], [x * y, 'Alan değil çevre soruluyor.'], [g, 'Bu iki ağaç arasındaki uzaklık.']],
          solution: [`Aralık en çok EBOB$(${A}, ${B}) = ${g}$ m.`, `Çevre $2(${A} + ${B}) = ${2 * (A + B)}$ m.`, `$${2 * (A + B)} : ${g} = ${2 * (x + y)}$ ağaç.`], data: { A, B },
        });
      },
    },
    {
      id: 'eksik-kalan', title: 'Kalanlar farklı, eksikler aynı', exam: 'TYT',
      see: '“3 ile bölününce 2, 4 ile bölününce 3, 5 ile bölününce 4 kalan”: hepsi bölenden 1 küçük.',
      move: 'Sayıya 1 ekle: hepsine tam bölünür. $N + 1$ EKOK’un katıdır.',
      trap: 'Kalanlar farklı diye bırakma. Bölen – kalan farklarına bak.',
      make: (rng) => {
        const [list, L] = until(rng, () => { const l = [int(rng, 3, 8), int(rng, 4, 10), int(rng, 5, 12)].sort((a, b) => a - b); return [l, l.reduce(lcm)]; }, ([l, v]) => new Set(l).size === 3 && v <= 180 && v > l[2]); const e = int(rng, 1, 2); const k = int(rng, 1, 3); const min = L * (k - 1) + int(rng, 1, Math.floor(L / 2)); const right = Math.ceil((min + e) / L) * L - e;
        return quiz(rng, {
          stem: `Bir doğal sayı ${list[0]} ile bölündüğünde ${list[0] - e}, ${list[1]} ile bölündüğünde ${list[1] - e}, ${list[2]} ile bölündüğünde ${list[2] - e} kalanını veriyor. Bu sayı ${ek(min, 'den')} büyük olduğuna göre en az kaçtır?`, right, step: L, valid: (v) => v > 0,
          wrong: [[right + e, `${ek(e, 'i')} geri çıkarmayı unuttun.`], [right + 2 * e, 'Eksiği ekledin; çıkarmalısın.'], [right + L, 'Bir önceki de koşula uyuyor.'], [list.reduce((a, b) => a * b, 1) - e, 'Çarpım yerine EKOK kullan.']],
          solution: [`Hepsinde kalan, bölenden ${e} eksik: $N + ${e}$ üçüne de tam bölünür.`, `EKOK$(${list.join(', ')}) = ${L}$, $N + ${e} = ${right + e}$.`, `$N = ${right}$.`], data: { list, e, min },
        });
      },
    },
    {
      id: 'tam-kare', title: 'Çarpınca tam kare olsun', exam: 'TYT · AYT',
      see: '“$72 \\cdot x$ bir tam karedir, $x$ en az kaçtır?”',
      move: 'Asal çarpanlara ayır; tek üslü asallardan birer tane daha iste.',
      trap: 'Tam küp istenirse üsler 3’ün katı olmalı; kare alışkanlığıyla bırakma.',
      make: (rng) => {
        const [N, cube] = until(rng, () => [2 ** int(rng, 0, 5) * 3 ** int(rng, 0, 3) * 5 ** int(rng, 0, 2) * pick(rng, [1, 1, 7]), rng() < 0.3], ([n, c]) => n >= 12 && n <= 1200 && Object.values(powers(n)).some((e) => e % (c ? 3 : 2)));
        const t = cube ? 3 : 2; const e = powers(N); const right = Object.entries(e).reduce((acc, [p, v]) => acc * Number(p) ** ((t - (v % t)) % t), 1); const rad = Object.keys(e).reduce((x, p) => x * Number(p), 1);
        return quiz(rng, {
          stem: `$x$ pozitif tam sayı olmak üzere $${N} \\cdot x$ bir tam **${cube ? 'küp' : 'karedir'}**${cube ? 'tür' : ''}. $x$ en az kaçtır?`, right, valid: (v) => v > 0,
          wrong: [[rad, 'Üssü uygun olan asalı da çarptın; yalnız eksikleri tamamla.'], [N, 'Bu da olur ama en küçüğü değil.'], [cube ? Object.entries(e).reduce((a, [p, v]) => a * Number(p) ** (v % 2), 1) : right * 4, cube ? 'Üsler 3’ün katı olmalı.' : 'Daha küçüğü var.'], [right * rad, 'Fazladan asal ekledin.'], [2 * right, null], [3 * right, null]],
          solution: [`$${N} = ${texPowers(N)}$.`, `Üslerin hepsi ${ek(t, 'in')} katı olmalı.`, `Eksik çarpanlar: $x = ${right === 1 ? 1 : texPowers(right)}${primesOf(right).length > 1 ? ` = ${right}` : ''}$.`], data: { N, t },
        });
      },
    },
    {
      id: 'kutu-kup', title: 'Küçüklerden büyük kare ya da küp kur', exam: 'TYT',
      see: 'Boyutları verilen eş karton ya da tuğlalar yan yana konup kare (küp) yapılıyor.',
      move: 'Büyük kenar iki boyutun da **katı**: EKOK. Parça sayısı = (EKOK ÷ en) · (EKOK ÷ boy).',
      trap: '“Kare” sözüne bakıp EBOB alma. Parçalar birleşiyor, bölünmüyor.',
      make: (rng) => {
        const [g, x, y] = until(rng, () => [int(rng, 2, 9), int(rng, 2, 7), int(rng, 2, 7)], ([, a, b]) => a < b && coprime(a, b)); const A = g * x; const B = g * y; const L = g * x * y; const area = rng() < 0.4;
        return quiz(rng, {
          stem: `Boyutları ${A} cm ve ${B} cm olan eş dikdörtgen kartonlar yan yana ve alt alta, aynı yönde dizilerek bir kare oluşturuluyor. ${area ? 'Bu karenin bir kenarı en az kaç cm olur?' : 'Bunun için en az kaç karton gerekir?'}`, right: area ? L : x * y, valid: (v) => v > 0,
          wrong: area ? [[g, 'Bu EBOB; kare, kartondan büyük olmalı.'], [A * B, 'Çarpım da olur ama en küçüğü değil.'], [x * y, 'Bu karton sayısı.'], [2 * L, 'Daha küçüğü var.']] : [[x + y, 'Bir satırdaki ile bir sütundaki kartonlar **çarpılır**.'], [L, 'Bu karenin kenarı.'], [4 * x * y, 'Daha küçük bir kare kurulabilir.'], [g * g, 'EBOB kullandın; kartonlar birleşiyor.']],
          solution: [`Kenar, ${A} ile ${ek(B, 'in')} ortak katı: EKOK $= ${L}$ cm.`, ...(area ? [] : [`Yan yana $${L} : ${A} = ${y}$, alt alta $${L} : ${B} = ${x}$.`, `$${y} \\cdot ${x} = ${x * y}$ karton.`])], data: { A, B, area },
        });
      },
    },
  ],
  real: [
    { code: 'AYT_Sayisal-0022', stop: 'bolenler', first: '66 ve 70’i asallarına ayır; $n$ hangi yeni asalları getirebilir?' },
    { code: 'AYT_Sayisal-0016', stop: 'bolenler', first: 'Kesri 2, 3 ve 5’in kuvvetleriyle yaz. Tam sayı olması için hiçbir üs eksi olamaz.', steps: ['Asallara ayır: $\\dfrac{2^a 3^a \\cdot 3^b 5^b}{3^{2b} \\cdot 2^c 5^c} = 2^{a-c} \\cdot 3^{a-b} \\cdot 5^{b-c}$.', 'Tam sayı için hiçbir üs negatif olamaz: $a \\ge c$, $a \\ge b$, $b \\ge c$.', 'Sayılar farklı: $c < b < a$.'] },
    { code: 'TYT-0713', stop: 'ebob', first: 'Toplam bilye sayısını iki gruplamadan bul; eşit grup sayısı onun bir bölenidir.' },
    { code: 'AYT_Sayisal-0021', stop: 'ebob', first: 'İki sayıda da $6!$ var: ortak kısmı ayır, kalanlara bak.' },
    { code: 'AYT_Sayisal-0018', stop: 'iliski', first: 'Sayıları $d \\cdot a$ ve $d \\cdot b$ yaz; EBOB + EKOK $= d(1 + ab)$.' },
    { code: 'AYT_Sayisal-0035', stop: 'iliski', first: 'Tabanları asallara ayır; her asal için küçük üs EBOB’a, büyük üs EKOK’a gider.' },
    { code: 'AYT_Sayisal-0017', first: '$180$’i asallarına ayır; $p$ hangi asallar olabilir?', steps: ['$p$ asal ve $r$’den farklı: $p$, 180’i böler.', '$180 = 2^2 \\cdot 3^2 \\cdot 5$: $p$ 2, 3 ya da 5.', '12 ve 18’de 5, 20’de 3, 45’te 2 yok. $30 = 2 \\cdot 3 \\cdot 5$ üçünü de taşır: $30 \\cdot r$.'] },
    { code: 'AYT_Sayisal-0010', first: '$143 = 11 \\cdot 13$. Asal çarpanlardan harfleri tek tek belirle.', steps: ['$143 = 11 \\cdot 13$, ikisi de asal.', '$a < a + b$: $a = 11$, $a + b = 13$, $b = 2$.', '$c > c - b$: $c = 13$, $c - b = 11$; $b = 2$ yine tutuyor.', '$11 + 2 + 13 = 26$.'] },
  ],
};
