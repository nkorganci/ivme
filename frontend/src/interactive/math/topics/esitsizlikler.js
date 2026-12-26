import { coef, gcd, int, pick, quiz, range, shuffle, signed, statements, until } from '../make.js';

/** Üç durum: ikisi eksi, zıt işaretli, ikisi artı. */
const CASES = { eksi: '$a < b < 0$', zit: '$a < 0 < b$', arti: '$0 < a < b$' };
const T3 = { eksi: 0, zit: 1, arti: 2 };
/** [ifade, durumlara göre doğruluk, neden] */
const CLAIMS = [
  ['a + 3 < b + 3', [1, 1, 1], ['İki tarafa aynı sayı eklenince sıra değişmez.', 0, 0]],
  ['-2a < -2b', [0, 0, 0], ['Eksi sayıyla çarpınca yön değişir: $-2a > -2b$.', 0, 0]],
  ['5a < 5b', [1, 1, 1], ['Artı sayıyla çarpmak yönü değiştirmez.', 0, 0]],
  ['a^{2} < b^{2}', [0, 0, 1], ['Eksi tarafta sıfıra uzak olan daha küçüktür ama karesi büyüktür: $-3 < -2$, $9 > 4$.', 'Uzaklığa bağlı: $-3 < 2$ ama $9 > 4$.', 'Artı sayılarda büyük olanın karesi de büyüktür.']],
  ['\\dfrac{1}{a} < \\dfrac{1}{b}', [0, 1, 0], ['Aynı işaretlilerde ters çevirince sıra döner: $-2 < -1$, $-\\frac{1}{2} > -1$.', 'Sol taraf eksi, sağ taraf artı.', 'Aynı işaretlilerde ters çevirince sıra döner: $2 < 4$, $\\frac{1}{2} > \\frac{1}{4}$.']],
  ['a \\cdot b > 0', [1, 0, 1], ['Eksi çarpı eksi artıdır.', 'Zıt işaretlilerin çarpımı eksidir.', 'İki artının çarpımı artıdır.']],
  ['a^{3} < b^{3}', [1, 1, 1], ['Tek kuvvet sırayı korur.', 0, 0]],
  ['a^{2} > a \\cdot b', [1, 1, 0], ['$a < b$’nin iki tarafı eksi olan $a$ ile çarpıldı: yön döndü.', '$a^2$ artı, $a \\cdot b$ eksi.', '$a$ artı: $a^2 < a \\cdot b$ olur.']],
  ['a - b < 0', [1, 1, 1], ['$a < b$’nin iki tarafından $b$ çıkarıldı.', 0, 0]],
];
const whyOf = (claim, k) => claim[2][k] || claim[2][0];
const POWERS = [['x', (x) => x], ['x^{2}', (x) => x * x], ['x^{3}', (x) => x ** 3], ['\\dfrac{1}{x}', (x) => 1 / x]];
const ZONES = [['$0 < x < 1$', 0.5], ['$-1 < x < 0$', -0.5], ['$x > 1$', 2], ['$x < -1$', -2]];
const line = (list) => `$${list.join(' < ')}$`;
const corners = (s) => [[s.a, s.c], [s.a, s.d], [s.b, s.c], [s.b, s.d]].map(([x, y]) => x * y);

export default {
  id: 'esitsizlikler',
  scenes: {
    ayna: { title: 'Çarpan aynası', initial: { a: 2, b: 5, k: 1 }, smooth: ['k'] },
    cozum: { title: 'Hangi x sağlıyor?', initial: { m: -2, n: 4, r: 10, x: 3, seen: {}, show: 0 } },
    kose: { title: 'İki aralığın dikdörtgeni', initial: { a: -3, b: 4, c: -2, d: 5, op: 'carp', px: 1, py: 1 } },
    kuvvet: { title: 'x, x², x³ ve 1/x yarışı', initial: { x: 1.5 }, smooth: ['x'] },
  },
  stops: [
    {
      id: 'yon', short: 'Yön değişimi', title: 'Eksiyle çarpmak sayı doğrusunu aynada çevirir',
      scene: 'ayna', setup: { a: 2, b: 5, k: 1 },
      wonder: {
        say: '$2 < 5$ doğru. İki tarafı da $-1$ ile çarpıyoruz.',
        ask: '$-2$ ile $-5$ için hangisi doğru?',
        options: ['$-2 < -5$', '$-2 > -5$'], answer: 1,
        why: '$-1$ ile çarpmak her sayıyı sıfırın öbür yanına geçirir. Sağda uzakta olan 5, solda uzakta kalır: sıra döner.',
      },
      mission: {
        say: 'Üst doğruda $a$ ve $b$. Alt doğruda ikisinin $k$ katı. Çarpanı kaydır.',
        goals: [{ text: 'Çarpanı eksi yap: oklar neden kesişti?', done: (s) => s.k <= -1 }, { text: 'İki noktayı tam üst üste getir.', done: (s) => s.k === 0 }],
        hints: ['Çarpanı $-1$’e götür.', 'Hangi sayıyla çarpınca her şey aynı olur?'],
        sample: { k: 0 },
      },
      story: [
        { say: '$2 < 5$. $k = 1$: hiçbir şey değişmedi.', set: { a: 2, b: 5, k: 1 } },
        { say: '$k = 2$: ikisi de uzaklaştı, sıra aynı. $4 < 10$.', set: { k: 2 } },
        { say: '$k = 0$: ikisi de 0. Bilgi kayboldu; bu yüzden eşitsizlik 0 ile çarpılmaz.', set: { k: 0 } },
        { say: '$k = -1$: sayılar sıfırın öbür yanına geçti, oklar kesişti. $-2 > -5$.', set: { k: -1 } },
        { say: 'Harfle: $a < b$ ve $k < 0$ ise $k a > k b$. Bölmede de aynı.', set: { k: -2 } },
      ],
      rule: '- Eklemek, çıkarmak: yön aynı.\n- **Artı** sayıyla çarpmak, bölmek: yön aynı.\n- **Eksi** sayıyla çarpmak, bölmek: yön **döner**.\n- Harfle çarpıyorsan önce işaretini sor.',
      hook: { icon: '🪞', cue: 'Eşitsizlikte yön ne zaman değişir?', line: 'Eksi bir aynadır: sağdaki solda görünür.', means: 'Eksi çarpan her sayıyı sıfıra göre yansıtır. Sağda uzak olan solda uzak olur, sıra ters döner.' },
      check: (rng) => {
        const zone = pick(rng, Object.keys(CASES)); const k = T3[zone];
        const list = until(rng, () => shuffle(rng, CLAIMS).slice(0, 3), (l) => l.some((c) => c[1][k]) && l.some((c) => !c[1][k]));
        return statements(rng, { stem: `${CASES[zone]} olduğuna göre`, items: list.map((c) => [`$${c[0]}$`, !!c[1][k], whyOf(c, k)]), first: 'Her ifade için iki sayı dene, sonra nedenini bul.', data: { zone, claims: list.map((c) => c[0]) } });
      },
    },
    {
      id: 'sinir', short: 'Çözüm aralığı', title: 'Önce sınırı bul, sonra doğru tarafı boya',
      scene: 'cozum', setup: { m: -2, n: 4, r: 10, x: 3 },
      wonder: {
        say: '$-2x + 4 < 10$ eşitsizliğini iki öğrenci çözdü. Biri $x < -3$, öbürü $x > -3$ buldu.',
        ask: 'Hangisi doğru, en hızlı nasıl anlarsın?',
        options: ['İkisini de baştan çözerim', '$x = 0$ koyup bakarım'], answer: 1,
        why: '$x = 0$: $4 < 10$ doğru. 0, $x > -3$ tarafında. Tek deneme doğru tarafı gösterir.',
      },
      mission: {
        say: 'Turuncu tutamağı sürükle. Denediğin sayılar sağlıyorsa yeşil, sağlamıyorsa kırmızı iz bırakır.',
        goals: [{ text: '**Sağlamayan** bir $x$ bul.', done: (s) => s.m === -2 && s.n === 4 && s.r === 10 && !(s.m * s.x + s.n < s.r) }, { text: 'İki tarafı **eşit** yapan sınırı bul.', done: (s) => s.m * s.x + s.n === s.r }],
        hints: ['Sola git: $x$ küçüldükçe $-2x$ büyür.', '$-2x + 4 = 10$ ise $-2x = 6$.'],
        sample: { x: -3, seen: { 0: true, '-3': false } },
      },
      story: [
        { say: 'Sınır: $-2x + 4 = 10$ ise $x = -3$.', set: { m: -2, n: 4, r: 10, x: -3, show: 0 } },
        { say: 'Sınırın sağından bir sayı dene: $x = 0$ için $4 < 10$ doğru.', set: { x: 0 } },
        { say: 'Sağ taraf çözüm. $x = -3$’te eşitlik var, $<$ olduğu için sınır dahil değil: içi boş halka.', set: { show: 1 } },
        { say: 'İşlemle: $-2x < 6$. İki tarafı $-2$’ye böl, yön döner: $x > -3$.', set: {} },
        { say: '$\\le$ olsaydı sınır da sağlardı: dolu halka, kapalı aralık.', set: {} },
      ],
      rule: '1. Eşitlik gibi çöz, sınırı bul.\n2. Eksiyle böldüysen yönü çevir.\n3. Bir sayı deneyip tarafı doğrula.\n\n$<, >$: sınır dahil değil (açık). $\\le, \\ge$: dahil (kapalı).\nTam sayı sayarken uçlara ayrı bak.',
      hook: { icon: '🎯', cue: 'Eşitsizliğin çözüm tarafı nasıl denetlenir?', line: 'Çizgiyi çek, sıfırı dene.', means: 'Sınır doğruyu iki tarafa ayırır; bir tarafın hepsi sağlar. Tek sayı denemek hangi taraf olduğunu söyler, en kolayı 0’dır.' },
      check: (rng) => {
        const [m, n, lo, hi, l0, h0] = until(rng, () => [int(rng, 2, 5) * pick(rng, [1, -1]), int(rng, -8, 8), int(rng, -25, 5), int(rng, 5, 30), rng() < 0.5, rng() < 0.5], ([a, b, p, q]) => { const c = range(-60, 60).filter((x) => a * x + b > p && a * x + b < q).length; return b !== 0 && c >= 3 && c <= 14; });
        const hit = range(-60, 60).filter((x) => { const v = m * x + n; return (l0 ? v >= lo : v > lo) && (h0 ? v <= hi : v < hi); }); const kind = pick(rng, ['kac', 'toplam', 'buyuk']); const right = kind === 'kac' ? hit.length : kind === 'toplam' ? hit.reduce((x, y) => x + y, 0) : hit.at(-1);
        return quiz(rng, {
          stem: `$${lo} ${l0 ? '\\le' : '<'} ${coef(m, 'x')} ${signed(n)} ${h0 ? '\\le' : '<'} ${hi}$ eşitsizliğini sağlayan ${kind === 'kac' ? 'kaç tane $x$ tam sayısı vardır?' : kind === 'toplam' ? '$x$ tam sayılarının toplamı kaçtır?' : 'en **büyük** $x$ tam sayısı kaçtır?'}`, right,
          wrong: [[kind === 'kac' ? hit.length + 1 : kind === 'toplam' ? hit.length : hit[0], kind === 'kac' ? 'Uçlardan birini fazla saydın.' : kind === 'toplam' ? 'Bu, kaç tane olduğu.' : 'Bu en küçüğü. Eksiyle bölünce yön döner.'], [kind === 'kac' ? hit.length - 1 : kind === 'toplam' ? right + hit.at(-1) + 1 : right + 1, 'Uçları yeniden denetle: dahil mi?'], [kind === 'kac' ? hit.length + 2 : kind === 'toplam' ? right - hit[0] : -hit[0], null], [kind === 'kac' ? Math.floor((hi - lo) / Math.abs(m)) + 3 : null, null]],
          first: 'Üç taraftan da aynı sayıyı çıkar, sonra böl.',
          solution: [`Üç taraftan $${n}$ çıkar: $${lo - n} ${l0 ? '\\le' : '<'} ${coef(m, 'x')} ${h0 ? '\\le' : '<'} ${hi - n}$.`, `$${m}$ ile böl${m < 0 ? ' (eksi: yönler döner)' : ''}. Tam sayılar: $${hit[0]}$ ile $${hit.at(-1)}$ arası, uçlar dahil.`, `Cevap $${right}$.`], data: { m, n, lo, hi, l0, h0, kind },
        });
      },
    },
    {
      id: 'kose', short: 'Uç değerler', title: 'En büyük ve en küçük, köşelerde oturur',
      scene: 'kose', setup: { a: -3, b: 4, c: -2, d: 5, op: 'carp', px: 1, py: 1 },
      wonder: {
        say: '$-3 \\le x \\le 4$ ve $-2 \\le y \\le 5$.',
        ask: '$x \\cdot y$ en küçük kaç olur?',
        options: ['$(-3) \\cdot (-2) = 6$', '$-15$', '$-8$'], answer: 1,
        why: 'En küçük çarpım, zıt işaretli ve en uzak uçlardan çıkar: $(-3) \\cdot 5 = -15$. Dört köşeyi de denemek gerekir.',
      },
      mission: {
        say: 'Dikdörtgenin içindeki her nokta bir $(x, y)$ çifti. Noktayı sürükle, sonucu izle.',
        goals: [{ text: '$x \\cdot y$ değerini en **büyük** yap.', done: (s) => s.op === 'carp' && s.px * s.py === Math.max(...corners(s)) }, { text: '$x \\cdot y$ değerini en **küçük** yap.', done: (s) => s.op === 'carp' && s.px * s.py === Math.min(...corners(s)) }],
        hints: ['Aynı işaretli iki köşe var: sağ üst ve sol alt. Hangisi büyük?', 'Zıt işaretli köşeler: sol üst ve sağ alt.'],
        sample: { px: -3, py: 5 },
      },
      story: [
        { say: 'Bütün $(x, y)$ çiftleri bir dikdörtgen doldurur.', set: { op: 'carp', px: 1, py: 1 } },
        { say: 'Sağ üst köşe: $4 \\cdot 5 = 20$.', set: { px: 4, py: 5 } },
        { say: 'Sol alt köşe: $(-3)(-2) = 6$. Eksi çarpı eksi artı oldu ama 20’yi geçemedi.', set: { px: -3, py: -2 } },
        { say: 'Sol üst: $(-3) \\cdot 5 = -15$. Sağ alt: $4 \\cdot (-2) = -8$. En küçük $-15$.', set: { px: -3, py: 5 } },
        { say: '$x - y$ için de köşelere bak: en büyük, büyük $x$ ile **küçük** $y$’de: $4 - (-2) = 6$.', set: { op: 'cikar', px: 4, py: -2 } },
      ],
      rule: '- $x + y$: uçları aynı sırayla topla.\n- $x - y$: önce $-y$’nin aralığını yaz (yön döner), sonra topla.\n- $x \\cdot y$: **dört** köşe çarpımını da hesapla, en küçüğü ve en büyüğü seç.\n- Kare varsa aralık 0’ı içeriyor mu diye bak: en küçük değer 0 olabilir.',
      hook: { icon: '📐', cue: 'İki aralığın çarpımında uç değer nasıl bulunur?', line: 'Dört köşeyi yokla.', means: 'Çarpım, bir kenar boyunca hep artar ya da hep azalır; bu yüzden uç değer kenarın ortasında değil köşesindedir.' },
      check: (rng) => {
        const [a, b, c, d] = until(rng, () => [int(rng, -7, 2), int(rng, 1, 8), int(rng, -7, 2), int(rng, 1, 8)], ([p, q, r, s]) => p < q && r < s && p < 0 && r !== 0 && Math.abs(p) !== q); const kind = pick(rng, ['carpMax', 'carpMin', 'farkTam']); const all = [a * c, a * d, b * c, b * d];
        const right = kind === 'carpMax' ? Math.max(...all) : kind === 'carpMin' ? Math.min(...all) : b - c - 1; const open = kind === 'farkTam'; const rel = open ? '<' : '\\le';
        return quiz(rng, {
          stem: `$x$ ve $y$ gerçek sayılardır. $${a} ${rel} x ${rel} ${b}$ ve $${c} ${rel} y ${rel} ${d}$ olduğuna göre ${open ? '$x - y$ ifadesinin alabileceği en büyük **tam sayı** değeri' : `$x \\cdot y$ çarpımının en **${kind === 'carpMax' ? 'büyük' : 'küçük'}** değeri`} kaçtır?`, right,
          wrong: open ? [[b - c, 'Sınırlar dahil değil; bu değere ulaşılamaz.'], [b - d - 1, '$y$’nin büyüğünü çıkardın; farkı büyütmek için küçüğünü çıkar.'], [b - d, '$y$’nin büyüğünü çıkardın; farkı büyütmek için küçüğünü çıkar.'], [a - c, '$x$’in küçüğünü aldın.']]
            : [[kind === 'carpMax' ? Math.min(...all) : Math.max(...all), 'Bu öbür uç.'], [kind === 'carpMax' ? b * d : a * c, 'Dört köşeyi de dene: işaretler sonucu değiştirir.'], [all.find((v) => v !== right), 'Bu da bir köşe ama uç değer değil.'], [kind === 'carpMax' ? a * c : b * c, 'Bu da bir köşe ama uç değer değil.'], [kind === 'carpMin' ? a * d : b * c, 'Bu da bir köşe ama uç değer değil.']],
          first: open ? '$x - y$ büyük olsun diye $x$’i büyük, $y$’yi küçük seç.' : 'Dört köşe çarpımını yaz.',
          solution: open ? [`$x$ en çok $${b}$’e, $y$ en az $${c}$’e yaklaşır: $x - y < ${b - c}$.`, `Eşitlik yok; en büyük tam sayı $${right}$.`] : [`Köşeler: ${all.map((v) => `$${v}$`).join(', ')}.`, `En ${kind === 'carpMax' ? 'büyük' : 'küçük'} $${right}$.`],
          lab: Math.max(b, d) < 7 && Math.min(a, c) > -7 && !open ? { scene: 'kose', state: { a, b, c, d, op: 'carp', px: b, py: d } } : undefined, data: { a, b, c, d, kind },
        });
      },
    },
    {
      id: 'sifir-bir', short: '0 ile 1 arası', title: 'Sıfır ile bir arasında kuvvet küçültür',
      scene: 'kuvvet', setup: { x: 1.5 },
      wonder: {
        say: 'Bir sayının karesini almak onu büyütür sanılır: $3^2 = 9$.',
        ask: '$x^2 < x$ olan bir sayı var mı?',
        options: ['Yok, kare hep büyütür', 'Var, 0 ile 1 arasında'], answer: 1,
        why: '$\\dfrac{1}{2} \\cdot \\dfrac{1}{2} = \\dfrac{1}{4}$: yarımın yarısı daha küçük. 1’den küçük bir artı sayıyla çarpmak küçültür.',
      },
      mission: {
        say: 'Dört çubuk aynı $x$’in kendisi, karesi, küpü ve tersi. $x$’i kaydır, sıralamayı izle.',
        goals: [{ text: '$x^2 < x$ olan bir $x$ bul.', done: (s) => s.x ** 2 < s.x - 1e-9 }, { text: '**Eksi** bir $x$ bul ki $x^3 > x$ olsun.', done: (s) => s.x < 0 && s.x ** 3 > s.x + 1e-9 }],
        hints: ['0 ile 1 arasına gel.', '$-0{,}5$’in küpü $-0{,}125$: sıfıra yaklaştı, yani büyüdü.'],
        sample: { x: -0.5 },
      },
      story: [
        { say: '$x = 2$: her çarpma büyütür. $\\frac{1}{x} < x < x^2 < x^3$.', set: { x: 2 } },
        { say: '$x = 0{,}5$: sıra ters döndü. $x^3 < x^2 < x < \\frac{1}{x}$.', set: { x: 0.5 } },
        { say: '$x = -0{,}5$: kare artı oldu, en büyük o. Küp sıfıra yaklaştı: $\\frac{1}{x} < x < x^3 < x^2$.', set: { x: -0.5 } },
        { say: '$x = -2$: küp en küçük. $x^3 < x < \\frac{1}{x} < x^2$.', set: { x: -2 } },
        { say: 'Dört bölge var: $-1$, $0$ ve $1$ sınırdır. Soruda bölgeyi bul, o bölgeden bir sayı dene.', set: { x: 0.5 } },
      ],
      rule: 'Sınır sayılar $-1, 0, 1$. Bölgeden bir temsilci seç ve hesapla:\n\n- $x > 1$ → 2\n- $0 < x < 1$ → $\\frac{1}{2}$\n- $-1 < x < 0$ → $-\\frac{1}{2}$\n- $x < -1$ → $-2$',
      hook: { icon: '🍕', cue: '0 ile 1 arasındaki sayının karesi neden küçüktür?', line: 'Yarımın yarısı çeyrektir.', means: '1’den küçük bir sayıyla çarpmak, sayının yalnız bir kısmını almaktır. Kendisiyle çarpınca kendinden az kalır.' },
      check: (rng) => {
        const [zone, v] = pick(rng, ZONES); const three = shuffle(rng, POWERS).slice(0, 3); const order = [...three].sort((p, q) => p[1](v) - q[1](v)).map((p) => p[0]); const names = three.map((p) => p[0]);
        const all = names.flatMap((p) => names.filter((q) => q !== p).map((q) => [p, q, names.find((r) => r !== p && r !== q)]));
        return quiz(rng, {
          stem: `${zone} olduğuna göre aşağıdaki sıralamalardan hangisi doğrudur?`, right: line(order),
          wrong: [[line([...order].reverse()), 'Sıralama tersine döndü; bölgeden bir sayı dene.'], ...shuffle(rng, all).map((l) => [line(l), `$x = ${String(v).replace('.', '{,}')}$ koyup denetle.`])],
          first: `Bölgeden kolay bir sayı seç: $x = ${String(v).replace('.', '{,}')}$.`,
          solution: [`$x = ${String(v).replace('.', '{,}')}$ için: ${three.map(([n, f]) => `$${n} ${n === 'x' ? '=' : '='} ${String(f(v)).replace('.', '{,}')}$`).join(', ')}.`, `Sıra: ${line(order)}.`], lab: { scene: 'kuvvet', state: { x: v } }, data: { v, names },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'zincir', title: 'a > a·b > 2a gibi zincir', exam: 'TYT',
      see: 'Aynı harf bütün terimlerde çarpan: $a$, $a \\cdot b$, $2a$ sıralanmış.',
      move: 'Önce iki ucu karşılaştır: $a > 2a$ ise $a < 0$. Sonra hepsini $a$’ya böl; eksiyse yönü çevir.',
      trap: '$a$’nın işaretini bilmeden bölme.',
      make: (rng) => {
        const k = int(rng, 2, 6); const neg = rng() < 0.6; const inner = rng() < 0.65; const s = neg ? '<' : '>'; const range1 = `$1 < b < ${k}$`; const text = inner ? `$a ${neg ? '>' : '<'} a \\cdot b ${neg ? '>' : '<'} ${k}a$` : `$a \\cdot b ${neg ? '>' : '<'} a ${neg ? '>' : '<'} ${k}a$`; const right = `$a ${s} 0$ ve ${inner ? range1 : '$b < 1$'}`; const o = neg ? '>' : '<';
        return quiz(rng, {
          stem: `${text} olduğuna göre hangisi her zaman doğrudur?`, right,
          wrong: [[`$a ${o} 0$ ve ${inner ? range1 : '$b < 1$'}`, `$a$ ile $${k}a$’yı karşılaştır: işaret buradan çıkar.`], [`$a ${s} 0$ ve ${inner ? `$b > ${k}$` : '$b > 1$'}`, neg ? 'Eksiye bölerken yönü çevirmedin.' : '$b$’nin sınırını yeniden yaz.'], [`$a ${o} 0$ ve ${inner ? `$b > ${k}$` : '$b > 1$'}`, 'İşareti ve sınırı yeniden kur.'], [`$a ${s} 0$ ve ${inner ? '$b < 1$' : range1}`, `Terimlerin hepsini $a$’ya böl.`]],
          solution: [`Uçlardan: $a ${o} ${k}a$, yani $${neg ? '0 > ' : '0 < '}${k - 1 === 1 ? '' : k - 1}a$ ve $a ${s} 0$.`, `Hepsini $a$’ya böl${neg ? ' (eksi: yön döner)' : ''}: ${inner ? range1 : `$b < 1 < ${k}$`}.`], data: { k, neg, inner },
        });
      },
    },
    {
      id: 'ortak-cozum', title: 'İki koşulu birden sağla', exam: 'TYT',
      see: 'İki ayrı eşitsizlik “ve” ile bağlanmış; ortak tam sayılar soruluyor.',
      move: 'İkisini ayrı çöz, aynı sayı doğrusunda üst üste koy, ortak kısmı al.',
      trap: '“Ve” kesişimdir. İki çözümün birleşimini alma.',
      make: (rng) => {
        const [m, n, r, p, q, hit] = until(rng, () => { const v = [int(rng, 2, 5), int(rng, -9, 9), int(rng, 5, 30), int(rng, 2, 9), int(rng, -8, 6)]; return [...v, range(-60, 60).filter((x) => v[0] * x + v[1] < v[2] && v[3] - x <= v[3] - v[4])]; }, (v) => v[1] !== 0 && v[5].length >= 3 && v[5].length <= 12);
        return quiz(rng, {
          stem: `$${m}x ${signed(n)} < ${r}$ ve $${p} - x \\le ${p - q}$ eşitsizliklerini birlikte sağlayan kaç tane $x$ tam sayısı vardır?`, right: hit.length, valid: (v) => v >= 0,
          wrong: [[hit.length - 1, '$\\le$ olan uç dahildir.'], [hit.length + 1, '$<$ olan uç dahil değildir.'], [hit.at(-1), 'Bu en büyük çözüm; kaç tane olduğu soruluyor.'], [hit.length + 2, null]],
          solution: [`Birinci: $x < ${`\\dfrac{${r - n}}{${m}}`}$, yani en çok ${String(hit.at(-1)).replace('-', '−')}.`, `İkinci: $-x \\le ${-q}$, yön döner: $x \\ge ${q}$.`, `$${hit[0]}$ ile $${hit.at(-1)}$ arası: ${hit.length} tam sayı.`], data: { m, n, r, p, q },
        });
      },
    },
    {
      id: 'en-az-kac', title: 'En az kaç almalı?', exam: 'TYT',
      see: '“Ortalaması en az 70 olsun”, “kârlı çıkmak için en az kaç” gibi bir sınır.',
      move: 'Bilinmeyene $x$ de, “en az”ı $\\ge$ yaz, çöz ve **yukarı** yuvarla.',
      trap: 'Sonuç kesirliyse “en az”da yukarı, “en çok”ta aşağı yuvarlanır.',
      make: (rng) => {
        if (rng() < 0.5) {
          const [a, b, c, t] = until(rng, () => [int(rng, 40, 95), int(rng, 40, 95), int(rng, 40, 95), int(rng, 60, 85)], ([x, y, z, g]) => { const need = 4 * g - x - y - z; return need > 45 && need <= 100; }); const right = 4 * t - a - b - c;
          return quiz(rng, { stem: `Bir öğrencinin ilk üç sınav notu ${a}, ${b} ve ${c}. Dört sınavın ortalamasının en az ${t} olması için dördüncü sınavdan en az kaç almalıdır?`, right, valid: (v) => v > 0 && v <= 120, wrong: [[3 * t - a - b, 'Üç sınav gibi hesapladın.'], [t, 'Son notun ortalamaya eşit olması yetmeyebilir.'], [right + 4, 'Daha azı da yeter.'], [right - 4, 'Ortalama sınırın altında kalır.']], solution: [`$\\dfrac{${a} + ${b} + ${c} + x}{4} \\ge ${t}$.`, `$${a + b + c} + x \\ge ${4 * t}$.`, `$x \\ge ${right}$.`], data: { list: [a, b, c], t } });
        }
        const [f, u1, u2] = until(rng, () => [int(rng, 40, 200), int(rng, 5, 15), int(rng, 2, 12)], ([x, y, z]) => y > z + 1 && x % (y - z)); const right = Math.floor(f / (u1 - u2)) + 1;
        return quiz(rng, {
          stem: `A tarifesi dakikası ${u1} kuruş; B tarifesi ${f} kuruş sabit ücret ve dakikası ${u2} kuruş. B tarifesinin daha ucuz olması için en az kaç tam dakika konuşulmalıdır?`, right, valid: (v) => v > 0,
          wrong: [[right - 1, 'Bu dakikada A hâlâ ucuz; yukarı yuvarla.'], [Math.ceil(f / u1), 'B tarifesinin dakika ücretini hesaba katmadın.'], [Math.floor(f / (u1 + u2)) + 1, 'Ücretler toplanmaz, farkı alınır.'], [right + 1, 'Bir önceki dakika da yeter.']],
          solution: [`$${f} + ${u2}x < ${u1}x$.`, `$${f} < ${u1 - u2}x$, $x > \\dfrac{${f}}{${u1 - u2}}$.`, `En küçük tam sayı ${right}.`], data: { f, u1, u2 },
        });
      },
    },
    {
      id: 'kesirli-aralik', title: 'İki kesir arasındaki tam sayılar', exam: 'TYT',
      see: '$\\dfrac{1}{3} < \\dfrac{x}{24} < \\dfrac{3}{4}$: pay bilinmiyor, tam sayı.',
      move: 'Hepsini ortak payda ile çarp, $x$’i iki tam sayı arasına sıkıştır.',
      trap: 'Uçlar dahil değilse sayı adedi: büyük − küçük − 1.',
      make: (rng) => {
        const [a, b, c, d, L] = until(rng, () => [int(rng, 1, 4), int(rng, 2, 7), int(rng, 1, 9), int(rng, 2, 9), int(rng, 12, 72)], ([p, q, r, s, t]) => gcd(p, q) === 1 && gcd(r, s) === 1 && p * s < r * q && r < s && t % q === 0 && t % s === 0 && t > Math.max(q, s)); const lo = (a * L) / b; const hi = (c * L) / d; const right = hi - lo - 1;
        if (right < 1) return quiz(rng, { stem: `$\\dfrac{1}{4} < \\dfrac{x}{${L}} < \\dfrac{3}{4}$ eşitsizliğini sağlayan kaç tane $x$ tam sayısı vardır?`, right: Math.ceil((3 * L) / 4) - Math.floor(L / 4) - 1, wrong: [], solution: [`Hepsini ${L} ile çarp.`], data: { a: 1, b: 4, c: 3, d: 4, L } });
        return quiz(rng, {
          stem: `$\\dfrac{${a}}{${b}} < \\dfrac{x}{${L}} < \\dfrac{${c}}{${d}}$ eşitsizliğini sağlayan kaç tane $x$ tam sayısı vardır?`, right, valid: (v) => v >= 0,
          wrong: [[hi - lo + 1, 'Uçları da saydın; işaretler $<$.'], [hi - lo, 'Aradaki sayılar farktan bir eksiktir.'], [hi - 1, 'Yalnız üst sınıra baktın.'], [hi + lo, null]],
          solution: [`Hepsini ${L} ile çarp: $${lo} < x < ${hi}$.`, `$${hi} - ${lo} - 1 = ${right}$ tam sayı.`], data: { a, b, c, d, L },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0614', stop: 'yon', first: 'Sözleri işarete çevir; “tam” olan eşitliği öbür ikisinde yerine koy.' },
    { code: 'TYT-0620', stop: 'yon', first: 'Zincirin içinden $a > 2a$’yı al: $a$’nın işareti çıkar.' },
    { code: 'AYT_Sayisal-0007', stop: 'sinir', first: '0 sağlıyor, 4 sağlamıyor: ikisini yerine koy, $a$’nın hangi ucu dahil?', steps: ['$x = 0$ sağlar: $1 \\le a$.', '$x = 4$ sağlamaz: $5 \\le a$ yanlış, $a < 5$.', '$1 \\le a < 5$, yani $[1, 5)$.'] },
    { code: 'TYT-0622', stop: 'sinir', first: 'Kâr ve zarar cümlelerini iki eşitsizliğe çevir.', steps: ['Bin TL ile yaz: takımın maliyeti $18 + 22 + b = 40 + b$.', 'Kâr: $2b + 30 > 40 + b$, yani $b > 10$.', 'Zarar: $3b - 20 < 40 + b$, yani $b < 30$.', '$10 < b < 30$: ortası 20, uçlara uzaklığı 10. $|b - 20\\,000| < 10\\,000$.'] },
    { code: 'TYT-0613', stop: 'sifir-bir', first: '$K = 1 + t$ ve $L = 2 - t$ yaz; çarpımın 2’yi geçip geçmediğine bak.' },
    { code: 'TYT-0616', first: 'Her doğrunun eğimini ve ekseni kestiği yeri oku; harflerin işareti çıkar.' },
    { code: 'AYT_Sayisal-0033', first: 'Rakamlarla çarpım zinciri: sınırlara yakın çarpımları dene.', steps: ['45 ile 50 arasında iki farklı rakamın çarpımı yalnız $48 = 6 \\cdot 8$. ($49 = 7 \\cdot 7$, rakamlar aynı.)', '$b = 6$, $c = 8$: $8a > 50$ ve $6a < 45$. Yalnız $a = 7$ uyar.', '$b = 8$, $c = 6$: $6a > 50$ için $a = 9$ gerekir; ama $9 \\cdot 8 = 72$, 45’ten küçük değil.', '$7 + 6 + 8 = 21$.'] },
    { code: 'AYT_Sayisal-0042', first: 'Küçük asalları sırayla dene; aralık çoğunu eler.', steps: ['$p = 2$: $4 + 4q$ 20 ile 25 arasında, $q = 5$. $p = 3$: $9 + 6q$, $q = 2$. $p \\ge 5$ çok büyük.', '$p = 3$, $q = 2$: $45 < 5r < 50$, uygun asal yok.', '$p = 2$, $q = 5$: $45 < 7r < 50$, $r = 7$.', '$2 \\cdot 5 \\cdot 7 = 70$.'] },
  ],
};
