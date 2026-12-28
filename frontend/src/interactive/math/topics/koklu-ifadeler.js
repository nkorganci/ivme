import { int, pick, quiz, range, rat, shuffle, signed, statements, tex, until } from '../make.js';

const root = (n) => (Number.isInteger(Math.sqrt(n)) ? String(Math.sqrt(n)) : `\\sqrt{${n}}`);
/** k√m, KaTeX. */
const surd = (k, m) => (k === 0 ? '0' : m === 1 ? String(k) : `${k === 1 ? '' : k === -1 ? '-' : k}\\sqrt{${m}}`);
const FREE = [2, 3, 5, 6, 7];
/** a, b > 0 için: [ifade, doğru mu, neden] */
const LAWS = [
  ['\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{a \\cdot b}', true, 'Çarpma kökün içine girer: $\\sqrt{4} \\cdot \\sqrt{9} = 6 = \\sqrt{36}$.'],
  ['\\sqrt{a} + \\sqrt{b} = \\sqrt{a + b}', false, '$\\sqrt{9} + \\sqrt{16} = 7$ ama $\\sqrt{25} = 5$.'],
  ['\\sqrt{a^{2}} = a', true, '$a$ artı olduğu için karesinin kökü kendisidir.'],
  ['\\sqrt{a^{2} + b^{2}} = a + b', false, '$\\sqrt{3^2 + 4^2} = 5$ ama $3 + 4 = 7$.'],
  ['2\\sqrt{a} = \\sqrt{4a}', true, '2 kökün içine karesiyle girer.'],
  ['\\sqrt{a} + \\sqrt{a} = \\sqrt{2a}', false, 'Aynı şeyden iki tane: $2\\sqrt{a} = \\sqrt{4a}$.'],
  ['(\\sqrt{a} + \\sqrt{b})^{2} = a + b', false, 'Açılımda ortada $2\\sqrt{ab}$ de var.'],
  ['(\\sqrt{a} + \\sqrt{b})(\\sqrt{a} - \\sqrt{b}) = a - b', true, 'İki kare farkı: $(\\sqrt{a})^2 - (\\sqrt{b})^2$.'],
  ['\\sqrt{a} - \\sqrt{b} = \\sqrt{a - b}', false, '$\\sqrt{25} - \\sqrt{9} = 2$ ama $\\sqrt{16} = 4$.'],
];

export default {
  id: 'koklu-ifadeler',
  scenes: {
    kare: { title: 'Alanı bilinen karenin kenarı', initial: { A: 10 }, smooth: ['A'] },
    bolme: { title: 'Kareyi eş karelere böl', initial: { N: 12, k: 1 } },
    yol: { title: 'Kestirme ile köşeden dönmek', initial: { a: 9, b: 16 } },
    kes: { title: 'Kes, döndür, dikdörtgen yap', initial: { a: 7, b: 3, t: 0 }, smooth: ['t'] },
    icice: { title: 'Kenarı √m + √n olan kare', initial: { m: 3, n: 1 } },
    sogan: { title: 'Soğanı içten soy', initial: { i: 0, k: 0 } },
    cubuk: { title: 'Aynı çubuktan kaç tane?', initial: { m: 0 } },
    tekkok: { title: 'Tek kök altında topla', initial: { i: 0, m: 0 } },
    ikiz: { title: 'Ters ikiz kökleri siler', initial: { i: 0, m: 0 } },
    ikili: { title: 'Dışı toplam, içi çarpım', initial: { i: 0, x: 1, eksi: false } },
    usbol: { title: 'Kök, üssü böler', initial: { m: 6, n: 2 } },
    esitle: { title: 'Aynı kuvvete çıkar', initial: { m: 'kare', on: false } },
    sikistir: { title: 'İki karenin arası', initial: { N: 30, ters: false } },
    dilim: { title: 'Bilinmeyen tek parça', initial: { N: 150, open: false } },
    izin: { title: 'İki kökün izni', initial: { a: 2, b: 7, x: 4 } },
    uzak: { title: 'Kök uzaklık verir', initial: { x: -3, y: 2, n: 2 } },
    sahte: { title: 'Sahte kökü yakala', initial: { x: 0 } },
    aile: { title: 'Her kök eşini arar', initial: { m: 0 } },
    tamkare: { title: 'İçerisi tam kare olsun', initial: { a: 3, all: false } },
    yuru: { title: 'Alandan kenara, kenardan yola', initial: { m: 0 } },
    makine: { title: 'Makineye sırayla at', initial: { a: 60, m: 'yakin', k: 0 } },
    kat: { title: 'Aradaki fark bir kat', initial: { m: 0 } },
  },
  stops: [
    {
      id: 'alan-kenar', short: 'Kök nedir?', title: 'Kök, alanı bilinen karenin kenarıdır',
      scene: 'kare', setup: { A: 10 },
      wonder: {
        say: 'Kare bir bahçenin alanı 10 metrekare.',
        ask: 'Bir kenarı kaç metre?',
        options: ['5 metre', '3 ile 4 metre arası', '2,5 metre'], answer: 1,
        why: 'Kenar kendisiyle çarpılınca 10 vermeli. $3 \\cdot 3 = 9$ az, $4 \\cdot 4 = 16$ çok. Aradığımız sayı $\\sqrt{10}$, 3’ten biraz büyük.',
      },
      mission: {
        say: 'Alanı kaydır. Kesikli kareler, kenarı tam sayı olan en yakın iki kare.',
        goals: [{ text: 'Kenarı tam **5** olan kareyi kur.', done: (s) => s.A === 25 }, { text: 'Kenarı **6 ile 7 arasında** kalan bir kare kur.', done: (s) => s.A > 36 && s.A < 49 }],
        hints: ['$5 \\cdot 5$ kaç?', '36 ile 49 arasında bir alan seç.'],
        sample: { A: 40 },
      },
      story: [
        { say: 'Alan 9 ise kenar 3: $\\sqrt{9} = 3$.', set: { A: 9 } },
        { say: 'Alan 16 ise kenar 4: $\\sqrt{16} = 4$.', set: { A: 16 } },
        { say: 'Alan 10: kenar ikisinin arasında. $3 < \\sqrt{10} < 4$.', set: { A: 10 } },
        { say: '10, 9’a yakın; kenar da 3’e yakın: yaklaşık 3,16.', set: { A: 10 } },
        { say: 'Kök bir uzunluktur, eksi çıkmaz. Alan da eksi olamaz: gerçek sayılarda $\\sqrt{-4}$ yoktur.', set: { A: 4 } },
      ],
      rule: '- $\\sqrt{A}$: karesi $A$ olan ve **eksi olmayan** sayı.\n- $\\sqrt{A}$ gerçek sayıysa $A \\ge 0$.\n- $\\sqrt{x^2} = |x|$.\n- Yerini bulmak için iki yanındaki tam kareye bak: $36 < 40 < 49$ ise $6 < \\sqrt{40} < 7$.',
      hook: { icon: '🌱', cue: '√10 ne demek?', line: 'Alanı söyle, kenarını vereyim.', means: 'Kök, kare almanın geri dönüşüdür: alandan kenara gider. Tam karelerin arasına koyunca büyüklüğü hemen görülür.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const n = until(rng, () => int(rng, 5, 200), (v) => !Number.isInteger(Math.sqrt(v))); const f = Math.floor(Math.sqrt(n)); const t = (v) => `${v} ile ${v + 1}`;
          return quiz(rng, { stem: `$\\sqrt{${n}}$ sayısı hangi iki ardışık tam sayının arasındadır?`, right: t(f), wrong: [[t(f + 1), `$${f + 1}^2 = ${(f + 1) ** 2}$, ${n} bundan küçük.`], [t(Math.max(1, f - 1)), `$${f}^2 = ${f * f}$, ${n} bundan büyük.`], [t(Math.floor(n / 2)), 'Kök, sayının yarısı değildir.'], [t(f + 2), null], [t(f + 3), null]], first: 'En yakın iki tam kareyi yaz.', solution: [`$${f}^2 = ${f * f} < ${n} < ${(f + 1) ** 2} = ${f + 1}^2$.`, `$${f} < \\sqrt{${n}} < ${f + 1}$.`], lab: n <= 60 ? { scene: 'kare', state: { A: n } } : undefined, data: { n } });
        }
        const [a, b] = until(rng, () => [int(rng, 2, 60), int(rng, 40, 260)], ([p, q]) => q > p && !Number.isInteger(Math.sqrt(p)) && !Number.isInteger(Math.sqrt(q)) && Math.floor(Math.sqrt(q)) - Math.floor(Math.sqrt(p)) >= 3); const lo = Math.floor(Math.sqrt(a)) + 1; const hi = Math.floor(Math.sqrt(b)); const right = hi - lo + 1;
        return quiz(rng, {
          stem: `$\\sqrt{${a}} < x < \\sqrt{${b}}$ koşulunu sağlayan kaç tane $x$ tam sayısı vardır?`, right, valid: (v) => v > 0,
          wrong: [[b - a - 1, 'Kök içlerinin arasını değil, köklerin arasını say.'], [right + 1, `$\\sqrt{${a}}$, ${lo - 1} ile ${lo} arasında; ${lo - 1} dahil değil.`], [right - 1, `İlk tam sayı ${lo}, son tam sayı ${hi}.`], [hi, 'Bu en büyük değer.']],
          first: 'İki kökü tam karelerin arasına yerleştir.', solution: [`$${lo - 1} < \\sqrt{${a}} < ${lo}$ ve $${hi} < \\sqrt{${b}} < ${hi + 1}$.`, `$x$: ${lo}, …, ${hi}. ${right} tane.`], data: { a, b },
        });
      },
    },
    {
      id: 'kok-disi', short: 'Kök dışına', title: '√12, kenarı iki eş parçadan oluşan karedir',
      scene: 'bolme', setup: { N: 12, k: 1 },
      wonder: {
        say: 'Alanı 12 olan bir kareyi 4 eş küçük kareye böldük.',
        ask: 'Büyük karenin kenarı nasıl yazılır?',
        options: ['$2\\sqrt{3}$', '$4\\sqrt{3}$', '$3\\sqrt{2}$'], answer: 0,
        why: 'Her küçük karenin alanı 3, kenarı $\\sqrt{3}$. Büyük kenarda 2 tane küçük kenar var: $\\sqrt{12} = 2\\sqrt{3}$.',
      },
      mission: {
        say: 'Kareyi $k \\times k$ eş parçaya böl. Parça alanı tam sayı çıkmalı.',
        goals: [{ text: '12’yi, parçaları tam sayı alanlı olacak şekilde böl.', done: (s) => s.N === 12 && s.k === 2 }, { text: '72’yi **en çok** parçaya böl; parçada tam kare kalmasın.', done: (s) => s.N === 72 && s.k === 6 }],
        hints: ['4 parça: $12 \\div 4$.', '$72 = 36 \\cdot 2$.'],
        sample: { N: 72, k: 6 },
      },
      story: [
        { say: 'Alan 72, kenar $\\sqrt{72}$.', set: { N: 72, k: 1 } },
        { say: '4 eş parça: her biri 18. Kenar $2\\sqrt{18}$. 18’in içinde hâlâ 9 var.', set: { k: 2 } },
        { say: '9 eş parça: her biri 8. Kenar $3\\sqrt{8}$. 8’in içinde 4 var.', set: { k: 3 } },
        { say: '36 eş parça: her biri 2. Kenar $6\\sqrt{2}$. Artık çıkacak tam kare yok.', set: { k: 6 } },
        { say: 'Harfle: $\\sqrt{k^2 \\cdot m} = k\\sqrt{m}$. Yalnız kök içi aynı olanlar toplanır: $6\\sqrt{2} + \\sqrt{2} = 7\\sqrt{2}$.', set: {} },
      ],
      rule: '1. Kök içini **en büyük tam kare** × kalan diye yaz.\n2. Tam karenin kökü dışarı çıkar: $\\sqrt{48} = \\sqrt{16 \\cdot 3} = 4\\sqrt{3}$.\n3. Kök içleri aynıysa katsayıları topla, değilse toplama.\n\nİçeri girerken karesiyle girer: $3\\sqrt{2} = \\sqrt{18}$.',
      hook: { icon: '🚪', cue: 'Kökün içinden kim çıkabilir?', line: 'Eşini bulan dışarı çıkar.', means: '$\\sqrt{2 \\cdot 2 \\cdot 3}$ içinde iki tane 2 eştir ve dışarı tek 2 olarak çıkar. Eşi olmayan 3 içeride kalır.' },
      check: (rng) => {
        const [m, list] = until(rng, () => { const c = int(rng, 2, 3); return [pick(rng, FREE), range(1, c).map((i) => [i > 1 && rng() < 0.45 ? -1 : 1, int(rng, 1, 7)])]; }, ([q, l]) => l.every(([, k]) => k * k * q <= 300) && l.some(([, k]) => k > 1) && new Set(l.map((x) => x[1])).size === l.length && l.reduce((x, [s, k]) => x + s * k, 0) !== 0); const k = list.reduce((x, [s, v]) => x + s * v, 0); const text = list.map(([s, v], i) => `${i ? (s > 0 ? '+ ' : '- ') : ''}\\sqrt{${v * v * m}}`).join(' '); const inner = list.reduce((x, [s, v]) => x + s * v * v * m, 0);
        return quiz(rng, {
          stem: `$${text}$ işleminin sonucu kaçtır?`, right: `$${surd(k, m)}$`,
          wrong: [[inner > 0 ? `$\\sqrt{${inner}}$` : null, 'Kök içleri toplanmaz; önce dışarı çıkar.'], [`$${surd(list.reduce((x, [, v]) => x + v, 0), m)}$`, list.some(([s]) => s < 0) ? 'Eksi işaretini atladın.' : null], [`$${surd(k, m * 2)}$`, 'Kök içleri aynı kalır, toplanmaz.'], [`$${surd(list.reduce((x, [s, v]) => x + s * v * v, 0) || 1, m)}$`, 'Dışarı karesi değil, kökü çıkar.'], [`$${surd(k + 1, m)}$`, null], [`$${surd(k + 2, m)}$`, null], [`$${surd(k + 3, m)}$`, null]],
          first: 'Her kökü “tam kare × aynı sayı” diye ayır.',
          solution: [...list.filter(([, v]) => v > 1).map(([, v]) => `$\\sqrt{${v * v * m}} = \\sqrt{${v * v} \\cdot ${m}} = ${v}\\sqrt{${m}}$.`), `Katsayılar: $${list.map(([s, v], i) => (i ? signed(s * v) : v)).join(' ')} = ${k}$. Sonuç $${surd(k, m)}$.`], data: { text },
        });
      },
    },
    {
      id: 'toplama', short: '√a + √b', title: 'Köşeden dönmek kestirmeden uzundur',
      scene: 'yol', setup: { a: 9, b: 16 },
      wonder: {
        say: '$\\sqrt{9} + \\sqrt{16}$ işlemi için iki cevap geldi.',
        ask: 'Hangisi doğru?',
        options: ['$\\sqrt{25} = 5$', '$3 + 4 = 7$'], answer: 1,
        why: '$\\sqrt{9}$ ve $\\sqrt{16}$ ayrı uzunluklar: 3 ve 4. Uç uca 7. $\\sqrt{25}$ ise bu iki kenarın karşısındaki kestirmedir: 5.',
      },
      mission: {
        say: 'Mavi kenar $\\sqrt{a}$, kırmızı kenar $\\sqrt{b}$, yeşil kestirme $\\sqrt{a + b}$. Alttaki çubuklar iki yolu karşılaştırıyor.',
        goals: [{ text: 'İki kenarı **eşit** yap ve farka bak.', done: (s) => s.a === s.b && s.a > 0 }, { text: 'İki yolun **eşit** olduğu tek durumu bul.', done: (s) => (s.a === 0) !== (s.b === 0) }],
        hints: ['$a = b$ olsun.', 'Köşe kalmazsa dönecek yer de kalmaz: bir kenarı 0 yap.'],
        sample: { a: 9, b: 0 },
      },
      story: [
        { say: 'Dik üçgenin kenarları 3 ve 4. Karelerinin alanı 9 ve 16.', set: { a: 9, b: 16 } },
        { say: 'Pisagor: kestirmenin karesi $9 + 16 = 25$, kendisi 5.', set: {} },
        { say: 'Köşeden dönersen $3 + 4 = 7$. $\\sqrt{9 + 16} \\ne \\sqrt{9} + \\sqrt{16}$.', set: {} },
        { say: 'Eşit kenarlarda: $\\sqrt{9} + \\sqrt{9} = 2\\sqrt{9} = 6$, $\\sqrt{18} \\approx 4{,}24$.', set: { a: 9, b: 9 } },
        { say: 'Çarpmada durum farklı: $\\sqrt{9} \\cdot \\sqrt{16} = 12 = \\sqrt{144}$. Çarpma ve bölme köke girer, toplama girmez.', set: { a: 9, b: 16 } },
      ],
      rule: '- $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{a \\cdot b}$ ✓\n- $\\dfrac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\dfrac{a}{b}}$ ✓\n- $\\sqrt{a} + \\sqrt{b} = \\sqrt{a + b}$ ✗\n- $\\sqrt{a} - \\sqrt{b} = \\sqrt{a - b}$ ✗',
      hook: { icon: '📐', cue: '√a + √b neden √(a+b) değil?', line: 'Köşeden dönen, çimenden geçenden çok yürür.', means: '$\\sqrt{a}$ ve $\\sqrt{b}$ dik iki kenar, $\\sqrt{a+b}$ aradaki kestirmedir. İki kenarın toplamı kestirmeden uzundur.' },
      check: (rng) => {
        const list = until(rng, () => shuffle(rng, LAWS).slice(0, 3), (l) => l.some((x) => x[1]) && l.some((x) => !x[1]));
        return statements(rng, { stem: '$a$ ve $b$ pozitif gerçek sayılar ve $a > b$ olduğuna göre', items: list.map(([t, ok, why]) => [`$${t}$`, ok, why]), first: '$a = 16$, $b = 9$ gibi tam kareler dene.', data: { claims: list.map((l) => l[0]) } });
      },
    },
    {
      id: 'eslenik', short: 'Eşlenik', title: 'Eşlenikle çarpınca kökler kaybolur',
      scene: 'kes', setup: { a: 7, b: 3, t: 0 },
      wonder: {
        say: '$(\\sqrt{7} - \\sqrt{3}) \\cdot (\\sqrt{7} + \\sqrt{3})$ çarpımında dört kök var.',
        ask: 'Sonuç ne tür bir sayı?',
        options: ['Köklü, uzun bir sayı', 'Tam sayı: 4'], answer: 1,
        why: 'Alanı 7 olan kareden alanı 3 olan kareyi kes. Kalan 4, bir dikdörtgene dönüşür; kenarları tam bu iki parantezdir.',
      },
      mission: {
        say: 'Büyük karenin alanı $a$, köşeden kesilen karenin alanı $b$. Turuncu parçayı döndür.',
        goals: [{ text: 'Kalanı bir **dikdörtgene** çevir.', done: (s) => s.t === 1 }, { text: 'Dikdörtgen kuruluyken çarpım **1** çıksın.', done: (s) => s.t === 1 && s.a - s.b === 1 }],
        hints: ['“Döndür” düğmesine bas.', '$a - b = 1$ olmalı.'],
        sample: { a: 5, b: 4, t: 1 },
      },
      story: [
        { say: 'Alanı 7 olan kare. Kenarı $\\sqrt{7}$. Köşesinden alanı 3 olan kare kesildi.', set: { a: 7, b: 3, t: 0 } },
        { say: 'Kalan alan $7 - 3 = 4$.', set: {} },
        { say: 'Turuncu parçayı döndürüp yana koy: dikdörtgen oldu.', set: { t: 1 } },
        { say: 'Uzun kenar $\\sqrt{7} + \\sqrt{3}$, kısa kenar $\\sqrt{7} - \\sqrt{3}$. Çarpımları alan: 4.', set: {} },
        { say: 'Paydayı kökten böyle kurtarırız: $\\dfrac{4}{\\sqrt{7} - \\sqrt{3}} = \\dfrac{4(\\sqrt{7} + \\sqrt{3})}{7 - 3} = \\sqrt{7} + \\sqrt{3}$.', set: {} },
      ],
      rule: '$(\\sqrt{a} - \\sqrt{b})(\\sqrt{a} + \\sqrt{b}) = a - b$\n\nPaydada iki köklü terim varsa pay ve paydayı **eşleniğiyle** çarp: aynı terimler, ortadaki işaret ters.',
      hook: { icon: '🤝', cue: 'Paydadaki √7 − √3 nasıl temizlenir?', line: 'Zıt işaretli ikizini çağır.', means: 'Aynı iki kökün toplamı ile farkı çarpılınca ortadaki köklü terimler birbirini götürür; yalnız iki alanın farkı kalır.' },
      check: (rng) => {
        const kind = pick(rng, ['payda', 'payda', 'topla']);
        if (kind === 'topla') {
          const d = pick(rng, [1, 2]); const a = until(rng, () => int(rng, 5, 30), (v) => ![v, v - d].some((w) => Number.isInteger(Math.sqrt(w)))); const b = a - d; const right = `$${surd(2 / d, a)}$`;
          return quiz(rng, {
            stem: `$\\dfrac{1}{\\sqrt{${a}} - \\sqrt{${b}}} + \\dfrac{1}{\\sqrt{${a}} + \\sqrt{${b}}}$ işleminin sonucu kaçtır?`, right,
            wrong: [[`$${surd(2 / d, b)}$`, 'Payda eşitlenince $\\sqrt{b}$ terimleri götürür, $\\sqrt{a}$ kalır.'], [`$${2 / d === 1 ? 1 : 2}$`, 'Payda birleşince kök payda kalır.'], [`$${surd(4 / d, a)}$`, null], [`$${surd(2 / d, 2 * a)}$`, 'Kök içleri toplanmaz.'], [`$${surd(3, a)}$`, null]],
            first: 'Paydaları eşleniğiyle eşitle.', solution: [`Ortak payda $${a} - ${b} = ${d}$.`, `Pay: $\\sqrt{${a}} + \\sqrt{${b}} + \\sqrt{${a}} - \\sqrt{${b}} = 2\\sqrt{${a}}$.`, `Sonuç ${right}.`], data: { terms: [[1, a, b, -1], [1, a, b, 1]] },
          });
        }
        const [a, b, c, s] = until(rng, () => [int(rng, 3, 15), int(rng, 2, 12), int(rng, 1, 4), pick(rng, [1, -1])], ([p, q]) => p > q && ![p, q].some((w) => Number.isInteger(Math.sqrt(w)))); const op = (v) => (v > 0 ? '+' : '-'); const f = (k, sign, x = a, y = b) => `$${k === 1 ? '' : `${k}(`}\\sqrt{${x}} ${op(sign)} \\sqrt{${y}}${k === 1 ? '' : ')'}$`; const k = c * (a - b);
        return quiz(rng, {
          stem: `$\\dfrac{${k}}{\\sqrt{${a}} ${op(s)} \\sqrt{${b}}}$ sayısı hangisine eşittir?`, right: f(c, -s),
          wrong: [[f(c, s), 'Eşlenikte ortadaki işaret ters olur.'], [f(k, -s), `Paydaya $${a} - ${b} = ${a - b}$ geldi; bölmeyi unuttun.`], [f(c + 1, -s), null], [`$${surd(c, a - b)}$`, '$\\sqrt{a} - \\sqrt{b}$, $\\sqrt{a - b}$ değildir.'], [f(c + 2, s), null]],
          first: 'Pay ve paydayı paydanın eşleniğiyle çarp.',
          solution: [`Eşlenik: $\\sqrt{${a}} ${op(-s)} \\sqrt{${b}}$.`, `Payda: $${a} - ${b} = ${a - b}$.`, `$${k} \\div ${a - b} = ${c}$. Sonuç ${f(c, -s)}.`], lab: a <= 10 ? { scene: 'kes', state: { a, b, t: 1 } } : undefined, data: { terms: [[k, a, b, s]] },
        });
      },
    },
    {
      id: 'ic-ice', short: 'İç içe kök', title: '√(7 + 2√10): hangi iki kökün karesi?',
      scene: 'icice', setup: { m: 3, n: 1 },
      wonder: {
        say: '$\\sqrt{7 + 2\\sqrt{10}}$ karmaşık görünüyor.',
        ask: 'Aslında hangisine eşit olabilir?',
        options: ['$\\sqrt{7} + \\sqrt{10}$', '$\\sqrt{5} + \\sqrt{2}$', '$\\sqrt{17}$'], answer: 1,
        why: '$(\\sqrt{5} + \\sqrt{2})^2 = 5 + 2 + 2\\sqrt{10} = 7 + 2\\sqrt{10}$. Toplamı 7, çarpımı 10 olan iki sayı arıyoruz.',
      },
      mission: {
        say: 'Kenarı $\\sqrt{m} + \\sqrt{n}$ olan kare dört parçadan oluşur. $m$ ve $n$’yi değiştir.',
        goals: [{ text: 'Alanı $7 + 2\\sqrt{10}$ yap.', done: (s) => s.m + s.n === 7 && s.m * s.n === 10 }, { text: 'Alanı $8 + 2\\sqrt{15}$ yap.', done: (s) => s.m + s.n === 8 && s.m * s.n === 15 }],
        hints: ['Toplamı 7, çarpımı 10.', 'Toplamı 8, çarpımı 15.'],
        sample: { m: 5, n: 3 },
      },
      story: [
        { say: 'Kenar $\\sqrt{5} + \\sqrt{2}$. Köşelerdeki kareler 5 ve 2.', set: { m: 5, n: 2 } },
        { say: 'İki dikdörtgenin her biri $\\sqrt{5} \\cdot \\sqrt{2} = \\sqrt{10}$.', set: {} },
        { say: 'Toplam alan: $5 + 2 + 2\\sqrt{10} = 7 + 2\\sqrt{10}$.', set: {} },
        { say: 'Alanın kökü kenardır: $\\sqrt{7 + 2\\sqrt{10}} = \\sqrt{5} + \\sqrt{2}$.', set: {} },
        { say: 'Tersten çöz: **toplamı** dıştaki, **çarpımı** içteki sayı. $\\sqrt{8 + 2\\sqrt{15}}$ için 5 ve 3.', set: { m: 5, n: 3 } },
      ],
      rule: '$\\sqrt{(m + n) + 2\\sqrt{m \\cdot n}} = \\sqrt{m} + \\sqrt{n}$\n\n$\\sqrt{(m + n) - 2\\sqrt{m \\cdot n}} = \\sqrt{m} - \\sqrt{n}$, $m > n$\n\nİçteki kökün önünde **2** yoksa önce 2 yap: $\\sqrt{40} = 2\\sqrt{10}$.',
      hook: { icon: '🧩', cue: '√(7 + 2√10) nasıl açılır?', line: 'Dışı toplam, içi çarpım.', means: 'İki sayının kökleri toplamının karesinde önce sayıların toplamı, sonra çarpımlarının iki kat kökü çıkar.' },
      check: (rng) => {
        const [m, n, s, two] = until(rng, () => [int(rng, 2, 13), int(rng, 1, 11), pick(rng, [1, -1]), rng() < 0.65], ([p, q]) => p > q && !Number.isInteger(Math.sqrt(p * q)) && p + q <= 20); const op = (v) => (v > 0 ? '+' : '-'); const f = (p, q, sign) => `$${root(p)} ${op(sign)} ${root(q)}$`; const inner = two ? `2\\sqrt{${m * n}}` : `\\sqrt{${4 * m * n}}`;
        return quiz(rng, {
          stem: `$\\sqrt{${m + n} ${op(s)} ${inner}}$ sayısı hangisine eşittir?`, right: f(m, n, s),
          wrong: [[f(m, n, -s), 'Ortadaki işaret aynı kalır.'], [f(m + n, m * n, s), 'Toplamı ve çarpımı bu sayılar olan iki sayı aranıyor.'], [f(m + 1, n + 1, s), null], [n > 1 ? f(m + 1, n - 1, s) : f(m + 2, n, s), `Toplamı ${m + n} olabilir ama çarpımı ${m * n} değil.`], [f(m + 2, n + 1, s), null]],
          first: two ? `Toplamı ${m + n}, çarpımı ${m * n} olan iki sayı bul.` : `Önce $\\sqrt{${4 * m * n}} = 2\\sqrt{${m * n}}$ yaz.`,
          solution: [...(two ? [] : [`$\\sqrt{${4 * m * n}} = 2\\sqrt{${m * n}}$.`]), `Toplamı ${m + n}, çarpımı ${m * n}: ${m} ve ${n}.`, `Sonuç ${f(m, n, s)}.`], lab: m <= 6 && s > 0 ? { scene: 'icice', state: { m, n } } : undefined, data: { S: m + n, P: 4 * m * n, s },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'kok-sirala', title: 'Köklü sayıları sırala', exam: 'TYT',
      see: '$3\\sqrt{2}$, $2\\sqrt{5}$, $\\sqrt{17}$: katsayılı kökler karşılaştırılıyor.',
      move: 'Katsayıları karesiyle kökün içine al, içleri karşılaştır.',
      trap: 'Katsayı içeri kendisi olarak değil, karesi olarak girer.',
      make: (rng) => {
        const list = until(rng, () => range(1, 3).map(() => [int(rng, 1, 6), pick(rng, [2, 3, 5, 6, 7, 10, 11, 13])]), (l) => new Set(l.map(([k, m]) => k * k * m)).size === 3 && new Set(l.map((x) => x[1])).size === 3 && Math.max(...l.map(([k, m]) => k * k * m)) - Math.min(...l.map(([k, m]) => k * k * m)) < 45); const names = ['a', 'b', 'c']; const by = (f) => [0, 1, 2].sort((i, j) => f(i) - f(j) || i - j).map((i) => names[i]).join(' < '); const right = by((i) => list[i][0] ** 2 * list[i][1]); const all = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((o) => o.map((i) => names[i]).join(' < '));
        return quiz(rng, {
          stem: `$${list.map(([k, m], i) => `${names[i]} = ${surd(k, m)}`).join(', \\; ')}$ sayılarının sıralanışı hangisidir?`, right: `$${right}$`,
          wrong: [[`$${by((i) => list[i][0] * list[i][1])}$`, 'Katsayı içeri karesiyle girer.'], [`$${by((i) => list[i][1])}$`, 'Yalnız kök içlerine baktın.'], ...shuffle(rng, all).map((o) => [`$${o}$`, null])],
          solution: [list.map(([k, m], i) => `$${names[i]} = \\sqrt{${k * k * m}}$`).join(', ') + '.', `Kök içlerine göre: $${right}$.`], data: { list },
        });
      },
    },
    {
      id: 'sahte-kok', title: 'Kare aldın, sağlamasını yap', exam: 'AYT',
      see: '$\\sqrt{x + 7} = x - 5$: kökün karşısında $x$’li ifade var.',
      move: 'İki tarafın karesini al, çöz, kökleri ilk denklemde dene.',
      trap: 'Karekök eksi olamaz: sağ tarafı eksi yapan kök sahtedir.',
      make: (rng) => {
        const [b, s] = until(rng, () => [int(rng, -5, 8), int(rng, 2, 7)], ([p, q]) => p !== 0 && q * q - p - q !== 0); const r = b + s; const a = s * s - r; const fake = b + 1 - s;
        return quiz(rng, {
          stem: `$\\sqrt{x ${signed(a)}} = x ${signed(-b)}$ denkleminin gerçek köklerinin toplamı kaçtır?`, right: r,
          wrong: [[r + fake, `$x = ${fake}$ için sağ taraf $${fake - b}$ olur; karekök eksi olamaz.`], [fake, 'Bu sahte kök: sağ taraf eksi çıkıyor.'], [-r, null], [s, 'Bu kökün değeri; sorulan $x$.']],
          solution: [`Kare al: $x ${signed(a)} = (x ${signed(-b)})^2$.`, `Kökler $${r}$ ve $${fake}$.`, `$x = ${fake}$ için sağ taraf $${fake - b}$: sahte. Kalan $${r}$.`], data: { a, b },
        });
      },
    },
    {
      id: 'tanim-araligi', title: 'Hangi x için tanımlı?', exam: 'TYT',
      see: '$\\sqrt{x - 2} + \\sqrt{9 - x}$ “bir gerçek sayı olduğuna göre”.',
      move: 'Her kökün içini $\\ge 0$ yaz, aralıkları kesiştir.',
      trap: 'Paydadaki kök 0 olamaz: orada $>$ kullan.',
      make: (rng) => {
        const [a, b, frac] = [int(rng, -8, 4), int(rng, 5, 14), rng() < 0.5]; const m = pick(rng, [1, 1, 2]); const text = frac ? `\\dfrac{\\sqrt{x ${signed(-a)}}}{\\sqrt{${m * b} - ${m === 1 ? '' : m}x}}` : `\\sqrt{x ${signed(-a)}} + \\sqrt{${m * b} - ${m === 1 ? '' : m}x}`; if (a === 0) return quiz(rng, { stem: `$\\sqrt{x} + \\sqrt{${b} - x}$ ifadesi bir gerçek sayı olduğuna göre $x$ kaç farklı tam sayı değeri alır?`, right: b + 1, valid: (v) => v > 0, wrong: [[b, 'Uçların ikisi de dahil.'], [b - 1, 'Uçların ikisi de dahil.'], [b + 2, null]], solution: [`$0 \\le x \\le ${b}$.`, `${b + 1} tam sayı.`], data: { a: 0, b, m: 1, frac: false } }); const right = b - a + (frac ? 0 : 1);
        return quiz(rng, {
          stem: `$${text}$ ifadesi bir gerçek sayı olduğuna göre $x$ kaç farklı tam sayı değeri alır?`, right, valid: (v) => v > 0,
          wrong: [[right + (frac ? 1 : -1), frac ? `$x = ${b}$ paydayı 0 yapar.` : 'Uçların ikisi de dahil.'], [right + 2, null], [b, 'Alt sınır 0 değil.'], [right - 2, null]],
          solution: [`$x ${signed(-a)} \\ge 0$: $x \\ge ${a}$.`, `$${m * b} - ${m === 1 ? '' : m}x ${frac ? '>' : '\\ge'} 0$: $x ${frac ? '<' : '\\le'} ${b}$.`, `$${b} ${signed(-a)}${frac ? '' : ' + 1'} = ${right}$ tam sayı.`], data: { a, b, m, frac },
        });
      },
    },
    {
      id: 'kesirli-us', title: 'Kökü kesirli üs yap', exam: 'AYT',
      see: '$\\sqrt{2\\sqrt{2}}$ ya da $\\sqrt[3]{x^2 \\sqrt{x}}$: kök içinde kök.',
      move: 'İçten dışa kesirli üs yaz: $\\sqrt[n]{a^m} = a^{m/n}$.',
      trap: 'Dıştaki kök derecesi, içerideki **bütün** üssü böler.',
      make: (rng) => {
        const [p, r, a, s, b] = until(rng, () => [pick(rng, [2, 3, 5]), int(rng, 2, 4), int(rng, 1, 3), int(rng, 2, 4), int(rng, 1, 3)], ([, x, u, y, v]) => v < y && (u * y + v) % (x * y) !== 0); const deg = (n, body) => `\\sqrt${n === 2 ? '' : `[${n}]`}{${body}}`; const pw = (n) => (n === 1 ? p : `${p}^{${n}}`); const right = rat(a * s + b, r * s);
        return quiz(rng, {
          stem: `$${deg(r, `${pw(a)} \\cdot ${deg(s, pw(b))}`)} = ${p}^{x}$ olduğuna göre $x$ kaçtır?`, right,
          wrong: [[rat(a + b, r * s), 'Üsleri toplamadan önce payda eşitle.'], [rat(a * s + b, s), `Dıştaki kökü (${r}. derece) unuttun.`], [rat(a * r * s + b, r * s), 'Dıştaki kök yalnız içteki köke değil, çarpanın tamamına uygulanır.'], [rat(a + b, r + s), 'Kök dereceleri toplanmaz.'], [rat(a * s + b + 1, r * s), null]],
          solution: [`İçteki kök: $${p}^{${tex(rat(b, s)).replace('dfrac', 'frac')}}$.`, `Çarpınca üs $${a} + ${tex(rat(b, s))} = ${tex(rat(a * s + b, s))}$.`, `Dıştaki kök ${r}’${{ 2: 'ye', 3: 'e', 4: 'e' }[r]} böler: $${tex(right)}$.`], data: { p, r, a, s, b },
        });
      },
    },
    {
      id: 'teleskop', title: 'Zincirleme eşlenik', exam: 'TYT',
      see: '$\\dfrac{1}{\\sqrt{2} + 1} + \\dfrac{1}{\\sqrt{3} + \\sqrt{2}} + \\dots$: ardışık köklü paydalar.',
      move: 'Her kesri eşleniğiyle çarp: payda 1 olur, ara terimler götürür.',
      trap: 'Geriye son kök eksi ilk kök kalır; terim sayısı kalmaz.',
      make: (rng) => {
        const [p, q] = until(rng, () => [int(rng, 1, 4), int(rng, 3, 11)], ([u, v]) => v - u >= 2); const t = (k) => `\\dfrac{1}{${root(k + 1)} + ${root(k)}}`; const a = p * p; const b = q * q;
        return quiz(rng, {
          stem: `$${t(a)} + ${t(a + 1)} + \\dots + ${t(b - 1)}$ toplamı kaçtır?`, right: q - p, valid: (v) => v > 0,
          wrong: [[b - a, 'Bu terim sayısı; ara terimler götürünce kökler kalır.'], [q, `İlk terimden $-${p}$ de kalır.`], [q + p, 'Kökler çıkarılır, toplanmaz.'], [q - p + 1, null]],
          solution: ['Her kesir eşlenikle: $\\dfrac{1}{\\sqrt{k + 1} + \\sqrt{k}} = \\sqrt{k + 1} - \\sqrt{k}$.', `Ara terimler götürür: $\\sqrt{${b}} - \\sqrt{${a}} = ${q} - ${p} = ${q - p}$.`], data: { a, b },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0631', stop: 'alan-kenar', first: 'Köklerin karelerine bak: $1{,}5^2 = 2{,}25$ ile $2^2 = 4$ arası.', steps: ['Süs 1,5 m ile 2 m arasında.', 'Kareleri: $2{,}25$ ile 4 arasında.', 'Yalnız 3 uyar: $\\sqrt{3} \\approx 1{,}73$.'] },
    { code: 'TYT-0647', stop: 'alan-kenar', first: 'İçteki kökler tam sayı çıkıyor; önce onları hesapla.', steps: ['İçerideki kökler 2, 3, 4, 6, 7; toplam 22.', 'Biri silinince tam kare kalmalı. 22’den çıkar: 20, 19, 18, 16, 15. Tam kare olan 16.', 'Çıkan 6, $\\sqrt{36}$’dan geliyor: 36 yerine 0 yazılır, sonuç 4.'] },
    { code: 'TYT-0641', stop: 'kok-disi', first: 'Karenin alanı kenarın karesi: $A^2 \\cdot B$.' },
    { code: 'TYT-0643', stop: 'kok-disi', first: 'En büyük tam kare çarpanı dışarı al, sonra böl.' },
    { code: 'TYT-0645', stop: 'toplama', first: '$\\sqrt{b}$ parantezine al: kaç tane var?', steps: ['1. ile 2. işlemin farkı $2\\sqrt{b} = 12$, $\\sqrt{b} = 6$, $b = 36$.', '3. işlem: $2 \\cdot 36 = 72$. 4. işlem: 2.', '$72 : 2 = 36$ kat.'] },
    { code: 'TYT-0633', stop: 'toplama', first: 'Boyalı kare oranını yaz, sonra karekökünü al.' },
    { code: 'TYT-0637', stop: 'eslenik', first: 'Doğru işlem iki kare farkı; yanlış bölmeyi eşlenikle temizle.' },
    { code: 'TYT-0635', first: 'Karesiz kısmı aynı olan kökleri eşle.', steps: ['Sadeleştir: $\\sqrt{8} = 2\\sqrt{2}$, $\\sqrt{18} = 3\\sqrt{2}$, $\\sqrt{12} = 2\\sqrt{3}$, $\\sqrt{27} = 3\\sqrt{3}$, $\\sqrt{20} = 2\\sqrt{5}$.', 'Aynı köklüler eşleşir: $\\sqrt{5} \\cdot \\sqrt{20} = 10$, $\\sqrt{8} \\cdot \\sqrt{18} = 12$, $\\sqrt{12} \\cdot \\sqrt{27} = 18$.', 'Toplam 40.'] },
    { code: 'TYT-0639', first: 'İki tarafın karesini al: $A^2 B = C^2 D$.', steps: ['Kare al: $A^2 B = C^2 D$. Kök içleri aynı köke inmeli.', '$\\sqrt{8} = 2\\sqrt{2}$: $3\\sqrt{8} = 6\\sqrt{2}$.', 'Kullanılan 2, 3, 6, 8; yer almayan 4.'] },
    { code: 'AYT_Sayisal-0039', first: 'İlk eşitlikte yalnız $x$ var. İki yanın karesini al, tek başına kalan $x$’ler gider.', steps: ['$x + 2\\sqrt{x} + 1 = x + 7$, $\\sqrt{x} = 3$, $x = 9$.', 'İkinci eşitlik: $2\\sqrt{y} - 6 = \\sqrt{y + 36}$. $\\sqrt{y} = t$ yaz ve kareyi al: $4t^2 - 24t + 36 = t^2 + 36$.', '$3t^2 = 24t$: $t = 8$. ($t = 0$ olsa sol taraf $-6$ kalır, kök eksi olamaz.)', '$y = 64$ ve $x + y = 73$.'] },
  ],
};
