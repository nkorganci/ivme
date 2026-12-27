import { int, pick, quiz, range, shuffle, statements, until } from '../make.js';

const odd = (n) => Math.abs(n % 2) === 1;
const word = (n) => (odd(n) ? 'tek' : 'çift');

// Parite ifadeleri: [KaTeX, hesap]; a, b, c yerine 0/1 yazmak yeter.
const EXPR = [
  ['a + b', (a, b) => a + b], ['a \\cdot c', (a, b, c) => a * c], ['b^2 + c', (a, b, c) => b * b + c], ['a \\cdot b + c', (a, b, c) => a * b + c],
  ['a + b + c', (a, b, c) => a + b + c], ['a \\cdot (b + c)', (a, b, c) => a * (b + c)], ['3a + 2b', (a, b) => 3 * a + 2 * b], ['a^2 + b \\cdot c', (a, b, c) => a * a + b * c],
  ['2a + c', (a, b, c) => 2 * a + c], ['b \\cdot (a + 1)', (a, b) => b * (a + 1)], ['5b + c^3', (a, b, c) => 5 * b + c ** 3], ['b \\cdot c', (a, b, c) => b * c],
];
const CLUES = [['a \\cdot b', (a, b) => a * b], ['b + c', (a, b, c) => b + c], ['a + c', (a, b, c) => a + c], ['a + b + c', (a, b, c) => a + b + c], ['2a + b', (a, b) => 2 * a + b], ['b \\cdot c', (a, b, c) => b * c], ['a + b', (a, b) => a + b]];
const BITS = range(0, 7).map((i) => [i & 1, (i >> 1) & 1, (i >> 2) & 1]);

const SIGN_CLUES = [['x^2 \\cdot y', (x, y) => y], ['y \\cdot z', (x, y, z) => y * z], ['x \\cdot z', (x, y, z) => x * z], ['x \\cdot y', (x, y) => x * y], ['x^3 \\cdot z^2', (x) => x], ['\\dfrac{x \\cdot y}{z}', (x, y, z) => x * y * z], ['y^2 \\cdot z', (x, y, z) => z]];
const SIGNS = BITS.map((b) => b.map((v) => (v ? 1 : -1)));
const signText = (s) => s.map((v) => (v > 0 ? '+' : '−')).join(' ; ');

const NUMBERS = [
  ['$\\sqrt{2}$', 'I'], ['$\\sqrt{5}$', 'I'], ['$\\pi$', 'I'], ['$\\sqrt{12}$', 'I'], ['$2+\\sqrt{3}$', 'I'],
  ['$\\dfrac{3}{5}$', 'Q'], ['$-0{,}25$', 'Q'], ['$0{,}\\overline{3}$', 'Q'], ['$-\\dfrac{7}{4}$', 'Q'], ['$\\sqrt{\\dfrac{4}{9}}$', 'Q'],
  ['$-4$', 'Z'], ['$-\\sqrt{25}$', 'Z'], ['$-\\dfrac{12}{3}$', 'Z'], ['$0$', 'N'], ['$\\sqrt{9}$', 'N'], ['$\\dfrac{10}{2}$', 'N'], ['$17$', 'N'],
];
const KIND = { I: 'irrasyonel: virgülden sonrası ne biter ne tekrar eder', Q: 'iki tam sayının oranı, ama tam sayı değil', Z: 'negatif tam sayı', N: 'doğal sayı' };

/** □ ÷ □ = d, □ · □ = m, □ − □ = s satırlarının bütün yerleşimleri; her sayı bir kez, kalan iki sayı toplamaya gider. */
const pairsOf = (set) => set.flatMap((a) => set.filter((b) => b < a).map((b) => [a, b]));
const without = (set, ...used) => set.filter((n) => !used.flat().includes(n));
const layouts = (set, { d, m, s }) => pairsOf(set).filter(([a, b]) => a === d * b).flatMap((q) => pairsOf(without(set, q)).filter(([a, b]) => a * b === m)
  .flatMap((p) => pairsOf(without(set, q, p)).filter(([a, b]) => a - b === s).map((r) => ({ q, p, r, rest: without(set, q, p, r) }))));

export default {
  id: 'temel-kavramlar',
  scenes: {
    esles: { title: 'Eşleştirme masası', initial: { a: 6, b: 4, join: 0, seen: {} } },
    tablo: { title: 'Sıra sıra eşleştir', initial: { a: 2, b: 4, step: 1, seen: {} } },
    kutular: { title: 'İç içe sayı kutuları', initial: { pick: null, placed: {}, note: '' } },
    cit: { title: 'Aynı çit, farklı bahçe', initial: { mode: 'toplam', total: 20, a: 3 }, smooth: ['a'] },
    merdiven: { title: 'İkiz merdiven', initial: { n: 6, first: 1, step: 1, t: 0 }, smooth: ['t'] },
    huy: { title: 'Tek 1, çift 0', initial: { row: 0, c: 0 } },
    fark: { title: 'Sırayı koru, kaydır', initial: { s: 4, f: 'ab' }, smooth: ['s'] },
    kenar: { title: 'Ortak kenar', initial: { b: 6, neg: false }, smooth: ['b'] },
    kose: { title: 'Köşeyi geri ver', initial: { d: 3, step: 0 } },
    bolen: { title: 'Paydanın iki yanı', initial: { x: 8, all: false } },
    duzle: { title: 'Ortadakine eşitle', initial: { n: 5, mid: 8, d: 2, t: 0 }, smooth: ['t'] },
    kare: { title: 'İki merdiven, bir kare', initial: { x: 4, t: 0 }, smooth: ['t'] },
    pasta: { title: 'Paylaşılan 60', initial: { a: 17, b: 15, c: 13 }, smooth: ['a', 'b', 'c'] },
    katsayi: { title: 'Adım boyu katsayı', initial: { x: 3, y: 4, z: 2 } },
    soz: { title: '“Her zaman” sözünü boz', initial: { c: 0, e: 0 } },
    asal: { title: 'Asal çift avı', initial: { k: 2 } },
    sade: { title: 'Bloktaki sayı', initial: { g: 2 } },
    fakt: { title: 'Faktöriyelin kuyruğu', initial: { mode: 'sade', n: 9, m: 6, t: 0, z: 20 }, smooth: ['t'] },
    capraz: { title: 'Ortak kutu', initial: { x: 3, sil: false } },
    dar: { title: 'Önce dar satır', initial: { step: 0 } },
    komsu: { title: 'Sağdaki ve soldaki ilk', initial: { x: 2.4 }, smooth: ['x'] },
    ters: { title: 'Ters giden sıçrama', initial: { w: -1 } },
  },
  stops: [
    {
      id: 'tek-cift', short: 'Tek + tek', title: 'Tek sayıların bir eşi eksiktir',
      scene: 'esles', setup: { a: 7, b: 6 },
      wonder: {
        say: 'Kampa iki otobüs geliyor. İkisinde de **tek** sayıda öğrenci var. Öğrenciler ikişerli odalara yerleşecek.',
        ask: 'İki otobüs birleşince açıkta kalan olur mu?',
        options: ['Evet, bir kişi açıkta kalır', 'Hayır, herkes eşleşir', 'Kaç kişi olduklarına bağlı'], answer: 1,
        why: 'Her otobüste yalnız bir kişi eşsizdi. Birleşince bu iki kişi birbirine eş oldu.',
      },
      mission: {
        say: 'Mavi ve kırmızı sayıları sen seç, sonra **Birleştir** düğmesine bas. Eşi olmayan kişi kesikli boş yerin yanında durur.',
        goals: [{ text: 'İki **tek** sayıyı birleştir.', done: (s) => !!s.seen.TT }, { text: 'Bir **tek** ile bir **çift** sayıyı birleştir.', done: (s) => !!s.seen.TC }],
        hints: ['Tek sayı, ikişerli dizince bir kişisi açıkta kalan sayıdır: 5, 7, 9 gibi.', 'Mavi 7, kırmızı 5 iken birleştir. Sonra ayır, kırmızıyı 4 yap ve yeniden birleştir.'],
        sample: { a: 7, b: 4, join: 1, seen: { TT: true, TC: true } },
      },
      story: [
        { say: '7 kişi ikişer ikişer dizilince 3 çift olur, 1 kişi açıkta kalır. Yani $7 = 2 \\cdot 3 + 1$.', set: { a: 7, b: 5, join: 0 } },
        { say: '5 kişide de aynı şey: 2 çift ve açıkta 1 kişi. Yani $5 = 2 \\cdot 2 + 1$.', set: {} },
        { say: 'Birleşince iki yalnız kişi yan yana gelir. Açıkta kimse kalmaz: tek + tek = **çift**.', set: { join: 1 } },
        { say: 'Kırmızı 4 olsaydı onun yalnızı olmazdı; mavinin yalnızı eşsiz kalırdı: tek + çift = **tek**.', set: { b: 4, join: 1 } },
        { say: 'Harfle: $(2k+1) + (2m+1) = 2k + 2m + 2 = 2(k+m+1)$. O iki tane $+1$, işte o iki yalnız kişi.', set: { b: 5, join: 1 } },
      ],
      rule: 'Tek sayı $2k+1$, çift sayı $2k$ biçimindedir.\n- tek ± tek = çift\n- çift ± çift = çift\n- tek ± çift = tek',
      hook: { icon: '👫', cue: 'Tek + tek neden çifttir?', line: 'İki yalnız buluşunca çift olur.', means: 'Her tek sayıda eşi olmayan bir kişi vardır. İki tek sayı, iki yalnız kişi demektir; onlar da birbirini tamamlar.' },
      check: (rng) => {
        const [a, b] = until(rng, () => [int(rng, 0, 1), int(rng, 0, 1)], ([x, y]) => x + y > 0);
        const pool = shuffle(rng, [['a + b', a + b], ['a - b', a - b], ['a + b + 1', a + b + 1], ['a + 3', a + 3], ['a + 2b', a + 2 * b], ['b + 4', b + 4], ['a + a', 2 * a]]).slice(0, 3);
        const claim = pool.map(([text, v]) => ({ text, v, says: rng() < 0.5 ? 'tek' : 'çift' }));
        if (claim.every((c) => word(c.v) !== c.says)) claim[0].says = word(claim[0].v);
        return statements(rng, {
          stem: `$a$ ${word(a)} ve $b$ ${word(b)} bir tam sayıdır. Buna göre`,
          items: claim.map((c) => [`$${c.text}$ ${c.says} sayıdır.`, word(c.v) === c.says, `$${c.text}$ ifadesinde ${word(c.v) === 'tek' ? 'bir yalnız kalır, sonuç tektir' : 'yalnız kalan olmaz, sonuç çifttir'}.`]),
          first: 'Tek sayının yerine 1, çift sayının yerine 0 yaz; sonuç tek mi çift mi hemen görünür.',
          data: { a, b, claims: claim.map((c) => [c.text, c.says]) },
        });
      },
    },
    {
      id: 'carpim', short: 'Çarpım', title: 'Çarpımda tek kalmak zordur',
      scene: 'tablo', setup: { a: 3, b: 4, step: 1 },
      wonder: {
        say: 'Bir törende öğrenciler eşit uzunlukta sıralar oluşturuyor. Herkes kendi sırasında yanındakiyle el sıkışacak; artanlar da birbirleriyle.',
        ask: '3 sıra ve her sırada 5 kişi varsa sonunda kaç kişinin eşi olmaz?',
        options: ['0', '1', '3'], answer: 1,
        why: 'Her sırada 1 kişi arttı, toplam 3 kişi. Onlar da ikişer ikişer eşleşince yalnız 1 kişi kaldı: $3 \\cdot 5 = 15$ tektir.',
      },
      mission: {
        say: 'Sıra sayısını ve sıradaki kişi sayısını değiştir. Önce sıra içinde, sonra artanlar arasında eşleştir.',
        goals: [{ text: 'Sonunda **bir kişinin** yalnız kaldığı bir dizilim kur.', done: (s) => !!s.seen.tek }, { text: 'Çarpanlardan yalnız **birini** çift yap: yalnız kalan var mı?', done: (s) => !!s.seen.tekcift }],
        hints: ['Sıradaki kişi sayısı çiftse hiçbir sırada artan olmaz.', 'Önce 3 × 5 kur ve “Artanları eşleştir” seçeneğine geç. Sonra sıra sayısını 4 yap.'],
        sample: { a: 3, b: 5, step: 2, seen: { tek: true, tekcift: true } },
      },
      story: [
        { say: 'Sırada 4 kişi varsa herkes kendi sırasında eşini bulur. Kaç sıra olduğunun önemi kalmaz: sonuç **çift**.', set: { a: 3, b: 4, step: 1 } },
        { say: 'Sırada 5 kişi varsa her sırada 1 kişi artar. 3 sırada 3 kişi artar.', set: { a: 3, b: 5, step: 1 } },
        { say: 'Artan 3 kişi de aralarında eşleşir, 1 kişi kalır. Çünkü 3 de tektir: tek · tek = **tek**.', set: { step: 2 } },
        { say: 'Sıra sayısı 4 olsaydı artan 4 kişi tam eşleşirdi. Tek bir çift çarpan bütün çarpımı çift yapmaya yeter.', set: { a: 4, b: 5, step: 2 } },
        { say: 'Üs almak da çarpmaktır. $7^{10}$ içinde hiç çift çarpan yok, tektir. $6^{10}$ içinde çift çarpan dolu, çifttir.', set: { a: 5, b: 5, step: 2 } },
      ],
      rule: 'Bir çarpım **yalnız bütün çarpanlar tekse** tektir. Bir tane çift çarpan sonucu çift yapar.\n- $n$ pozitif tam sayıysa $a^n$ ile $a$ aynı türdendir (ikisi de tek ya da ikisi de çift).',
      hook: { icon: '🎨', cue: 'Bir çarpımın çift olması için kaç çift çarpan gerekir?', line: 'Çift, çarpımda bulaşır: bir damlası yeter.', means: 'Çift çarpanın içinde 2 vardır. Çarpım o 2’yi taşıdığı için sonuç da 2’ye bölünür.' },
      check: (rng) => {
        const target = pick(rng, [0, 1]);
        const [n, k] = [int(rng, 3, 9), int(rng, 2, 6)];
        const pool = [[`x \\cdot y + ${2 * k}`, 1], [`x^{${n}} + y`, 0], [`${2 * k + 1}x + y`, 0], [`${2 * k}x \\cdot y`, 0], [`x^2 \\cdot y^{${n}}`, 1], [`x \\cdot (y + 1)`, 0], [`x + ${2 * k} y`, 1], ['x \\cdot y + 1', 0], [`x + y + ${2 * k + 1}`, 1], [`${2 * k + 1}x \\cdot y`, 1]];
        const good = pick(rng, pool.filter(([, p]) => p === target));
        const bad = shuffle(rng, pool.filter(([, p]) => p !== target)).slice(0, 4);
        return quiz(rng, {
          stem: `$x$ ve $y$ tam sayılar, $x \\cdot y$ çarpımı **tek** sayıdır. Buna göre aşağıdakilerden hangisi **${target ? 'tek' : 'çift'}** sayıdır?`,
          right: `$${good[0]}$`, wrong: bad.map(([t, p]) => [`$${t}$`, `$x = y = 1$ koy: bu ifade ${p ? 'tek' : 'çift'} çıkar.`]),
          first: 'Çarpım tekse iki çarpan da tektir. Artık $x$ ve $y$ yerine 1 yazıp deneyebilirsin.',
          solution: ['$x \\cdot y$ tek olduğundan $x$ de $y$ de tektir.', 'Tek/çift sorularında tek yerine 1 yazmak yeterlidir: $x = y = 1$.', `$${good[0]}$ bu değerler için ${target ? 'tek' : 'çift'} çıkar; diğerleri ${target ? 'çift' : 'tek'} çıkar.`],
          data: { target, good: good[0], bad: bad.map(([t]) => t) },
        });
      },
    },
    {
      id: 'sayi-kumeleri', short: 'Sayı kümeleri', title: 'Her ihtiyaç yeni bir sayı kutusu açar',
      scene: 'kutular', setup: {},
      wonder: {
        say: 'Kenarı 1 metre olan kare bir masanın köşegenini cetvelle ölçüyorsun: $1{,}41421356…$ Rakamlar bitmiyor ve bir düzenle tekrar da etmiyor.',
        ask: 'Bu uzunluk iki tam sayının bölümü olarak yazılabilir mi?',
        options: ['Evet, yeterince büyük sayılar bulunur', 'Hayır, hiçbir kesir tam karşılığı değildir', 'Yalnız paydası 10’un kuvvetiyse'], answer: 1,
        why: 'İki tam sayının bölümü ya biter ya da bir yerden sonra tekrar eder. $\\sqrt{2}$ ikisini de yapmaz; bu yüzden rasyonel kutunun dışında kalır.',
      },
      mission: {
        say: 'Aşağıdan bir sayı seç, sonra onu içine alan **en küçük** kutuya dokun. Yanlış kutu sana nedenini söyler.',
        goals: [{ text: '$\\sqrt{9}$ sayısını yerleştir.', done: (s) => s.placed.kok9 === 'N' }, { text: '$0{,}333…$ sayısını yerleştir.', done: (s) => s.placed.devirli === 'Q' }, { text: '$\\sqrt{2}$ sayısını yerleştir.', done: (s) => s.placed.kok2 === 'R' }],
        hints: ['Kutuya koymadan önce sayıyı sadeleştir: $\\sqrt{9}$ hangi sayıdır?', '$0{,}333… = \\dfrac{1}{3}$. Kesir olarak yazılabilen sayı rasyoneldir.'],
        sample: { placed: { kok9: 'N', devirli: 'Q', kok2: 'R' }, pick: null },
      },
      story: [
        { say: 'Saymak için **doğal sayılar** yeter: $0, 1, 2, 3, …$', set: { placed: { yedi: 'N', sifir: 'N' }, pick: null } },
        { say: '3 liran varken 7 lira harcarsan? Borcu yazmak için kutu büyür: **tam sayılar**, $-4$ gibi.', set: { placed: { yedi: 'N', sifir: 'N', eksi4: 'Z' } } },
        { say: '3 pideyi 5 kişiye bölersen? Paylaşmak için kutu yine büyür: **rasyonel sayılar**, $\\dfrac{3}{5}$ gibi.', set: { placed: { yedi: 'N', sifir: 'N', eksi4: 'Z', kesir: 'Q', devirli: 'Q' } } },
        { say: 'Karenin köşegeni ise hiçbir kesre sığmaz. Kesirlerin arasında kalan bu sayılar **irrasyoneldir**. Hepsi birlikte **gerçek sayılardır**.', set: { placed: { yedi: 'N', sifir: 'N', eksi4: 'Z', kesir: 'Q', devirli: 'Q', kok2: 'R', pi: 'R' } } },
        { say: 'Kutular iç içedir: 7 hem doğal, hem tam, hem rasyonel, hem gerçek sayıdır. Kök görünce hemen irrasyonel deme: $\\sqrt{9} = 3$ en içteki kutudadır.', set: { placed: { yedi: 'N', sifir: 'N', eksi4: 'Z', kesir: 'Q', devirli: 'Q', kok2: 'R', pi: 'R', kok9: 'N' } } },
      ],
      rule: '$$\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}$$\nSonlu ya da devirli ondalık sayı rasyoneldir. Ne biten ne tekrar eden ondalık sayı irrasyoneldir.',
      hook: { icon: '🪆', cue: 'Sayı kutuları hangi sırayla iç içe girer?', line: 'Say, borçlan, paylaş, ölç: matruşka büyür.', means: 'Saymak doğal sayıları, borç tam sayıları, paylaşmak rasyonelleri, köşegen ölçmek gerçek sayıları gerektirdi. Küçük bebek hep büyüğünün içindedir.' },
      check: (rng) => {
        const mode = pick(rng, [
          ['irrasyoneldir', (k) => k === 'I'], ['tam sayıdır', (k) => k === 'Z' || k === 'N'], ['rasyoneldir ama tam sayı değildir', (k) => k === 'Q'],
        ]);
        const good = pick(rng, NUMBERS.filter(([, k]) => mode[1](k)));
        const bad = shuffle(rng, NUMBERS.filter(([, k]) => !mode[1](k))).slice(0, 4);
        return quiz(rng, {
          stem: `Aşağıdaki sayılardan hangisi **${mode[0]}**?`, right: good[0], wrong: bad.map(([t, k]) => [t, `Bu sayı ${KIND[k]}.`]),
          first: 'Önce her sayıyı en sade biçimine getir: kökü çıkar, kesri sadeleştir.',
          solution: [`${good[0]}: ${KIND[good[1]]}.`, 'Diğerlerini sadeleştirince başka kutuya düşerler.'],
          data: { mode: mode[0], good: good[0], bad: bad.map(([t]) => t) },
        });
      },
    },
    {
      id: 'en-buyuk', short: 'En büyük, en küçük', title: 'Kareye yaklaştıkça çarpım büyür',
      scene: 'cit', setup: { total: 20, a: 3 },
      wonder: {
        say: '40 metre çitin var ve dikdörtgen bir bahçe çevireceksin. En ile boyun toplamı hep 20 metre.',
        ask: 'En çok sebze ekebileceğin bahçe hangisi?',
        options: ['Uzun ve ince: 1 × 19', 'Kare: 10 × 10', 'Fark etmez, çit aynı'], answer: 1,
        why: 'Çit aynı kaldı ama alan $19$’dan $100$’e çıktı. Kenarlar birbirine yaklaştıkça alan büyüdü.',
      },
      mission: {
        say: 'Kenarı kaydır. Dikdörtgenin alanı ve altındaki çubuklar birlikte değişir.',
        goals: [{ text: 'Alanı en büyük yapan kenarı bul.', done: (s) => s.mode === 'toplam' && s.total === 20 && Math.round(s.a) === 10 }, { text: 'Kenarların **farklı** olması istenseydi en büyük alanı veren dikdörtgeni kur.', done: (s) => s.mode === 'toplam' && s.total === 20 && [9, 11].includes(Math.round(s.a)) }],
        hints: ['Çubukların en uzunu ortada. Ortadan uzaklaştıkça ne oluyor?', 'Farklı tam sayılar isteniyorsa ortadan yalnız bir adım uzaklaş: 9 ile 11.'],
        sample: { mode: 'toplam', total: 20, a: 9 },
      },
      story: [
        { say: 'Kareden başla: $10 \\cdot 10 = 100$.', set: { a: 10 } },
        { say: 'Bir kenarı 1 kısalt, öbürünü 1 uzat: $9 \\cdot 11 = 99$. 10’luk bir şerit gitti, 9’luk bir şerit geldi.', set: { a: 9 } },
        { say: '3 kaydırırsan $7 \\cdot 13 = 91$. Eksilen $9 = 3^2$.', set: { a: 7 } },
        { say: 'Genel hali: $(10-k)(10+k) = 100 - k^2$. Ortadan uzaklaştıkça $k^2$ kadar kaybedersin.', set: { a: 4 } },
        { say: 'Tersini de gör. **Çarpım** 36’da sabitken kenarlar uzaklaşınca toplam büyür: $1 + 36 = 37$, $6 + 6 = 12$.', set: { mode: 'carpim', total: 36, a: 1 } },
      ],
      rule: '- **Toplam sabitse** sayılar yaklaştıkça çarpım büyür.\n- **Çarpım sabitse** sayılar uzaklaştıkça toplam büyür.\n\nBaşlamadan önce soruya bak: sayılar **farklı** mı, **pozitif** mi, **tam sayı** mı?',
      hook: { icon: '🟩', cue: 'Toplamı sabit iki sayının çarpımı ne zaman en büyük olur?', line: 'Çit aynıysa kare kazanır.', means: 'Çevre sabitken alanı en büyük dikdörtgen karedir. Sayılar eşit olamıyorsa kareye en yakın olanı seç.' },
      check: (rng) => {
        const mode = pick(rng, ['carpimMax', 'toplamMax', 'toplamMin']);
        if (mode === 'carpimMax') {
          const S = 2 * int(rng, 6, 15); const h = S / 2;
          return quiz(rng, {
            stem: `Toplamları ${S} olan **birbirinden farklı** iki pozitif tam sayının çarpımı en çok kaçtır?`,
            right: h * h - 1, wrong: [[h * h, 'Bu, iki sayı eşitken çıkar. Soruda sayılar farklı.'], [S - 1, `Bu $1 \\cdot ${S - 1}$: sayılar birbirinden çok uzak.`], [h * h - 4, 'Ortadan iki adım uzaklaşmışsın; bir adım yeter.'], [h * (h - 1), 'Toplam bozuldu: bir kenarı azaltınca öbürünü artırmalısın.']],
            first: `Önce eşit halini yaz: $${h} + ${h}$. Farklı olmaları için en az ne kadar kaydırırsın?`,
            solution: [`Eşit olsalardı $${h} \\cdot ${h} = ${h * h}$ olurdu, ama farklı olmalılar.`, `En yakın farklı çift: $${h - 1}$ ve $${h + 1}$.`, `Çarpım: $${h - 1} \\cdot ${h + 1} = ${h * h - 1}$.`],
            lab: { scene: 'cit', state: { mode: 'toplam', total: S, a: h - 1 } }, data: { mode, S },
          });
        }
        const P = pick(rng, [24, 30, 36, 40, 42, 48, 60, 72]);
        const pairs = range(1, P).filter((a) => P % a === 0 && a * a <= P).map((a) => a + P / a);
        const max = pairs[0]; const min = pairs[pairs.length - 1];
        const right = mode === 'toplamMax' ? max : min;
        return quiz(rng, {
          stem: `Çarpımları ${P} olan iki pozitif tam sayının toplamı en ${mode === 'toplamMax' ? 'çok' : 'az'} kaçtır?`,
          right, wrong: [[mode === 'toplamMax' ? min : max, 'Bu öbür uç: sayıların uzaklığını tersine çevirmişsin.'], ...pairs.slice(1, -1).map((v) => [v, 'Bu bir çarpan çifti, ama uçtaki çift değil.']), [P, 'Çarpanı toplama eklemeyi unuttun: $1 \\cdot ' + P + '$ için toplam bir fazladır.']],
          first: 'Çarpan çiftlerini sırayla yaz. Uzak çift büyük toplam, yakın çift küçük toplam verir.',
          solution: [`Çarpan çiftlerinin toplamları: ${pairs.join(', ')}.`, `En ${mode === 'toplamMax' ? 'uzak' : 'yakın'} çift en ${mode === 'toplamMax' ? 'büyük' : 'küçük'} toplamı verir: ${right}.`],
          lab: { scene: 'cit', state: { mode: 'carpim', total: P, a: 1 } }, data: { mode, P },
        });
      },
    },
    {
      id: 'ardisik', short: 'Ardışık toplam', title: 'Merdivenin ikizini getir',
      scene: 'merdiven', setup: { n: 6, t: 0 },
      wonder: {
        say: 'Gauss ilkokuldayken öğretmeni sınıfı oyalamak için “1’den 100’e kadar toplayın” demiş. Rivayete göre Gauss kısa sürede cevabı söylemiş.',
        ask: 'Sence tek tek toplamadan nasıl bulmuş olabilir?',
        options: ['Ortadaki sayıyı 100 ile çarparak', 'Baştan ve sondan eşleştirerek', 'Hepsini 50’ye yuvarlayarak'], answer: 1,
        why: 'Baştan ve sondan alınan her çift aynı toplamı verir: $1+100$, $2+99$, $3+98$… Merdivenin ikizi de tam bunu yapıyor.',
      },
      mission: {
        say: 'Mavi merdiven $1+2+…+n$ kareden oluşuyor. **İkizini getir** düğmesi aynı merdivenin ters çevrilmiş kopyasını yanaştırır.',
        goals: [{ text: '$n = 6$ için ikizini getir: dikdörtgen kaç kare?', done: (s) => s.n === 6 && s.first === 1 && s.step === 1 && s.t > 0.98 }, { text: '$n = 10$ yap ve toplamı aynı yolla bul.', done: (s) => s.n === 10 && s.first === 1 && s.step === 1 && s.t > 0.98 }],
        hints: ['Dikdörtgenin eni $n$, boyu ilk ile son basamağın toplamı kadardır.', '$n$ değerini 10 yap, ikizini getir; dikdörtgenin yarısını al.'],
        sample: { n: 10, first: 1, step: 1, t: 1 },
      },
      story: [
        { say: 'Basamaklar $1, 2, 3, 4, 5, 6$. Kaç kare var? Saymadan bulalım.', set: { n: 6, first: 1, step: 1, t: 0 } },
        { say: 'Aynı merdivenin ikizini ters çevirip getir. Boşluklar tam doldu.', set: { t: 1 } },
        { say: 'Dikdörtgen $6$ sütun, her sütunda $1 + 6 = 7$ kare: $6 \\cdot 7 = 42$. Merdiven bunun yarısı: $21$.', set: {} },
        { say: 'Merdiven 3’ten başlayıp 2’şer artsa da olur: $3, 5, 7, 9, 11$. Her sütun yine ilk + son $= 14$.', set: { n: 5, first: 3, step: 2, t: 1 } },
        { say: 'Yani her zaman: **toplam = (ilk + son) · terim sayısı ÷ 2**.', set: {} },
      ],
      rule: '$$1 + 2 + \\dots + n = \\dfrac{n(n+1)}{2}$$\nEşit aralıklı her toplamda:\n- terim sayısı $= \\dfrac{\\text{son} - \\text{ilk}}{\\text{artış}} + 1$\n- toplam $= \\dfrac{(\\text{ilk} + \\text{son}) \\cdot \\text{terim sayısı}}{2}$',
      hook: { icon: '🤝', cue: 'Ardışık sayıları tek tek toplamadan nasıl toplarsın?', line: 'İlk ile son el sıkışır, herkes aynı toplamı verir.', means: 'Baştan bir adım ileri, sondan bir adım geri: biri artar, öbürü o kadar azalır. Bu yüzden her çiftin toplamı değişmez.' },
      check: (rng) => {
        const first = int(rng, 2, 9); const step = int(rng, 2, 5); const n = int(rng, 8, 14); const last = first + (n - 1) * step;
        const sum = ((first + last) * n) / 2;
        return quiz(rng, {
          stem: `$${first} + ${first + step} + ${first + 2 * step} + \\dots + ${last}$ toplamı kaçtır?`,
          right: sum, step: first + last,
          wrong: [[((first + last) * (n - 1)) / 2, `Terim sayısını 1 eksik aldın: $\\dfrac{${last}-${first}}{${step}}$ aralık sayısıdır, terim sayısı bir fazladır.`], [(first + last) * n, 'İkiz merdivenin tamamını aldın; yarıya bölmelisin.'], [((first + last) * (n + 1)) / 2, 'Terim sayısını 1 fazla aldın.']],
          first: 'Önce kaç terim olduğunu bul, sonra ilk ile sonu eşleştir.',
          solution: [`Terim sayısı: $\\dfrac{${last} - ${first}}{${step}} + 1 = ${n}$.`, `İlk + son: $${first} + ${last} = ${first + last}$.`, `Toplam: $\\dfrac{${first + last} \\cdot ${n}}{2} = ${sum}$.`],
          lab: { scene: 'merdiven', state: { n: Math.min(10, n), first: 1, step: 1, t: 1 } }, data: { first, step, last },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'kesin-tek', title: 'Hangisi kesinlikle tek (çift)?', exam: 'TYT',
      see: 'Harflerin değeri verilmez; yalnız çarpım ya da toplamlarının tek/çift olduğu söylenir.',
      move: 'Önce **tek olan çarpımı** bul: oradaki bütün harfler tektir. Sonra tek yerine 1, çift yerine 0 yaz.',
      trap: 'Çarpım çiftse hemen “ikisi de çift” deme; birinin çift olması yeter.',
      make: (rng) => {
        const parity = (f, b) => (odd(f(...b)) ? 1 : 0);
        const target = pick(rng, [0, 1]);
        const { bits, clues, good, bad } = until(rng, () => {
          const b = pick(rng, BITS); const c = shuffle(rng, CLUES).slice(0, 3);
          const pool = shuffle(rng, EXPR.filter(([t]) => !c.some(([k]) => k === t)));
          return { bits: b, clues: c, good: pool.find(([, f]) => parity(f, b) === target), bad: pool.filter(([, f]) => parity(f, b) !== target).slice(0, 4) };
        }, ({ bits: b, clues: c, good: g, bad: w }) => g && w.length === 4 && c.some(([t, f]) => t.includes('cdot') && parity(f, b))
          && BITS.filter((x) => c.every(([, f]) => parity(f, x) === parity(f, b))).length === 1);
        return quiz(rng, {
          stem: `$a$, $b$ ve $c$ tam sayıları için ${clues.map(([t, f]) => `$${t}$ ${word(f(...bits))}`).join(', ')} sayıdır. Buna göre aşağıdakilerden hangisi **${target ? 'tek' : 'çift'}** sayıdır?`,
          right: `$${good[0]}$`, wrong: bad.map(([t]) => [`$${t}$`, `Bulduğun tek/çift bilgisini yerine koy: bu ifade ${target ? 'çift' : 'tek'} çıkar.`]),
          solution: [`Çarpımı tek olan harflerden başla, sonra toplamları kullan: $a$ ${word(bits[0])}, $b$ ${word(bits[1])}, $c$ ${word(bits[2])}.`, `Yerine $a=${bits[0]}$, $b=${bits[1]}$, $c=${bits[2]}$ yaz.`, `$${good[0]}$ ${target ? 'tek' : 'çift'} çıkar.`],
          data: { clues: clues.map(([t, f]) => [t, word(f(...bits))]), target, good: good[0], bad: bad.map(([t]) => t) },
        });
      },
    },
    {
      id: 'isaret', title: 'İşaretleri ipuçlarından çıkar', exam: 'TYT',
      see: '$x^2 \\cdot y > 0$, $y \\cdot z < 0$ gibi eşitsizlikler verilip harflerin işareti sorulur.',
      move: 'Çift kuvvetleri at: onlar hep pozitiftir. İşareti tek başına kalan harften başla.',
      trap: '$x^2$ pozitif diye $x$ de pozitif sanma; $x$ negatif olabilir.',
      make: (rng) => {
        const { s, clues } = until(rng, () => ({ s: pick(rng, SIGNS), clues: shuffle(rng, SIGN_CLUES).slice(0, 3) }),
          ({ s: v, clues: c }) => SIGNS.filter((x) => c.every(([, f]) => Math.sign(f(...x)) === Math.sign(f(...v)))).length === 1);
        const others = shuffle(rng, SIGNS.filter((x) => x !== s)).slice(0, 4);
        return quiz(rng, {
          stem: `$x$, $y$ ve $z$ sıfırdan farklı gerçek sayılardır. ${clues.map(([t, f]) => `$${t} ${f(...s) > 0 ? '>' : '<'} 0$`).join(', ')} olduğuna göre $x$, $y$, $z$ sayılarının işaretleri sırasıyla hangisidir?`,
          right: signText(s), wrong: others.map((o) => { const broken = clues.find(([, f]) => Math.sign(f(...o)) !== Math.sign(f(...s))); return [signText(o), `Bu işaretlerle $${broken[0]}$ koşulu bozulur.`]; }),
          solution: ['Çift kuvvetler pozitiftir, işareti etkilemez; onları silerek oku.', `Kalan koşulları sırayla kullan: işaretler ${signText(s)} olur.`, 'Bulduğun işaretleri her koşulda dene; hepsi sağlanmalı.'],
          data: { clues: clues.map(([t, f]) => [t, f(...s) > 0 ? 1 : -1]) },
        });
      },
    },
    {
      id: 'carpan-ciftleri', title: 'a·b + a = N biçimindeki koşul', exam: 'TYT',
      see: 'İki tam sayı bilinmiyor ama tek denklem var; en çok ya da en az değer soruluyor.',
      move: 'Ortak harfi paranteze al: iki tam sayının **çarpımı** oluşsun. Sonra çarpan çiftlerini dene.',
      trap: 'Çarpan çifti $a$ ile $b$ değil, $a$ ile $(b+k)$ olur; $b$ için $k$ çıkarmayı unutma.',
      make: (rng) => {
        const N = pick(rng, [18, 20, 24, 28, 30, 36, 40, 42, 48]); const k = int(rng, 1, 3); const big = rng() < 0.5;
        const list = range(1, N).filter((a) => N % a === 0 && N / a - k >= 1).map((a) => [a, N / a - k]);
        const sums = list.map(([a, b]) => a + b); const right = big ? Math.max(...sums) : Math.min(...sums);
        const best = list[sums.indexOf(right)];
        const naive = range(1, N).filter((a) => N % a === 0).map((a) => a + N / a);
        return quiz(rng, {
          stem: `$a$ ve $b$ pozitif tam sayılardır. $a \\cdot b + ${k === 1 ? '' : k}a = ${N}$ olduğuna göre $a + b$ toplamı en **${big ? 'çok' : 'az'}** kaçtır?`,
          right, valid: (v) => v > 0,
          wrong: [[big ? Math.max(...naive) : Math.min(...naive), `Çarpan çiftini $a$ ile $b$ sandın; oysa çarpan $b + ${k}$.`], [big ? Math.min(...sums) : Math.max(...sums), 'Bu öbür uç değer.'], [N, 'Parantezden sonra çarpan çiftlerini yazmayı unuttun.']],
          solution: [`Ortak paranteze al: $a \\cdot (b + ${k}) = ${N}$.`, `Çarpan çiftlerinden $(a, b)$: ${list.map(([a, b]) => `(${a}, ${b})`).join(', ')}.`, `En ${big ? 'büyük' : 'küçük'} toplam $${best[0]} + ${best[1]} = ${right}$.`],
          data: { N, k, big },
        });
      },
    },
    {
      id: 'ardisik-toplam', title: 'Ardışık sayıların toplamı verilmiş', exam: 'TYT',
      see: 'Ardışık tek, çift ya da 3’ün katı sayıların toplamı verilir; en büyüğü veya en küçüğü istenir.',
      move: 'Ortadaki sayıyı bul: **toplam ÷ kaç tane**. Sonra uçlara doğru adım say.',
      trap: 'Adım 1 değildir: tek ve çift sayılar 2’şer, 3’ün katları 3’er artar.',
      make: (rng) => {
        const [name, step, start] = pick(rng, [['tek', 2, 1], ['çift', 2, 0], ['3’ün katı olan', 3, 0], ['', 1, 0]]);
        const n = pick(rng, [3, 5, 7]); const mid = start + step * int(rng, 6, 20); const side = (n - 1) / 2; const big = rng() < 0.6;
        const right = mid + (big ? 1 : -1) * side * step;
        return quiz(rng, {
          stem: `Ardışık ${n} ${name} ${name ? 'sayının' : 'tam sayının'} toplamı ${mid * n} olduğuna göre bu sayıların en ${big ? 'büyüğü' : 'küçüğü'} kaçtır?`,
          right, step, wrong: [[mid, 'Bu ortadaki sayı; uca kadar gitmelisin.'], [mid - (big ? 1 : -1) * side * step, 'Bu öbür uçtaki sayı.'], [mid + (big ? 1 : -1) * side * (step === 1 ? 2 : 1), 'Adım uzunluğunu yanlış aldın.'], [mid + (big ? 1 : -1) * n * step, 'Ortadan uca adım sayısı, sayıların adedi kadar değildir.']],
          solution: [`Ortadaki sayı: $${mid * n} \\div ${n} = ${mid}$.`, `Uca ${side} adım var ve her adım ${step}: $${mid} ${big ? '+' : '-'} ${side} \\cdot ${step} = ${right}$.`],
          data: { n, step, start, total: mid * n, big },
        });
      },
    },
    {
      id: 'esitlik-kutulari', title: 'Kutular: her satır bir eşitlik', exam: 'TYT',
      see: 'Boş kutular, her satırda bir işlem ve “her kutuya farklı bir sayı” sözü.',
      move: '**En az seçeneği olan** satırdan başla: önce bölme ve çarpma, sonra çıkarma, en son toplama.',
      trap: 'Bir satıra uyan ikiliyi hemen yazma; sayılarından biri başka satırda zorunlu olabilir.',
      make: (rng) => {
        const { set, rows, fits } = until(rng, () => {
          const out = int(rng, 1, 9); const list = range(1, 9).filter((n) => n !== out);
          const q = pick(rng, pairsOf(list).filter(([a, b]) => a % b === 0 && a / b <= 4));
          const p = pick(rng, pairsOf(without(list, q))); const r = pick(rng, pairsOf(without(list, q, p)));
          const want = { d: q[0] / q[1], m: p[0] * p[1], s: r[0] - r[1] };
          return { set: list, rows: want, fits: layouts(list, want) };
        }, ({ set: list, rows: want, fits: f }) => f.length === 1 && pairsOf(list).filter(([a, b]) => a === want.d * b).length > 1);
        const { d, m, s } = rows; const [{ q, p, r, rest }] = fits;
        const all = pairsOf(set); const four = without(set, q, p); const names = (list, sign) => list.map(([a, b]) => `$${a} ${sign} ${b}$`).join(', ');
        const divs = all.filter(([a, b]) => a === d * b); const muls = all.filter(([a, b]) => a * b === m);
        const other = divs.flatMap((x) => muls.filter((y) => !y.some((n) => x.includes(n)) && (x[0] !== q[0] || y[0] !== p[0])).map((y) => [x, y]));
        return quiz(rng, {
          stem: `Aşağıdaki kutuların içine ${set.join(', ')} sayıları, her kutuya farklı bir sayı gelecek şekilde yerleştirildiğinde bütün eşitlikler sağlanıyor.`,
          lines: [`$\\square \\div \\square = ${d}$`, `$\\square \\cdot \\square = ${m}$`, `$\\square - \\square = ${s}$`, `$\\square + \\square = A$`],
          ask: 'Buna göre $A$ kaçtır?',
          right: rest[0] + rest[1],
          wrong: [[r[0] + r[1], `Bu iki sayı çıkarma satırına gidiyor: farkları ${s}.`], ...pairsOf(four).map(([a, b]) => [a + b, `$${b}$ ile $${a}$ toplama satırına giderse kalan iki sayının farkı ${s} olmaz.`]), [q[0] + q[1], 'Bu ikili bölme satırında kullanıldı.'], [p[0] + p[1], 'Bu ikili çarpma satırında kullanıldı.']],
          solution: [
            `Dar satırlar: bölümü ${d} olanlar ${names(divs, '\\div')}; çarpımı ${m} olanlar ${names(muls, '\\cdot')}.`,
            other.length ? `Ortak sayısı olmayan seçimleri dene. Yalnız $${q[0]} \\div ${q[1]}$ ile $${p[0]} \\cdot ${p[1]}$ seçilince kalanlarda farkı ${s} olan bir ikili bulunur.` : `Sayılar bir kez kullanılacak: ikisi birlikte yalnız $${q[0]} \\div ${q[1]}$ ve $${p[0]} \\cdot ${p[1]}$ olur.`,
            `Kalan $${four.join(', ')}$ içinde farkı ${s} olan $${r[0]} - ${r[1]}$.`,
            `Toplama satırına $${rest[0]}$ ile $${rest[1]}$ gelir: $A = ${rest[0] + rest[1]}$.`,
          ],
          data: { set, d, m, s },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0554', stop: 'tek-cift', first: 'Üç ifadenin ikisi tek, biri çift. Harflere 0 ve 1 vererek hangi durumun buna uyduğunu ara.' },
    { code: 'TYT-0582', stop: 'carpim', first: 'Bölümü çarpım gibi yaz: pay = payda × sonuç. Çift çarpan varsa pay çifttir.' },
    { code: 'TYT-0545', stop: 'carpim', first: 'Çarpım tekse her çarpan tektir. Üs almak tek/çift durumunu değiştirmez.', steps: ['$a$ tek; $b + c$ de tek. Demek ki $b$ ile $c$’nin biri tek, biri çift.', 'Pozitif tam sayı üs almak tek/çift durumunu değiştirmez.', 'I: $a^b$ tek, sonuç $c$’ye bağlı. II: $a$ tek, sonuç $b$’ye bağlı. Hangisinin çift olduğu bilinmiyor.', 'III: $c^a + b$, $c + b$ ile aynı durumda: tek. Yalnız III.'] },
    { code: 'AYT_Sayisal-0024', stop: 'en-buyuk', first: 'Çarpan çiftlerini yaz, sonra sınırlarla ele.', steps: ['$b \\cdot c = 12$: $(b, c)$ çifti $(2, 6)$, $(6, 2)$, $(3, 4)$ ya da $(4, 3)$.', '$b = 2$, $c = 6$: $2a < 8$ ve $6a > 10$; $a$ 2 ya da 3. 2 kullanıldı, $a = 3$.', 'Öbür çiftlerde uygun $a$ yok. Örnek: $b = 3$, $c = 4$ için hem $a \\le 2$ hem $a \\ge 3$ gerekir.', '$3 + 2 + 6 = 11$.'] },
    { code: 'AYT_Sayisal-0033', stop: 'en-buyuk', first: 'Çarpımın aralığına düşen rakam çiftlerini listele.', steps: ['45 ile 50 arasında iki farklı rakamın çarpımı yalnız $48 = 6 \\cdot 8$. ($49 = 7 \\cdot 7$, rakamlar aynı.)', '$b = 6$, $c = 8$: $8a > 50$ ve $6a < 45$. Yalnız $a = 7$ uyar.', '$b = 8$, $c = 6$: $6a > 50$ için $a = 9$ gerekir; ama $9 \\cdot 8 = 72$, 45’ten küçük değil.', '$7 + 6 + 8 = 21$.'] },
    { code: 'AYT_Sayisal-0020', stop: 'ardisik', first: 'Çarpımı sıfır yapan sayı hangisi olabilir? Ardışık dörtlüde sıfırın yerini dene.', steps: ['$a \\cdot c > 0$: $a$ ve $c$ sıfır değil, aynı işaretli.', '$a \\cdot b \\cdot d = 0$: sıfır olan $b$ ya da $d$.', '$b = 0$ olsa $a = -1$, $c = 1$; çarpımları negatif, olmaz.', '$d = 0$: sayılar $-3, -2, -1, 0$. Toplam $-6$.'] },
    { code: 'TYT-0565', stop: 'tek-cift', first: 'İki çift, bir tek ifadeden hangi harfin tek olduğunu durum ayırarak bul.', steps: ['$a + b$ çift olsaydı üç ifade de çift olurdu. Tek olan $a + b$.', 'Öbür ikisi çift: tek sayıyla çarpımı çift olan $b$ çift, $c$ çift.', '$a + b$ tek, $b$ çift: $a$ tek.', 'I: tek + çift = tek. II: çift + çift = çift. III: tek. I ve III.'] },
    { code: 'TYT-0572', first: 'Döngünün her adımında tek/çift durumunu yaz.', steps: ['Döngü 4 adım: kapalı, loş, gün ışığı, parlak, yine kapalı.', 'Kapalıdan parlağa 3, parlaktan gün ışığına 3, gün ışığından kapalıya 2 çekiş. 4’er fazlası tek/çift durumunu değiştirmez.', '$A$ tek, $B$ tek, $C$ çift.', '$C \\cdot (A + B)$ çift; öbür dördü tek çıkar.'] },
    { code: 'TYT-0576', first: 'Cümleleri “kasa − 3” ve “kasa + 2” gibi ifadelere çevir, sonra tek/çift bak.', steps: ['Kasada $n$ elma olsun: $A$ sınıfı $n - 3$, $B$ sınıfı $n + 2$ kişi.', 'I: $n$ tek de olabilir çift de. Kesin değil.', 'II: fark $(n + 2) - (n - 3) = 5$, tek.', 'III: fark tekse sayıların biri çift, çarpım çift. II ve III.'] },
    { code: 'AYT_Sayisal-0008', first: '$|a|$ için iki durum aç; $a$’nın işareti çıkınca sırala.', steps: ['$a \\ge 0$ olsa önce $b = 0$, sonra $c = 0$ çıkar; sayılar farklı olmaz.', '$a < 0$: $a + b = -a$, $b = -2a$. $b$ pozitif.', '$b > 0$: $b + c = b$, $c = 0$.', '$a < c < b$.'] },
    { code: 'AYT_Sayisal-0037', first: 'Aralıkları ayır: 0 ile 1 arası, 1’den büyük, negatifler. Her birinde sırala.', steps: ['$x > 1$ (örnek 2): $-x < -\\dfrac{1}{x} < x < x^2 < x^3$. Ortada $x$.', '$0 < x < 1$ (örnek $\\dfrac{1}{2}$): $-\\dfrac{1}{x} < -x < x^3 < x^2 < x$. Ortada $x^3$.', '$-1 < x < 0$ (örnek $-\\dfrac{1}{2}$): $x < x^3 < x^2 < -x < -\\dfrac{1}{x}$. Ortada $x^2$.', '$x < -1$ (örnek $-2$): $x^3 < x < -\\dfrac{1}{x} < -x < x^2$. Ortada $-\\dfrac{1}{x}$.', 'Hiç ortaya gelmeyen $-x$.'] },
    { code: 'TYT-0588', first: 'Yanlış ve doğru işlemi iki ayrı denklem olarak yaz, sonra eşitle.' },
    { code: 'AYT_Sayisal-0012', first: 'Zincirdeki her eşitsizliği “işaret” cümlesine çevir; çift kuvvetler pozitiftir.' },
    { code: 'TYT-0547', first: 'En az seçeneği olan satırdan başla: çarpımı 4 eden iki **farklı** sayı.', steps: ['Çarpımı 4 olan ikili: $2 \\cdot 2$ olmaz, kutular farklı. $1$ ile $4$.', 'Bölümü 4 olan ikili: $4$ kullanıldı, geriye $8 \\div 2$ kalır.', 'Farkı 4 olan ikili: kalan $3, 5, 6, 7$ içinde yalnız $7 - 3$.', 'Son kutulara $5$ ile $6$ gelir: $A = 11$.'] },
    { code: 'TYT-0563', first: 'En zor yerleşen sayıdan başla: 7 hangi bölmede yer bulabilir?', steps: ['10’a kadar 7’nin başka katı yok; 7’yi bölen tek sayı 1. $7 \\div 1 = 7$.', '1 kullanıldı. 5’in tek katı 10: $10 \\div 5 = 2$. 9’u bölen tek sayı 3: $9 \\div 3 = 3$.', 'Kalan $2, 4, 6, 8$: $8 \\div 2$ yapılırsa $6 \\div 4$ tam çıkmaz. $8 \\div 4 = 2$, $6 \\div 2 = 3$.', '$7 + 2 + 3 + 2 + 3 = 17$.'] },
    { code: 'AYT_Sayisal-0009', first: 'Bölümü 5 olan tek bir ikili var. Oradan başla.', steps: ['9’a kadar bölümü 5 olan ikili yalnız $5 : 1$.', 'Toplamı 5: $1$ kullanıldığı için $1 + 4$ olmaz. $2 + 3$.', 'Farkı 5: $6 - 1$, $7 - 2$ ve $8 - 3$ kullanılmış sayı ister. $9 - 4$ kalır.', 'Kullanılmayanlar $6$, $7$ ve $8$: toplamları $21$.'] },
    { code: 'AYT_Sayisal-0032', first: '12 iki türlü çarpılır. Hangisinin olmayacağını bölme satırı söyler.', steps: ['Çarpımı 12 olan ikililer: $2 \\cdot 6$ ve $3 \\cdot 4$.', '$3 \\cdot 4$ olsa bölüm için $4 \\div 2$, $6 \\div 3$ ve $8 \\div 4$ hep kullanılmış bir sayı ister. Demek ki $2 \\cdot 6$.', 'Bölümü 2 olan ikililerden yalnız $8 \\div 4$ kalır: $A = 8$.', 'Kalan $3, 5, 7, 9$: toplam $5 + 7$ olsa fark $9 - 3 = 6$ çıkar. Toplam $3 + 9$, fark $7 - 5 = 2$: $B = 7$.', '$A + B = 15$.'] },
    { code: 'TYT-0542', stop: 'tek-cift', first: 'Üç satırın alabileceği sonuçları yaz, ortak olanı ara.', steps: ['Sırayla $+$, $-$, $\\times$ denersen I: $0, -4, -4$. II: $0, 4, -4$. III: $-4, 0, 4$.', 'Sonuç 0 olsa I de II de $+$ ister; işaretler birer kez kullanılıyor. Sonuç 4 olsa I’e uyan işaret yok.', 'Sonuç $-4$: III için $+$, II için $\\times$, I için $-$ kalır.', 'Sıra: $-$, $\\times$, $+$.'] },
    { code: 'TYT-0553', first: 'Dört sayı iki kesre üç ayrı biçimde eşlenir. Her eşlemede tam sayı sonuçları yaz.', steps: ['$-4$ ile $-1$, $2$ ile $8$: her kesir $4$ ya da $\\dfrac{1}{4}$. Tam sonuç $4 + 4 = 8$.', '$-4$ ile $2$, $-1$ ile $8$: tam sonuç $-2 - 8 = -10$.', '$-4$ ile $8$, $-1$ ile $2$: her kesir $-2$ ya da $-\\dfrac{1}{2}$. Tam sonuçlar $-4$ ve $-1$.', '$-10, -4, -1$ ve $8$ çıkıyor; $2$ hiç çıkmıyor.'] },
    { code: 'TYT-0558', stop: 'carpim', first: 'Çarpılacak bütün sayıları yan yana yaz; ardışık olduklarını göreceksin.', steps: ['Kent $11$, ilçe $12$, okul $13$; her okulda $2 \\cdot 7 = 14$ derslik.', 'Toplam derslik: $11 \\cdot 12 \\cdot 13 \\cdot 14$.', '$14!$’in içinde bu çarpımın altında $10!$ durur: $\\dfrac{14!}{10!}$.'] },
    { code: 'TYT-0560', stop: 'carpim', first: 'Basamak sayısı = kat farkı × bir katın basamağı. Çarpım tekse iki çarpan da tektir.', steps: ['Arif ile Berk arasında çarpım tek: hem kat farkı tek hem bir katın basamak sayısı tek.', 'Berk ile Can arasında çarpım çift. Bir katın basamağı tek olduğuna göre kat farkı çift.', '$8, 5, 7$: farklar $3$ ve $2$. Uyar.', 'Öbür seçeneklerde ya ilk fark çift ya ikinci fark tek.'] },
    { code: 'TYT-0575', stop: 'sayi-kumeleri', first: 'Her seçeneği sadeleştir. Sonra iki soru sor: gerçek sayı mı, kesir olarak yazılır mı?', steps: ['$\\dfrac{1}{3}$ ve $-1$ rasyonel. $\\sqrt[3]{8} = 2$ de rasyonel.', '$i + 3$ gerçek sayı değil, karmaşık sayı.', '$\\sqrt{2}$ gerçek sayıdır ama iki tam sayının oranı olarak yazılamaz.'] },
    { code: 'TYT-0589', stop: 'tek-cift', first: 'Beş sayıdan yalnız biri tek. Rakamların tek–çift durumlarını sırayla dene.', steps: ['Rakamların biri tek, biri çift olsa toplam da fark da tek olur: iki tek, olmaz.', 'İkisi de tek olsa sayının kendisi ile rakamların çarpımı tek olur; yine olmaz.', 'İkisi de çift: kendisi, toplam, çarpım ve fark çift. Tek olan **oran**.', 'Sıfırsız çift rakamlarda oranı tek doğal sayı olan yalnız $6$ ile $2$: sayı $62$, oran $3$.', '$62 + 8 + 12 + 4 + 3 = 89$.'] },
    { code: 'TYT-0598', first: 'Toplamı 11 olan çiftleri yaz. Her çarpım başka bir çiftle de elde ediliyor mu?', steps: ['Toplamı 11: $1$ ile $10$, $2$ ile $9$, $3$ ile $8$, $4$ ile $7$, $5$ ile $6$.', 'Gökay çarpımı duyunca bulamadı: aynı çarpımı veren **başka** bir çift daha var.', '$10 = 2 \\cdot 5$, $18 = 3 \\cdot 6$, $24 = 4 \\cdot 6$, $30 = 3 \\cdot 10$ olur. $28$ için 10’a kadar yalnız $4 \\cdot 7$ var.', '$4$ ile $7$ elenir. Farkın $3$ olması imkânsız.'] },
    { code: 'TYT-0623', first: 'Kuralı cümleyle söyle: üstteki sayı, alttaki ikisinin toplamıyla çarpılıyor.', steps: ['$8 \\cdot (7 + 6) = 104$ ve $6 \\cdot (5 + 4) = 54$. Fark $50$.', 'Sağ taraf: $x \\cdot (x + x) = 2x^2$.', '$2x^2 = 50$, $x^2 = 25$. $x$ pozitif: $x = 5$.'] },
    { code: 'TYT-0627', first: 'Alanları çarpanlarına ayır. Kenarlar 1’den büyük olduğu için her alan tek türlü yazılır.', steps: ['$46 = 2 \\cdot 23$, $65 = 5 \\cdot 13$, $93 = 3 \\cdot 31$.', 'Kısa kenarlar $2 < 3 < 5$: $A$’nın alanı 46, $B$’nin 93, $C$’nin 65.', 'Uzun kenarlar: $u_A = 23$, $u_B = 31$, $u_C = 13$.', '$u_C < u_A < u_B$.'] },
    { code: 'AYT_Sayisal-0001', first: 'Parantezleri aç, taraf tarafa çıkar: ortak terim $x \\cdot y$ gider.', steps: ['$xz - xy = 18$ ve $yz - xy = 40$. Çıkarınca $z(y - x) = 22$.', '$z$ asal: $2$ ya da $11$. $z = 2$ olsa $z - y$ pozitif olamaz. $z = 11$ ve $y = x + 2$.', '$x(11 - y) = 18$: $x(9 - x) = 18$, $x = 3$ ya da $6$. Asal olan $x = 3$, $y = 5$.', '$3 + 5 + 11 = 19$.'] },
    { code: 'AYT_Sayisal-0025', first: '5’in katı olmayan terimi ara: yalnız $2p$ kuşkulu.', steps: ['$2p = 5pqr - 10r - 270$: sağdaki her terim 5’in katı. $p$ asal olduğundan $p = 5$.', 'Yerine yaz: $25qr - 10 - 10r = 270$. 5’e böl: $5qr - 2r = 56$.', '$r(5q - 2) = 56$. $r$ asal: $2$ ya da $7$. $r = 2$ için $q = 6$ çıkar, asal değil.', '$r = 7$: $5q - 2 = 8$, $q = 2$.', '$5 + 2 + 7 = 14$.'] },
    { code: 'AYT_Sayisal-0031', first: '$y \\cdot z$ iki farklı asalın çarpımı. $x$ için asalları sırayla dene.', steps: ['$y \\cdot z = 21 - x$ ve en az $2 \\cdot 3 = 6$: $x$ en çok $15$.', '$x = 2, 3, 5, 13$ için $19, 18, 16, 8$ kalır. Hiçbiri iki farklı asalın çarpımı değil.', '$x = 7$: $14 = 2 \\cdot 7$, ama 7 kullanıldı. $x = 11$: $10 = 2 \\cdot 5$ olur.', '$11 + 2 + 5 = 18$.'] },
    { code: 'AYT_Sayisal-0036', first: '$ABCABC$’yi $ABC$’nin katı olarak yaz: $1001 \\cdot ABC$.', steps: ['$ABCABC = 1000 \\cdot ABC + ABC = 1001 \\cdot ABC$ ve $1001 = 7 \\cdot 11 \\cdot 13$.', 'Beş asalın üçü belli: $7 + 11 + 13 = 31$. Öbür ikisinin toplamı $100 - 31 = 69$.', '69 tek: asalların biri $2$, öbürü $67$.', '$ABC = 2 \\cdot 67 = 134$. Rakamların toplamı $1 + 3 + 4 = 8$.'] },
    { code: 'AYT_Sayisal-0011', first: 'Kenar sayısı kaç çarpan olduğunu söyler: sekizgende 8, altıgende 6 çarpan.', steps: ['İçinde 4 yazan sekizgen: $5 \\cdot 6 \\cdot 7 \\cdots 12$. İçinde 5 yazan altıgen: $6 \\cdot 7 \\cdots 11$.', 'Sadeleşince $5 \\cdot 12 = 60$ kalır.', '$60 = 3 \\cdot 4 \\cdot 5$: üç çarpan, ilki 2’nin bir fazlası.', 'İçinde 2 yazan **üçgen**.'] },
    { code: 'AYT_Sayisal-0023', first: 'Kural: kenar sayısı × köşelerin toplamı + ortadaki sayı. Önce harfi olmayan kareyi hesapla.', steps: ['Kare: $4 \\cdot (4 + 9 + 7 + 12) + 3 = 131$.', 'Beşgen: $5 \\cdot (1 + 2 + 3 + 5 + x) + 6 = 5(11 + x) + 6$.', '$5(11 + x) = 125$, $11 + x = 25$, $x = 14$.'] },
    { code: 'TYT-0585', stop: 'ardisik', first: 'Beşi de aynı onlukta olsa rakamlar toplamı 5’in katı olurdu. Demek ki arada onluk değişiyor.', steps: ['Aynı onlukta $1, 3, 5, 7, 9$ ile biterler: toplam $5t + 25$. 42 böyle yazılamaz.', 'Üçü $t$ onluğunda, ikisi sonrakinde olsun: son rakamlar $5, 7, 9$ ve $1, 3$.', 'Toplam $3t + 21 + 2(t + 1) + 4 = 5t + 27 = 42$, $t = 3$. Öbür bölünüşlerde $t$ tam sayı çıkmaz.', 'Sayılar $35, 37, 39, 41, 43$. En büyüğü $43$: $4 \\cdot 3 = 12$.'] },
  ],
};
