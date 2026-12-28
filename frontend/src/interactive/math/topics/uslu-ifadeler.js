import { ek, int, lcm, pick, quiz, range, rat, shuffle, signed, tex, until } from '../make.js';

const pow = (b, n) => (n < 0 ? rat(1, b ** -n) : b ** n);
const isPower = (v, b) => { let t = v; while (t > 1 && t % b === 0) t /= b; return t === 1 && v > 1; };
/** İşaretli kuvvet: { par: parantezli mi, a, n } → (-a)^n ya da -a^n. */
const signedPow = ({ par, a, n }) => (par ? (-a) ** n : -(a ** n));
const powTex = ({ par, a, n }) => (par ? `(-${a})^{${n}}` : `-${a}^{${n}}`);
const shift = (k) => (k ? `x${k > 0 ? '+' : ''}${k}` : 'x');

export default {
  id: 'uslu-ifadeler',
  scenes: {
    merdiven: { title: 'Kuvvet merdiveni', initial: { b: 2, n: 2 } },
    isaret: { title: 'Eksi kaç kez çarpıldı?', initial: { n: 1, par: true } },
    vagon: { title: 'Çarpan vagonları', initial: { m: 3, n: 2, op: 'carp' } },
    kutular: { title: 'Aynı boy kutuları say', initial: { b: 2, p: 1, q: 1, r: 0 } },
    gol: { title: 'Nilüfer gölü', initial: { g: 6 } },
    esler: { title: 'Eksileri eşleştir', initial: { n: 4, m: 'ic' } },
    dil: { title: 'Aynı dile çevir', initial: { i: 0, m: 0 } },
    kasa: { title: 'Kutuyu seç, adedi topla', initial: { m: 0 } },
    denkle: { title: 'Sayaçları eşitle', initial: { x: 2 } },
    ortak: { title: 'Ortağı sil', initial: { m: 0 } },
    bulus: { title: 'Yalnız 1’de buluşurlar', initial: { p: 1, q: 2 } },
    kapi: { title: 'Bire giden üç kapı', initial: { e: 0, x: 0 } },
    ayna: { title: 'Çift üssün aynası', initial: { even: true, d: 3, go: true } },
    parca: { title: 'Parçanın adı a', initial: { m: 'art' } },
    halka: { title: 'Halkayı halkaya geçir', initial: { m: 0 } },
    adlar: { title: 'Kuvvete ad tak', initial: { m: 0 } },
    yon: { title: 'Yükselen, alçalan sütunlar', initial: { small: false, p: 2, q: 4 } },
    merdivenler: { title: 'Bir sayı, üç merdiven', initial: { N: 100, k: 3 } },
    elele: { title: '2 ile 5 el ele', initial: { a: 6, b: 4, pair: false } },
    hizala: { title: 'Virgülleri hizala', initial: { i: 0, on: false } },
    katlan: { title: 'Adım sayısı üs olur', initial: { up: false, d: 0 } },
    zemin: { title: 'Zemini karola', initial: { k: 2 } },
    kenar: { title: 'Kenarı say, birini bırak', initial: { n: 4, a: 3 } },
    yanlis: { title: 'İki sonucu yan yana koy', initial: { q: 2, cmp: false } },
    tart: { title: 'Büyükten başla', initial: { N: 45, k: 0 } },
  },
  stops: [
    {
      id: 'sifir-eksi-us', short: '2⁰ ve 2⁻³', title: 'Sola her adım bölmektir: 8, 4, 2, 1, ½',
      scene: 'merdiven', setup: { b: 2, n: 2 },
      wonder: {
        say: '$2^3 = 8$, $2^2 = 4$, $2^1 = 2$. Üs her seferinde 1 azalıyor.',
        ask: 'Sıradaki $2^0$ kaç olmalı?',
        options: ['0', '1', 'Tanımsız'], answer: 1,
        why: 'Üs 1 azalınca sayı 2’ye bölünüyor: $8, 4, 2$ ve sonra $2 \\div 2 = 1$. Örüntü bozulmasın diye $2^0 = 1$.',
      },
      mission: {
        say: 'Merdivende yürü: sağa her adım tabanla çarpar, sola her adım böler.',
        goals: [{ text: 'Sonucu **1** yapan basamağa git.', done: (s) => s.n === 0 }, { text: 'Sonucu $\\frac{1}{8}$ yap.', done: (s) => s.b === 2 && s.n === -3 }],
        hints: ['4’ten sola iki adım: önce 2, sonra 1.', '1’den sola üç adım: $\\frac{1}{2}, \\frac{1}{4}, \\frac{1}{8}$.'],
        sample: { b: 2, n: -3 },
      },
      story: [
        { say: '$2^3$: 1’i üç kez 2 ile çarp. $1 \\cdot 2 \\cdot 2 \\cdot 2 = 8$.', set: { b: 2, n: 3 } },
        { say: 'Sola bir adım: 2’ye böl. $2^2 = 4$.', set: { n: 2 } },
        { say: 'Hiç çarpmazsan başladığın sayı kalır: $2^0 = 1$.', set: { n: 0 } },
        { say: 'Sola devam: $2^{-1} = \\dfrac{1}{2}$. Eksi üs sayıyı eksi yapmaz, 1’i böler.', set: { n: -1 } },
        { say: '$2^{-3} = \\dfrac{1}{2^3} = \\dfrac{1}{8}$. Harfle: $a^{-n} = \\dfrac{1}{a^n}$ ($a \\ne 0$).', set: { n: -3 } },
      ],
      rule: '- $a^0 = 1$ ($a \\ne 0$)\n- $a^{-n} = \\dfrac{1}{a^n}$\n- $\\left(\\dfrac{a}{b}\\right)^{-n} = \\left(\\dfrac{b}{a}\\right)^{n}$: eksi üs kesri ters çevirir.\n\nEksi üs, sayının işaretini değiştirmez.',
      hook: { icon: '🪜', cue: 'a⁰ neden 1?', line: 'Hiç çarpmadın, 1’de kaldın.', means: 'Kuvvet, 1’i tabanla kaç kez çarptığını söyler. Sıfır kez çarparsan 1 kalır; eksi üs ise bölmeye devam eder.' },
      check: (rng) => {
        const [a, b, m, n, kind] = until(rng, () => [int(rng, 2, 5), int(rng, 2, 5), int(rng, 1, 3), int(rng, 1, 3), pick(rng, ['topla', 'kesir'])], ([p, q, r, s, k]) => p !== q && p ** r <= 64 && q ** s <= 64 && (k === 'topla' || (p < 5 && r > 1)));
        if (kind === 'topla') {
          const [u, v] = [pow(a, -m), pow(b, 0)]; const right = rat(u.n * 1 + v * u.d, u.d);
          return quiz(rng, {
            stem: `$${a}^{-${m}} + ${b}^{0}$ işleminin sonucu kaçtır?`, right,
            wrong: [[u, `$${b}^0 = 1$; 0 değil.`], [rat(-(a ** m) + 1), 'Eksi üs sayıyı eksi yapmaz, ters çevirir.'], [rat(1 + b * a ** m, a ** m), `$${b}^0$ tabana eşit değil, 1’dir.`], [a ** m + 1, 'Eksi üs böler; çarpmaz.']],
            first: 'Eksi üssü kesre çevir, sıfırıncı kuvvete 1 yaz.',
            solution: [`$${a}^{-${m}} = \\dfrac{1}{${a ** m}}$ ve $${b}^0 = 1$.`, `Toplam $${tex(right)}$.`], lab: a === 2 ? { scene: 'merdiven', state: { b: 2, n: -m } } : undefined, data: { kind, a, b, m },
          });
        }
        const right = rat(b ** m, a ** m); return quiz(rng, {
          stem: `$\\left(\\dfrac{${a}}{${b}}\\right)^{-${m}}$ sayısı kaça eşittir?`, right,
          wrong: [[rat(a ** m, b ** m), 'Eksi üs kesri ters çevirir.'], [rat(-(a ** m), b ** m), 'Eksi üs işareti değiştirmez.'], [rat(b * m, a * m === 0 ? 1 : a), 'Üs çarpım değildir; tekrar tekrar çarp.'], [rat(b ** m, a), 'Kuvvet paya da paydaya da uygulanır.'], [rat(b, a ** m), 'Kuvvet paya da paydaya da uygulanır.']],
          first: 'Önce kesri ters çevir, üs artı olsun.',
          solution: [`$\\left(\\dfrac{${a}}{${b}}\\right)^{-${m}} = \\left(\\dfrac{${b}}{${a}}\\right)^{${m}}$.`, `$= ${tex(right)}$.`], data: { kind, a, b, m },
        });
      },
    },
    {
      id: 'isaret', short: '(−2)⁴ ve −2⁴', title: 'Parantez, eksinin kaç kez çarpıldığını söyler',
      scene: 'isaret', setup: { n: 1, par: true },
      wonder: {
        say: 'Hesap makinesinde iki tuşlama: $(-2)^4$ ve $-2^4$.',
        ask: 'Sonuçlar aynı mı?',
        options: ['Aynı: ikisi de 16', 'Farklı: biri 16, biri −16', 'Aynı: ikisi de −16'], answer: 1,
        why: '$(-2)^4$’te eksi dört kez çarpılır, artı olur. $-2^4$’te yalnız 2’nin kuvveti alınır, eksi sonda bir kez gelir.',
      },
      mission: {
        say: 'Üssü artır, nokta sayı doğrusunda zıplasın. Parantezi aç kapa.',
        goals: [{ text: 'Parantezliyken **artı** sonuç bul.', done: (s) => s.par && s.n % 2 === 0 }, { text: 'Üs çift kalsın ama sonuç **eksi** olsun.', done: (s) => !s.par && s.n % 2 === 0 }],
        hints: ['Eksi, çift sayıda çarpılınca artı olur.', 'Parantezi kaldır.'],
        sample: { par: false, n: 4 },
      },
      story: [
        { say: '$(-2)^1 = -2$. Eksi bir kez: solda.', set: { par: true, n: 1 } },
        { say: '$(-2)^2 = 4$. Eksiyle çarpmak karşıya geçirir: sağa geldik.', set: { n: 2 } },
        { say: '$(-2)^3 = -8$. Tek üs solda, çift üs sağda.', set: { n: 3 } },
        { say: '$(-2)^4 = 16$. Dört eksi, iki çift: artı.', set: { n: 4 } },
        { say: 'Parantez yoksa üs yalnız 2’ye ait: önce $2^4 = 16$, sonra tek eksi. $-2^4 = -16$.', set: { par: false } },
      ],
      rule: '- $(-a)^{\\text{çift}}$ artı, $(-a)^{\\text{tek}}$ eksi ($a > 0$).\n- $-a^n$: üs yalnız $a$’nın. Sonuç hep eksi.\n- $(-1)^{\\text{çift}} = 1$, $(-1)^{\\text{tek}} = -1$.\n\nÖnce bak: üs neyin üstünde?',
      hook: { icon: '🧤', cue: '(−2)⁴ ile −2⁴ neden farklı?', line: 'Eldiven parantezse eksi de üşümez.', means: 'Üs, hemen altındakini sarar. Parantez varsa eksiyi de sarar ve onu da çarpar; yoksa eksi dışarıda tek başına bekler.' },
      check: (rng) => {
        const list = until(rng, () => { const k = int(rng, 2, 3); return range(1, k).map(() => ({ par: rng() < 0.55, a: int(rng, 1, 4), n: int(rng, 2, 4) })); }, (l) => l.some((t) => t.par) && l.some((t) => !t.par) && l.every((t) => t.a ** t.n <= 81) && new Set(l.map(powTex)).size === l.length && l.some((t) => t.n % 2 === 0));
        const value = (l) => l.reduce((x, t) => x + signedPow(t), 0); const right = value(list);
        return quiz(rng, {
          stem: `$${list.map((t, i) => (i ? `+ ${t.par ? powTex(t) : `(${powTex(t)})`}` : powTex(t))).join(' ')}$ işleminin sonucu kaçtır?`, right,
          wrong: [[value(list.map((t) => ({ ...t, par: true }))), 'Parantezsiz olanda eksi sonda bir kez gelir.'], [value(list.map((t) => ({ ...t, par: false }))), 'Parantezli olanda eksi de çarpılır; çift üste artı olur.'], [list.reduce((x, t) => x + t.a ** t.n, 0), 'İşaretleri atladın.'], [-right, null], [list.reduce((x, t) => x - t.a * t.n, 0), 'Kuvvet, taban çarpı üs değildir.']],
          first: 'Her terimde üs neyin üstünde, ona bak.',
          solution: [...list.map((t) => `$${powTex(t)} = ${signedPow(t)}$.`), `Topla: $${right}$.`], data: { list },
        });
      },
    },
    {
      id: 'kurallar', short: 'Çarp, böl, kuvvet', title: 'Vagonları say: çarpınca eklenir, bölünce silinir',
      scene: 'vagon', setup: { m: 3, n: 2, op: 'carp' },
      wonder: {
        say: '$a^3$ üç vagon, $a^2$ iki vagon.',
        ask: '$a^3 \\cdot a^2$ kaç vagon?',
        options: ['5 vagon: $a^5$', '6 vagon: $a^6$'], answer: 0,
        why: 'Arka arkaya bağladın: $3 + 2 = 5$. 6 vagon ise ikili sıradan üç tane kurunca çıkar: $(a^3)^2$.',
      },
      mission: {
        say: 'Her karo bir $a$ çarpanı. İşlemi seç, üsleri değiştir.',
        goals: [{ text: 'Çarpmayla $a^7$ yap.', done: (s) => s.op === 'carp' && s.m + s.n === 7 }, { text: '**Kuvvetin kuvveti** ile $a^{12}$ yap.', done: (s) => s.op === 'us' && s.m * s.n === 12 }],
        hints: ['Üsler toplanır.', 'Satır sayısı ile satırdaki karoyu çarp: $4 \\cdot 3$.'],
        sample: { op: 'us', m: 4, n: 3 },
      },
      story: [
        { say: '$a^3 \\cdot a^2$: 3 karo, 2 karo yan yana. Toplam 5: $a^5$.', set: { op: 'carp', m: 3, n: 2 } },
        { say: '$\\dfrac{a^5}{a^2}$: alttaki 2 karo üstteki 2 karoyu götürür. Kalan $5 - 2 = 3$: $a^3$.', set: { op: 'bol', m: 5, n: 2 } },
        { say: 'Payda daha uzunsa fazlası altta kalır: $\\dfrac{a^2}{a^4} = \\dfrac{1}{a^2} = a^{-2}$.', set: { op: 'bol', m: 2, n: 4 } },
        { say: '$(a^3)^2$: üçlü sıradan iki tane. $3 \\cdot 2 = 6$ karo: $a^6$.', set: { op: 'us', m: 3, n: 2 } },
        { say: 'Tabanlar farklıysa önce eşitle: $8^2 \\cdot 4 = (2^3)^2 \\cdot 2^2 = 2^8$.', set: { op: 'us', m: 3, n: 2 } },
      ],
      rule: '- $a^m \\cdot a^n = a^{m+n}$\n- $\\dfrac{a^m}{a^n} = a^{m-n}$\n- $(a^m)^n = a^{m \\cdot n}$\n- $a^n \\cdot b^n = (a \\cdot b)^n$\n\nTaban farklıysa aynı asala çevir: $4 = 2^2$, $8 = 2^3$, $27 = 3^3$.',
      hook: { icon: '🚃', cue: 'aᵐ · aⁿ ile (aᵐ)ⁿ farkı nedir?', line: 'Bağlarsan topla, katlarsan çarp.', means: 'Çarpma iki treni uç uca bağlar, vagonlar toplanır. Kuvvetin kuvveti aynı trenden birkaç tane yapar, vagonlar çarpılır.' },
      check: (rng) => {
        const p = pick(rng, [2, 3, 5]); const top = { 2: 5, 3: 4, 5: 3 }[p]; const [a, m, b, n, c, k] = until(rng, () => [int(rng, 2, top), int(rng, 2, 5), int(rng, 1, top), int(rng, 2, 5), int(rng, 1, top), int(rng, 2, 5)], ([x, y, z, t, u, v]) => new Set([x, z, u]).size === 3 && x * y + z * t !== u * v && Math.abs(x * y + z * t - u * v) <= 12); const right = a * m + b * n - c * k;
        return quiz(rng, {
          stem: `$\\dfrac{${p ** a}^{${m}} \\cdot ${p ** b}^{${n}}}{${p ** c}^{${k}}} = ${p}^{x}$ olduğuna göre $x$ kaçtır?`, right,
          wrong: [[m + n - k, `Tabanlar farklı; önce hepsini ${p} tabanında yaz.`], [a * m * b * n - c * k, 'Çarpımda üsler çarpılmaz, toplanır.'], [a * m + b * n + c * k, 'Bölmede paydanın üssü çıkarılır.'], [a + m + b + n - c - k, 'Kuvvetin kuvvetinde üsler çarpılır.'], [-right, null]],
          first: `Hepsini ${p} tabanına çevir.`,
          solution: [`$${p ** a} = ${p}^{${a}}$, $${p ** b} = ${p}^{${b}}$, $${p ** c} = ${p}^{${c}}$.`, `Pay: $${p}^{${a * m}} \\cdot ${p}^{${b * n}} = ${p}^{${a * m + b * n}}$. Payda: $${p}^{${c * k}}$.`, `$x = ${a * m + b * n} - ${c * k} = ${right}$.`], data: { p, list: [[p ** a, m], [p ** b, n]], den: [p ** c, k] },
        });
      },
    },
    {
      id: 'toplama', short: 'Toplamada parantez', title: 'Toplarken üsler değil, kutular sayılır',
      scene: 'kutular', setup: { b: 2, p: 1, q: 1, r: 0 },
      wonder: {
        say: '$2^{10} + 2^{10}$ işlemini iki öğrenci yaptı.',
        ask: 'Hangisi doğru?',
        options: ['$2^{20}$', '$4^{10}$', '$2^{11}$'], answer: 2,
        why: 'Aynı şeyden iki tane: $2 \\cdot 2^{10} = 2^{11}$. Üsler yalnız çarpmada toplanır.',
      },
      mission: {
        say: 'Her kutu bir $2^x$. Terimlerin üssünü değiştir, kutuları say.',
        goals: [{ text: 'Toplam **7** kutu olsun.', done: (s) => s.b === 2 && s.b ** s.p + s.b ** s.q + s.b ** s.r === 7 }, { text: 'Toplam **tek bir** kuvvete eşit olsun (4, 8, 16 kutu).', done: (s) => isPower(s.b ** s.p + s.b ** s.q + s.b ** s.r, s.b) }],
        hints: ['$4 + 2 + 1$.', 'İki eş kutu birleşip bir üst boyu yapar: $2 + 1 + 1$.'],
        sample: { b: 2, p: 1, q: 0, r: 0 },
      },
      story: [
        { say: '$2^{x+2} + 2^{x+1} + 2^x$. En küçüğü kutu yap: $2^x$.', set: { b: 2, p: 2, q: 1, r: 0 } },
        { say: '$2^{x+2} = 4 \\cdot 2^x$: 4 kutu. $2^{x+1} = 2 \\cdot 2^x$: 2 kutu.', set: {} },
        { say: 'Toplam $4 + 2 + 1 = 7$ kutu: $7 \\cdot 2^x$.', set: {} },
        { say: '$7 \\cdot 2^x = 56$ ise $2^x = 8$ ve $x = 3$.', set: {} },
        { say: '3 tabanında $3^x + 3^x + 3^x = 3 \\cdot 3^x = 3^{x+1}$: üç kutu bir üst boy.', set: { b: 3, p: 0, q: 0, r: 0 } },
      ],
      rule: '1. En küçük üslü terimi ortak paranteze al.\n2. Parantezin içini hesapla.\n3. Sonra sadeleştir ya da eşitle.\n\n$2^{x+2} + 2^{x+1} + 2^x = 2^x(4 + 2 + 1)$',
      hook: { icon: '📦', cue: 'Üslü terimler toplanırken ne yapılır?', line: 'En küçük kutuyu bul, hepsini onunla say.', means: 'Farklı boylar doğrudan toplanmaz. Hepsini en küçük kuvvetin katı olarak yazınca aynı kutudan kaç tane olduğu görülür.' },
      check: (rng) => {
        const [b, p, q, r, x, sg] = until(rng, () => [pick(rng, [2, 2, 3, 5]), int(rng, 1, 3), int(rng, 0, 2), int(rng, 0, 1), int(rng, 1, 5), pick(rng, [1, 1, -1])], ([c, u, v, w, t, s]) => u > v && c ** (t + u) <= 700 && c ** u + s * c ** v + c ** w > 1 && !(v === w && s < 0)); const boxes = b ** p + sg * b ** q + b ** r; const total = boxes * b ** x;
        return quiz(rng, {
          stem: `$${b}^{${shift(p)}} ${sg > 0 ? '+' : '-'} ${b}^{${shift(q)}} + ${b}^{${shift(r)}} = ${total}$ olduğuna göre $x$ kaçtır?`, right: x, valid: (v) => v >= 0,
          wrong: [[x + 1, 'Ortak parantezin içini yeniden hesapla.'], [x + p, `Bu, en büyük terimin üssü.`], [x - 1, null], [b ** x, `Bu $${b}^x$; sorulan $x$.`], [boxes, 'Bu kutu sayısı.']],
          first: `$${b}^x$ parantezine al.`,
          solution: [`$${b}^x \\cdot (${b ** p} ${signed(sg * b ** q)} + ${b ** r}) = ${boxes === 1 ? '' : `${boxes} \\cdot `}${b}^x$.`, `$${b}^x = ${total} \\div ${boxes} = ${b ** x}$.`, `$x = ${x}$.`], lab: b < 5 && sg > 0 && p <= (b === 2 ? 3 : 2) ? { scene: 'kutular', state: { b, p, q, r } } : undefined, data: { b, p, q, r, sg, total },
        });
      },
    },
    {
      id: 'buyume', short: 'Katlanarak büyüme', title: 'Her gün iki katı: son adım, öncekilerin hepsi kadar',
      scene: 'gol', setup: { g: 6 },
      wonder: {
        say: 'Göldeki nilüfer her gün iki katı yer kaplıyor. 30. günde göl tamamen kaplandı.',
        ask: 'Gölün **yarısı** hangi gün kaplıydı?',
        options: ['15. gün', '29. gün', '20. gün'], answer: 1,
        why: 'Son gün iki katına çıktı. Bir gün önce yarısı kaplıydı. Üs süreyi sayar, alanı değil.',
      },
      mission: {
        say: 'Bu gölde 64 kare var ve 6. günde doluyor. Günü kaydır.',
        goals: [{ text: 'Gölün **yarısı** kaplı olsun.', done: (s) => s.g === 5 }, { text: 'Gölün **sekizde biri** kaplı olsun.', done: (s) => s.g === 3 }],
        hints: ['Dolu günden bir gün geri git.', 'Yarı, çeyrek, sekizde bir: üç gün geri.'],
        sample: { g: 3 },
      },
      story: [
        { say: '0. gün 1 kare: $2^0$.', set: { g: 0 } },
        { say: '1. gün 2, 2. gün 4, 3. gün 8 kare. $n$. gün $2^n$.', set: { g: 3 } },
        { say: '5. gün 32 kare: yarısı. Koyu olanlar yalnız bugün eklendi.', set: { g: 5 } },
        { say: '6. gün 64: tamamı. Son gün eklenen 32 kare, o güne kadarki bütün karelere eşit.', set: { g: 6 } },
        { say: 'Geri say: tamamının $\\dfrac{1}{8}$’i $= \\dfrac{1}{2^3}$, yani 3 gün önce.', set: { g: 3 } },
      ],
      rule: 'Her adımda $k$ katına çıkan: $A \\cdot k^{\\text{adım}}$.\nHer adımda $\\dfrac{1}{5}$’i giden: kalan $\\dfrac{4}{5}$, yani $A \\cdot \\left(\\dfrac{4}{5}\\right)^{\\text{adım}}$.\n\nAdım sayısı $= \\dfrac{\\text{geçen süre}}{\\text{bir adımın süresi}}$.',
      hook: { icon: '🪷', cue: 'İkiye katlanan göl ne zaman yarı doluydu?', line: 'Yarısı, bir gün önceydi.', means: 'Son adım miktarı ikiye katlar; bu yüzden yarı dolu olduğu an sürenin yarısı değil, sondan bir önceki adımdır.' },
      check: (rng) => {
        const kind = pick(rng, ['geri', 'bolun', 'kalan']);
        if (kind === 'geri') {
          const [k, N, j] = [pick(rng, [2, 2, 3, 4]), int(rng, 12, 40), int(rng, 2, 4)]; const right = N - j;
          return quiz(rng, {
            stem: `Bir yosun her gün ${k} katı alan kaplıyor ve ${N}. günün sonunda havuzu tamamen kaplıyor. Havuzun $\\dfrac{1}{${k ** j}}$’${ek(k ** j, 'si').split('’')[1]} kaçıncı günün sonunda kaplıydı?`, right, valid: (v) => v > 0 && v < N,
            wrong: [[Math.round(N / k ** j), 'Alan günle doğru orantılı değil; geriye doğru böl.'], [Math.round(N / 2), 'Yarı süre, yarı alan demek değildir.'], [N - j - 1, 'Adımları yeniden say.'], [N - 1, `Bir gün önce $\\dfrac{1}{${k}}$’${ek(k, 'si').split('’')[1]} kaplıydı.`]],
            first: `Geriye her gün ${ek(k, 'e')} böl.`, solution: [`$${k ** j} = ${k}^{${j}}$: ${j} gün geri git.`, `$${N} - ${j} = ${right}$.`], data: { kind, k, N, part: k ** j },
          });
        }
        if (kind === 'bolun') {
          const [s, t, n] = [int(rng, 1, 5), pick(rng, [10, 15, 20, 30]), int(rng, 4, 12)]; const right = s + n;
          return quiz(rng, {
            stem: `Bir bakteri türü ${t} dakikada bir ikiye bölünüyor. Başlangıçta ${2 ** s} bakteri olduğuna göre ${t * n >= 60 && (t * n) % 60 === 0 ? `${(t * n) / 60} saat` : `${t * n} dakika`} sonra kaç bakteri olur?`, right: `$2^{${right}}$`,
            wrong: [[`$2^{${n}}$`, `Başlangıçtaki ${2 ** s} bakteriyi katmadın.`], [`$2^{${s * n}}$`, 'Çarpımda üsler toplanır.'], [`$2^{${right + 1}}$`, 'Bölünme sayısını yeniden say.'], [`$2^{${right - 1}}$`, null], [`$${2 ** s * 2}^{${n}}$`, 'Başlangıç sayısı üssün içine girmez.']],
            first: 'Önce kaç kez bölündüğünü bul.', solution: [`Bölünme sayısı: ${n}.`, `$${2 ** s} \\cdot 2^{${n}} = 2^{${s}} \\cdot 2^{${n}} = 2^{${right}}$.`], data: { kind, start: 2 ** s, n },
          });
        }
        const [d, n] = until(rng, () => [int(rng, 2, 5), int(rng, 2, 4)], ([x, y]) => x ** y <= 625); const A = d ** n * pick(rng, [1, 2, 3, 10]); const right = (A * (d - 1) ** n) / d ** n;
        return quiz(rng, {
          stem: `Bir yarışmada her turda kalanların $\\dfrac{1}{${d}}$’${ek(d, 'si').split('’')[1]} eleniyor. ${A} kişiyle başlayan yarışmada ${n} tur sonunda kaç kişi kalır?`, right, valid: (v) => v >= 0 && Number.isInteger(v),
          wrong: [[A / d ** n, 'Bu her turda yalnız eleneni bırakır; kalan pay farklı.'], [A - (A * n) / d, 'Her turda aynı sayı elenmez; kalan üzerinden hesaplanır.'], [(A * (d - 1)) / d, 'Bu yalnız birinci tur.'], [right + d, null]],
          first: `Her turda kalanın $\\dfrac{${d - 1}}{${d}}$’${ek(d, 'si').split('’')[1]} devam eder.`, solution: [`Kalan pay: $1 - \\dfrac{1}{${d}} = \\dfrac{${d - 1}}{${d}}$.`, `$${A} \\cdot \\left(\\dfrac{${d - 1}}{${d}}\\right)^{${n}} = ${right}$.`], data: { kind, A, d, n },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'siralama', title: 'Büyük kuvvetleri sırala', exam: 'TYT',
      see: '$2^{40}$, $3^{30}$, $5^{20}$ gibi hesaplanamayacak kadar büyük sayılar.',
      move: 'Üslerin EBOB’unu dışarı al: $(2^4)^{10}$, $(3^3)^{10}$, $(5^2)^{10}$. Sonra tabanları karşılaştır.',
      trap: 'Üssü büyük olan ya da tabanı büyük olan her zaman büyük değildir.',
      make: (rng) => {
        const g = pick(rng, [5, 6, 8, 10, 12]); const list = until(rng, () => shuffle(rng, [2, 3, 5, 7]).slice(0, 3).map((b) => [b, int(rng, 1, 5)]), (l) => { const v = l.map(([b, k]) => b ** k); return new Set(v).size === 3 && new Set(l.map((x) => x[1])).size === 3 && Math.max(...v) < 260 && l.map((x) => x[1]).reduce((x, y) => (function f(p, q) { return q ? f(q, p % q) : p; })(x, y)) === 1; }); const names = ['a', 'b', 'c']; const val = (i) => list[i][0] ** list[i][1]; const sorted = (f) => [0, 1, 2].sort((i, j) => f(i) - f(j)).map((i) => names[i]).join(' < '); const right = sorted(val);
        const all = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((o) => o.map((i) => names[i]).join(' < '));
        return quiz(rng, {
          stem: `$${list.map(([b, k], i) => `${names[i]} = ${b}^{${k * g}}`).join(', \\; ')}$ sayılarının sıralanışı hangisidir?`, right: `$${right}$`,
          wrong: [[`$${sorted((i) => list[i][1])}$`, 'Yalnız üslere baktın.'], [`$${sorted((i) => list[i][0])}$`, 'Yalnız tabanlara baktın.'], ...shuffle(rng, all).map((o) => [`$${o}$`, null])],
          solution: [`Ortak üs ${g}: ${list.map(([b, k], i) => `$${names[i]} = (${b}^{${k}})^{${g}} = ${val(i)}^{${g}}$`).join(', ')}.`, `Tabanlara göre: $${right}$.`], data: { list: list.map(([b, k]) => [b, k * g]) },
        });
      },
    },
    {
      id: 'taban-esitle', title: 'Üslü denklem', exam: 'TYT',
      see: '$4^{x+1} = 8^{x-1}$: bilinmeyen üste.',
      move: 'İki tarafı aynı tabanda yaz, üsleri eşitle.',
      trap: '$4^{x+1} = 2^{2(x+1)}$: üssün **tamamı** çarpılır, yalnız $x$ değil.',
      make: (rng) => {
        const [p, a, b, s, t] = until(rng, () => [pick(rng, [2, 3, 5]), int(rng, 1, 5), int(rng, 1, 5), int(rng, -4, 6), int(rng, -4, 6)], ([q, u, v, m, n]) => u !== v && q ** Math.max(u, v) <= 243 && m !== n && (v * n - u * m) % (u - v) === 0 && v * n !== u * m); const right = (b * t - a * s) / (a - b);
        return quiz(rng, {
          stem: `$${p ** a}^{${shift(s)}} = ${p ** b}^{${shift(t)}}$ olduğuna göre $x$ kaçtır?`, right,
          wrong: [[Number.isInteger((t - s) / (a - b)) ? (t - s) / (a - b) : null, 'Üssün yalnız $x$’ini çarptın; sabit de çarpılır.'], [-right, 'Terimleri taşırken işareti karıştırdın.'], [t - s, 'Tabanlar eşit değil; önce eşitle.'], [right + 1, null], [right - 1, null]],
          solution: [`$${p}^{${a}(${shift(s)})} = ${p}^{${b}(${shift(t)})}$.`, `$${a}(${shift(s)}) = ${b}(${shift(t)})$.`, `$x = ${right}$.`], data: { A: [p ** a, s], B: [p ** b, t], p },
        });
      },
    },
    {
      id: 'bire-esit', title: 'Kuvvet 1’e eşitse', exam: 'AYT',
      see: '$(x - 3)^{x + 2} = 1$: hem tabanda hem üste $x$ var.',
      move: 'Üç durumu sırayla dene: üs 0; taban 1; taban $-1$ ve üs çift.',
      trap: 'Üs 0 iken taban da 0 ise ifade tanımsızdır. Taban $-1$ iken üssün çift olduğunu denetle.',
      make: (rng) => {
        const [a, b] = until(rng, () => [int(rng, -6, 7), int(rng, -6, 7)], ([p, q]) => p && q && p + q !== 0); const zero = -b; const one = a + 1; const minus = a - 1; const even = (minus + b) % 2 === 0; const roots = [...new Set([zero, one, ...(even ? [minus] : [])])]; const kind = pick(rng, ['toplam', 'kac']); const right = kind === 'toplam' ? roots.reduce((x, y) => x + y, 0) : roots.length;
        return quiz(rng, {
          stem: `$(x ${signed(-a)})^{x ${signed(b)}} = 1$ eşitliğini sağlayan ${kind === 'toplam' ? '$x$ tam sayılarının toplamı kaçtır?' : 'kaç tane $x$ tam sayısı vardır?'}`, right, valid: kind === 'kac' ? (v) => v >= 0 && v <= 5 : undefined,
          wrong: kind === 'kac' ? [[1, 'Üs 0 dışında iki durum daha var.'], [2, even ? 'Taban $-1$ iken üs çift çıkıyor; o da çözüm.' : null], [3, even ? null : 'Taban $-1$ iken üs tek; bu kök olmaz.'], [0, null]] : [[zero, 'Yalnız üssü 0 yapan değeri aldın.'], [zero + one, even ? 'Taban $-1$ ve üs çift durumunu atladın.' : null], [zero + one + minus, even ? null : 'Taban $-1$ iken üs tek çıkıyor; bu kök olmaz.'], [one, null]],
          solution: [`Üs 0: $x = ${zero}$, taban $${zero - a}$, uygun.`, `Taban 1: $x = ${one}$.`, `Taban $-1$: $x = ${minus}$, üs $${minus + b}$: ${even ? 'çift, uygun' : 'tek, olmaz'}.`, `Cevap $${right}$.`], data: { a, b, kind },
        });
      },
    },
    {
      id: 'basamak-sayisi', title: 'Kaç basamaklı?', exam: 'TYT',
      see: '$4^{6} \\cdot 5^{10}$ kaç basamaklı: 2’lerle 5’ler bir arada.',
      move: '2 ile 5’i eşleştirip $10^n$ yap. Kalan çarpanın basamak sayısına $n$ sıfır ekle.',
      trap: 'Üsler eşit değilse artan çarpanı hesaplamayı unutma.',
      make: (rng) => {
        const [m, n] = until(rng, () => [int(rng, 2, 9), int(rng, 6, 18)], ([p, q]) => 2 * p !== q && Math.abs(2 * p - q) <= 5); const tens = Math.min(2 * m, n); const rest = 2 * m > n ? 2 ** (2 * m - n) : 5 ** (n - 2 * m); const right = tens + String(rest).length;
        return quiz(rng, {
          stem: `$4^{${m}} \\cdot 5^{${n}}$ sayısı kaç basamaklıdır?`, right, valid: (v) => v > 0,
          wrong: [[tens, `Artan $${rest}$ çarpanının basamaklarını eklemedin.`], [tens + 1, String(rest).length > 1 ? `$${rest}$ bir basamaklı değil.` : null], [m + n, 'Üsleri toplamak basamak sayısını vermez.'], [Math.max(2 * m, n) + 1, 'Eşleşen çift sayısı küçük olan üstür.']],
          solution: [`$4^{${m}} = 2^{${2 * m}}$.`, `${tens} tane 2 ile ${tens} tane 5 eşleşir: $10^{${tens}}$. Artan çarpan ${rest}.`, `$${rest} \\cdot 10^{${tens}}$: ${String(rest).length} + ${tens} = ${right} basamak.`], data: { m, n },
        });
      },
    },
    {
      id: 'ortak-us', title: 'Aynı üs, farklı taban', exam: 'TYT',
      see: '$a = 2^{x}$ verilmiş; $8^{x}$ ya da $2^{x+3}$, $a$ türünden isteniyor.',
      move: 'İsteneni $2^x$’in kuvveti ya da katı olarak yaz: $8^x = (2^x)^3$, $2^{x+3} = 8 \\cdot 2^x$.',
      trap: '$2^{x+3}$ ile $8^x$’i karıştırma: birinde 3 eklenir, öbüründe çarpılır.',
      make: (rng) => {
        const p = pick(rng, [2, 3, 5]); const k = int(rng, 2, 3); const s = int(rng, 1, 3); const [u, v] = [p ** k, p ** s]; const minus = rng() < 0.4; const right = minus ? `$\\dfrac{a^{${k}}}{${v}}$` : `$${v}a^{${k}}$`; const L = lcm(k, s);
        return quiz(rng, {
          stem: `$${p}^{x} = a$ olduğuna göre $${u}^{x} ${minus ? '\\div' : '\\cdot'} ${p}^{${s}}$ ifadesinin $a$ türünden eşiti hangisidir?`, right,
          wrong: [[minus ? `$${v}a^{${k}}$` : `$\\dfrac{a^{${k}}}{${v}}$`, minus ? 'Bölme var, çarpma değil.' : 'Çarpma var, bölme değil.'], [`$a^{${k + s}}$`, `$${p}^{${s}}$ sabit bir sayıdır: ${v}.`], [`$${k}a ${minus ? '-' : '+'} ${v}$`, `$${u}^x = (${p}^x)^{${k}}$: kuvvet, kat değil.`], [`$${v * k}a$`, `$${u}^x = (${p}^x)^{${k}}$: kuvvet, kat değil.`], [`$a^{${L + 4}}$`, null]],
          solution: [`$${u}^x = (${p}^{${k}})^x = (${p}^x)^{${k}} = a^{${k}}$.`, `$${p}^{${s}} = ${v}$.`, `Cevap ${right}.`], data: { p, u, v, minus },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0636', stop: 'sifir-eksi-us', first: 'Önce iki büyütmeyi çarp; $10^{-3}$ çarpanını sona bırak.', steps: ['Büyütme $4 \\cdot 40 = 160$ kat.', '$12{,}5 \\cdot 160 = 2000$.', '$2000 \\cdot 10^{-3} = 2$ mm.'] },
    { code: 'TYT-0634', stop: 'kurallar', first: 'Bir okulda mesaj alan kişi sayısını bul (müdürü unutma), sonra çarpanlara ayır.' },
    { code: 'TYT-0644', stop: 'kurallar', first: 'Önce hangi üssün hesaplandığına bak: parantez içi mi, tepedeki mi?' },
    { code: 'TYT-0642', stop: 'toplama', first: 'Her adımda eklenen mandal ikiye katlanıyor; farkı ortak paranteze al.', steps: ['Her adımda eklenen iki katına çıkar: 1, 2, 4, … $n$. adımda $2^{n-1}$.', 'Aradaki fark 11. ve 12. adımın mandalları: $2^{10} + 2^{11}$.', '$2^{10}(1 + 2) = 3 \\cdot 2^{10}$.'] },
    { code: 'TYT-0630', stop: 'buyume', first: 'Her adımda bütün parçalar üçe bölünüyor: kaç adım var?' },
    { code: 'TYT-0632', stop: 'buyume', first: 'Elenen değil, **kalan** oranı yaz.' },
    { code: 'TYT-0646', first: 'Nesiller arası çarpan sabit: iki adım, çarpanın karesi.', steps: ['Oran $r$: 2. nesilden 4. nesile iki kez çarpılır, $10^8 \\cdot r^2 = 4 \\cdot 10^{12}$.', '$r^2 = 4 \\cdot 10^4$, $r = 200$.', '$10^8 : 200 = 5 \\cdot 10^5$.'] },
    { code: 'TYT-0640', first: 'Dört yıl bir oran, dört yıl öbür oran: aynı üs altında çarp.', steps: ['$\\dfrac{1}{10}$ artış $\\dfrac{11}{10}$ ile, $\\dfrac{1}{11}$ artış $\\dfrac{12}{11}$ ile çarpmaktır.', '$810\\,000 \\cdot \\left(\\dfrac{11}{10}\\right)^4 \\cdot \\left(\\dfrac{12}{11}\\right)^4 = 81 \\cdot 10^4 \\cdot \\dfrac{12^4}{10^4}$.', '$3^4 \\cdot 12^4 = 36^4 = 6^8$.'] },
    { code: 'TYT-0638', first: 'Her sayıyı 3’ün kuvveti ya da bir sayının küpü olarak yazmayı dene.', steps: ['$8 = 2^3$, $64 = 4^3$: kuvvet 3.', '$9 = 3^2$, $81 = 3^4$: taban 3.', '$36 = 6^2$: 3 yok. Silinen 36.'] },
    { code: 'TYT-0544', stop: 'kurallar', first: 'Sembolleri kurala göre kuvvetli yaz, sonra çarpımı aynı kalıba geri sok.', steps: ['İçinde 1 yazan kare: $4 \\cdot 1^4 = 4$. İçinde 3 yazan üçgen: $3 \\cdot 3^3 = 3^4$.', 'Çarpım: $4 \\cdot 3^4$.', 'Kalıp $n \\cdot a^n$: $n = 4$, $a = 3$. İçinde 3 yazan **kare**.'] },
    { code: 'AYT_Sayisal-0019', first: '17’yi 2’nin ve 3’ün birer kuvvetinin toplamı olarak yaz; deneyecek çok az seçenek var.', steps: ['3’ün 17’den küçük kuvvetleri 3 ve 9. $17 - 3 = 14$, 2’nin kuvveti değil. $17 - 9 = 8 = 2^3$.', '$a = 3$, $b = 2$.', '$2^2 + 3^c = 85$, $3^c = 81$, $c = 4$.', '$3 + 2 + 4 = 9$.'] },
    { code: 'AYT_Sayisal-0015', first: 'Üstü çizili olan 99’a alttan, altı çizili olan 100’e üstten en yakın sayı. İki listeyi ayrı yaz.', steps: ['3 ile 5: $3^m \\cdot 5^n$ biçiminde 100’den büyük en küçük sayı. $5^3 = 125$, $3^3 \\cdot 5 = 135$, $3^5 = 243$: en küçüğü $125$.', '2 ile 3: $2^m \\cdot 3^n$ biçiminde 100’den küçük en büyük sayı. $3^4 = 81$, $2^3 \\cdot 3^2 = 72$, $2^5 \\cdot 3 = 96$: en büyüğü $96$.', '$125 - 96 = 29$.'] },
  ],
};
