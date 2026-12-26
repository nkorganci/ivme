import { ek, gcd, int, pick, quiz, say, until } from '../make.js';

const near = (a, b) => Math.abs(a - b) < 1e-9;
const whole = (v) => (Number.isInteger(v) ? v : undefined);
const fix = (v) => Number(v.toFixed(6));
/** KaTeX içinde ondalık. */
const d = (v) => say(fix(v)).replace(',', '{,}');
const label = (k) => (k > 0 ? 'kâr' : 'zarar');
const balance = (s) => s.x * s.u - (10 - s.x) * s.d;

export default {
  id: 'kar-zarar',
  scenes: {
    fiyat: { title: 'Alış ve satış çubukları', initial: { alis: 200, k: 0 } },
    etiket: { title: 'Alış → etiket → satış', initial: { e: 50, i: 0 } },
    takas: { title: 'Aynı parayla kaç tane?', initial: { n: 4, m: 5 } },
    sepet: { title: '10 kalemin hesabı', initial: { x: 5, u: 2, d: 4 } },
  },
  stops: [
    {
      id: 'alis-yuz', short: 'Alış 100', title: 'Yüzde hep alışın yüzdesi',
      scene: 'fiyat', setup: { alis: 200, k: 0 },
      wonder: {
        say: 'Bir ürün 240 liraya satıldı. Satıcı %20 **zarar** etti.',
        ask: 'Alış fiyatı kaç liraydı?',
        options: ['192', '288', '300'], answer: 2,
        why: 'Zarar alışın %20’si. Satış, alışın kalan %80’i: $240 \\div 0{,}80 = 300$. 288, satışın %20’sini eklemekle çıkar.',
      },
      mission: {
        say: 'Mavi alış fiyatı. Yeşil kâr, kesikli kırmızı zarar. Yüzdeyi ve alışı değiştir.',
        goals: [{ text: '200 liralık ürün **250** liraya satılsın.', done: (s) => s.alis === 200 && s.k === 25 }, { text: 'Satış **240** lira, ama %20 **zarar** olsun.', done: (s) => s.k === -20 && s.alis === 300 }],
        hints: ['50 lira, 200’ün yüzde kaçı?', '240, alışın %80’i.'],
        sample: { k: -20, alis: 300 },
      },
      story: [
        { say: 'Alış 200 lira. Buna %100 de.', set: { alis: 200, k: 0 } },
        { say: '%25 kâr, alışın %25’i: 50 lira. Satış $200 \\cdot 1{,}25 = 250$.', set: { k: 25 } },
        { say: 'Aynı 50 lira satışın $\\dfrac{50}{250}$’si, yani %20’si. Soruda kâr yüzdesi alışa göredir.', set: {} },
        { say: '%20 zarar: satış alışın %80’i. $300 \\cdot 0{,}80 = 240$.', set: { alis: 300, k: -20 } },
        { say: 'Tersine: satış belli, alış soruluyorsa böl. $240 \\div 0{,}80 = 300$.', set: {} },
      ],
      rule: '- %$k$ kâr: satış $= \\text{alış} \\cdot \\left(1 + \\dfrac{k}{100}\\right)$\n- %$k$ zarar: satış $= \\text{alış} \\cdot \\left(1 - \\dfrac{k}{100}\\right)$\n- Alış soruluyorsa satışı çarpana **böl**.\n\nFiyat verilmemişse alışa 100 de.',
      hook: { icon: '🏷️', cue: 'Kâr yüzdesi neyin yüzdesi?', line: 'Cebinden çıkan 100.', means: 'Kâr ya da zarar, satıcının cebinden çıkan paraya yani alışa göre ölçülür. Alışa 100 deyince yüzdeler doğrudan lira olur.' },
      check: (rng) => {
        const kind = pick(rng, ['satis', 'alis', 'yuzde']); const [A, k] = until(rng, () => [20 * int(rng, 3, 60), pick(rng, [5, 10, 15, 20, 25, 30, 40, 50, 60, -5, -10, -15, -20, -25, -30, -40])], ([a, p]) => Number.isInteger((a * p) / 100)); const S = A + (A * k) / 100; const m = 1 + k / 100;
        if (kind === 'yuzde') return quiz(rng, {
          stem: `${A} liraya alınan bir ürün ${S} liraya satılıyor. ${k > 0 ? 'Kâr' : 'Zarar'} yüzde kaçtır?`, right: Math.abs(k), valid: (v) => v > 0, step: 5,
          wrong: [[whole(fix((100 * Math.abs(S - A)) / S)), 'Satışa böldün; yüzde alışa göredir.'], [Math.abs(S - A), 'Bu lira olarak fark.'], [whole((100 * S) / A), 'Bu satışın alışa oranı.'], [Math.abs(k) + 5, null]],
          first: 'Farkı bul, alışa böl.', solution: [`Fark ${Math.abs(S - A)} lira.`, `$\\dfrac{${Math.abs(S - A)}}{${A}} = \\dfrac{${Math.abs(k)}}{100}$: %${Math.abs(k)} ${label(k)}.`], data: { kind, A, S },
        });
        const sat = kind === 'satis'; const right = sat ? S : A;
        return quiz(rng, {
          stem: sat ? `${A} liraya alınan bir ürün %${Math.abs(k)} ${label(k)} ile kaç liraya satılır?` : `%${Math.abs(k)} ${label(k)} ile ${S} liraya satılan bir ürünün alış fiyatı kaç liradır?`, right, valid: (v) => v > 0, step: 10,
          wrong: sat ? [[A + Math.abs(k), 'Yüzdeyi lira gibi kullandın.'], [A - (A * k) / 100, k > 0 ? 'Bu zararlı satış olurdu.' : 'Bu kârlı satış olurdu.'], [(A * Math.abs(k)) / 100, `Bu yalnız ${label(k)}.`], [S + 10, null]] : [[whole(fix(S - (S * k) / 100)), 'Satışın yüzdesini kullandın; yüzde alışa göredir.'], [whole(fix(S * m)), 'Çarpana böl, çarpma.'], [S - k, 'Yüzdeyi lira gibi kullandın.'], [A + 10, null]],
          first: sat ? `Çarpan ${say(fix(m))}.` : `Satış, alışın %${100 + k} kadarı.`, solution: sat ? [`$${A} \\cdot ${d(m)} = ${S}$ lira.`] : [`Satış alışın %${ek(100 + k, 'si')}.`, `$${S} \\div ${d(m)} = ${A}$ lira.`], lab: A <= 400 && A >= 100 ? { scene: 'fiyat', state: { alis: A, k: 0 } } : undefined, data: { kind, A: sat ? A : undefined, S: sat ? undefined : S, k },
        });
      },
    },
    {
      id: 'etiket', short: 'Etiket ve indirim', title: 'İndirim etiketten, kâr alıştan',
      scene: 'etiket', setup: { e: 50, i: 0 },
      wonder: {
        say: 'Ürüne alışın %50 fazlası etiket konuyor. Sonra etikete %20 indirim yapılıyor.',
        ask: 'Kâr yüzde kaç?',
        options: ['%30', '%20', '%10'], answer: 1,
        why: 'Alış 100, etiket 150. İndirim 150’nin %20’si: 30 lira. Satış 120, kâr %20. $50 - 20 = 30$ yanlış, çünkü iki yüzdenin bütünü farklı.',
      },
      mission: {
        say: 'Kesikli çizgi alış fiyatı. Satış çizginin sağındaysa kâr, solundaysa zarar var.',
        goals: [{ text: 'Etiket %50 fazla, indirim **%20** olsun.', done: (s) => s.e === 50 && s.i === 20 }, { text: 'Etiketi yükselt, indirimle tam **alış** fiyatına sat.', done: (s) => s.e > 0 && s.i > 0 && near((100 + s.e) * (100 - s.i), 10000) }],
        hints: ['İkinci sürgüyü 20 yap.', '125’ten 25 düş: bu 125’in %20’si. 200’den de %50 düşebilirsin.'],
        sample: { e: 25, i: 20 },
      },
      story: [
        { say: 'Alış 100. Etiket %50 fazla: 150.', set: { e: 50, i: 0 } },
        { say: 'İndirim etiketin %20’si: 30 lira.', set: { i: 20 } },
        { say: 'Satış $100 \\cdot 1{,}5 \\cdot 0{,}8 = 120$. Alışa göre %20 kâr.', set: {} },
        { say: '%40 indirimde satış $150 \\cdot 0{,}6 = 90$: artık %10 zarar.', set: { i: 40 } },
        { say: 'Alış 100 deyince son sayı doğrudan sonucu söyler: 120 ise %20 kâr, 90 ise %10 zarar.', set: { i: 20 } },
      ],
      rule: 'Zinciri sırayla kur, alışa 100 de:\n\nalış $\\xrightarrow{\\times (1 + e)}$ etiket $\\xrightarrow{\\times (1 - i)}$ satış\n\nİndirim etiketin, kâr alışın yüzdesidir. Yüzdeler birbirinden çıkarılmaz.',
      hook: { icon: '🛍️', cue: 'Etiket %50 fazla, %20 indirim: kâr %30 mu?', line: 'İndirim etiketin, kâr alışın.', means: 'İki yüzdenin bütünü farklı olduğu için çıkarılmaz. Alış 100 diye zinciri yürü: 100, 150, 120.' },
      check: (rng) => {
        const kind = pick(rng, ['kar', 'indirim', 'alis']);
        const [e, i] = until(rng, () => [5 * int(rng, 2, 20), 5 * int(rng, 1, 10)], ([a, b]) => Number.isInteger(((100 + a) * (100 - b)) / 100) && (100 + a) * (100 - b) !== 10000); const net = ((100 + e) * (100 - i)) / 100 - 100;
        if (kind === 'alis') {
          const [L, j, k, A] = until(rng, () => { const [l, a, b] = [20 * int(rng, 5, 80), 5 * int(rng, 1, 10), pick(rng, [5, 10, 20, 25, 40, 50, 60])]; return [l, a, b, (l * (100 - a)) / (100 + b)]; }, ([l, a, , v]) => Number.isInteger(v) && Number.isInteger((l * (100 - a)) / 100)); const S = (L * (100 - j)) / 100;
          return quiz(rng, {
            stem: `Etiket fiyatı ${L} lira olan bir ürün %${j} indirimle satılınca %${k} kâr ediliyor. Ürünün alış fiyatı kaç liradır?`, right: A, valid: (v) => v > 0, step: 10,
            wrong: [[S, 'Bu indirimli satış fiyatı.'], [whole(fix(S - (S * k) / 100)), 'Kârı satıştan çıkardın; satışı çarpana böl.'], [whole(fix((L * (100 - j - k)) / 100)), 'Yüzdeleri toplayıp etiketten düştün.'], [whole(fix(L / (1 + k / 100))), 'İndirimi unuttun.']],
            first: 'Önce satışı bul, sonra alışa dön.', solution: [`Satış $${L} \\cdot ${d(1 - j / 100)} = ${S}$ lira.`, `$${S} \\div ${d(1 + k / 100)} = ${A}$ lira.`], data: { kind, L, i: j, k },
          });
        }
        if (kind === 'indirim') return quiz(rng, {
          stem: `Bir ürünün etiket fiyatı alışının %${e} fazlasıdır. Etikete yüzde kaç indirim yapılırsa ${net > 0 ? `%${net} kâr` : `%${-net} zarar`} edilir?`, right: i, valid: (v) => v > 0 && v < 100, step: 5,
          wrong: [[e - net < 100 ? e - net : undefined, 'Yüzdeleri çıkardın; indirimin bütünü etiket.'], [i + 5, null], [i + 10, null], [i - 5, null]],
          first: 'Alış 100, etiket ve satış kaç?', solution: [`Alış 100, etiket ${100 + e}, satış ${100 + net}.`, `İndirim ${e - net} lira: $\\dfrac{${e - net}}{${100 + e}} = \\dfrac{${i}}{100}$, %${i}.`], data: { kind, e, k: net },
        });
        return quiz(rng, {
          stem: `Bir satıcı ürüne alışının %${e} fazlasını etiket olarak koyuyor, sonra etikete %${i} indirim yapıyor. Bu satışta ${net > 0 ? 'kâr' : 'zarar'} yüzde kaçtır?`, right: Math.abs(net), valid: (v) => v > 0,
          wrong: [[Math.abs(e - i), 'Yüzdeleri çıkardın; bütünleri farklı.'], [whole(fix((100 * Math.abs(net)) / (100 + net))), 'Satışa göre hesapladın.'], [100 + net, 'Bu alış 100 iken satış fiyatı.'], [Math.abs(net) + 2, null]],
          first: 'Alışa 100 de.', solution: [`Etiket ${100 + e}.`, `Satış $${100 + e} \\cdot ${d(1 - i / 100)} = ${100 + net}$: %${Math.abs(net)} ${label(net)}.`], lab: e <= 100 && i <= 60 ? { scene: 'etiket', state: { e, i: 0 } } : undefined, data: { kind, e, i },
        });
      },
    },
    {
      id: 'takas', short: 'Adet takası', title: 'Aynı parayla kaç tane alırsın?',
      scene: 'takas', setup: { n: 4, m: 5 },
      wonder: {
        say: 'Bir satıcı 12 kalemin **satış** parasıyla 15 kalem **alabiliyor**.',
        ask: 'Kâr yüzde kaç?',
        options: ['%20', '%25', '%3'], answer: 1,
        why: 'Bir kalemin alışı 12 lira olsun: 15 kalem 180 lira. 12 kalem 180 liraya satılmış, tanesi 15 lira. 3 lira kâr, 12’nin %25’i.',
      },
      mission: {
        say: 'İki şeridin toplamı aynı para. Üstteki parça bir ürünün satışı, alttaki alışı.',
        goals: [{ text: 'Kâr tam **%50** olsun.', done: (s) => 2 * s.m === 3 * s.n }, { text: 'Zarar tam **%20** olsun.', done: (s) => 5 * s.m === 4 * s.n }],
        hints: ['Alınan adet, satılanın 1,5 katı olmalı: 4 ve 6.', '5 tanesinin satışıyla 4 tane alabiliyorsa zarar var.'],
        sample: { n: 5, m: 4 },
      },
      story: [
        { say: '4 ürünün satışı = 5 ürünün alışı. Şeritler eşit boyda.', set: { n: 4, m: 5 } },
        { say: 'Üstte parça sayısı az, demek ki bir parça daha uzun: satış alıştan büyük.', set: {} },
        { say: 'Alış 4 lira olsun: $5 \\cdot 4 = 20$ lira. Satış $20 \\div 4 = 5$ lira. 1 lira kâr, 4’ün %25’i.', set: {} },
        { say: '5 ürünün satışıyla yalnız 4 ürün alınıyorsa satış daha küçük: %20 zarar.', set: { n: 5, m: 4 } },
        { say: 'Harfle: $\\dfrac{\\text{satış}}{\\text{alış}} = \\dfrac{m}{n}$, kâr oranı $\\dfrac{m - n}{n}$.', set: { n: 4, m: 6 } },
      ],
      rule: '“$n$ tanesinin satışı = $m$ tanesinin alışı” ise\n\n$\\dfrac{\\text{satış}}{\\text{alış}} = \\dfrac{m}{n}$, kâr yüzdesi $\\dfrac{m - n}{n} \\cdot 100$\n\n$m > n$ kâr, $m < n$ zarar. Bölen, **satılan** adet $n$.',
      hook: { icon: '🔁', cue: '4’ünü satıp 5 tane alan ne kadar kârda?', line: 'Fazladan gelen, elden çıkana bölünür.', means: '4 kalem verip 5 kalem alan 1 kalem kazanmıştır. Bu 1 kalem, verdiği 4 kaleme göre dörtte birdir: %25.' },
      check: (rng) => {
        const [n, m] = until(rng, () => [int(rng, 4, 30), int(rng, 4, 40)], ([a, b]) => a !== b && Number.isInteger((100 * Math.abs(b - a)) / a) && Math.abs(b - a) / a <= 1 && Math.abs(b - a) >= 2); const right = (100 * Math.abs(m - n)) / n; const up = m > n; const thing = pick(rng, ['kalemin', 'defterin', 'bardağın']);
        return quiz(rng, {
          stem: `Bir satıcı ${n} ${thing} satışından aldığı parayla aynı ürünü ${m} tane alabiliyor. Satıcının ${up ? 'kârı' : 'zararı'} yüzde kaçtır?`, right, valid: (v) => v > 0, step: 5,
          wrong: [[whole(fix((100 * Math.abs(m - n)) / m)), 'Alınan adede böldün; satılan adede böl.'], [Math.abs(m - n), 'Bu adet farkı, yüzde değil.'], [whole(fix((100 * m) / n)), 'Bu satışın alışa oranı.'], [right + 5, null]],
          first: `Alışa ${n} lira de.`, solution: [`Alış ${n} lira olsun: ${m} tanesi $${n * m}$ lira.`, `${n} tane bu paraya satılmış: tanesi ${m} lira.`, `$\\dfrac{${Math.abs(m - n)}}{${n}} = \\dfrac{${right}}{100}$: %${right} ${up ? 'kâr' : 'zarar'}.`], lab: n <= 10 && m <= 10 ? { scene: 'takas', state: { n, m } } : undefined, data: { n, m },
        });
      },
    },
    {
      id: 'gruplu', short: 'Toplam kâr', title: 'Kârlar toplanır, zararlar düşülür',
      scene: 'sepet', setup: { x: 5, u: 2, d: 4 },
      wonder: {
        say: 'Tanesi 100 liradan 10 gömlek alındı. 6’sı %20 kârla, 4’ü %30 zararla satıldı.',
        ask: 'Sonuç ne?',
        options: ['Kâr, çünkü çoğu kârlı', 'Ne kâr ne zarar', 'Zarar, çünkü %30 daha büyük'], answer: 1,
        why: 'Yüzdelere değil liraya bak: $6 \\cdot 20 = 120$ lira kâr, $4 \\cdot 30 = 120$ lira zarar. Birbirini götürür.',
      },
      mission: {
        say: 'Tanesi 10 liradan 10 kalem. Çizgi alış fiyatı: üstü kâr, altı zarar.',
        goals: [{ text: 'Toplamda **20** lira kâr et.', done: (s) => balance(s) === 20 }, { text: 'En az 4 kalem zararına gitsin, toplam yine **sıfır** olsun.', done: (s) => balance(s) === 0 && 10 - s.x >= 4 && s.d > 0 }],
        hints: ['Yeşil alan kırmızıdan 20 fazla olmalı.', '6 kalem 4 lira kâr: 24. 4 kalem kaç lira zarar etmeli?'],
        sample: { x: 6, u: 4, d: 6 },
      },
      story: [
        { say: '5 kalem 2 lira kârla: $5 \\cdot 2 = 10$ lira kazanç.', set: { x: 5, u: 2, d: 0 } },
        { say: 'Öbür 5 kalem 4 lira zararla: $5 \\cdot 4 = 20$ lira kayıp.', set: { d: 4 } },
        { say: 'Toplam $10 - 20 = -10$ lira. 100 lira alışa göre %10 zarar.', set: {} },
        { say: '$6 \\cdot 4 = 24$ kazanç, $4 \\cdot 6 = 24$ kayıp: başa baş.', set: { x: 6, u: 4, d: 6 } },
        { say: 'Kısaca: toplam kâr = toplam satış − toplam alış.', set: { x: 8, u: 5, d: 5 } },
      ],
      rule: 'Kâr = toplam gelir − toplam maliyet.\n\n- Her grubun adedini kendi fiyatıyla çarp.\n- Yüzdeyi toplam **maliyete** böl.\n- Farklı grupların yüzdelerini toplayıp ortalama alma.',
      hook: { icon: '🧾', cue: 'Bir kısmı kârlı, bir kısmı zararlı: toplam nasıl bulunur?', line: 'Kasaya giren eksi kasadan çıkan.', means: 'Kasa yüzdeleri değil lirayı bilir. Bütün satışları topla, bütün alışları çıkar.' },
      check: (rng) => {
        const kind = pick(rng, ['tutar', 'yuzde']); const [M, c, x, s1, s2] = until(rng, () => [10 * int(rng, 2, 15), 5 * int(rng, 4, 20), 5 * int(rng, 2, 20), 5 * int(rng, 5, 36), 5 * int(rng, 3, 24)], ([a, b, y, p, q]) => { const net = y * p + (a - y) * q - a * b; return y < a - 4 && p > b && q !== p && q !== b && net > 0 && (kind === 'tutar' || (Number.isInteger((100 * net) / (a * b)) && (100 * net) / (a * b) <= 80)); }); const net = x * s1 + (M - x) * s2 - M * c; const right = kind === 'tutar' ? net : (100 * net) / (M * c);
        return quiz(rng, {
          stem: `Tanesi ${c} liradan ${M} ürün alınıyor. ${x} tanesi ${s1} liradan, kalanlar ${s2} liradan satılıyor. ${kind === 'tutar' ? 'Toplam kâr kaç liradır?' : 'Kâr yüzde kaçtır?'}`, right, valid: (v) => v > 0, step: kind === 'tutar' ? 50 : 1,
          wrong: kind === 'tutar' ? [[x * (s1 - c), `Kalan ${M - x} ürünü hesaba katmadın.`], [x * s1 + (M - x) * s2, 'Bu toplam gelir; maliyeti çıkar.'], [whole((M * (s1 + s2)) / 2 - M * c), 'Gruplar eşit değil; ortalama fiyat kullanılmaz.'], [net + 100, null]] : [[whole(fix((100 * net) / (x * s1 + (M - x) * s2))), 'Gelire böldün; maliyete böl.'], [whole(fix((100 * (s1 - c)) / c)), 'Bu yalnız ilk grubun kârı.'], [whole(fix((100 * ((s1 + s2) / 2 - c)) / c)), 'Gruplar eşit değil; ortalama alınmaz.'], [right + 5, null]],
          first: 'Toplam gelir − toplam maliyet.', solution: [`Maliyet $${M} \\cdot ${c} = ${M * c}$ lira.`, `Gelir $${x} \\cdot ${s1} + ${M - x} \\cdot ${s2} = ${x * s1 + (M - x) * s2}$ lira.`, `Kâr ${net} lira${kind === 'yuzde' ? `: $\\dfrac{${net}}{${M * c}} = \\dfrac{${right}}{100}$, %${right}` : ''}.`], data: { kind, M, c, x, s1, s2 },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'ayni-satis', title: 'Aynı fiyata satılan iki ürün', exam: 'TYT',
      see: '“İkisi de 120 liraya satıldı; birinden %20 kâr, öbüründen %20 zarar edildi.”',
      move: 'Her ürünün alışını ayrı bul: $120 \\div 1{,}2 = 100$ ve $120 \\div 0{,}8 = 150$.',
      trap: 'Eşit yüzdeler birbirini götürmez; zarar edilen ürünün alışı daha büyüktür.',
      make: (rng) => {
        const [p, q, S] = until(rng, () => [pick(rng, [10, 20, 25, 50, 60]), pick(rng, [10, 20, 25, 40, 50]), 10 * int(rng, 6, 120)], ([a, b, s]) => Number.isInteger((s * 100) / (100 + a)) && Number.isInteger((s * 100) / (100 - b)) && 2 * s !== (s * 100) / (100 + a) + (s * 100) / (100 - b)); const [A, B] = [(S * 100) / (100 + p), (S * 100) / (100 - q)]; const net = 2 * S - A - B; const right = Math.abs(net);
        return quiz(rng, {
          stem: `Bir satıcı iki ürünün her birini ${S} liraya satıyor. Birinden %${p} kâr, diğerinden %${q} zarar ediyor. Bu iki satışın toplamında kaç lira ${net > 0 ? 'kâr' : 'zarar'} etmiştir?`, right, valid: (v) => v >= 0, step: 5,
          wrong: [[whole(fix((S * Math.abs(p - q)) / 100)), 'Yüzdeleri satışa uyguladın; alışlar farklı.'], [S - A, 'Bu yalnız ilk ürünün kârı.'], [B - S, 'Bu yalnız ikinci ürünün zararı.'], [right + 10, null]],
          solution: [`Alışlar: $${S} \\div ${d(1 + p / 100)} = ${A}$ ve $${S} \\div ${d(1 - q / 100)} = ${B}$.`, `Toplam alış ${A + B}, toplam satış ${2 * S}.`, `${right} lira ${net > 0 ? 'kâr' : 'zarar'}.`], data: { S, p, q },
        });
      },
    },
    {
      id: 'kampanya', title: 'İki kampanyayı karşılaştır', exam: 'TYT',
      see: '“3 al 2 öde”, “ikincisi %50 indirimli”, “her üründe %30 indirim”.',
      move: 'Etiketi $f$ (ya da 100) say; aynı sayıda ürün için ödenen toplamı yaz.',
      trap: '“İkincisi %50 indirimli” %50 indirim değildir: iki ürün için %25 eder.',
      make: (rng) => {
        if (rng() < 0.4) {
          const [a, b] = until(rng, () => [int(rng, 2, 10), int(rng, 1, 8)], ([x, y]) => y < x && x - y <= 3 && Number.isInteger((100 * (x - y)) / x) && gcd(x, y) === 1); const right = (100 * (a - b)) / a;
          return quiz(rng, {
            stem: `“${a} al ${b} öde” kampanyasından ${a} ürün alan bir müşteri, etiket fiyatına göre yüzde kaç indirim almış olur?`, right, valid: (v) => v > 0 && v < 100, step: 5,
            wrong: [[whole((100 * b) / a), 'Bu ödenen kısım.'], [whole((100 * (a - b)) / b), 'Ödenene değil toplam etikete böl.'], [right + 5, null], [right + 10, null]],
            solution: [`Etiket 100 olsun: ${a} ürün ${a * 100} lira, ödenen ${b * 100} lira.`, `$\\dfrac{${(a - b) * 100}}{${a * 100}} = \\dfrac{${right}}{100}$: %${right}.`], data: { kind: 'esdeger', a, b },
          });
        }
        const [w, p, f] = until(rng, () => [pick(rng, [40, 50, 60, 70, 80]), pick(rng, [10, 15, 20, 30, 35, 45]), 5 * int(rng, 4, 80)], ([x, y, z]) => x !== 2 * y && Number.isInteger(fix((z * Math.abs(x - 2 * y)) / 100)) && (z * Math.abs(x - 2 * y)) / 100 >= 2); const one = 2 - w / 100; const two = 2 * (1 - p / 100); const fark = fix(f * Math.abs(one - two)); const cheap = one < two;
        return quiz(rng, {
          stem: `Aynı etiketli iki gömlek için iki kampanya var. A: ikinci gömlek %${w} indirimli. B: her gömlek %${p} indirimli. ${cheap ? 'A' : 'B'} kampanyası ${say(fark)} lira daha ucuz olduğuna göre bir gömleğin etiket fiyatı kaç liradır?`, right: f, valid: (v) => v > 0, step: 5,
          wrong: [[whole(fix((100 * fark) / Math.abs(w - p))), 'A’daki indirim tek gömleğe, B’deki iki gömleğe uygulanır.'], [2 * f, 'Bu iki gömleğin etiketi.'], [whole(f / 2), null], [f + 10, null]],
          solution: [`A: $f + ${d(1 - w / 100)}f = ${d(one)}f$. B: $2 \\cdot ${d(1 - p / 100)}f = ${d(two)}f$.`, `$${d(Math.abs(one - two))}f = ${d(fark)}$, $f = ${f}$.`], data: { kind: 'fark', w, d: p, fark },
        });
      },
    },
    {
      id: 'fire', title: 'Bir kısmı çürüdü, fiyat ne olmalı?', exam: 'TYT',
      see: '“50 kg’ın %20’si çürüdü; yine de %20 kâr için kg fiyatı…”',
      move: 'Para toplamı üzerinden git: hedef gelir = maliyet · (1 + kâr). Bunu **sağlam** kg’a böl.',
      trap: 'Çürüyen de satın alındı; maliyet bütün kg üzerinden.',
      make: (rng) => {
        const [M, c, f, k, P] = until(rng, () => { const [a, b, x, y] = [10 * int(rng, 3, 30), 2 * int(rng, 5, 40), pick(rng, [10, 20, 25, 40, 50]), pick(rng, [5, 8, 10, 12, 20, 25, 26, 35, 50])]; return [a, b, x, y, (b * (100 + y)) / (100 - x)]; }, ([a, , x, , v]) => Number.isInteger(v) && Number.isInteger((a * x) / 100)); const rest = (M * (100 - f)) / 100; const goal = fix((M * c * (100 + k)) / 100);
        return quiz(rng, {
          stem: `Kilogramı ${c} liradan alınan ${M} kg meyvenin %${ek(f, 'si')} çürüyor. Satıcının toplamda %${k} kâr etmesi için sağlam meyvenin kilogramını kaç liradan satması gerekir?`, right: P, valid: (v) => v > 0,
          wrong: [[whole(fix((c * (100 + k)) / 100)), 'Çürüyen kısmın maliyetini unuttun.'], [whole(fix((c * (100 + k + f)) / 100)), 'Yüzdeler toplanmaz.'], [whole(fix((100 * c) / (100 - f))), 'Bu yalnız zararsız satış fiyatı.'], [P + 5, null]],
          solution: [`Maliyet $${M} \\cdot ${c} = ${M * c}$, hedef gelir ${say(goal)} lira.`, `Sağlam ${rest} kg: $${d(goal)} \\div ${rest} = ${P}$ lira.`], data: { M, c, f, k },
        });
      },
    },
    {
      id: 'iki-satis', title: 'Aynı ürün, iki satış fiyatı', exam: 'TYT',
      see: '“300 liraya satınca %20 kâr; %10 zararla kaça satılır?”',
      move: 'Önce alışı bul: $300 \\div 1{,}20 = 250$. Sonra yeni çarpanı uygula.',
      trap: 'Bir satıştan öbürüne doğrudan yüzde ile geçme; ikisi de alışa bağlı.',
      make: (rng) => {
        const [A, k1, k2] = until(rng, () => [20 * int(rng, 3, 60), pick(rng, [10, 20, 25, 30, 40, 50, -10, -20, -25]), pick(rng, [5, 10, 15, 20, 30, 40, 50, -5, -10, -20, -30])], ([a, x, y]) => x !== y && Number.isInteger((a * x) / 100) && Number.isInteger((a * y) / 100)); const S1 = A + (A * k1) / 100; const right = A + (A * k2) / 100;
        return quiz(rng, {
          stem: `Bir ürün ${S1} liraya satılınca %${Math.abs(k1)} ${label(k1)} ediliyor. Aynı ürün %${Math.abs(k2)} ${label(k2)} ile kaç liraya satılır?`, right, valid: (v) => v > 0, step: 10,
          wrong: [[whole(fix(S1 * (1 + k2 / 100))), 'Yüzdeyi satışa uyguladın; önce alışı bul.'], [A, 'Bu alış fiyatı.'], [whole(fix(S1 * (1 + (k2 - k1) / 100))), 'İki satış arasında yüzdeyle doğrudan geçilmez.'], [right + 10, null]],
          solution: [`Alış $${S1} \\div ${d(1 + k1 / 100)} = ${A}$ lira.`, `$${A} \\cdot ${d(1 + k2 / 100)} = ${right}$ lira.`], data: { S1, k1, k2 },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0672', stop: 'etiket', first: 'Etiket $f$: iki kalem için iki kampanyada ödeneni $f$ ile yaz.' },
    { code: 'TYT-0710', stop: 'etiket', first: 'İki sepetin tutarını iki kampanyada ayrı ayrı hesapla.', steps: ['A’da bir kişi $300 + 60 = 360$ TL, iki kişi 720 TL öder.', 'B’de iki çanta $300 + 180 = 480$ TL, iki kalem kutusu $120 + 72 = 192$ TL. Toplam 672 TL.', '$720 - 672 = 48$ TL.'] },
    { code: 'TYT-0649', stop: 'gruplu', first: 'Evin satışından gelen para, arsanın alış parasıdır.' },
    { code: 'TYT-0658', stop: 'gruplu', first: 'Son ürüne $p$ de; indirim ürün başına sabit 2 lira.' },
  ],
};
