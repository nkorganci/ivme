import { coef, ek, int, pick, quiz, range, say, shuffle, signed, tex, until } from '../make.js';

// Ok sahneleri: s.ok[i], i. elemandan çıkan okların hedef sıralarıdır.
export const hits = (s) => range(0, s.n - 1).map((j) => s.ok.filter((l) => l.includes(j)).length);
export const isFunction = (s) => s.ok.every((l) => l.length === 1);
export const isOne = (s) => isFunction(s) && hits(s).every((h) => h <= 1);
export const isOnto = (s) => isFunction(s) && hits(s).every((h) => h >= 1);
/** Simetri sahnesi: x³, x², x, 1 terimleri açık/kapalı. */
export const curve = (k) => (x) => k[0] * x ** 3 + k[1] * x * x + k[2] * x + k[3];
export const isEven = (k) => !k[0] && !k[2];
export const isOdd = (k) => !k[1] && !k[3];
/** Dört işlem sahnesi. */
export const F = (x) => x + 2;
export const G = (x) => x - 1;

const lin = (a, b, v = 'x') => (a ? `${coef(a, v)}${b ? ` ${signed(b)}` : ''}` : tex(b));
const pairs = (l) => `$\\{${l.map(([a, b]) => `(${a}, ${b})`).join(', ')}\\}$`;
const KIND = { '11': 'Bire bir ve örten', '10': 'Bire bir, örten değil', '01': 'Örten, bire bir değil', '00': 'Ne bire bir ne örten' };

export default {
  id: 'fonksiyon-kavrami',
  scenes: {
    otomat: { title: 'Otomatın tuşları', initial: { mod: 'kural', n: 3, ok: [[0], [], [1, 2], [1]], sec: 1 } },
    makine: { title: 'f makinesi', initial: { x: 5, seen: [] } },
    dolap: { title: 'Üç öğrenci, dolaplar', initial: { mod: 'cesit', n: 3, ok: [[0], [0], [1]], sec: 0 } },
    simetri: { title: 'Katla ya da çevir', initial: { k: [1, 1, 0, 0], mod: 'katla', don: 0 }, smooth: ['don'] },
    islem: { title: 'İki fonksiyon, bir adres', initial: { a: 1, op: 'topla' }, smooth: ['a'] },
  },
  stops: [
    {
      id: 'kural', short: 'Fonksiyon mu?', title: 'Her girdiye tam bir çıktı',
      scene: 'otomat', setup: { mod: 'kural', n: 3, ok: [[0], [], [1, 2], [1]], sec: 1 },
      wonder: {
        say: 'Bir otomatta 1. ve 2. tuş **aynı** suyu veriyor. 3. tuş bazen çay, bazen kahve veriyor.',
        ask: 'Bozuk olan hangisi?',
        options: ['1 ile 2; ikisi aynı ürünü veriyor', '3; ne vereceği belli değil'], answer: 1,
        why: 'Fonksiyonda her girdinin **tek** çıktısı vardır. İki girdinin çıktısı aynı olabilir; bir girdinin iki çıktısı olamaz.',
      },
      mission: {
        say: 'Soldan bir tuş seç, sağdaki ürüne dokun: ok eklenir ya da silinir.',
        goals: [{ text: 'Eşlemeyi **fonksiyon** yap.', done: isFunction }, { text: 'Bütün okları **aynı ürüne** gönder. Hâlâ fonksiyon mu?', done: (s) => isFunction(s) && hits(s).some((h) => h === s.ok.length) }],
        hints: ['2’den ok çıkmıyor, 3’ten iki ok çıkıyor.', 'Sağda tek bir ürün kullanılsın.'],
        sample: { ok: [[1], [1], [1], [1]] },
      },
      story: [
        { say: 'Her tuştan tam bir ok çıkıyor: fonksiyon. $A$ **tanım**, $B$ **değer** kümesi.', set: { ok: [[0], [1], [1], [2]] } },
        { say: 'Hepsi aynı ürünü verse de fonksiyondur: **sabit fonksiyon**.', set: { ok: [[1], [1], [1], [1]] } },
        { say: '2’den ok çıkmazsa fonksiyon değil: $f(2)$ yok.', set: { ok: [[1], [], [1], [1]], sec: 1 } },
        { say: '3’ten iki ok çıkarsa yine değil: $f(3)$ hangisi, belli değil.', set: { ok: [[0], [1], [1, 2], [2]], sec: 2 } },
        { say: 'Sağda açıkta eleman kalabilir. Ok gelenler **görüntü kümesidir**: burada çay ve su.', set: { ok: [[0], [1], [1], [0]] } },
      ],
      rule: '- $f: A \\to B$ fonksiyondur: $A$’daki **her** elemandan **tam bir** ok çıkar.\n- İki ok aynı yere gidebilir; $B$’de açıkta eleman kalabilir.\n- Görüntü kümesi: ok gelen elemanlar.',
      hook: { icon: '🥤', cue: 'Bir eşleme ne zaman fonksiyon değildir?', line: 'Tuşa basınca ürün düşmüyorsa ya da iki ürün düşüyorsa.', means: 'Otomatta her tuş tam bir ürün verir. İki tuşun aynı ürünü vermesi sorun değildir; bir tuşun iki ürün vermesi bozukluktur.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const A = [1, 2, 3]; const B = shuffle(rng, range(1, 8)).slice(0, 3).sort((x, y) => x - y); const full = () => A.map((a) => [a, pick(rng, B)]);
          const bad = () => { const l = full(); const i = int(rng, 0, 2); if (rng() < 0.4) return [l.filter((_, j) => j !== i), `${ek(A[i], 'den')} ok çıkmıyor.`]; const other = pick(rng, B.filter((b) => b !== l[i][1])); return [[...l, [A[i], other]].sort((x, y) => x[0] - y[0] || x[1] - y[1]), `${ek(A[i], 'den')} iki ok çıkıyor: ${l[i][1]} ve ${other}.`]; };
          const right = full(); const wrong = []; while (wrong.length < 4) { const w = bad(); if (!wrong.some((z) => pairs(z[0]) === pairs(w[0]))) wrong.push(w); }
          return quiz(rng, {
            stem: `$A = \\{1, 2, 3\\}$ ve $B = \\{${B.join(', ')}\\}$ olmak üzere hangisi $A$’dan $B$’ye bir fonksiyondur?`, right: pairs(right), wrong: wrong.map(([l, w]) => [pairs(l), w]),
            first: '1, 2 ve 3’ün her birinden kaç ok çıkıyor, say.', solution: [`${pairs(right)}: 1, 2 ve 3’ten birer ok çıkıyor.`, new Set(right.map((x) => x[1])).size < 3 ? 'Aynı yere giden oklar sorun değil.' : 'Diğerlerinde ya eksik ya fazla ok var.'], data: { kind: 'liste', A, B },
          });
        }
        const m = int(rng, 1, 2); const h = int(rng, m, m + 1); const A = range(-m, h); const c = int(rng, -2, 4); const [t, f] = pick(rng, [[`x^2${c ? ` ${signed(c)}` : ''}`, (x) => x * x + c], [`|x|${c ? ` ${signed(c)}` : ''}`, (x) => Math.abs(x) + c]]); const all = A.map(f); const im = [...new Set(all)].sort((x, y) => x - y); const add = (l) => l.reduce((x, y) => x + y, 0);
        return quiz(rng, {
          stem: `$A = \\{${A.join(', ')}\\}$ ve $f(x) = ${t}$ olmak üzere $f$’nin görüntü kümesindeki elemanların toplamı kaçtır?`, right: add(im),
          wrong: [[add(all), 'Aynı görüntü kümede bir kez yazılır.'], [add(A), 'Girdileri topladın; istenen çıktılar.'], [im.length, 'Bu, eleman sayısı.'], [add(im) + 1, null], [add(im) - 1, null]],
          first: 'Her elemanın görüntüsünü yaz, tekrarları at.', solution: [`Görüntüler: ${all.map((v) => say(v)).join(', ')}.`, `Görüntü kümesi $\\{${im.join(', ')}\\}$, toplam ${say(add(im))}.`], data: { kind: 'goruntu', A, t },
        });
      },
    },
    {
      id: 'makine', short: 'f(2x − 1)', title: 'Makineye giren, parantezin içidir',
      scene: 'makine', setup: { x: 5, seen: [] },
      wonder: {
        say: '$f(2x - 1) = 6x + 1$ veriliyor.',
        ask: '$f(5)$’i bulmak için $x$ kaç olmalı?',
        options: ['5', '3'], answer: 1,
        why: 'Makineye giren $x$ değil, parantezin içi. $2x - 1 = 5$ olması için $x = 3$ gerekir.',
      },
      mission: {
        say: '$x$’i değiştir ve makineye hangi sayının **girdiğine** bak.',
        goals: [{ text: '$f(5)$ değerini bul.', done: (s) => s.x === 3 }, { text: '$f(-1)$ değerini bul.', done: (s) => s.x === 0 }],
        hints: ['Ortadaki kutuda 5 yazmalı.', '$2x - 1 = -1$ olsun.'],
        sample: { x: 0 },
      },
      story: [
        { say: '$x = 5$ yazınca makineye 9 giriyor. Bulduğun $f(9)$; $f(5)$ değil.', set: { x: 5, seen: [] } },
        { say: 'İçeriyi 5 yap: $2x - 1 = 5$, $x = 3$. Çıkan $6 \\cdot 3 + 1 = 19$, yani $f(5) = 19$.', set: { x: 3, seen: [5] } },
        { say: 'Tabloya bak: giren 2 artınca çıkan 6 artıyor. Giren 1 artınca 3 artar.', set: { x: 4, seen: [5, 3, 2, 1] } },
        { say: 'Kuralı bulmak için parantezin içine $t$ de: $t = 2x - 1$, $x = \\dfrac{t + 1}{2}$.', set: { x: 3 } },
        { say: '$f(t) = 6 \\cdot \\dfrac{t + 1}{2} + 1 = 3t + 4$. Kontrol: $f(5) = 3 \\cdot 5 + 4 = 19$.', set: {} },
      ],
      rule: '- **Tek değer** isteniyorsa parantezin içini o sayıya eşitle, bulduğun $x$’i sağ tarafa yaz.\n- **Kural** isteniyorsa parantezin içine $t$ de, $x$’i $t$ cinsinden yaz, yerine koy.',
      hook: { icon: '🏭', cue: '$f(2x - 1)$ verilmiş, $f(5)$ isteniyor. İlk hamle?', line: 'Makineye giren, parantezin içidir.', means: '$f$ yalnız parantezin içini görür. 5 girsin istiyorsan $2x - 1 = 5$ yaparsın; $x = 5$ makineye başka sayı gönderir.' },
      check: (rng) => {
        const a = int(rng, 2, 4); const b = until(rng, () => int(rng, -5, 5), (v) => v !== 0);
        if (rng() < 0.65) {
          const [x, c, d] = until(rng, () => [int(rng, -2, 5), int(rng, 2, 7), int(rng, -6, 9)], ([x0, c0, d0]) => a * x0 + b !== x0 && d0 !== 0 && c0 !== a); const k = a * x + b; const right = c * x + d;
          return quiz(rng, {
            stem: `$f(${lin(a, b)}) = ${lin(c, d)}$ olduğuna göre $f(${k})$ kaçtır?`, right,
            wrong: [[c * k + d, `$x$ yerine ${say(k)} yazdın; makineye giren $${lin(a, b)}$.`], [x, 'Bu, $x$. Onu sağ tarafa yaz.'], [k, 'Bu, makineye giren sayı.'], [c * x, 'Sabit terimi eklemedin.'], [right + c, null]],
            first: `$${lin(a, b)} = ${k}$ yap.`, solution: [`$${lin(a, b)} = ${k}$, $x = ${x}$.`, `$${c} \\cdot ${x < 0 ? `(${x})` : x} ${signed(d)} = ${right}$.`], data: { kind: 'deger', L: lin(a, b), R: lin(c, d), k },
          });
        }
        const [m, d] = until(rng, () => [int(rng, 1, 4), int(rng, -8, 9)], ([m0, d0]) => d0 - m0 * b !== 0 && d0 !== 0); const c = a * m; const n = d - m * b; const o = (p, q) => `$${lin(p, q)}$`;
        return quiz(rng, {
          stem: `$f(${lin(a, b)}) = ${lin(c, d)}$ olduğuna göre $f(x)$ hangisidir?`, right: o(m, n),
          wrong: [[o(c, d), 'Bu, sağ tarafın kendisi; giren $x$ değil.'], [o(m, d + m * b), 'Sabit terimin işaretine bak.'], [o(m, d), `$${lin(a, b)} = t$ yazınca sabit terim de değişir.`], [o(c, n), `Giren 1 artınca çıkan ${m} artar.`], [o(m, n + 1), null]].filter(([t]) => t !== o(m, n)),
          first: 'Parantezin içine $t$ de.', solution: [`$t = ${lin(a, b)}$, $x = \\dfrac{${lin(1, -b, 't')}}{${a}}$.`, `$f(t) = ${c} \\cdot \\dfrac{${lin(1, -b, 't')}}{${a}} ${signed(d)} = ${lin(m, n, 't')}$.`], data: { kind: 'kural', L: lin(a, b), R: lin(c, d) },
        });
      },
    },
    {
      id: 'cesit', short: 'Bire bir, örten', title: 'Dolap paylaşılmaz, dolap boş kalmaz',
      scene: 'dolap', setup: { mod: 'cesit', n: 3, ok: [[0], [0], [1]], sec: 0 },
      wonder: {
        say: 'Koridorda 30 dolap var. 25 öğrencinin her biri **ayrı** bir dolap kullanıyor.',
        ask: 'Öğrenci → dolap eşlemesi için hangisi doğru?',
        options: ['Bire bir, örten değil', 'Örten, bire bir değil', 'Hem bire bir hem örten'], answer: 0,
        why: 'Kimse dolabını paylaşmıyor: bire bir. 5 dolap boş: örten değil.',
      },
      mission: {
        say: 'Öğrenciyi seç, dolaba dokun. Dolap sayısını da değiştirebilirsin.',
        goals: [{ text: '**Bire bir** ama örten olmayan bir fonksiyon kur.', done: (s) => isOne(s) && !isOnto(s) }, { text: '**Örten** ama bire bir olmayan bir fonksiyon kur.', done: (s) => isOnto(s) && !isOne(s) }],
        hints: ['Dolap sayısı öğrenci sayısından fazla olsun.', 'Dolap sayısı öğrenci sayısından az olsun; boş kalmasın.'],
        sample: { n: 2, ok: [[0], [1], [1]] },
      },
      story: [
        { say: '**Bire bir**: farklı elemanlar farklı yere gidiyor. Her dolaba **en çok** bir ok.', set: { n: 4, ok: [[0], [1], [3]] } },
        { say: 'Bir dolap boş kaldı, örten değil. **Örten**: her dolaba **en az** bir ok.', set: {} },
        { say: 'İki dolap, üç öğrenci: boş dolap yok, örten. Ama iki kişi aynı dolapta; bire bir değil.', set: { n: 2, ok: [[0], [1], [1]] } },
        { say: 'Üç öğrenci, üç dolap, her dolaba tam bir ok: hem bire bir hem örten.', set: { n: 3, ok: [[1], [0], [2]] } },
        { say: 'Sayılara bak: bire bir için $s(A) \\le s(B)$, örten için $s(A) \\ge s(B)$ gerekir.', set: {} },
      ],
      rule: '- **Bire bir**: $a \\neq b$ ise $f(a) \\neq f(b)$. $B$’de her elemana en çok bir ok.\n- **Örten**: $B$’de açıkta eleman yok; görüntü kümesi $B$’ye eşit.\n- **Birim** fonksiyon: $f(x) = x$. **Sabit** fonksiyon: $f(x) = c$.',
      hook: { icon: '🔑', cue: 'Bire bir ile örten nasıl ayrılır?', line: 'Bire bir: dolap paylaşılmaz. Örten: dolap boş kalmaz.', means: 'Bire birde iki ok aynı yere gelmez. Örtende $B$’de okun gelmediği eleman kalmaz. Biri doğruyken öbürü yanlış olabilir.' },
      check: (rng) => {
        if (rng() < 0.35) {
          const m = int(rng, 2, 3); const n = int(rng, m + 1, 6); const right = range(0, m - 1).reduce((p, i) => p * (n - i), 1);
          return quiz(rng, {
            stem: `$s(A) = ${m}$ ve $s(B) = ${n}$ olduğuna göre $A$’dan $B$’ye kaç **bire bir** fonksiyon yazılabilir?`, right,
            wrong: [[n ** m, 'Bu, bütün fonksiyonların sayısı; kullanılan eleman bir daha kullanılamaz.'], [n * m, 'Seçenekler her adımda bir azalır.'], [m ** n, null], [right / m, null], [right + n, null]],
            first: 'İlk elemanın kaç seçeneği var? İkincinin?', solution: [`Seçenekler: ${range(0, m - 1).map((i) => n - i).join(', ')}.`, `$${range(0, m - 1).map((i) => n - i).join(' \\cdot ')} = ${right}$.`], data: { kind: 'sayi', m, n },
          });
        }
        const type = pick(rng, Object.keys(KIND)); const c = int(rng, 1, 3);
        const [A, B, t, f] = until(rng, () => {
          const xs = pick(rng, [[-1, 0, 1], [-1, 0, 1, 2], [0, 1, 2], [1, 2, 3], [-2, -1, 1, 2], [0, 1, 2, 3], [-2, 0, 2]]); const [text, g] = pick(rng, [['x^2', (x) => x * x], [`x^2 + ${c}`, (x) => x * x + c], [`x + ${c}`, (x) => x + c], [`2x + ${c}`, (x) => 2 * x + c], ['|x|', (x) => Math.abs(x)], [`${c} - x`, (x) => c - x]]);
          const im = [...new Set(xs.map(g))]; const spare = until(rng, () => int(rng, -3, 9), (v) => !im.includes(v)); return [xs, (rng() < 0.5 ? im : [...im, spare]).sort((x, y) => x - y), text, g];
        }, ([xs, ys, , g]) => { const im = new Set(xs.map(g)); return `${+(im.size === xs.length)}${+(im.size === ys.length)}` === type; });
        const same = A.flatMap((x, i) => A.slice(i + 1).filter((y) => f(x) === f(y)).map((y) => [x, y]))[0]; const open = B.find((y) => !A.some((x) => f(x) === y)); const one = same ? `$f(${same[0]}) = f(${same[1]})$; bire bir değil.` : 'Çıktılar hep farklı; bire bir.'; const onto = open === undefined ? '$B$’de açıkta eleman yok; örten.' : `${say(open)}, $B$’de açıkta; örten değil.`;
        return quiz(rng, {
          stem: `$A = \\{${A.join(', ')}\\}$, $B = \\{${B.join(', ')}\\}$ ve $f: A \\to B$, $f(x) = ${t}$ fonksiyonu için hangisi doğrudur?`, right: KIND[type], count: 4,
          wrong: Object.keys(KIND).filter((k) => k !== type).map((k) => [KIND[k], [k[0] !== type[0] ? one : '', k[1] !== type[1] ? onto : ''].filter(Boolean).join(' ')]),
          first: 'Her elemanın görüntüsünü yaz.', solution: [`Görüntüler: ${A.map((x) => say(f(x))).join(', ')}.`, one, onto], data: { kind: 'secim', A, B, t },
        });
      },
    },
    {
      id: 'simetri', short: 'Tek, çift', title: 'Çift fonksiyon katlanır, tek fonksiyon döner',
      scene: 'simetri', setup: { k: [1, 1, 0, 0], mod: 'katla', don: 0 },
      wonder: {
        say: 'Kelebeğin sol kanadı, sağ kanadının aynadaki görüntüsüdür.',
        ask: 'Grafiği $y$ ekseni çevresinde böyle olan hangisi?',
        options: ['$y = x^2$', '$y = x^3$'], answer: 0,
        why: '$(-2)^2 = 2^2$: zıt iki girdinin çıktısı aynı. Böyle fonksiyonlara **çift** denir: $f(-x) = f(x)$.',
      },
      mission: {
        say: 'Terimleri aç kapa, hareketi seç, sonra oynat. Kırmızı kopya maviyle üst üste gelmeli.',
        goals: [{ text: '**Katlayınca** üst üste gelen bir fonksiyon kur.', done: (s) => s.mod === 'katla' && s.don === 1 && isEven(s.k) && s.k[1] }, { text: '**Yarım tur çevirince** üst üste gelen bir fonksiyon kur.', done: (s) => s.mod === 'cevir' && s.don === 1 && isOdd(s.k) }],
        hints: ['Yalnız çift dereceli terimler ve sabit açık kalsın.', 'Yalnız $x^3$ ve $x$ açık kalsın.'],
        sample: { k: [1, 0, 1, 0], mod: 'cevir', don: 1 },
      },
      story: [
        { say: 'Yalnız $x^2$: katlayınca iki yarı üst üste. $f(-x) = f(x)$, **çift**.', set: { k: [0, 1, 0, 0], mod: 'katla', don: 1 } },
        { say: '$x^2 + 1$ de çift: sabit terim iki yarıyı birlikte yukarı taşır.', set: { k: [0, 1, 0, 1] } },
        { say: '$x^3$ yarım tur dönünce kendisine geliyor: $f(-x) = -f(x)$, **tek**.', set: { k: [1, 0, 0, 0], mod: 'cevir' } },
        { say: '$x^3 + 1$ dönünce kaydı. Tek fonksiyon orijinden geçmeli: $f(0) = 0$.', set: { k: [1, 0, 0, 1] } },
        { say: 'Terimlere bak: çiftte yalnız çift dereceliler ve sabit, tekte yalnız tek dereceliler. Karışıksa ne tek ne çift.', set: { k: [1, 0, 1, 0] } },
      ],
      rule: '- **Çift**: $f(-x) = f(x)$, grafik $y$ eksenine göre simetrik. Tek dereceli terimlerin katsayısı 0.\n- **Tek**: $f(-x) = -f(x)$, grafik orijine göre simetrik. Çift dereceli terimler ve sabit 0; $f(0) = 0$.',
      hook: { icon: '🦋', cue: 'Tek ve çift fonksiyon nasıl tanınır?', line: 'Çift kelebektir, katlanır. Tek pervanedir, döner.', means: 'Çiftte $-x$ ile $x$ aynı yüksekliktedir: grafik $y$ ekseninden katlanır. Tekte yükseklikler zıttır: grafik orijin çevresinde yarım tur dönünce kendisine gelir.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const [p, q, m, r] = until(rng, () => [int(rng, 1, 6), int(rng, 1, 6), int(rng, 2, 6), int(rng, 2, 9)], ([p0, q0]) => p0 !== q0); const s = rng() < 0.5 ? 1 : -1; const even = rng() < 0.5; const A = `(a - ${p})`; const B = `(b ${s > 0 ? '+' : '-'} ${q})`; const b = -s * q; const prod = rng() < 0.5; const f = (x, y) => (prod ? x * y : x + y); const right = f(p, b);
          const body = even ? `${A}x^3 + ${m}x^2 + ${B}x + ${r}` : `${m}x^3 + ${A}x^2 + ${r}x + ${B}`;
          return quiz(rng, {
            stem: `$f(x) = ${body}$ fonksiyonu **${even ? 'çift' : 'tek'}** fonksiyon olduğuna göre $${prod ? 'a \\cdot b' : 'a + b'}$ kaçtır?`, right,
            wrong: [[f(p, -b), `$b ${s > 0 ? '+' : '-'} ${q} = 0$ ise $b = ${b}$.`], [f(-p, b), `$a - ${p} = 0$ ise $a = ${p}$.`], [prod ? p + b : p * b, null], [right + 1, null], [right - 1, null]],
            first: `${even ? 'Tek' : 'Çift'} dereceli terimler${even ? '' : ' ve sabit'} yok olmalı.`, solution: [`${even ? '$x^3$ ve $x$ terimlerinin' : '$x^2$ teriminin ve sabitin'} katsayısı 0.`, `$a = ${p}$, $b = ${b}$; sonuç ${say(right)}.`], data: { kind: 'katsayi', body, even, prod },
          });
        }
        const [k, u, v, m, n] = until(rng, () => [int(rng, 1, 7), int(rng, -8, 8), int(rng, -8, 8), int(rng, 1, 3), int(rng, 1, 3)], ([, u0, v0, m0, n0]) => u0 && v0 && u0 !== v0 && m0 * u0 !== n0 * v0 && m0 * u0 !== -n0 * v0); const right = -m * u + n * v;
        return quiz(rng, {
          stem: `$f$ tek, $g$ çift fonksiyondur. $f(${k}) = ${u}$ ve $g(${k}) = ${v}$ olduğuna göre $${m === 1 ? '' : m}f(-${k}) + ${n === 1 ? '' : n}g(-${k})$ kaçtır?`, right,
          wrong: [[m * u + n * v, 'Tek fonksiyonda zıt girdinin çıktısı da zıttır.'], [-m * u - n * v, 'Çift fonksiyonda çıktı değişmez.'], [m * u - n * v, 'Tek ile çifti karıştırdın.'], [right + 1, null], [right - 2, null]],
          first: 'Hangisinin işareti değişir?', solution: [`$f(-${k}) = ${-u}$ (tek), $g(-${k}) = ${v}$ (çift).`, `Sonuç ${say(right)}.`], data: { kind: 'deger', k, u, v, m, n },
        });
      },
    },
    {
      id: 'islem', short: 'f + g', title: 'Parantezdeki sayı adrestir',
      scene: 'islem', setup: { a: 1, op: 'topla' },
      wonder: {
        say: '$f(2) = 4$ ve $g(2) = 1$ biliniyor.',
        ask: '$(f + g)(2)$ kaçtır?',
        options: ['5', '10'], answer: 0,
        why: '2 çarpan değil **adres**: iki fonksiyona da 2 sorulur, cevaplar toplanır. $4 + 1 = 5$.',
      },
      mission: {
        say: '$f(x) = x + 2$ mavi, $g(x) = x - 1$ kırmızı. $a$’yı kaydır, işlemi değiştir.',
        goals: [{ text: '$(f + g)(a) = 5$ olsun.', done: (s) => s.op === 'topla' && s.a === 2 }, { text: '$(f \\cdot g)(a) = 0$ olsun.', done: (s) => s.op === 'carp' && (s.a === -2 || s.a === 1) }],
        hints: ['Mavi ile kırmızı yükseklik toplamı 5 olsun.', 'Çarpanlardan biri 0 olsun: grafik $x$ eksenini kessin.'],
        sample: { a: 1, op: 'carp' },
      },
      story: [
        { say: '$a = 2$: mavi yükseklik 4, kırmızı 1. Üst üste koy: $(f + g)(2) = 5$.', set: { a: 2, op: 'topla' } },
        { say: '$a = -1$: mavi 1, kırmızı $-2$. Negatif yükseklik aşağı iner: $1 + (-2) = -1$.', set: { a: -1 } },
        { say: 'Çarpma da aynı adreste: $(f \\cdot g)(3) = 5 \\cdot 2 = 10$.', set: { a: 3, op: 'carp' } },
        { say: 'Bölmede payda 0 olamaz: $g(1) = 0$ olduğu için $\\left(\\dfrac{f}{g}\\right)(1)$ tanımsız.', set: { a: 1, op: 'bol' } },
        { say: 'Harfle: $(f + g)(a) = f(a) + g(a)$, $(f \\cdot g)(a) = f(a) \\cdot g(a)$. İki fonksiyonun da tanımlı olduğu yerde çalışır.', set: { a: 2, op: 'topla' } },
      ],
      rule: '- $(f + g)(a) = f(a) + g(a)$\n- $(f - g)(a) = f(a) - g(a)$\n- $(f \\cdot g)(a) = f(a) \\cdot g(a)$\n- $\\left(\\dfrac{f}{g}\\right)(a) = \\dfrac{f(a)}{g(a)}$, $g(a) \\neq 0$\n\nTanım kümesi ortak kısımdır.',
      hook: { icon: '🏠', cue: '$(f + g)(2)$ ne demek?', line: '2 çarpan değil, adres.', means: 'Parantezdeki 2, iki fonksiyona da sorulan sayıdır. İki cevabı bulur, işlemi cevaplarla yaparsın.' },
      check: (rng) => {
        if (rng() < 0.5) {
          const [a, b, c, d] = until(rng, () => [int(rng, 1, 3), int(rng, -4, 5), pick(rng, [-1, 1, 2, 3]), int(rng, -4, 5)], ([, b0, , d0]) => b0 && d0); const [k, m] = until(rng, () => [int(rng, 1, 4), int(rng, 1, 4)], ([x, y]) => x !== y); const f = (x) => a * x + b; const g = (x) => c * x + d; const minus = rng() < 0.4; const right = (minus ? f(k) - g(k) : f(k) + g(k)) + f(m) * g(m); const p = (v) => (v < 0 ? `(${v})` : v);
          return quiz(rng, {
            stem: `$f(x) = ${lin(a, b)}$ ve $g(x) = ${lin(c, d)}$ olduğuna göre $(f ${minus ? '-' : '+'} g)(${k}) + (f \\cdot g)(${m})$ kaçtır?`, right,
            wrong: [[(minus ? f(k) + g(k) : f(k) - g(k)) + f(m) * g(m), 'İşlemin işaretine bak.'], [(minus ? f(k) - g(k) : f(k) + g(k)) + f(m) + g(m), 'İkinci işlem çarpma.'], [(minus ? f(k) - g(k) : f(k) + g(k)) * k + f(m) * g(m), `${k} çarpan değil; iki fonksiyona da ${k} yazılır.`], [right + 1, null], [right - 2, null]],
            first: `Önce $f(${k})$, $g(${k})$, $f(${m})$, $g(${m})$.`, solution: [`$f(${k}) = ${f(k)}$, $g(${k}) = ${g(k)}$, $f(${m}) = ${f(m)}$, $g(${m}) = ${g(m)}$.`, `$(${f(k)} ${minus ? '-' : '+'} ${p(g(k))}) + ${p(f(m))} \\cdot ${p(g(m))} = ${right}$.`], data: { kind: 'deger', f: lin(a, b), g: lin(c, d), k, m, minus },
          });
        }
        const [a, n, k, j] = until(rng, () => [int(rng, -4, 6), int(rng, -5, 6), int(rng, 1, 4), int(rng, 2, 8)], ([a0, n0, k0, j0]) => a0 && n0 && j0 !== k0 && a0 !== 1); const v = k + a + a * k + n; const right = a * j + n;
        return quiz(rng, {
          stem: `$f(x) = x + a$ ve $g(x) = ax ${signed(n)}$ fonksiyonları için $(f + g)(${k}) = ${v}$ olduğuna göre $g(${j})$ kaçtır?`, right,
          wrong: [[a, 'Bu, $a$. Onu $g$’de yerine yaz.'], [a + j, `Bu, $f(${j})$.`], [a * k + n, `Bu, $g(${k})$.`], [right + 1, null], [right - 1, null]],
          first: `$f(${k}) + g(${k})$ toplamını $a$ ile yaz.`, solution: [`$(${k} + a) + (${k === 1 ? '' : k}a ${signed(n)}) = ${v}$.`, `$${k + 1}a ${signed(k + n || 0)} = ${v}$, $a = ${a}$.`, `$g(${j}) = ${lin(a, 0, `\\cdot ${j}`).replace(/^\\cdot /, '').replace(/^-\\cdot /, '-')} ${signed(n)} = ${right}$.`], data: { kind: 'param', n, k, v, j },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'parcali', title: 'Parçalı fonksiyon', exam: 'TYT',
      see: '“$f(x) = \\begin{cases} 2x + 1, & x < 2 \\\\ x - 3, & x \\ge 2 \\end{cases}$ olduğuna göre $f(f(3))$…”',
      move: 'Önce sayıya sor: hangi aralıktasın? O satırın kuralını kullan. İç içeyse içten başla.',
      trap: 'İkinci adımda yeni sayının aralığına yeniden bak; aynı satırda kalmayabilir.',
      make: (rng) => {
        const [p, a1, b1, a2, b2, k] = until(rng, () => [int(rng, -1, 4), pick(rng, [1, 2, 3, -1]), int(rng, -5, 6), pick(rng, [1, 2, -1, -2]), int(rng, -6, 7), int(rng, -3, 7)], ([p0, a, b, c, d, k0]) => { const f = (x) => (x < p0 ? a * x + b : c * x + d); return b && d && Math.abs(f(k0)) < 15 && (k0 < p0) !== (f(k0) < p0) && Math.abs(f(f(k0))) < 40; });
        const up = (x) => a1 * x + b1; const down = (x) => a2 * x + b2; const f = (x) => (x < p ? up(x) : down(x)); const t = f(k); const right = f(t); const rel = (x) => `${say(x)} ${x < p ? '<' : '≥'} ${say(p)}`;
        return quiz(rng, {
          stem: `$f(x) = \\begin{cases} ${lin(a1, b1)}, & x < ${p} \\\\ ${lin(a2, b2)}, & x \\ge ${p} \\end{cases}$ olduğuna göre $f(f(${k}))$ kaçtır?`, right,
          wrong: [[k < p ? up(t) : down(t), `${rel(t)}: bu kez öbür satır.`], [t, 'Bu, yalnız içteki değer.'], [f(k < p ? down(k) : up(k)), `${rel(k)}: başka satırdan başladın.`], [right + 1, null], [right - 2, null]],
          solution: [`${rel(k)}: $f(${k}) = ${t}$.`, `${rel(t)}: $f(${t}) = ${right}$.`], data: { p, up: lin(a1, b1), down: lin(a2, b2), k },
        });
      },
    },
    {
      id: 'kac-fonksiyon', title: 'Kaç fonksiyon yazılır?', exam: 'TYT',
      see: '“3 elemanlı $A$’dan 4 elemanlı $B$’ye kaç fonksiyon tanımlanabilir?”',
      move: '$A$’nın her elemanı $B$’den bir seçim yapar: $s(B)$’yi $s(A)$ kez çarp.',
      trap: 'Taban $s(B)$, üs $s(A)$: seçim yapan $A$.',
      make: (rng) => {
        const [m, n] = until(rng, () => [int(rng, 2, 4), int(rng, 2, 5)], ([x, y]) => x !== y); const fixed = rng() < 0.4 && m > 2; const e = fixed ? m - 1 : m; const right = n ** e; const target = int(rng, 1, n);
        return quiz(rng, {
          stem: fixed ? `$A = \\{${range(1, m).join(', ')}\\}$ ve $B = \\{${range(1, n).join(', ')}\\}$ olmak üzere $f(1) = ${target}$ koşulunu sağlayan kaç $f: A \\to B$ fonksiyonu vardır?` : `${m} elemanlı $A$ kümesinden ${n} elemanlı $B$ kümesine kaç fonksiyon tanımlanabilir?`, right,
          wrong: [[e ** n, 'Seçimi yapan $A$’nın elemanları; taban $s(B)$.'], [n * e, 'Seçenekler çarpılır, toplanmaz.'], [n ** (e + 1), fixed ? '1’in görüntüsü belli; onun için seçim yok.' : null], [n ** (e - 1), null], [right + n, null]],
          solution: [fixed ? `1’in görüntüsü belli. Kalan ${e} elemanın her biri ${n} yerden birini seçer.` : `$A$’nın ${m} elemanının her biri ${n} yerden birini seçer.`, `$${n}^${e} = ${right}$.`], data: { m, n, fixed, target },
        });
      },
    },
    {
      id: 'sabit', title: 'Sabit fonksiyon', exam: 'TYT',
      see: '“$f(x) = (a - 2)x^2 + (b + 3)x + a \\cdot b$ sabit fonksiyon…”',
      move: '$x$ içeren her terimin katsayısını 0 yap. Kalan sayı her girdinin çıktısıdır.',
      trap: '$f(2027)$ sorusunda 2027 ile işlem yapma; çıktı hep aynı.',
      make: (rng) => {
        if (rng() < 0.55) {
          const [p, q] = until(rng, () => [int(rng, 1, 7), int(rng, 1, 7)], ([x, y]) => x !== y); const N = pick(rng, [10, 100, 2026, 2027]); const [t, v] = pick(rng, [['a \\cdot b', -p * q], ['a - b', p + q], ['2a + b', 2 * p - q]]); const other = { 'a \\cdot b': p * q, 'a - b': p - q, '2a + b': 2 * p + q }[t];
          return quiz(rng, {
            stem: `$f(x) = (a - ${p})x^2 + (b + ${q})x + ${t}$ sabit fonksiyon olduğuna göre $f(${N})$ kaçtır?`, right: v,
            wrong: [[other, `$b + ${q} = 0$ ise $b = ${-q}$.`], [N, 'Bu birim fonksiyon olurdu.'], [0, 'Katsayılar 0; sabit terim kalır.'], [v + 1, null], [v - 1, null]],
            solution: [`$a - ${p} = 0$, $b + ${q} = 0$: $a = ${p}$, $b = ${-q}$.`, `Kalan: $${t} = ${v}$. Her $x$ için sonuç bu.`], data: { kind: 'poly', body: `(a - ${p})x^2 + (b + ${q})x + ${t}` },
          });
        }
        const [k, c, d] = until(rng, () => [pick(rng, [-3, -2, 2, 3, 4]), int(rng, 2, 6), int(rng, -5, 6)], ([, , d0]) => d0 !== 0); const [a, r] = [k * c, k * d];
        return quiz(rng, {
          stem: `$f(x) = \\dfrac{ax ${signed(r)}}{${lin(c, d)}}$ tanımlı olduğu her yerde sabit fonksiyon olduğuna göre $a$ kaçtır?`, right: a,
          wrong: [[-a, `Oranın işaretine bak: $\\dfrac{${r}}{${d}} = ${k}$.`], [k, 'Bu, fonksiyonun sabit değeri.'], [c, 'Pay ile paydanın katsayıları orantılı olmalı, eşit değil.'], [r, null], [a + 1, null]],
          solution: [`Katsayılar orantılı: $\\dfrac{a}{${c}} = \\dfrac{${r}}{${d}} = ${k}$.`, `$a = ${c} \\cdot ${k < 0 ? `(${k})` : k} = ${a}$.`], data: { kind: 'oran', r, c, d },
        });
      },
    },
    {
      id: 'adim', title: 'Adım adım verilen fonksiyon', exam: 'TYT',
      see: '“$f(x + 1) = f(x) + 3$ ve $f(1) = 4$ ise $f(10)$…”',
      move: 'Bir adımda ne kadar değiştiğini yaz; kaç adım atıldığını say.',
      trap: '$f(1)$’den $f(10)$’a 10 değil 9 adım var.',
      make: (rng) => {
        const s = int(rng, 1, 3); const v = int(rng, -4, 9);
        if (rng() < 0.6) { const k = until(rng, () => int(rng, -4, 6), (x) => x !== 0); const n = int(rng, 8, 30); const right = v + (n - s) * k; return quiz(rng, { stem: `$f(x + 1) = f(x) ${signed(k)}$ ve $f(${s}) = ${v}$ olduğuna göre $f(${n})$ kaçtır?`, right, wrong: [[v + n * k, `${s} ile ${n} arasında ${n - s} adım var.`], [v + (n - s - 1) * k, 'Bir adım eksik saydın.'], [v + (n - s + 1) * k, 'Bir adım fazla saydın.'], [n * k, null], [right + 1, null]], solution: [`Her adımda ${k > 0 ? `${k} artıyor` : `${-k} azalıyor`}; ${s} ile ${n} arasında ${n - s} adım.`, `$${v} + ${n - s} \\cdot ${k < 0 ? `(${k})` : k} = ${right}$.`], data: { k, s, v, n } }); }
        const n = int(rng, 6, 11); const steps = range(s, n - 1); const sum = steps.reduce((x, y) => x + y, 0); const right = v + sum;
        return quiz(rng, {
          stem: `$f(x + 1) = f(x) + x$ ve $f(${s}) = ${v}$ olduğuna göre $f(${n})$ kaçtır?`, right,
          wrong: [[right + n, `Son eklenen ${n - 1}; $f(${n}) = f(${n - 1}) + ${n - 1}$.`], [v + n - s, 'Her adımda eklenen sayı farklı.'], [right - (n - 1), 'Son adımı atlamışsın.'], [sum, 'Başlangıç değerini ekle.'], [right + 1, null]],
          solution: [`Eklenenler: $${steps.join(' + ')} = ${sum}$.`, `$${v} + ${sum} = ${right}$.`], data: { s, v, n },
        });
      },
    },
    {
      id: 'iki-denklem', title: '$f(x)$ ile $f(-x)$ birlikte', exam: 'TYT',
      see: '“$f(x) + 2f(-x) = 3x + 6$ olduğuna göre $f(2)$…”',
      move: '$x$ yerine önce 2, sonra $-2$ yaz: iki bilinmeyenli iki denklem çıkar.',
      trap: 'Tek denklemle kalma; $f(2)$ ve $f(-2)$ iki ayrı bilinmeyendir.',
      make: (rng) => {
        const [m, s, a, b, k] = until(rng, () => [2, pick(rng, [0, 0, 4, 6, 8]), int(rng, 1, 6), int(rng, -6, 9), int(rng, 1, 5)], ([m0, s0, a0, b0, k0]) => { const j = s0 - k0; const [P, Q] = [a0 * k0 + b0, a0 * j + b0]; return j !== k0 && (m0 * Q - P) % 3 === 0 && (m0 * P - Q) % 3 === 0 && b0; });
        const j = s - k; const [P, Q] = [a * k + b, a * j + b]; const [u, w] = [(m * Q - P) / 3, (m * P - Q) / 3]; const mate = s ? `${s} - x` : '-x';
        return quiz(rng, {
          stem: `$f(x) + ${m}f(${mate}) = ${lin(a, b)}$ olduğuna göre $f(${k})$ kaçtır?`, right: u,
          wrong: [[w, `Bu, $f(${j})$.`], [P, 'Bu, denklemin sağ tarafı.'], [P / 3 === Math.trunc(P / 3) ? P / 3 : null, `$f(${k})$ ile $f(${j})$ eşit olmak zorunda değil.`], [u + 1, null], [u - 1, null]],
          solution: [`$x = ${k}$: $f(${k}) + ${m}f(${j}) = ${P}$. $x = ${j}$: $f(${j}) + ${m}f(${k}) = ${Q}$.`, `İkincinin 2 katından birinciyi çıkar: $3f(${k}) = ${2 * Q} ${signed(-P)} = ${3 * u}$.`, `$f(${k}) = ${u}$.`], data: { m, s, a, b, k },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0788', stop: 'islem', first: '$(f \\cdot g)(1)$ ve $(f + g)(2)$ ifadelerini $a$ ile yaz.' },
    { code: 'TYT-0782', stop: 'islem', first: '$(f + g)(1) = f(1) + g(1)$; iki tarafta ortak olan terimi sadeleştir.' },
    { code: 'TYT-0786', first: '$f(a) + g(a)$ ile $f(a) - g(a)$ değerlerini grafikten oku, sonra topla.' },
  ],
};
