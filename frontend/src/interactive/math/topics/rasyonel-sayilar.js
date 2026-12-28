import { ek, gcd, int, numeric, pick, quiz, range, rat, tex, until } from '../make.js';

const f = (n, d) => `\\dfrac{${n}}{${d}}`;
const plus = (x, y) => rat(x.n * y.d + y.n * x.d, x.d * y.d);
const times = (x, y) => rat(x.n * y.n, x.d * y.d);
const over = (x, y) => rat(x.n * y.d, x.d * y.n);
const is = (s, x, y) => s.a / s.b === x && s.c / s.d === y;

export default {
  id: 'rasyonel-sayilar',
  scenes: {
    izgara: { title: 'Ortak ızgara', initial: { a: 1, b: 2, c: 1, d: 3, grid: 0 } },
    carp: { title: 'Kesrin kesri', initial: { a: 1, b: 2, c: 1, d: 2 } },
    sigdir: { title: 'Kaç adım sığar?', initial: { a: 3, b: 4, c: 1, d: 4 } },
    sirala: { title: 'Bire ne kadar kaldı?', initial: { p: 3, q: 5 } },
    devirli: { title: 'Kaydır ve çıkar', initial: { rep: '45', shift: 0 }, smooth: ['shift'] },
    gotur: { title: 'Sil, sonra eşitle', initial: { i: 0, m: 0 } },
    kareler: { title: 'Merdiveni kareyle kes', initial: { i: 0, n: 0 } },
    durbun: { title: 'Dürbünü kapat', initial: { m: 'bir', k: 4, cut: false } },
    fark: { title: 'Bire ne eksik?', initial: { i: 0, over: false } },
    cetvel: { title: 'Adımın boyu', initial: { r: 0, n: 4, k: 0 } },
    boya: { title: 'Boyalıyı topla', initial: { p: '3/4', b: 11, t: false } },
    esle: { title: 'Alt alta eşleştir', initial: { i: 0, n: 0 } },
    karma: { title: 'Kuyruğu üst üste koy', initial: { i: 0, m: 0 } },
    virgul: { title: 'Virgülü iki yandan kaydır', initial: { i: 0, k: 0 } },
    yokla: { title: 'Her paydayı yokla', initial: { x: 4, all: false } },
    ters: { title: 'Ters çevir, sıra döner', initial: { x: 5, flip: false } },
    harf: { title: 'Eksik harf parça sayısıdır', initial: { i: 0, sum: false } },
    kural: { title: 'Kuralı parçaya çevir', initial: { m: 'onda', a: 6, b: 8 } },
    raf: { title: 'Rafı doldur', initial: { n: 4, k: 0 } },
  },
  stops: [
    {
      id: 'toplama', short: 'Toplama', title: 'Farklı dilimler önce aynı ızgaraya bölünür',
      scene: 'izgara', setup: { a: 1, b: 2, c: 1, d: 3, grid: 0 },
      wonder: {
        say: 'Bir pastanın yarısını sen, üçte birini arkadaşın yedi. Biri “$\\dfrac{1}{2} + \\dfrac{1}{3} = \\dfrac{2}{5}$” diye yazdı.',
        ask: 'Bu sonuç mantıklı mı?',
        options: ['Evet, paylar ve paydalar toplanır', 'Hayır: $\\dfrac{2}{5}$, yarıdan bile küçük'], answer: 1,
        why: 'Yalnız sen yarısını yedin; toplam yarıdan az olamaz. Dilimler farklı boyda olduğu için önce aynı ızgaraya bölünür: $\\dfrac{3}{6} + \\dfrac{2}{6} = \\dfrac{5}{6}$.',
      },
      mission: {
        say: 'Mavi kare sütunlara, kırmızı kare satırlara bölünmüş. **Ortak ızgara** ikisini de aynı küçük karelere böler.',
        goals: [{ text: '$\\dfrac{1}{2} + \\dfrac{1}{3}$ için ortak ızgarayı aç ve küçük kareleri say.', done: (s) => s.grid === 1 && is(s, 1 / 2, 1 / 3) }, { text: 'Paydaları farklı, toplamı tam **1** olan iki kesir seç.', done: (s) => s.b !== s.d && s.a * s.d + s.c * s.b === s.b * s.d }],
        hints: ['Ortak ızgara düğmesine bas: her karede 6 küçük parça olur.', '$\\dfrac{2}{3}$’ü 1’e tamamlayan $\\dfrac{1}{3}$’tür. Kırmızıda buna eşit başka bir yazım ara.'],
        sample: { a: 2, b: 3, c: 2, d: 6, grid: 1 },
      },
      story: [
        { say: 'Mavi: 2 sütunun 1’i. Kırmızı: 3 satırın 1’i. Dilimler aynı boyda değil, sayılamaz.', set: { a: 1, b: 2, c: 1, d: 3, grid: 0 } },
        { say: 'İki kareyi de hem 2 sütuna hem 3 satıra böl: $2 \\cdot 3 = 6$ eş parça.', set: { grid: 1 } },
        { say: 'Mavi 3 parça, kırmızı 2 parça. Artık aynı birimle sayıyoruz: $3 + 2 = 5$ parça.', set: {} },
        { say: 'Toplam $\\dfrac{5}{6}$. Payda bir **ad**dır (parçanın boyu), toplanmaz; paylar toplanır.', set: {} },
        { say: 'Harfle: $\\dfrac{a}{b} + \\dfrac{c}{d} = \\dfrac{ad + cb}{bd}$. EKOK kullanırsan ızgara daha az çizgili olur.', set: {} },
      ],
      rule: 'Payda parçanın boyunu, pay kaç parça olduğunu söyler. Boylar eşitlenmeden toplanmaz.\n\n$$\\frac{a}{b} \\pm \\frac{c}{d} = \\frac{ad \\pm cb}{bd}$$',
      hook: { icon: '🍰', cue: 'Kesir toplarken paydalar neden toplanmaz?', line: '3 altılık + 2 altılık = 5 altılık. “Altılık” bir birimdir.', means: '3 elma + 2 elma = 5 elma gibi: birim değişmez, sayılar toplanır. Payda birimin adıdır.' },
      check: (rng) => {
        const [a, b, c, d] = until(rng, () => [int(rng, 1, 7), int(rng, 2, 9), int(rng, 1, 7), int(rng, 2, 9)], ([w, x, y, z]) => w < x && y < z && x !== z && gcd(w, x) === 1 && gcd(y, z) === 1 && w * z > y * x); const minus = rng() < 0.5; const sg = minus ? -1 : 1; const right = rat(a * d + sg * c * b, b * d);
        return quiz(rng, {
          stem: `$${f(a, b)} ${minus ? '-' : '+'} ${f(c, d)}$ işleminin sonucu kaçtır?`, right,
          wrong: [[minus ? (b - d ? rat(a - c, b - d) : null) : rat(a + c, b + d), 'Payları ve paydaları ayrı ayrı işleme soktun. Parça boylarını eşitlemelisin.'], [rat(Math.abs(a + sg * c) || 1, b * d), 'Paydayı eşitledin ama payları genişletmedin.'], [rat(a * d - sg * c * b, b * d), 'İşareti karıştırdın.'], [rat(a * c, b * d), 'Çarptın.'], [rat(a * d + sg * c * b + 1, b * d), null], [rat(Math.abs(a * d + sg * c * b - 1) || 2, b * d), null]],
          first: `Ortak paydayı bul: ${b} ile ${d} sayılarının ortak katı.`,
          solution: [`Ortak payda ${b * d}: $${f(a * d, b * d)} ${minus ? '-' : '+'} ${f(c * b, b * d)}$.`, `$= ${f(a * d + sg * c * b, b * d)}${right.d !== b * d ? ` = ${tex(right)}` : ''}$.`], data: { a, b, c, d, sg },
        });
      },
    },
    {
      id: 'carpma', short: 'Çarpma', title: 'Çarpma, bir parçanın parçasıdır',
      scene: 'carp', setup: { a: 1, b: 2, c: 1, d: 2 },
      wonder: {
        say: 'Bahçenin $\\dfrac{2}{3}$’ü ekili. Ekili yerin $\\dfrac{3}{4}$’ünde domates var.',
        ask: 'Domates bahçenin ne kadarında?',
        options: ['Yarısında', '$\\dfrac{5}{7}$’sinde', 'Tamamından fazlasında'], answer: 0,
        why: 'Bahçeyi 3 sütun, 4 satır düşün: 12 parça. Ekili 2 sütunun 3 satırı domates: $2 \\cdot 3 = 6$ parça. $\\dfrac{6}{12} = \\dfrac{1}{2}$.',
      },
      mission: {
        say: 'Mavi sütunlar birinci kesir, kırmızı satırlar ikinci kesir. Mor, ikisinin üst üste bindiği yer.',
        goals: [{ text: '$\\dfrac{2}{3}$’ün $\\dfrac{3}{4}$’ünü kur.', done: (s) => is(s, 2 / 3, 3 / 4) }, { text: 'Mor kısım bütünün tam $\\dfrac{1}{3}$’ü olsun.', done: (s) => 3 * s.a * s.c === s.b * s.d }],
        hints: ['Mavi $\\dfrac{2}{3}$, kırmızı $\\dfrac{3}{4}$.', '$\\dfrac{2}{3}$’ün yarısı ne eder?'],
        sample: { a: 2, b: 3, c: 1, d: 2 },
      },
      story: [
        { say: 'Bütünün $\\dfrac{2}{3}$’ü mavi: 3 sütunun 2’si.', set: { a: 2, b: 3, c: 4, d: 4 } },
        { say: 'Bunun $\\dfrac{3}{4}$’ünü al: 4 satırın 3’ü.', set: { c: 3, d: 4 } },
        { say: 'Üst üste binen parça: $2 \\cdot 3 = 6$. Bütündeki parça: $3 \\cdot 4 = 12$.', set: {} },
        { say: '$\\dfrac{2}{3} \\cdot \\dfrac{3}{4} = \\dfrac{2 \\cdot 3}{3 \\cdot 4} = \\dfrac{1}{2}$. Paylar çarpılır, paydalar çarpılır.', set: {} },
        { say: '1’den küçük bir kesirle çarpmak **küçültür**: yalnız bir kısmını alıyorsun.', set: {} },
      ],
      rule: '$$\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{a \\cdot c}{b \\cdot d}$$\nProblemdeki “-in, -ün” eki çarpmadır: “kalanın $\\frac{2}{5}$’i” = kalan $\\cdot \\frac{2}{5}$. Önce sadeleştir, sonra çarp.',
      hook: { icon: '🌱', cue: '“$\\frac{2}{3}$’ün $\\frac{3}{4}$’ü” ne demek?', line: '“-ün” gördüğün yerde çarp.', means: 'Bir parçanın bir kısmını almak, sütunlarla satırların kesiştiği yeri saymaktır.' },
      check: (rng) => {
        const [a, b, c, d, k] = until(rng, () => [int(rng, 1, 5), int(rng, 3, 8), int(rng, 1, 5), int(rng, 3, 8), int(rng, 2, 12)], ([w, x, y, z]) => w < x && y < z && gcd(w, x) === 1 && gcd(y, z) === 1); const total = b * d * k; const part = a * c * k; const rest = a * (d - c) * k; const left = rng() < 0.5;
        return quiz(rng, {
          stem: `Bir deponun $${f(a, b)}$’${b === 3 || b === 4 ? 'ü' : b === 6 ? 'sı' : b === 7 ? 'si' : 'i'} dolu. Dolu kısmın $${f(c, d)}$ kadarı kullanılınca ${left ? `depoda ${rest} litre su kalıyor` : `${part} litre su harcanmış oluyor`}. Deponun tamamı kaç litredir?`, right: total, step: k, valid: (v) => v > 0 && Number.isInteger(v),
          wrong: [[left ? (rest * b * d) / (a * c) : (part * b * d) / (a * (d - c)), left ? 'Harcanan kısmı kullandın; soruda **kalan** verilmiş.' : 'Kalan kısmı kullandın; soruda **harcanan** verilmiş.'], [left ? (rest * d) / (d - c) : (part * d) / c, 'Bu dolu kısım; deponun tamamına geçmedin.'], [left ? (rest * b) / a : (part * b) / a, 'İkinci kesri hesaba katmadın.'], [a * d * k, 'Bu dolu kısım; deponun tamamına geçmedin.'], [2 * total, null]],
          first: `Depo 1 bütün olsun: ${left ? 'kalan' : 'harcanan'} kısım deponun kaçta kaçı?`,
          solution: [left ? `Dolu kısmın $${f(d - c, d)}$ kadarı kaldı: $${f(a, b)} \\cdot ${f(d - c, d)} = ${tex(rat(a * (d - c), b * d))}$.` : `$${f(a, b)} \\cdot ${f(c, d)} = ${tex(rat(a * c, b * d))}$.`, `Bu kısım ${left ? rest : part} litre.`, `Tamamı $${left ? rest : part} : ${tex(left ? rat(a * (d - c), b * d) : rat(a * c, b * d))} = ${total}$ litre.`], data: { a, b, c, d, left, given: left ? rest : part },
        });
      },
    },
    {
      id: 'bolme', short: 'Bölme', title: 'Bölme, “içinde kaç tane var?” sorusudur',
      scene: 'sigdir', setup: { a: 3, b: 4, c: 1, d: 4 },
      wonder: {
        say: '$\\dfrac{3}{4}$ litre süt, $\\dfrac{1}{8}$ litrelik bardaklara dolduruluyor.',
        ask: 'Sonuç $\\dfrac{3}{4}$’ten büyük mü, küçük mü?',
        options: ['Büyük', 'Küçük: bölme küçültür'], answer: 0,
        why: 'Bardak küçük, sayı çok: $\\dfrac{3}{4} = \\dfrac{6}{8}$ olduğundan 6 bardak çıkar. 1’den küçük bir sayıya bölmek sonucu büyütür.',
      },
      mission: {
        say: 'Yeşil şerit bölünen, turuncu adım bölen. Kaç adım sığdığını say.',
        goals: [{ text: '$\\dfrac{3}{4}$ şeride $\\dfrac{1}{8}$’lik adım sığdır.', done: (s) => is(s, 3 / 4, 1 / 8) }, { text: '$\\dfrac{3}{4}$ şeride tam **2 adım** sığsın.', done: (s) => s.a * 4 === s.b * 3 && 8 * s.c === 3 * s.d }],
        hints: ['Turuncu adımı $\\dfrac{1}{8}$ seç.', 'Adım, şeridin yarısı olmalı: $\\dfrac{3}{4} : 2$.'],
        sample: { c: 3, d: 8 },
      },
      story: [
        { say: '$\\dfrac{3}{4}$’ün içinde kaç $\\dfrac{1}{4}$ var? 3 tane.', set: { a: 3, b: 4, c: 1, d: 4 } },
        { say: 'Adımı yarıya indir: $\\dfrac{1}{8}$. Sayı 2 katına çıktı: 6 adım.', set: { c: 1, d: 8 } },
        { say: 'Şimdi adım $\\dfrac{3}{8}$: üç katı uzun, sayı üçte bire indi: 2 adım.', set: { c: 3, d: 8 } },
        { say: '8’e böldük (sayı 8 kat arttı), 3 kat uzattık (3’e bölündü): $\\dfrac{3}{4} \\cdot \\dfrac{8}{3} = 2$.', set: {} },
        { say: '“Ters çevir çarp” kuralı budur: $\\dfrac{a}{b} : \\dfrac{c}{d} = \\dfrac{a}{b} \\cdot \\dfrac{d}{c}$.', set: {} },
      ],
      rule: '$$\\frac{a}{b} : \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}$$\nBölen 1’den küçükse sonuç büyür. Kat kat kesirde en alttan başla.',
      hook: { icon: '🥛', cue: 'Kesirle bölerken neden ters çevrilir?', line: 'Bardak 8 kat küçülürse, bardak sayısı 8 kat artar.', means: 'Payda adımı küçültür, bu yüzden sayıyı çarpar. Pay adımı uzatır, bu yüzden sayıyı böler.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const [d, c, n] = until(rng, () => [pick(rng, [4, 5, 6, 8, 10, 12]), int(rng, 1, 5), int(rng, 4, 24)], ([x, y, z]) => y < x && gcd(x, y) === 1 && (z * y) % x && z * y > x); const T = rat(n * c, d);
          return quiz(rng, {
            stem: `$${tex(T)}$ litre meyve suyu, $${f(c, d)}$ litrelik bardaklara tam dolduruluyor. Kaç bardak dolar?`, right: n, valid: (v) => v > 0 && Number.isInteger(v),
            wrong: [[numeric(T) * numeric(rat(c, d)), 'Çarptın; “içinde kaç tane var” bölmedir.'], [n * c, 'Payı bölmeyi unuttun.'], [Math.round(n / c), 'Bölmeyi yeniden kontrol et.'], [d, null]],
            first: 'Bölme yaz: toplam ÷ bir bardak.',
            solution: [`$${tex(T)} : ${f(c, d)} = ${tex(T)} \\cdot ${f(d, c)}$.`, `$= ${n}$ bardak.`], data: { T: numeric(T), step: c / d },
          });
        }
        const [a, b, c, d] = until(rng, () => [int(rng, 1, 9), int(rng, 2, 9), int(rng, 1, 9), int(rng, 2, 9)], ([w, x, y, z]) => gcd(w, x) === 1 && gcd(y, z) === 1 && w * z !== x * y && w !== x && y !== z && y !== 1); const right = rat(a * d, b * c);
        return quiz(rng, {
          stem: `$${f(a, b)} : ${f(c, d)}$ işleminin sonucu kaçtır?`, right,
          wrong: [[rat(a * c, b * d), 'Ters çevirmeden çarptın.'], [rat(b * c, a * d), 'Birinci kesri ters çevirdin; ters çevrilen **bölendir**.'], [rat(a * d + b * c, b * d), 'Topladın.'], [rat(b * d, a * c), 'İkisini de ters çevirdin.'], [rat(a * d, b * c + 1), null]],
          first: 'Böleni ters çevir, sonra çarp.', solution: [`$${f(a, b)} \\cdot ${f(d, c)} = ${f(a * d, b * c)}${right.d !== b * c ? ` = ${tex(right)}` : ''}$.`], data: { T: a / b, step: c / d },
        });
      },
    },
    {
      id: 'siralama', short: 'Sıralama', title: 'Bire kalan parça küçükse sayı büyüktür',
      scene: 'sirala', setup: { p: 3, q: 5 },
      wonder: {
        say: 'Ayşe yolun $\\dfrac{7}{8}$’ini, Can $\\dfrac{9}{10}$’unu koştu.',
        ask: 'Kim daha çok koştu?',
        options: ['Ayşe: 8’lik parçalar daha büyük', 'Can: bitişe daha az kaldı', 'Eşit'], answer: 1,
        why: 'Ayşe’ye $\\dfrac{1}{8}$, Can’a $\\dfrac{1}{10}$ kaldı. $\\dfrac{1}{10}$ daha küçük bir parça: Can bitişe daha yakın.',
      },
      mission: {
        say: 'Payı ve paydayı değiştir. Yeşil gidilen yol, turuncu bire kalan parça.',
        goals: [{ text: '$\\dfrac{1}{3}$ ile $\\dfrac{1}{2}$ **arasında** bir kesir bul.', done: (s) => s.p / s.q > 1 / 3 && s.p / s.q < 1 / 2 }, { text: '$\\dfrac{5}{6}$’dan büyük, 1’den küçük bir kesir bul.', done: (s) => s.p / s.q > 5 / 6 && s.p < s.q }],
        hints: ['$\\dfrac{1}{3} = \\dfrac{4}{12}$ ve $\\dfrac{1}{2} = \\dfrac{6}{12}$. Aradaki?', 'Kalan parça $\\dfrac{1}{6}$’dan küçük olmalı: bir eksikli bir kesir dene, $\\dfrac{7}{8}$ gibi.'],
        sample: { p: 7, q: 8 },
      },
      story: [
        { say: '$\\dfrac{3}{5}$: 5 parçanın 3’ü. Bire 2 parça kaldı.', set: { p: 3, q: 5 } },
        { say: '$\\dfrac{5}{6}$: bire $\\dfrac{1}{6}$ kaldı.', set: { p: 5, q: 6 } },
        { say: '$\\dfrac{9}{10}$: bire $\\dfrac{1}{10}$ kaldı. Kalan parça küçüldü, sayı büyüdü.', set: { p: 9, q: 10 } },
        { say: 'Araya sayı koymak için payda genişlet: $\\dfrac{1}{3} = \\dfrac{4}{12}$, $\\dfrac{1}{2} = \\dfrac{6}{12}$, arada $\\dfrac{5}{12}$.', set: { p: 5, q: 12 } },
        { say: 'Payda büyüdükçe araya hep yeni kesirler girer: iki rasyonel sayı arasında sonsuz rasyonel sayı vardır.', set: {} },
      ],
      rule: '- Paydalar eşitse payı büyük olan büyüktür.\n- Paylar eşitse paydası **küçük** olan büyüktür.\n- 1’e yakın kesirlerde kalan parçalara bak: $1 - \\frac{7}{8} = \\frac{1}{8}$.\n- Negatiflerde sıra ters döner.',
      hook: { icon: '🏁', cue: '$\\frac{7}{8}$ ile $\\frac{9}{10}$ nasıl hızlı karşılaştırılır?', line: 'Koştuğuna değil, kalana bak.', means: 'Kalan parçaların payı 1 olunca karşılaştırma kolaylaşır: paydası büyük olan parça küçüktür.' },
      check: (rng) => {
        const pool = range(2, 12).flatMap((q) => range(1, q - 1).filter((p) => gcd(p, q) === 1).map((p) => rat(p, q)));
        const [lo, hi, inside, outside] = until(rng, () => { const [x, y] = [pick(rng, pool), pick(rng, pool)].sort((u, v) => numeric(u) - numeric(v)); return [x, y, pool.filter((v) => numeric(v) > numeric(x) + 1e-9 && numeric(v) < numeric(y) - 1e-9), pool.filter((v) => numeric(v) < numeric(x) - 1e-9 || numeric(v) > numeric(y) + 1e-9)]; }, ([x, y, i, o]) => numeric(y) - numeric(x) > 0.05 && numeric(y) - numeric(x) < 0.2 && x.d < 8 && y.d < 8 && i.length > 1 && o.length > 8);
        const right = pick(rng, inside); const near = [...outside].sort((u, v) => Math.min(Math.abs(numeric(u) - numeric(lo)), Math.abs(numeric(u) - numeric(hi))) - Math.min(Math.abs(numeric(v) - numeric(lo)), Math.abs(numeric(v) - numeric(hi)))).slice(0, 7);
        const chosen = until(rng, () => range(1, 4).map(() => pick(rng, near)), (l) => new Set(l.map((v) => numeric(v))).size === 4);
        return quiz(rng, {
          stem: `Aşağıdakilerden hangisi $${tex(lo)}$ ile $${tex(hi)}$ arasındadır?`, right,
          wrong: chosen.map((v) => [v, numeric(v) < numeric(lo) ? `$${tex(v)}$, $${tex(lo)}$ sayısından küçük.` : `$${tex(v)}$, $${tex(hi)}$ sayısından büyük.`]),
          first: 'Her seçeneği iki sınırla ayrı ayrı karşılaştır; çapraz çarpım hızlıdır.',
          solution: [`$${tex(lo)} \\approx ${tex(Number(numeric(lo).toFixed(3)))}$ ve $${tex(hi)} \\approx ${tex(Number(numeric(hi).toFixed(3)))}$.`, `$${tex(right)} \\approx ${tex(Number(numeric(right).toFixed(3)))}$ bu aralıkta.`], data: { lo: numeric(lo), hi: numeric(hi) },
        });
      },
    },
    {
      id: 'devirli', short: 'Devirli ondalık', title: 'Kaydır, çıkar: sonsuz kuyruk yok olur',
      scene: 'devirli', setup: { rep: '45', shift: 0 },
      wonder: {
        say: '$0{,}999\\dots$ sayısında 9’lar hiç bitmiyor.',
        ask: 'Bu sayı 1’e eşit mi, 1’den azıcık küçük mü?',
        options: ['Azıcık küçük', 'Tam 1’e eşit'], answer: 1,
        why: '$x = 0{,}999\\dots$ olsun. $10x = 9{,}999\\dots$ Çıkarınca kuyruklar tam silinir: $9x = 9$, $x = 1$. Aralarına sayı da koyamazsın.',
      },
      mission: {
        say: 'Alt satır, üst satırın virgülü kaydırılmış halidir. Virgülden sonraki rakamlar eşleşince yeşil olur.',
        goals: [{ text: '$0{,}4545\\dots$ için kaydırmayı, kuyruklar tam eşleşecek biçimde ayarla.', done: (s) => s.rep === '45' && s.shift > 0 && s.shift % 2 === 0 }, { text: '$0{,}999\\dots$ için aynısını yap: $9x$ kaç çıkıyor?', done: (s) => s.rep === '9' && s.shift >= 1 && Number.isInteger(s.shift) }],
        hints: ['1 basamak kaydırınca 45 ile 54 eşleşmiyor. Tekrar eden parça iki basamaklı.', 'Tekrar eden parça bir basamaklı: 1 kaydırmak yeter.'],
        sample: { rep: '9', shift: 1 },
      },
      story: [
        { say: '$x = 0{,}454545\\dots$ Tekrar eden parça iki basamaklı: 45.', set: { rep: '45', shift: 0 } },
        { say: 'Bir basamak kaydır: 4’ün altına 5 geliyor, kuyruklar tutmuyor.', set: { shift: 1 } },
        { say: 'İki basamak kaydır (100 ile çarp): kuyruklar birebir aynı.', set: { shift: 2 } },
        { say: 'Çıkar: $100x - x = 45$. Sonsuz kuyruk silindi. $99x = 45$, $x = \\dfrac{45}{99} = \\dfrac{5}{11}$.', set: {} },
        { say: 'Aynısı $0{,}999\\dots$ için: $10x - x = 9$, yani $x = 1$.', set: { rep: '9', shift: 1 } },
      ],
      rule: '$$0{,}\\overline{ab} = \\frac{ab}{99} \\qquad 0{,}a\\overline{b} = \\frac{ab - a}{90}$$\nDevreden basamak kadar 9, devretmeyen basamak kadar 0 yazılır; paydan devretmeyen kısım çıkarılır.',
      hook: { icon: '✂️', cue: 'Devirli sayı nasıl kesre çevrilir?', line: 'Kaydır, üst üste koy, kuyruğu kes.', means: '10’un uygun kuvvetiyle çarpınca kuyruklar aynı olur; çıkarma onları yok eder. 99, $100 - 1$’den gelir.' },
      check: (rng) => {
        const rep = until(rng, () => String(int(rng, 1, 98)).padStart(rng() < 0.4 ? 1 : 2, '0'), (t) => Number(t) > 0 && !(t.length === 2 && t[0] === t[1]) && t !== '9'); const nines = 10 ** rep.length - 1; const v = rat(Number(rep), nines);
        return quiz(rng, {
          stem: `$0{,}\\overline{${rep}} = \\dfrac{a}{b}$ eşitliğinde $\\dfrac{a}{b}$ sadeleşmiş kesirdir. $a + b$ kaçtır?`, right: v.n + v.d, valid: (x) => x > 0,
          wrong: [[Number(rep) + nines, 'Kesri sadeleştirmedin.'], [rat(Number(rep), nines + 1).n + rat(Number(rep), nines + 1).d, `Paydaya ${nines + 1} yazdın; o, biten ondalıktır. Devirlide ${nines} olur.`], [v.d - v.n, 'Çıkardın; toplam soruluyor.'], [v.d, 'Yalnız paydayı yazdın.']],
          first: `Tekrar eden parça ${rep.length} basamaklı: $${nines + 1}x - x$ hesapla.`,
          solution: [`$${nines + 1}x - x = ${Number(rep)}$, yani $x = ${f(Number(rep), nines)}$.`, `Sadeleşince $${tex(v)}$.`, `$a + b = ${v.n} + ${v.d} = ${v.n + v.d}$.`],
          lab: ['45', '3', '27'].includes(rep) ? { scene: 'devirli', state: { rep, shift: rep.length } } : undefined, data: { rep },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'merdiven', title: 'Merdiven kesir', exam: 'TYT',
      see: 'Paydanın içinde yine kesir var: $1 + \\dfrac{1}{2 + \\frac{1}{3}}$.',
      move: 'En **alttan** başla; her katı tek kesre indir, sonra bir üst kata çık.',
      trap: '“1 bölü” ters çevirmektir: $\\dfrac{1}{7/3} = \\dfrac{3}{7}$.',
      make: (rng) => {
        const [a, b, c, sg, d, e] = until(rng, () => [int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 4), pick(rng, [1, -1]), int(rng, 1, 3), int(rng, 2, 5)], (v) => v[2] * v[5] + v[3] * v[4] > 0 && gcd(v[4], v[5]) === 1 && v[2] * v[5] + v[3] * v[4] !== v[5]);
        const low = rat(c * e + sg * d, e); const mid = over(rat(b), low); const right = plus(rat(a), mid);
        return quiz(rng, {
          stem: `$${a} + \\dfrac{${b}}{${c} ${sg > 0 ? '+' : '-'} \\dfrac{${d}}{${e}}}$ işleminin sonucu kaçtır?`, right,
          wrong: [[plus(rat(a), times(rat(b), low)), 'Alt kesri ters çevirmeden çarptın.'], [mid, `Baştaki ${ek(a, 'i')} eklemeyi unuttun.`], [plus(rat(a), over(rat(b), rat(Math.max(1, Math.abs(c * e - sg * d)), e))), 'Alt kattaki işareti karıştırdın.'], [plus(rat(a), over(rat(b), rat(c + d, e))), 'Tam sayı ile kesri paydayı eşitlemeden topladın.'], [plus(right, rat(1)), null]],
          solution: [`Alt kat: $${c} ${sg > 0 ? '+' : '-'} ${f(d, e)} = ${tex(low)}$.`, `$${b} : ${tex(low)} = ${tex(mid)}$.`, `$${a} + ${tex(mid)} = ${tex(right)}$.`], data: { a, b, c, sg, d, e },
        });
      },
    },
    {
      id: 'teleskop', title: 'Birbirini yok eden toplam', exam: 'TYT · AYT',
      see: '$\\dfrac{1}{1 \\cdot 2} + \\dfrac{1}{2 \\cdot 3} + \\dots$: paydalar iki komşu sayının çarpımı.',
      move: 'Her terimi farka çevir: $\\dfrac{1}{n(n+1)} = \\dfrac{1}{n} - \\dfrac{1}{n+1}$. Ortadakiler silinir, ilk ve son kalır.',
      trap: 'Çarpanların farkı 2 ise farkın önüne $\\dfrac{1}{2}$ gelir.',
      make: (rng) => {
        const k = pick(rng, [1, 1, 2, 3]); const s = int(rng, 1, 5); const n = int(rng, 5, 15); const end = s + n * k; const right = rat(n, s * end); const term = (i) => `\\dfrac{1}{${s + i * k} \\cdot ${s + (i + 1) * k}}`;
        return quiz(rng, {
          stem: `$${term(0)} + ${term(1)} + ${term(2)} + \\dots + ${term(n - 1)}$ toplamı kaçtır?`, right,
          wrong: [[k > 1 ? rat(n * k, s * end) : rat(n + 1, end), k > 1 ? `Farkın önündeki $\\frac{1}{${k}}$ çarpanını unuttun.` : 'Son terimi yanlış aldın.'], [rat(1, s * end), 'Yalnız ilk ve son çarpanı çarptın.'], [rat(n - 1, s * (end - k)), 'Bir terim eksik topladın.'], [rat(n + 1, s * (end + k)), 'Bir terim fazla topladın.'], [rat(1, end), 'İlk terimi unuttun.']],
          solution: [`Her terim ${k > 1 ? `$\\dfrac{1}{${k}}$ çarpı ` : ''}ardışık iki kesrin farkıdır.`, `Ortadakiler silinir: $${k > 1 ? `\\dfrac{1}{${k}}` : ''}\\left(${s === 1 ? '1' : f(1, s)} - ${f(1, end)}\\right)$.`, `Sonuç $${tex(right)}$.`], data: { s, k, n },
        });
      },
    },
    {
      id: 'uc-kesir', title: 'Üç kesri sırala', exam: 'TYT',
      see: 'Üç kesir verilmiş, $a < b < c$ biçiminde sıra soruluyor.',
      move: 'Önce ortak yapıyı ara: bire eksikler eşit mi, paylar eşit mi? Yoksa payda eşitle.',
      trap: 'Sayılar negatifse sıralamayı ters çevir.',
      make: (rng) => {
        const neg = rng() < 0.35; const kind = pick(rng, ['eksik', 'pay']); const base = int(rng, 1, 4); const top = (q) => (kind === 'eksik' ? q - base : base + 5);
        const ds = until(rng, () => [int(rng, 7, 24), int(rng, 7, 24), int(rng, 7, 24)], (l) => new Set(l).size === 3 && l.every((q) => gcd(q, top(q)) === 1)); const vals = ds.map((q) => rat((neg ? -1 : 1) * top(q), q)); const names = ['a', 'b', 'c'];
        const line = (l) => `$${l.map((i) => names[i]).join(' < ')}$`; const sorted = [0, 1, 2].sort((i, j) => numeric(vals[i]) - numeric(vals[j])); const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(line);
        return quiz(rng, {
          stem: `$a = ${neg ? '-' : ''}${f(Math.abs(vals[0].n), vals[0].d)}$, $b = ${neg ? '-' : ''}${f(Math.abs(vals[1].n), vals[1].d)}$, $c = ${neg ? '-' : ''}${f(Math.abs(vals[2].n), vals[2].d)}$ sayıları için hangisi doğrudur?`, right: line(sorted),
          wrong: [[line([...sorted].reverse()), neg ? 'Negatiflerde sıra ters döner.' : 'Sırayı ters kurdun.'], ...perms.map((p) => [p, 'İki komşu sayıyı yeniden karşılaştır.'])],
          solution: [kind === 'eksik' ? `${neg ? 'Eksi işareti olmadan bak: ' : ''}hepsinin bire eksiği ${base} parça. Paydası büyük olanın eksiği küçük, kendisi büyük.` : `${neg ? 'Eksi işareti olmadan bak: ' : ''}paylar eşit. Paydası küçük olan büyüktür.`, ...(neg ? ['Negatif oldukları için sıra ters döner.'] : []), `Sıra: ${line(sorted)}.`], data: { vals: vals.map(numeric) },
        });
      },
    },
    {
      id: 'karma-devir', title: 'Bir kısmı devreden ondalık', exam: 'TYT',
      see: '$0{,}1\\overline{6}$ gibi: çizgi yalnız sondaki rakamın üstünde.',
      move: 'Bütün rakamları yaz, devretmeyeni çıkar; paydaya önce 9, sonra 0: $\\dfrac{16 - 1}{90}$.',
      trap: 'Paydada 9 sayısı **devreden**, 0 sayısı **devretmeyen** basamak kadardır.',
      make: (rng) => {
        const A = int(rng, 1, 9); const B = until(rng, () => int(rng, 1, 8), (v) => v !== A); const right = rat(10 * A + B - A, 90);
        return quiz(rng, {
          stem: `$0{,}${A}\\overline{${B}}$ sayısı hangi kesre eşittir?`, right,
          wrong: [[rat(10 * A + B, 90), `Paydan devretmeyen ${ek(A, 'i')} çıkarmadın.`], [rat(10 * A + B, 99), 'İki basamağı da devirli saydın.'], [rat(10 * A + B - A, 99), 'Payda 90 olmalı: biri devrediyor, biri devretmiyor.'], [rat(10 * A + B, 100), 'Biten ondalık gibi yazdın.']],
          solution: [`$x = 0{,}${A}${B}${B}${B}\\dots$ için $100x - 10x = ${10 * A + B} - ${A} = ${10 * A + B - A}$.`, `$90x = ${10 * A + B - A}$, $x = ${tex(right)}$.`], data: { A, B },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0574', stop: 'toplama', first: 'Kesirleri sadeleştir; her birini 1’e tamamlayanı ara.' },
    { code: 'TYT-0568', stop: 'toplama', first: 'Bütün nota sürelerini 16’lık parçalarla yaz.', steps: ['Say: bir $\\dfrac{1}{2}$, üç $\\dfrac{1}{4}$, iki $\\dfrac{1}{8}$, iki $\\dfrac{1}{16}$.', '$\\dfrac{1}{2} + \\dfrac{3}{4} + \\dfrac{1}{4} + \\dfrac{1}{8}$.', '$\\dfrac{4 + 6 + 2 + 1}{8} = \\dfrac{13}{8}$.'] },
    { code: 'TYT-0541', stop: 'carpma', first: 'Dörtte birin üçte biri: iki kesir çarpılır.' },
    { code: 'TYT-0580', stop: 'carpma', first: '12 bölmenin $\\dfrac{2}{3}$’ü kaç simge? Aynı simge sayısı 30 bölmenin kaçta kaçı?', steps: ['Büyük simgelerde $3 \\cdot 4 = 12$ bölme var; $\\dfrac{2}{3}$’ü 8 simge.', 'Küçük simgelerde $5 \\cdot 6 = 30$ bölme var; simge sayısı değişmez.', '$\\dfrac{8}{30} = \\dfrac{4}{15}$.'] },
    { code: 'TYT-0586', stop: 'siralama', first: 'Bire kalan parçaları karşılaştır.', steps: ['Basit kesirde pay paydadan küçük: $\\dfrac{12}{12}$ ve $\\dfrac{13}{12}$ elenir.', '$\\dfrac{5}{6}$’da 1’e kalan parça $\\dfrac{1}{6}$. Daha büyük kesirde bu parça daha küçük olmalı.', '$\\dfrac{2}{3}$’te $\\dfrac{1}{3}$, $\\dfrac{3}{4}$’te $\\dfrac{1}{4}$, $\\dfrac{11}{12}$’de $\\dfrac{1}{12}$ kalır.', '$\\dfrac{1}{6}$’dan küçük olan yalnız $\\dfrac{1}{12}$: cevap $\\dfrac{11}{12}$.'] },
    { code: 'TYT-0564', stop: 'siralama', first: 'Üç eşikten ikisini geçen sayı hangi iki eşiğin arasındadır?', steps: ['$\\dfrac{1}{2}$’den büyük olsa üç cümle de doğru olurdu. Yanlış olan bu cümle.', 'Sayı $\\dfrac{1}{3}$’ten büyük, $\\dfrac{1}{2}$’den büyük değil.', 'Paydayı 24 yap: pay 8’den büyük, 12’den büyük değil. $\\dfrac{11}{24}$ uyar.'] },
    { code: 'TYT-0562', first: 'Lekeyi iki dolabın çizgileri arasına sıkıştır; iki kesri karşılaştır.' },
    { code: 'TYT-0557', first: '0,99’u “1 eksi 1 kuruş” gör; tutarları topla, 10’dan çıkar.' },
    { code: 'TYT-0566', first: 'İki delik arasındaki aralığın boyunu bul, aralık sayısıyla çarp.' },
    { code: 'TYT-0587', first: 'Uzunlukları en kısaya göre fark olarak yaz.', steps: ['Hepsi en kısaya, 16,8 cm’ye iner.', 'Kesilenler: $17{,}9 - 16{,}8 = 1{,}1$; $19{,}2 - 16{,}8 = 2{,}4$; $20 - 16{,}8 = 3{,}2$.', 'Toplam $6{,}7$ cm.'] },
    { code: 'TYT-0569', first: 'Raf sayısı değişince aralık sayısı kaç olur? Yükseklikleri aralıkla oku.', steps: ['5 raf arasında 4 aralık: $1{,}2 : 4 = 0{,}3$ m. 4. raf $3 \\cdot 0{,}3 = 0{,}9$ m.', '6 raf arasında 5 aralık: $1{,}2 : 5 = 0{,}24$ m. 3. raf $2 \\cdot 0{,}24 = 0{,}48$ m.', '$0{,}9 + 0{,}48 = 1{,}38$ m.'] },
    { code: 'TYT-0561', stop: 'carpma', first: 'Önce mavi karelerin **tamamını** bul, sonra görünenleri çıkar.', steps: ['24 karenin $\\dfrac{1}{3}$’ü mavi: $24 \\cdot \\dfrac{1}{3} = 8$ kare.', 'Görünen mavi 2 kare; etiketin altında $8 - 2 = 6$ mavi var.', 'Etiket $4 \\cdot 3 = 12$ kareyi kapatıyor: $\\dfrac{6}{12} = \\dfrac{1}{2}$.'] },
    { code: 'TYT-0602', stop: 'siralama', first: 'Alican’ın sıralamasından yalnız **rakamların** sırasını çıkar.', steps: ['Alican onda birler basamağına bakmış: $K$’de $b$, $L$’de $c$, $M$’de $a$. $K < L < M$ demesi $b < c < a$ demektir.', 'Doğru sıralamada önce birler basamağına bakılır: $K$’de $a$, $L$’de $b$, $M$’de $c$.', '$b < c < a$ olduğundan $L < M < K$.'] },
    { code: 'TYT-0546', first: 'Bir küçük aralık kaç litre? 2 litre önce 4’e, her parça 5’e bölünmüş.', steps: ['Toplam $4 \\cdot 5 = 20$ küçük aralık var: biri $\\dfrac{2}{20} = \\dfrac{1}{10}$ litre.', 'Su, 2 litre çizgisinin 8 küçük aralık altına inmiş.', 'İçilen su: $8 \\cdot \\dfrac{1}{10} = \\dfrac{4}{5}$ litre.'] },
    { code: 'TYT-0552', first: 'Yazılı iki sayının arasında kaç **aralık** var? Çizgileri değil, boşlukları say.', steps: ['$94$ ile $96$ arası 5 eş aralık: biri $2 \\div 5 = 0{,}4$.', 'Kırmızı ibre $94$’ün 3 aralık sağında.', '$94 + 3 \\cdot 0{,}4 = 95{,}2$.'] },
    { code: 'TYT-0577', first: 'Her termometrede bir aralığın kaç derece olduğunu bul: yazılı iki sayının farkı ÷ aralık sayısı.', steps: ['A, B, C, D ve E’de bir aralık $5$ °C. Örnek, C: $0$ ile $30$ arasında 6 aralık, $30 \\div 6 = 5$.', 'Cıvanın üstünü en yakın yazılı sayıdan say. A: $30 - 2 \\cdot 5 = 20$. B: $25 - 3 \\cdot 5 = 10$. D: $0 + 5 \\cdot 5 = 25$. E: $20 - 2 \\cdot 5 = 10$.', 'C: $30 - 3 \\cdot 5 = 15$ °C.'] },
    { code: 'TYT-0591', first: 'A ile B’nin üstünde durduğu yayları yarıçapa kadar izle: O’dan kaçıncı bölmedeler?', steps: ['Her birim 5 eş aralık: biri $0{,}2$ birim.', 'A’nın yayı yarıçapı $3{,}6$’da, B’nin yayı $4{,}8$’de kesiyor.', '$3{,}6$ birim $54$ metre: $1$ birim $54 \\div 3{,}6 = 15$ metre.', 'B: $4{,}8 \\cdot 15 = 72$ metre.'] },
    { code: 'TYT-0570', first: 'İki kural birbirinin aynadaki hâli: birinde toplama, öbüründe çarpma var. Hangisi hangisi, çizgilerin yönünden oku.', steps: ['Toplama kuralı: köşedeki iki sayı paya, ortadaki iki sayı paydaya gider: $\\dfrac{10 + 14}{2 + 4} = 4$.', 'Çarpma kuralı: $\\dfrac{x \\cdot 7}{14 \\cdot 6} = \\dfrac{x}{12}$.', '$\\dfrac{x}{12} = 4$, $x = 48$.'] },
  ],
};
