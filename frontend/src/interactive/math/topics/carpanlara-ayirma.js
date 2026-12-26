import { coef, int, pick, quiz, range, signed, until } from '../make.js';

/** x + p, x² + bx + c gibi ifadeler (0 olan terim yazılmaz). */
const lin = (p) => (p ? `x ${signed(p)}` : 'x');
const quad = (b, c) => `x^{2}${b ? ` ${b > 0 ? '+' : '-'} ${coef(Math.abs(b), 'x')}` : ''}${c ? ` ${signed(c)}` : ''}`;
const boxes = (s) => s.m * (s.b - s.m);

export default {
  id: 'carpanlara-ayirma',
  scenes: {
    parcalar: { title: 'Dört dikdörtgeni birleştir', initial: { a: 2, b: 3, x: 5, y: 3, gx: 1, gy: 1 }, smooth: ['gx', 'gy'] },
    lkes: { title: 'Kareden kare kes', initial: { a: 6, b: 2, t: 0 }, smooth: ['t'] },
    kare: { title: '(a + b)² karesinin içi', initial: { a: 4, b: 1 } },
    karo: { title: 'Karoları dikdörtgene diz', initial: { b: 7, c: 12, m: 1 } },
    delik: { title: 'Sadeleşince kalan delik', initial: { x: 1, wrong: false }, smooth: ['x'] },
  },
  stops: [
    {
      id: 'ortak', short: 'Ortak parantez', title: 'Aynı kenarı olan dikdörtgenler birleşir',
      scene: 'parcalar', setup: { a: 2, b: 3, x: 5, y: 3, gx: 1, gy: 1 },
      wonder: {
        say: '$7 \\cdot 38 + 7 \\cdot 62$ işlemini kâğıtsız yapacaksın.',
        ask: 'En kolay yol hangisi?',
        options: ['İki çarpımı ayrı yapıp toplamak', '$7 \\cdot (38 + 62)$'], answer: 1,
        why: 'İkisi de “7’li sıra”. Yan yana koyunca $7 \\cdot 100 = 700$. Ortak parantez, işi böyle küçültür.',
      },
      mission: {
        say: 'Dört dikdörtgenin alanları $ax$, $bx$, $ay$, $by$. Kenarı aynı olanları birleştir.',
        goals: [{ text: 'Genişliği aynı olanları alt alta birleştir.', done: (s) => s.gy === 0 }, { text: 'Hepsini **tek** dikdörtgen yap.', done: (s) => s.gx === 0 && s.gy === 0 }],
        hints: ['Mavilerin genişliği $x$, kırmızıların $y$.', 'Kalan iki parçanın yüksekliği aynı: $a + b$.'],
        sample: { gx: 0, gy: 0 },
      },
      story: [
        { say: 'Dört ayrı alan: $ax + bx + ay + by$.', set: { a: 2, b: 3, x: 5, y: 3, gx: 1, gy: 1 } },
        { say: 'Mavilerin genişliği aynı ($x$): birleşince $x(a + b)$. Kırmızılar: $y(a + b)$.', set: { gy: 0 } },
        { say: 'Şimdi yükseklikler aynı: $a + b$. Onu da paranteze al.', set: {} },
        { say: 'Tek dikdörtgen: $(a + b)(x + y)$. $5 \\cdot 8 = 40$.', set: { gx: 0 } },
        { say: 'Ters yönü dağılmadır: dikdörtgeni kesersen dört parça geri gelir. Çarpanlara ayırmak, alanı kenarlarına çevirmektir.', set: { gx: 1, gy: 1 } },
      ],
      rule: '1. Her terimde ortak olanı parantez dışına al.\n2. Hepsinde ortak yoksa ikişerli grupla; **aynı** parantez çıkmalı.\n3. O parantezi de ortak çarpan yap.\n\n$b - a = -(a - b)$: gerekirse eksi paranteze al.',
      hook: { icon: '🧱', cue: 'ax + bx + ay + by nasıl çarpanlara ayrılır?', line: 'Kenarı aynı olanı yan yana koy.', means: 'Her terim bir dikdörtgenin alanıdır. Ortak kenarı olan parçalar birleşir; sonunda tek dikdörtgenin iki kenarı çarpanları verir.' },
      check: (rng) => {
        const [S, T, sg, find] = until(rng, () => [int(rng, 2, 12), int(rng, 2, 12), pick(rng, [1, 1, -1]), rng() < 0.4], ([p, q]) => p !== q && p * q > 9); const text = sg > 0 ? 'ax + ay + bx + by' : 'ax - ay + bx - by'; const second = sg > 0 ? 'x + y' : 'x - y'; const right = find ? T : S * T;
        return quiz(rng, {
          stem: find ? `$a + b = ${S}$ ve $${text} = ${S * T}$ olduğuna göre $${second}$ kaçtır?` : `$a + b = ${S}$ ve $${second} = ${T}$ olduğuna göre $${text}$ ifadesinin değeri kaçtır?`, right, valid: (v) => v > 0,
          wrong: find ? [[S * T - S, 'Toplam değil çarpım: verilen sayıyı böl.'], [S * T, 'Bu bütün alan; bir kenarı istendi.'], [S + T, null]] : [[S + T, 'Çarpanlar çarpılır, toplanmaz.'], [2 * S * T, 'Her terim bir kez kullanılır.'], [S * T + S, null], [S * S + T, null]],
          first: `$a$’lıları ve $b$’lileri grupla: $a(${second}) + b(${second})$.`,
          solution: [`$${text} = a(${second}) + b(${second})$.`, `$= (a + b)(${second})$.`, find ? `$${S * T} \\div ${S} = ${T}$.` : `$${S} \\cdot ${T} = ${S * T}$.`], data: { S, T: find ? null : T, sg, total: find ? S * T : null },
        });
      },
    },
    {
      id: 'kare-farki', short: 'a² − b²', title: 'İki kare farkı, aslında bir dikdörtgendir',
      scene: 'lkes', setup: { a: 6, b: 2, t: 0 },
      wonder: {
        say: '$101^2 - 99^2$ kaç eder? Kâğıt yok.',
        ask: 'Hangisi doğru?',
        options: ['$2^2 = 4$', '$2 \\cdot 200 = 400$', 'Kareleri almadan bulunmaz'], answer: 1,
        why: 'Kareler farkı, fark ile toplamın çarpımıdır: $(101 - 99)(101 + 99) = 2 \\cdot 200$.',
      },
      mission: {
        say: 'Kenarı $a$ olan kareden kenarı $b$ olan kare kesildi. Turuncu parçayı döndür.',
        goals: [{ text: 'L biçimini **dikdörtgene** çevir.', done: (s) => s.t === 1 }, { text: 'Alanı **21** olan bir L kur, onu da dikdörtgen yap.', done: (s) => s.t === 1 && s.a ** 2 - s.b ** 2 === 21 }],
        hints: ['“Döndür” düğmesine bas.', '$25 - 4 = 21$.'],
        sample: { a: 5, b: 2, t: 1 },
      },
      story: [
        { say: '$6 \\times 6$ kareden $2 \\times 2$ kare kesildi. Kalan $36 - 4 = 32$.', set: { a: 6, b: 2, t: 0 } },
        { say: 'Üstteki parça $4 \\times 2$, alttaki $6 \\times 4$. İkisinin de bir kenarı $a - b = 4$.', set: {} },
        { say: 'Üsttekini döndürüp yana koy.', set: { t: 1 } },
        { say: 'Dikdörtgen: $(6 - 2) \\cdot (6 + 2) = 4 \\cdot 8 = 32$.', set: {} },
        { say: 'Harfle: $a^2 - b^2 = (a - b)(a + b)$. $a^2 + b^2$ için böyle bir ayrılış yok.', set: {} },
      ],
      rule: '$a^2 - b^2 = (a - b)(a + b)$\n\nTanı: iki terim, ikisi de kare, aralarında **eksi**.\n- $x^2 - 9 = (x - 3)(x + 3)$\n- $4x^2 - 25 = (2x - 5)(2x + 5)$\n- $x^4 - 16 = (x^2 - 4)(x^2 + 4)$: bir daha ayrılır.',
      hook: { icon: '✂️', cue: 'a² − b² nasıl çarpanlara ayrılır?', line: 'Kes, döndür: fark çarpı toplam.', means: 'Kareden kare kesilince kalan L, tek kesimle dikdörtgene döner. Kısa kenarı fark, uzun kenarı toplamdır.' },
      check: (rng) => {
        const kind = pick(rng, ['sayi', 'carp', 'bol']);
        if (kind === 'sayi') { const [a, k] = [int(rng, 21, 160), int(rng, 1, 5)]; const b = a - 2 * k; const right = (a - b) * (a + b); return quiz(rng, { stem: `$${a}^{2} - ${b}^{2}$ işleminin sonucu kaçtır?`, right, step: 4, valid: (v) => v > 0, wrong: [[(a - b) ** 2, 'Kareler farkı, farkın karesi değildir.'], [a + b, 'Farkla çarpmayı unuttun.'], [right / 2, null], [2 * (a + b) + a - b, null]], first: 'Farkı ve toplamı yaz.', solution: [`$(${a} - ${b})(${a} + ${b})$.`, `$= ${a - b} \\cdot ${a + b} = ${right}$.`], data: { kind, a, b } }); }
        const [S, D] = until(rng, () => [int(rng, 5, 20), int(rng, 2, 9)], ([p, q]) => p > q); const right = kind === 'carp' ? S * D : S;
        return quiz(rng, {
          stem: kind === 'carp' ? `$x + y = ${S}$ ve $x - y = ${D}$ olduğuna göre $x^{2} - y^{2}$ kaçtır?` : `$x^{2} - y^{2} = ${S * D}$ ve $x - y = ${D}$ olduğuna göre $x + y$ kaçtır?`, right, valid: (v) => v > 0,
          wrong: kind === 'carp' ? [[S * S - D * D, '$x$ ve $y$ yerine toplam ve farkı koydun.'], [S + D, 'Çarpılır, toplanmaz.'], [D * D, null], [S * D + D, null]] : [[S * D - D, 'Çıkarma değil bölme gerekir.'], [S + D, null], [S * D, 'Bu kareler farkı.']],
          first: '$x^2 - y^2 = (x - y)(x + y)$ yaz.', solution: [`$x^2 - y^2 = (x - y)(x + y)$.`, kind === 'carp' ? `$${D} \\cdot ${S} = ${S * D}$.` : `$${S * D} \\div ${D} = ${S}$.`], data: { kind, S: kind === 'carp' ? S : null, D, total: S * D },
        });
      },
    },
    {
      id: 'tam-kare', short: '(a + b)²', title: 'Karenin içinde iki dikdörtgen daha var',
      scene: 'kare', setup: { a: 4, b: 1 },
      wonder: {
        say: 'Kenarı 3 ve kenarı 2 olan iki bahçe var. Komşunun bahçesinin kenarı $3 + 2 = 5$.',
        ask: 'Komşunun alanı ikinizin toplamı mı?',
        options: ['Evet: $3^2 + 2^2 = 5^2$', 'Hayır: 25, 13’ten büyük'], answer: 1,
        why: '$25 = 9 + 4 + 12$. Fazlalık, iki tane $3 \\times 2$ dikdörtgen: $2ab$.',
      },
      mission: {
        say: 'Kenarı $a + b$ olan karenin dört parçasına bak. $a$ ve $b$’yi değiştir.',
        goals: [{ text: 'İki dikdörtgenin toplamı **12** olsun.', done: (s) => 2 * s.a * s.b === 12 }, { text: '$a + b = 7$ ve $a^2 + b^2 = 25$ yap.', done: (s) => s.a + s.b === 7 && s.a ** 2 + s.b ** 2 === 25 }],
        hints: ['$2ab = 12$ ise $ab = 6$.', '25, iki karenin toplamı: 9 ve 16.'],
        sample: { a: 4, b: 3 },
      },
      story: [
        { say: 'Kenar $a + b = 3 + 2$. Bütün alan 25.', set: { a: 3, b: 2 } },
        { say: 'Köşedeki kareler: $a^2 = 9$ ve $b^2 = 4$.', set: {} },
        { say: 'Kalan iki dikdörtgen eş: $ab = 6$, ikisi 12.', set: {} },
        { say: '$(a + b)^2 = a^2 + 2ab + b^2$.', set: {} },
        { say: 'Tersten: toplam 7, çarpım 12 ise $a^2 + b^2 = 7^2 - 2 \\cdot 12 = 25$. $a$ ve $b$’yi bulmaya gerek yok.', set: { a: 4, b: 3 } },
      ],
      rule: '- $(a + b)^2 = a^2 + 2ab + b^2$\n- $(a - b)^2 = a^2 - 2ab + b^2$\n\nSoruda toplam ve çarpım verilmişse:\n$a^2 + b^2 = (a + b)^2 - 2ab = (a - b)^2 + 2ab$',
      hook: { icon: '🪟', cue: '(a + b)² açılımında ne unutulur?', line: 'Pencerenin iki camını unutma: 2ab.', means: 'Kenarı a + b olan kare dört cama ayrılır. İki köşe kare a² ve b², kalan iki cam birbirinin aynısıdır ve toplamı 2ab eder.' },
      check: (rng) => {
        const kind = pick(rng, ['toplam', 'fark', 'carpim']); const [x, y] = until(rng, () => [int(rng, 1, 9), int(rng, -6, 8)], ([p, q]) => q !== 0 && p > q && p + q > 1); const S = x + y; const D = x - y; const P = x * y; const Q = x * x + y * y; const right = kind === 'carpim' ? P : Q;
        return quiz(rng, {
          stem: kind === 'toplam' ? `$x + y = ${S}$ ve $x \\cdot y = ${P}$ olduğuna göre $x^{2} + y^{2}$ kaçtır?` : kind === 'fark' ? `$x - y = ${D}$ ve $x \\cdot y = ${P}$ olduğuna göre $x^{2} + y^{2}$ kaçtır?` : `$x + y = ${S}$ ve $x^{2} + y^{2} = ${Q}$ olduğuna göre $x \\cdot y$ kaçtır?`, right,
          wrong: kind === 'carpim' ? [[2 * P, '2’ye bölmeyi unuttun: çıkan $2xy$.'], [S * S - Q === 2 * P ? S * S : 0, null], [Q - S * S, 'İşareti ters aldın.'], [Q - S, null]] : [[kind === 'toplam' ? S * S : D * D, '$2xy$ terimini unuttun.'], [kind === 'toplam' ? S * S + 2 * P : D * D - 2 * P, 'İşareti ters aldın.'], [kind === 'toplam' ? S * S - P : D * D + P, 'Çarpımın iki katı gerekir.'], [S + P, null]],
          first: kind === 'fark' ? '$(x - y)^2$ açılımını yaz.' : '$(x + y)^2$ açılımını yaz.',
          solution: kind === 'toplam' ? [`$x^2 + y^2 = (x + y)^2 - 2xy$.`, `$= ${S * S} ${signed(-2 * P)} = ${Q}$.`] : kind === 'fark' ? [`$x^2 + y^2 = (x - y)^2 + 2xy$.`, `$= ${D * D} ${signed(2 * P)} = ${Q}$.`] : [`$2xy = (x + y)^2 - (x^2 + y^2) = ${S * S} - ${Q} = ${2 * P}$.`, `$xy = ${P}$.`],
          lab: y > 0 && x + y <= 8 ? { scene: 'kare', state: { a: x, b: y } } : undefined, data: { kind, S: kind === 'fark' ? null : S, D: kind === 'fark' ? D : null, P: kind === 'carpim' ? null : P, Q: kind === 'carpim' ? Q : null },
        });
      },
    },
    {
      id: 'uc-terimli', short: 'x² + bx + c', title: 'Çarpımı c, toplamı b olan iki sayı',
      scene: 'karo', setup: { b: 7, c: 12, m: 1 },
      wonder: {
        say: 'Elinde 1 büyük kare ($x^2$), 7 çubuk ($x$) ve 12 küçük kare (1) var.',
        ask: 'Hepsiyle boşluksuz bir dikdörtgen kurulur mu?',
        options: ['Kurulmaz', 'Kurulur: çubukları 3’e 4 ayırırım', 'Kurulur: çubukları 6’ya 1 ayırırım'], answer: 1,
        why: 'Çubukları sağa 3, alta 4 koyunca köşede $3 \\cdot 4 = 12$ boşluk kalır; tam 12 küçük kare sığar.',
      },
      mission: {
        say: 'Çubukların bir kısmı sağda, kalanı altta. Köşe küçük karelerle dolmalı: boşluk da artık da kalmasın.',
        goals: [{ text: '$x^2 + 7x + 12$ için dikdörtgeni tamamla.', done: (s) => s.b === 7 && s.c === 12 && boxes(s) === 12 }, { text: '$x^2 + 8x + 12$ için de tamamla.', done: (s) => s.b === 8 && s.c === 12 && boxes(s) === 12 }],
        hints: ['Toplamı 7, çarpımı 12 olan iki sayı.', 'Toplamı 8, çarpımı 12 olan iki sayı.'],
        sample: { b: 8, c: 12, m: 2 },
      },
      story: [
        { say: '7 çubuğu 1’e 6 ayırdık: köşe $1 \\cdot 6 = 6$ kare alıyor, 6 kare artıyor.', set: { b: 7, c: 12, m: 1 } },
        { say: '2’ye 5: köşe 10 alıyor, 2 artıyor.', set: { m: 2 } },
        { say: '3’e 4: köşe tam 12. Dikdörtgen kapandı.', set: { m: 3 } },
        { say: 'Kenarlar $x + 3$ ve $x + 4$: $x^2 + 7x + 12 = (x + 3)(x + 4)$.', set: {} },
        { say: 'İşaretli sayılarda da aynı arama: $x^2 - x - 12$ için çarpım $-12$, toplam $-1$: $(x - 4)(x + 3)$.', set: {} },
      ],
      rule: '$x^2 + bx + c = (x + m)(x + n)$, burada $m \\cdot n = c$ ve $m + n = b$.\n\n- $c > 0$: iki sayı aynı işaretli.\n- $c < 0$: zıt işaretli; büyük olanın işareti $b$’nin işareti.\n- Sağlama: çarp, ortadaki terime bak.',
      hook: { icon: '🔑', cue: 'x² + bx + c hangi iki sayıyla ayrılır?', line: 'Çarpımı son, toplamı orta.', means: 'Çubukları iki kenara paylaştırınca sayıları toplanır (orta terim); köşede açılan boşluk çarpımlarıdır (son terim).' },
      check: (rng) => {
        const [p, q] = until(rng, () => [int(rng, -9, 9), int(rng, -9, 9)], ([u, v]) => u && v && u !== v && u + v !== 0); const [b, c] = [p + q, p * q]; const no = (r) => (r === p || r === q ? null : `$${lin(r)}$`);
        return quiz(rng, {
          stem: `$${quad(b, c)}$ ifadesinin çarpanlarından biri hangisidir?`, right: `$${lin(p)}$`,
          wrong: [[no(-p), 'İşaretini ters aldın; çarpıp ortadaki terime bak.'], [no(-q), 'İşaretini ters aldın; çarpıp ortadaki terime bak.'], [no(b), 'Bu, toplamın kendisi.'], [no(c), 'Bu, çarpımın kendisi.'], [no(p + 1), null], [no(q + 2), null], [no(p - 3), null]],
          first: `Çarpımı $${c}$, toplamı $${b}$ olan iki sayı bul.`,
          solution: [`$${p} \\cdot ${q < 0 ? `(${q})` : q} = ${c}$ ve $${p} ${signed(q)} = ${b}$.`, `$${quad(b, c)} = (${lin(p)})(${lin(q)})$.`], lab: p > 0 && q > 0 && b <= 8 && c <= 16 ? { scene: 'karo', state: { b, c, m: p } } : undefined, data: { b, c },
        });
      },
    },
    {
      id: 'sadelestirme', short: 'Sadeleştirme', title: 'Yalnız çarpanlar sadeleşir, terimler değil',
      scene: 'delik', setup: { x: 1, wrong: false },
      wonder: {
        say: 'Bir öğrenci $\\dfrac{x^2 - 9}{x - 3}$ ifadesinde $x^2$ ile $x$’i, 9 ile 3’ü sadeleştirdi: $x - 3$ buldu.',
        ask: '$x = 5$ koyunca ne görürsün?',
        options: ['İkisi de aynı çıkar', 'İfade 8, onun bulduğu 2'], answer: 1,
        why: '$\\dfrac{25 - 9}{5 - 3} = 8$ ama $5 - 3 = 2$. Toplama ve çıkarmada terim silinmez; önce çarpanlara ayrılır.',
      },
      mission: {
        say: 'Mavi çizgi $\\dfrac{x^2 - 9}{x - 3}$. $x$’i kaydır.',
        goals: [{ text: 'İfadenin **tanımsız** olduğu $x$’i bul.', done: (s) => s.x === 3 }, { text: 'Sonucu **10** yapan $x$’i bul.', done: (s) => s.x === 7 }],
        hints: ['Payda ne zaman 0 olur?', '$x + 3 = 10$.'],
        sample: { x: 7 },
      },
      story: [
        { say: '$x = 5$: $\\dfrac{16}{2} = 8$.', set: { x: 5, wrong: false } },
        { say: 'Payı ayır: $x^2 - 9 = (x - 3)(x + 3)$. $x - 3$ hem üstte hem altta çarpan: sadeleşir.', set: {} },
        { say: 'Kalan $x + 3$. Mavi çizgi tam bu doğru.', set: { x: 5 } },
        { say: 'Tek fark $x = 3$: payda 0, ifade tanımsız. Çizgide bir delik var.', set: { x: 3 } },
        { say: 'Terimleri silen öğrencinin çizgisi (kırmızı) bambaşka bir doğru.', set: { x: 5, wrong: true } },
      ],
      rule: '1. Payı ve paydayı çarpanlarına ayır.\n2. **Ortak çarpanı** sadeleştir; terim silme.\n3. Paydayı 0 yapan değerler, sadeleşseler bile tanım dışıdır.\n\nBölmede ikinci kesri ters çevirip çarp.',
      hook: { icon: '🕳️', cue: 'x² − 9 bölü x − 3 neden x − 3 değil?', line: 'Çarpan çıkar, terim çıkmaz; yerinde delik kalır.', means: 'Bölme yalnız çarpmayı geri alır. Toplanan parçalar silinemez. Silinen çarpanın sıfırı ise ifadede bir delik olarak kalır.' },
      check: (rng) => {
        const [a, b, c] = until(rng, () => [int(rng, -6, 6), int(rng, -6, 6), int(rng, -6, 6)], (l) => l.every((v) => v) && new Set(l).size === 3 && l[0] + l[1] !== 0 | l[0] + l[2] !== 0); const f = (u, v) => `$\\dfrac{${lin(u)}}{${lin(v)}}$`;
        return quiz(rng, {
          stem: `$\\dfrac{${quad(a + b, a * b)}}{${quad(a + c, a * c)}}$ ifadesinin sadeleşmiş biçimi hangisidir?`, right: f(b, c),
          wrong: [[f(a, c), `Ortak çarpan $${lin(a)}$ silinir, kalmaz.`], [f(b, a), `Ortak çarpan $${lin(a)}$ silinir, kalmaz.`], [f(-b, -c), 'İşaretleri ters aldın.'], [f(c, b), 'Pay ile payda yer değiştirmiş.'], [f(b, -c), null], [f(-b, c), null]],
          first: 'Payı ve paydayı ayrı ayrı çarpanlarına ayır.',
          solution: [`Pay: $(${lin(a)})(${lin(b)})$. Payda: $(${lin(a)})(${lin(c)})$.`, `$${lin(a)}$ sadeleşir: ${f(b, c)}.`], data: { a, b, c },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'sabit-ekle', title: 'Eksik köşeyi ekle', exam: 'TYT',
      see: '$xy + 3x + 2y = 29$ ve “$x$, $y$ pozitif tam sayı”.',
      move: 'İki tarafa $3 \\cdot 2$ ekle: $(x + 2)(y + 3) = 35$. Sonra çarpanları dene.',
      trap: '$x$’in katsayısı $y$’nin parantezine gider: $3x$ varsa parantez $(y + 3)$.',
      make: (rng) => {
        const solve = (p, q, N) => range(1, N).filter((x) => { const y = (N - p * x) / (x + q); return Number.isInteger(y) && y > 0; }).map((x) => [x, (N - p * x) / (x + q)]);
        const [p, q, N, x, y] = until(rng, () => { const [u, v, a, b] = [int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 9), int(rng, 1, 9)]; return [u, v, a * b + u * a + v * b, a, b]; }, ([u, v, n]) => u !== v && solve(u, v, n).length === 1); const M = N + p * q;
        return quiz(rng, {
          stem: `$x$ ve $y$ pozitif tam sayılardır. $xy + ${coef(p, 'x')} + ${coef(q, 'y')} = ${N}$ olduğuna göre $x + y$ kaçtır?`, right: x + y, valid: (v) => v > 0,
          wrong: [[x + y + p + q, 'Parantezlerin toplamını buldun; eklenen sayıları çıkar.'], [x + y + 1, null], [M, `Bu, parantezlerin çarpımı: $(x + ${q})(y + ${p})$.`], [x * y, 'Bu çarpım.']],
          solution: [`İki tarafa ${p * q} ekle: $(x + ${q})(y + ${p}) = ${M}$.`, `Uygun tek ayrılış: $${x + q} \\cdot ${y + p}$.`, `$x = ${x}$, $y = ${y}$; toplam ${x + y}.`], data: { p, q, N },
        });
      },
    },
    {
      id: 'bir-bolu', title: 'x + 1/x verilmiş', exam: 'TYT',
      see: '$x + \\dfrac{1}{x} = 3$ verilmiş; $x^2 + \\dfrac{1}{x^2}$ isteniyor.',
      move: 'Verilen eşitliğin karesini al: $x \\cdot \\dfrac{1}{x} = 1$ olduğu için ortadaki terim yalnız 2’dir.',
      trap: 'Toplamın karesinde $+2$, farkın karesinde $-2$ çıkar.',
      make: (rng) => {
        const k = int(rng, 3, 9); const minus = rng() < 0.4; const cube = !minus && rng() < 0.35; const right = cube ? k ** 3 - 3 * k : minus ? k * k + 2 : k * k - 2; const e = cube ? 3 : 2;
        return quiz(rng, {
          stem: `$x ${minus ? '-' : '+'} \\dfrac{1}{x} = ${k}$ olduğuna göre $x^{${e}} + \\dfrac{1}{x^{${e}}}$ kaçtır?`, right, valid: (v) => v > 0,
          wrong: cube ? [[k ** 3, 'Küp açılımındaki orta terimleri unuttun.'], [k ** 3 - 3, `Çıkarılan $3 \\cdot \\left(x + \\frac{1}{x}\\right) = ${3 * k}$.`], [k ** 3 + 3 * k, 'İşareti ters aldın.'], [k * k - 2, 'Bu karelerin toplamı.']] : [[k * k, 'Ortadaki 2’yi unuttun.'], [minus ? k * k - 2 : k * k + 2, 'İşareti ters aldın.'], [2 * k, 'Karesini al; iki katını değil.'], [k * k - 1, null]],
          solution: cube ? [`Küpünü al: $x^3 + \\dfrac{1}{x^3} + 3\\left(x + \\dfrac{1}{x}\\right) = ${k ** 3}$.`, `$${k ** 3} - ${3 * k} = ${right}$.`] : [`Karesini al: $x^2 ${minus ? '-' : '+'} 2 + \\dfrac{1}{x^2} = ${k * k}$.`, `$${k * k} ${minus ? '+' : '-'} 2 = ${right}$.`], data: { k, minus, e },
        });
      },
    },
    {
      id: 'tam-kare-yap', title: 'Tam kareye tamamla', exam: 'AYT',
      see: '“Tam kare olduğuna göre $k$” ya da “en küçük değeri” ve $x^2 - 6x + 14$.',
      move: 'Orta terimin yarısının karesini kur: $x^2 - 6x + 14 = (x - 3)^2 + 5$.',
      trap: 'Karenin en küçük değeri 0’dır; sonuç dışarıda kalan sabittir.',
      make: (rng) => {
        const h = int(rng, 2, 9);
        if (rng() < 0.4) return quiz(rng, { stem: `$x^{2} + kx + ${h * h}$ ifadesi bir tam kare ve $k > 0$ olduğuna göre $k$ kaçtır?`, right: 2 * h, valid: (v) => v > 0, wrong: [[h, 'Ortadaki terim $2ab$: iki katını al.'], [h * h, 'Bu sabit terim.'], [4 * h, null], [2 * h + 1, null]], solution: [`$(x + ${h})^2 = x^2 + ${2 * h}x + ${h * h}$.`, `$k = ${2 * h}$.`], data: { sq: h * h } });
        const [s, r] = until(rng, () => [pick(rng, [1, -1]), int(rng, -9, 12)], ([, v]) => v !== 0 && h * h + v !== 0); const c = h * h + r;
        return quiz(rng, {
          stem: `$x$ bir gerçek sayı olduğuna göre $${quad(2 * h * s, c)}$ ifadesinin en küçük değeri kaçtır?`, right: r,
          wrong: [[c, `$x = 0$ koydun; en küçük değer $x = ${-h * s}$ iken.`], [r + h, null], [c - 2 * h, `Yarısının **karesi** çıkarılır: $${h * h}$.`], [-r, null], [0, 'Kare 0 olur ama dışarıda sabit kalır.']],
          solution: [`$${quad(2 * h * s, c)} = (${lin(h * s)})^2 ${signed(r)}$.`, `Kare en az 0: en küçük değer $${r}$.`], data: { b: 2 * h * s, c },
        });
      },
    },
    {
      id: 'komsu-carpim', title: 'Büyük sayılar, küçük fark', exam: 'TYT',
      see: '$2026^2 - 2023 \\cdot 2029$: birbirine yakın büyük sayılar.',
      move: 'Ortadaki sayıya $n$ de: $(n - 3)(n + 3) = n^2 - 9$.',
      trap: 'Çarpmaya kalkışma; büyük kısım götürür.',
      make: (rng) => {
        const n = int(rng, 95, 2030); const k = int(rng, 2, 9); const rootKind = rng() < 0.4; const right = rootKind ? n : k * k;
        return quiz(rng, {
          stem: rootKind ? `$\\sqrt{${n - k} \\cdot ${n + k} + ${k * k}}$ işleminin sonucu kaçtır?` : `$${n}^{2} - ${n - k} \\cdot ${n + k}$ işleminin sonucu kaçtır?`, right, valid: (v) => v > 0,
          wrong: rootKind ? [[n - k, 'Bu çarpanlardan biri.'], [n + k, 'Bu çarpanlardan biri.'], [n * 2, null], [n + 1, null]] : [[k, 'Farkın kendisi değil karesi kalır.'], [2 * k, null], [2 * k * k, null], [1, null]],
          solution: rootKind ? [`$n = ${n}$: $(n - ${k})(n + ${k}) + ${k * k} = n^2$.`, `$\\sqrt{n^2} = ${n}$.`] : [`$n = ${n}$: $n^2 - (n - ${k})(n + ${k})$.`, `$= n^2 - n^2 + ${k * k} = ${k * k}$.`], data: { n, k, rootKind },
        });
      },
    },
    {
      id: 'yeni-harf', title: 'Tekrar eden ifadeye yeni harf', exam: 'AYT',
      see: '$x^4 - 13x^2 + 36 = 0$: üsler 4, 2, 0.',
      move: '$x^2 = t$ yaz, üç terimliyi ayır, sonra $x$’e dön.',
      trap: '$t$ eksi çıkarsa gerçek $x$ yok; artı $t$ iki $x$ verir.',
      make: (rng) => {
        const p = int(rng, 1, 6); const [t, both] = until(rng, () => (rng() < 0.55 ? [int(rng, 1, 6) ** 2, true] : [-int(rng, 1, 9), false]), ([v]) => v !== p * p && p * p + v !== 0); const kind = pick(rng, ['kac', 'toplam']); const b = -(p * p + t); const c = p * p * t; const roots = both ? [p, Math.sqrt(t)] : [p]; const right = kind === 'kac' ? roots.length * 2 : roots.reduce((x, y) => x + y, 0);
        return quiz(rng, {
          stem: `$x^{4} ${b > 0 ? '+' : '-'} ${coef(Math.abs(b), 'x^{2}')} ${signed(c)} = 0$ denkleminin ${kind === 'kac' ? 'kaç farklı gerçek kökü vardır?' : 'pozitif köklerinin toplamı kaçtır?'}`, right, valid: (v) => v >= 0,
          wrong: kind === 'kac' ? [[4, both ? null : `$x^2 = ${t}$ gerçek kök vermez.`], [2, both ? 'Her artı $t$ iki kök verir.' : null], [1, null], [3, null], [0, null]] : [[p * p + (both ? t : 0), '$t$ değerlerini topladın; $x$’e dön.'], [0, 'Bu bütün köklerin toplamı; yalnız pozitifler istendi.'], [p * p + t > 0 ? p * p + t : null, null], [right + 1, null]],
          solution: [`$t = x^2$: $(t - ${p * p})(t ${signed(-t)}) = 0$.`, both ? `$x = \\pm ${p}$, $x = \\pm ${Math.sqrt(t)}$.` : `$x = \\pm ${p}$; $x^2 = ${t}$ olamaz.`, `Cevap ${right}.`], data: { b, c, kind },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0793', stop: 'ortak', first: 'İfadeyi aç, sonra $x^2$ parantezine al.', steps: ['$R(x) = (x^2 - 1)^2 - 1 = x^4 - 2x^2$.', 'Ortak çarpan $x^2$: $R(x) = x^2(x^2 - 2)$.', 'Kökler $0$, $\\sqrt{2}$, $-\\sqrt{2}$. $x = \\pm 1$ için $R = -1$. Yalnız II.'] },
    { code: 'AYT_Sayisal-0086', stop: 'kare-farki', first: 'Kökler $\\pm$ çiftler hâlinde: her çift bir kare farkı.', steps: ['$P(x) = P(-x)$: 2 ile 3 kökse $-2$ ile $-3$ de kök.', 'Zıt kökler kare farkı verir, baş katsayı 1: $P(x) = (x^2 - 4)(x^2 - 9)$.', '$P(1) = (-3) \\cdot (-8) = 24$.'] },
    { code: 'TYT-0792', stop: 'tam-kare', first: 'Fazladan $b^2$’yi ayır; kalan üç terim tam kare.' },
    { code: 'TYT-0794', stop: 'uc-terimli', first: 'Yanlış yerleşimin verdiği ifadeyi çarpanlarına ayır, sabitleri doğru yerine koy.' },
    { code: 'AYT_Sayisal-0095', stop: 'uc-terimli', first: 'Kalan alanı yaz, 1400’e eşitle.' },
    { code: 'AYT_Sayisal-0094', first: 'Kökü 1 olan çarpanı dışarı al; kalan üç terimlinin gerçek kökü olmasın.', steps: ['$P(1) = 1 + a + b - 2 = 0$: $b = 1 - a$.', '$P(x) = (x - 1)(x^2 + (a + 1)x + 2)$.', 'İkinci çarpanın gerçek kökü olmamalı: $(a + 1)^2 < 8$.', '$a + 1$ en az $-2$: $a = -3$.'] },
  ],
};
