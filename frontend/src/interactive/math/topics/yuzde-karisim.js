import { ek, int, pick, quiz, rat, say, tex, until } from '../make.js';

const near = (a, b) => Math.abs(a - b) < 1e-9;
const whole = (v) => (Number.isInteger(v) ? v : undefined);
/** Yuvarlama artığı olmadan ondalık. */
const fix = (v) => Number(v.toFixed(6));
const mix = (s) => (s.A * s.x + s.B * s.y) / (s.A + s.B);
const times = (p) => say(fix(1 + p / 100));
const net = (v) => (v === 0 ? 'Değişmez' : `%${say(Math.abs(v))} ${v > 0 ? 'artar' : 'azalır'}`);

export default {
  id: 'yuzde-karisim',
  scenes: {
    yuzluk: { title: '100 eş kare', initial: { total: 200, p: 20 } },
    zincir: { title: 'Zam ve indirim zinciri', initial: { a: 20, b: 0 } },
    tahterevalli: { title: 'Karışım tahterevallisi', initial: { x: 20, y: 50, A: 3, B: 3 } },
    kap: { title: 'Şeker ve su', initial: { seker: 10, su: 30 } },
  },
  stops: [
    {
      id: 'yuzde', short: 'Yüzde', title: 'Bütünü 100 kareye böl',
      scene: 'yuzluk', setup: { total: 200, p: 20 },
      wonder: {
        say: 'Bir sayının %40’ı 180.',
        ask: 'Sayının tamamı kaç?',
        options: ['72', '252', '450'], answer: 2,
        why: 'Sayıyı 100 kareye böl: 40 kare 180 eder, 1 kare 4,5. 100 kare 450. 72, 180’in %40’ı olurdu; parça bütünden küçük olmalı.',
      },
      mission: {
        say: 'Bütün 100 kareye bölünmüş. Bütünü ve boyalı kare sayısını değiştir.',
        goals: [{ text: '300 liranın %35’ini göster: **105** lira.', done: (s) => s.total === 300 && s.p === 35 }, { text: '%40’ı **180** lira olan bütünü bul.', done: (s) => s.p === 40 && s.total === 450 }],
        hints: ['Bütün 300 olunca bir kare 3 lira.', '40 kare 180 ise 1 kare 4,5 lira.'],
        sample: { p: 40, total: 450 },
      },
      story: [
        { say: 'Bütün 300 lira, 100 kareye bölündü: her kare 3 lira.', set: { total: 300, p: 0 } },
        { say: '%35 demek 35 kare: $35 \\cdot 3 = 105$ lira.', set: { p: 35 } },
        { say: 'Kalan 65 kare, %65: $195$ lira.', set: {} },
        { say: 'Tersi: 40 kare 180 ise bir kare $180 \\div 40 = 4{,}5$.', set: { total: 450, p: 40 } },
        { say: 'Bütün $100 \\cdot 4{,}5 = 450$. Kısa yol $180 \\div 0{,}40$ da aynı.', set: {} },
      ],
      rule: '- $N$ sayısının %$p$’si: $N \\cdot \\dfrac{p}{100}$\n- %$p$’si $v$ olan sayı: $v \\div \\dfrac{p}{100}$\n- “%40’ı kız” ise erkek %60. Verilen parçanın **kendi** yüzdesine böl.',
      hook: { icon: '🔲', cue: 'Yüzdesi verilen sayının tamamı nasıl bulunur?', line: 'Bir kareyi bul, 100’le çarp.', means: 'Yüzde, bütünü 100 eş kareye bölmektir. Parçayı kare sayısına bölünce bir kare, 100 katı bütündür.' },
      check: (rng) => {
        const kind = pick(rng, ['bul', 'tamam', 'oran', 'kalan']); const [N, p] = until(rng, () => [20 * int(rng, 3, 40), 5 * int(rng, 2, 18)], ([n, r]) => Number.isInteger((n * r) / 100) && r !== 50 && (n * r) / 100 >= 6); const v = (N * p) / 100; const rest = N - v;
        if (kind === 'oran') return quiz(rng, {
          stem: `${v} sayısı, ${N} sayısının yüzde kaçıdır?`, right: p, valid: (x) => x > 0 && x < 1000, step: 5,
          wrong: [[100 - p, 'Bu kalan kısmın yüzdesi.'], [whole((100 * N) / v), 'Bölme ters: parçayı bütüne böl.'], [p + 10, null], [p - 5, null]],
          first: 'Parçayı bütüne böl.', solution: [`$\\dfrac{${v}}{${N}} = \\dfrac{${p}}{100}$.`, `%${p}.`], data: { kind, N, v },
        });
        if (kind === 'bul') return quiz(rng, {
          stem: `${N} sayısının %${ek(p, 'si')} kaçtır?`, right: v, valid: (x) => x > 0,
          wrong: [[rest, `Bu %${ek(100 - p, 'si')}.`], [whole(N / p), 'Yüzde kaçı diye bölme değil: 100’e böl, sonra çarp.'], [v * 10, 'Virgülü bir basamak kaydırdın.'], [v + N / 20, null]],
          first: `Bir kare: ${N} ÷ 100.`, solution: [`Bir kare $${N} \\div 100 = ${say(N / 100).replace(',', '{,}')}$.`, `${p} kare: ${v}.`], data: { kind, N, p },
        });
        const k = kind === 'kalan'; const known = k ? rest : v; const rate = k ? 100 - p : p;
        return quiz(rng, {
          stem: k ? `Bir sınıftaki öğrencilerin %${ek(p, 'si')} kızdır. Sınıfta ${rest} erkek öğrenci olduğuna göre sınıf mevcudu kaçtır?` : `%${ek(p, 'si')} ${v} olan sayı kaçtır?`, right: N, valid: (x) => x > known, step: 20,
          wrong: [[k ? whole((rest * 100) / p) : fix(v + (v * p) / 100), k ? `Erkekler %${100 - p}; yanlış yüzdeye böldün.` : 'Parçaya yüzde ekleyerek bütüne dönülmez.'], [k ? whole(rest + (rest * p) / 100) : whole((v * 100) / (100 - p)), k ? 'Yüzde erkeklerin değil sınıfın yüzdesi.' : `Bu %${ek(100 - p, 'si')} ${v} olan sayı.`], [N + known, null], [N + 20, null]],
          first: `${known} kaç kareye denk geliyor?`, solution: [`${known}, bütünün %${ek(rate, 'si')}.`, `Bir kare $${known} \\div ${rate} = ${say(fix(N / 100)).replace(',', '{,}')}$.`, `100 kare: ${N}.`], lab: !k && N <= 500 && N % 50 === 0 ? { scene: 'yuzluk', state: { total: N, p } } : undefined, data: { kind, p, v: known },
        });
      },
    },
    {
      id: 'carpan', short: 'Zam ve indirim', title: 'Yüzde değişim bir çarpandır',
      scene: 'zincir', setup: { a: 20, b: 0 },
      wonder: {
        say: 'Bir ürüne önce %20 zam, sonra %20 indirim yapıldı.',
        ask: 'Fiyat başa döner mi?',
        options: ['Evet, aynı yüzde', 'Hayır, daha ucuz', 'Hayır, daha pahalı'], answer: 1,
        why: '100 lira 120 oldu. İndirim artık 120’nin %20’si: 24 lira. Sonuç 96. İkinci yüzdenin bütünü büyüdü.',
      },
      mission: {
        say: 'İki değişimi ayarla. Yeşil eklenen, kırmızı çıkarılan kısım.',
        goals: [{ text: '%20 zamdan sonra %20 indirim yap.', done: (s) => s.a === 20 && s.b === -20 }, { text: '%25 zamdan sonra indirimle tam **100**’e dön.', done: (s) => s.a === 25 && s.b === -20 }],
        hints: ['İkinci değişimi −20 yap.', '125’ten 25 düşmeli: 25, 125’in yüzde kaçı?'],
        sample: { a: 25, b: -20 },
      },
      story: [
        { say: '100 liraya %20 zam: $100 \\cdot 1{,}20 = 120$.', set: { a: 20, b: 0 } },
        { say: '%20 indirim artık 120 üzerinden: $120 \\cdot 0{,}80 = 96$.', set: { b: -20 } },
        { say: 'Zam 20 lira, indirim 24 lira. Yüzdeler eşit, bütünler farklı.', set: {} },
        { say: '%25 zamdan dönmek: $125 \\cdot 0{,}80 = 100$. 25 lira, 125’in %20’si.', set: { a: 25, b: -20 } },
        { say: 'Sıra önemsiz: önce indirim, sonra zam da aynı. Çarpanlar yer değiştirir.', set: { a: -20, b: 25 } },
      ],
      rule: '- %$a$ artış: $\\times \\left(1 + \\dfrac{a}{100}\\right)$, %$a$ azalış: $\\times \\left(1 - \\dfrac{a}{100}\\right)$\n- Art arda değişimlerde çarpanları **çarp**, yüzdeleri toplama.\n- Baştaki fiyat soruluyorsa son fiyatı çarpanlara böl.',
      hook: { icon: '🎚️', cue: '%20 zam, sonra %20 indirim: sonuç?', line: 'Yeni yüzde, yeni bütünden.', means: 'İkinci değişim ilk fiyata değil, değişmiş fiyata uygulanır. $1{,}2 \\cdot 0{,}8 = 0{,}96$ olduğu için %4 kaybedilir.' },
      check: (rng) => {
        const kind = pick(rng, ['son', 'bas', 'net']); const [a, b] = until(rng, () => [pick(rng, [10, 20, 25, 30, 40, 50, -10, -20, -25, -30, -40, -50]), pick(rng, [10, 20, 25, 30, 50, -10, -20, -25, -30, -40, -50])], ([x, y]) => (kind !== 'net' || x * y < 0 || x > 0)); const m = fix((1 + a / 100) * (1 + b / 100));
        const act = (x) => `%${Math.abs(x)} ${x > 0 ? 'zam' : 'indirim'}`;
        if (kind === 'net') {
          const right = fix(m * 100 - 100); const cands = [[a + b, 'Yüzdeler toplanmaz; ikinci yüzdenin bütünü değişti.'], [-right, 'Artış mı azalış mı, çarpanla denetle.'], [0, 'İkinci değişim yeni fiyata uygulanır.'], [fix(right + 5), null], [fix(right - 6), null], [fix(right + 11), null]];
          return quiz(rng, {
            stem: `Bir ürüne önce ${act(a)}, sonra ${act(b)} yapılıyor. Son fiyat başlangıca göre nasıl değişir?`, right: net(right), wrong: cands.map(([v, why]) => [net(v), why]),
            first: '100 liradan başla, iki çarpanı uygula.', solution: [`$${times(a).replace(',', '{,}')} \\cdot ${times(b).replace(',', '{,}')} = ${say(m).replace(',', '{,}')}$.`, `100 lira ${say(fix(m * 100))} lira oldu: ${net(right)}.`], data: { kind, a, b },
          });
        }
        const N = until(rng, () => 20 * int(rng, 3, 60), (n) => Number.isInteger(fix(n * m)) && Number.isInteger(fix(n * (1 + a / 100)))); const F = fix(N * m); const last = kind === 'son'; const right = last ? F : N; const plain = last ? N * (1 + (a + b) / 100) : F / (1 + (a + b) / 100);
        return quiz(rng, {
          stem: last ? `${N} liralık bir ürüne önce ${act(a)}, sonra ${act(b)} yapılıyor. Ürünün son fiyatı kaç liradır?` : `Bir ürüne önce ${act(a)}, sonra ${act(b)} yapılınca fiyatı ${F} lira oluyor. Ürünün ilk fiyatı kaç liradır?`, right, valid: (v) => v > 0, step: 4,
          wrong: [[whole(fix(plain)), 'Yüzdeleri topladın; çarpanları çarp.'], [last ? fix(N * (1 + a / 100)) : fix(N * (1 + a / 100)), last ? 'İkinci değişimi yapmadın.' : 'Bu ilk değişimden sonraki fiyat.'], [last ? N : whole(fix(F * (2 - m))), last ? (a * b < 0 ? 'Zam ve indirim birbirini tam götürmez.' : 'Fiyat iki kez değişti.') : null], [right + 10, null]],
          first: 'Her değişimi çarpana çevir.', solution: last ? [`$${N} \\cdot ${times(a).replace(',', '{,}')} = ${fix(N * (1 + a / 100))}$.`, `$${fix(N * (1 + a / 100))} \\cdot ${times(b).replace(',', '{,}')} = ${F}$.`] : [`$N \\cdot ${times(a).replace(',', '{,}')} \\cdot ${times(b).replace(',', '{,}')} = ${F}$.`, `$N = ${F} \\div ${say(m).replace(',', '{,}')} = ${N}$.`],
          lab: { scene: 'zincir', state: { a, b } }, data: { kind, N: last ? N : undefined, a, b, F: last ? undefined : F },
        });
      },
    },
    {
      id: 'karisim', short: 'İki karışım', title: 'Sonuç, tahterevallinin denge noktası',
      scene: 'tahterevalli', setup: { x: 20, y: 50, A: 3, B: 3 },
      wonder: {
        say: '4 litre %15’lik şekerli su ile 6 litre %40’lık şekerli su karıştı.',
        ask: 'Yeni oran kaç olur?',
        options: ['%27,5', '%30', '%55'], answer: 1,
        why: '%27,5 tam ortası; ama %40’lık olan daha çok, sonuç ona yaklaşır. Şeker $0{,}6 + 2{,}4 = 3$ litre, toplam 10 litre: %30.',
      },
      mission: {
        say: 'Her kare 1 litre. Karenin yeri şeker yüzdesi. Üçgen dengeyi, yani yeni oranı gösterir.',
        goals: [{ text: '%15’lik ile %40’lık karışınca sonuç **%30** olsun.', done: (s) => s.x === 15 && s.y === 40 && near(mix(s), 30) }, { text: '%40’lığa su (%0) ekle, sonuç **%10** olsun.', done: (s) => s.x === 0 && s.y === 40 && near(mix(s), 10) }],
        hints: ['30; 15’e 15, 40’a 10 uzak. Yakın olandan çok al: 2’ye 3.', '10; 0’a 10, 40’a 30 uzak. Su üç kat olmalı.'],
        sample: { x: 0, y: 40, A: 6, B: 2 },
      },
      story: [
        { say: 'Eşit miktar: denge tam ortada, %35.', set: { x: 20, y: 50, A: 3, B: 3 } },
        { say: '%50’lik artınca denge ona kayar.', set: { B: 6 } },
        { say: 'Dengede iki yan eşit: miktar · uzaklık. $3 \\cdot 20 = 6 \\cdot 10$.', set: {} },
        { say: 'Şekerle say: $3 \\cdot 0{,}20 + 6 \\cdot 0{,}50 = 3{,}6$ litre; $3{,}6 \\div 9 = 0{,}40$.', set: {} },
        { say: 'Harfle: $\\dfrac{A \\cdot x + B \\cdot y}{A + B}$. Su %0, saf madde %100 sayılır.', set: { x: 0, y: 40, A: 6, B: 2 } },
      ],
      rule: 'Yeni oran $= \\dfrac{A \\cdot x + B \\cdot y}{A + B}$\n\n- Sonuç iki oranın **arasında**, çok olana yakındır.\n- Miktar bulmak için: $A \\cdot (\\text{uzaklık}) = B \\cdot (\\text{uzaklık})$.\n- Su %0, saf madde %100.',
      hook: { icon: '⚖️', cue: 'İki karışımın yeni oranı nerede?', line: 'Ağır olan, dengeyi kendine çeker.', means: 'Tahterevallide denge ağır tarafa yakın kurulur. Karışımda da çok olanın oranı sonuca daha yakın olur.' },
      check: (rng) => {
        const kind = pick(rng, ['sonuc', 'miktar']); const [A, x, B, y, z] = until(rng, () => { const [p, q, r, s] = [5 * int(rng, 2, 16), 5 * int(rng, 0, 11), 5 * int(rng, 2, 16), 5 * int(rng, 2, 12)]; return [p, q, r, s, (p * q + r * s) / (p + r)]; }, ([p, q, r, s, w]) => q < s && p !== r && Number.isInteger(w) && w > q && w < s); const right = kind === 'sonuc' ? z : B; const name = (v) => (v === 0 ? 'saf su' : `%${v} şekerli su`);
        return quiz(rng, {
          stem: kind === 'sonuc' ? `${A} litre ${name(x)} ile ${B} litre ${name(y)} karıştırılıyor. Yeni karışımın şeker oranı yüzde kaçtır?` : `${A} litre ${name(x)} ile kaç litre ${name(y)} karıştırılırsa %${z} şekerli su elde edilir?`, right, valid: (v) => v > 0,
          wrong: kind === 'sonuc' ? [[whole((x + y) / 2), 'Miktarlar eşit değil; sonuç çok olana yakın.'], [x + y > 100 ? undefined : x + y, 'Sonuç iki oranın arasında olmalı.'], [whole(fix((A * y + B * x) / (A + B))), 'Miktarları ters eşledin.'], [z + 1, null]] : [[A, 'Eşit miktar tam ortayı verir.'], [whole(fix((A * (y - z)) / (z - x))), 'Uzaklıkları ters kullandın.'], [A + B, 'Bu toplam miktar.'], [B + 5, null]],
          first: kind === 'sonuc' ? 'Şeker miktarlarını topla.' : `${z}, iki orana ne kadar uzak?`,
          solution: kind === 'sonuc' ? [`Şeker: $${say(fix((A * x) / 100)).replace(',', '{,}')} + ${say(fix((B * y) / 100)).replace(',', '{,}')} = ${say(fix(((A + B) * z) / 100)).replace(',', '{,}')}$ litre.`, `Toplam ${A + B} litre: %${z}.`] : [`Uzaklıklar: $${z} - ${x} = ${z - x}$ ve $${y} - ${z} = ${y - z}$.`, `$${A} \\cdot ${z - x} = B \\cdot ${y - z}$, $B = ${B}$.`], data: { kind, A, x, B: kind === 'sonuc' ? B : undefined, y, z: kind === 'sonuc' ? undefined : z },
        });
      },
    },
    {
      id: 'sabit', short: 'Ne sabit kalır?', title: 'Değişmeyeni tut, bütünü ondan bul',
      scene: 'kap', setup: { seker: 10, su: 30 },
      wonder: {
        say: '40 gram şekerli suyun %25’i şeker. Oranı **%50**’ye çıkarmak istiyorsun.',
        ask: 'Kaç gram su buharlaşmalı?',
        options: ['10', '20', '30'], answer: 1,
        why: 'Şeker 10 gram ve değişmez. 10 gram, yeni karışımın yarısı olmalı: 20 gram karışım kalır. 20 gram su gider.',
      },
      mission: {
        say: 'Şeker solda, su sağda. Yalnız **suyu** değiştir.',
        goals: [{ text: 'Su ekle: şeker oranı **%20** olsun.', done: (s) => s.seker === 10 && s.su === 40 }, { text: 'Su buharlaştır: şeker oranı **%50** olsun.', done: (s) => s.seker === 10 && s.su === 10 }],
        hints: ['10 gram şeker, 50 gramın %20’si.', '10 gram şeker, 20 gramın %50’si.'],
        sample: { su: 10 },
      },
      story: [
        { say: '10 gram şeker, 30 gram su: $\\dfrac{10}{40} = \\%25$.', set: { seker: 10, su: 30 } },
        { say: 'Su eklendi. Şeker aynı, bütün büyüdü: $\\dfrac{10}{50} = \\%20$.', set: { su: 40 } },
        { say: 'Su buharlaştı. Şeker yine 10: $\\dfrac{10}{20} = \\%50$.', set: { su: 10 } },
        { say: 'Şeker eklenirse sabit kalan **sudur**: 30 gram. %50 için su yarısı olmalı, bütün 60, şeker 30.', set: { seker: 30, su: 30 } },
        { say: 'Önce sor: hangisi değişmedi? Onu yeni yüzdesine böl, bütün çıksın.', set: { seker: 10, su: 30 } },
      ],
      rule: '- Su eklenir ya da buharlaşırsa **madde** sabit: yeni bütün = madde ÷ yeni madde oranı.\n- Madde eklenirse **su** sabit: yeni bütün = su ÷ yeni su oranı.\n- Sonra eski bütünle farkı al.',
      hook: { icon: '⚓', cue: 'Su eklenen karışımda neyi sabit tutarsın?', line: 'Değişmeyene demir at.', means: 'Su eklemek ya da buharlaştırmak şekeri değiştirmez. Aynı şekerin yeni yüzdesi bellidir; bütün oradan bulunur.' },
      check: (rng) => {
        const kind = pick(rng, ['oran', 'su', 'buhar', 'seker']); const [M, p, q, w] = until(rng, () => { const [m, r, s] = [10 * int(rng, 2, 30), 5 * int(rng, 1, 12), 5 * int(rng, 1, 12)]; const salt = (m * r) / 100; const wt = m - salt; const v = kind === 'oran' || kind === 'su' ? (salt * 100) / s - m : kind === 'buhar' ? m - (salt * 100) / s : (wt * 100) / (100 - s) - m; return [m, r, s, v]; }, ([m, r, s, v]) => (kind === 'oran' || kind === 'su' ? s < r : s > r) && Number.isInteger(v) && v >= 4 && Number.isInteger((m * r) / 100) && v < 400 && (kind !== 'buhar' || v < m)); const salt = (M * p) / 100; const water = M - salt; const right = kind === 'oran' ? q : w;
        const stem = { oran: `%${p} şekerli ${M} gram suya ${w} gram su ekleniyor. Yeni şeker oranı yüzde kaçtır?`, su: `%${p} şekerli ${M} gram suya kaç gram su eklenirse şeker oranı %${q} olur?`, buhar: `%${p} şekerli ${M} gram sudan kaç gram su buharlaşırsa şeker oranı %${q} olur?`, seker: `%${p} şekerli ${M} gram suya kaç gram şeker eklenirse şeker oranı %${q} olur?` }[kind];
        const sol = kind === 'seker' ? [`Sabit olan su: $${M} - ${salt} = ${water}$ gram.`, `Su yeni karışımın %${ek(100 - q, 'si')}: bütün $${water} \\div ${say((100 - q) / 100).replace(',', '{,}')} = ${M + w}$.`, `$${M + w} - ${M} = ${w}$ gram şeker.`] : [`Sabit olan şeker: ${salt} gram.`, kind === 'oran' ? `Yeni bütün $${M} + ${w} = ${M + w}$ gram.` : `Şeker yeni karışımın %${ek(q, 'si')}: bütün $${salt} \\div ${say(q / 100).replace(',', '{,}')} = ${kind === 'buhar' ? M - w : M + w}$ gram.`, kind === 'oran' ? `$\\dfrac{${salt}}{${M + w}} = \\dfrac{${q}}{100}$: %${q}.` : `Fark ${w} gram su.`];
        return quiz(rng, {
          stem, right, valid: (v) => v > 0,
          wrong: kind === 'oran' ? [[whole((p * M) / 100 + w > 0 ? fix((100 * (salt + w)) / (M + w)) : 0), 'Eklenen şeker değil su.'], [p, 'Bütün büyüdü; oran düşer.'], [whole(fix((100 * salt) / w)), 'Eklenen suya değil yeni bütüne böl.'], [q + 5, null]] : [[kind === 'buhar' ? M - w : M + w, 'Bu yeni karışımın bütünü.'], [whole(fix((M * Math.abs(q - p)) / 100)), 'Yüzdelerin bütünleri farklı; farkı eski bütünle çarpma.'], [kind === 'seker' ? whole(fix((salt * 100) / q - M > 0 ? (salt * 100) / q - M : 0)) || undefined : salt, kind === 'seker' ? 'Şeker değişiyor; sabit olan su.' : 'Bu şeker miktarı.'], [w + 10, null]],
          first: 'Hangisi değişmiyor, şeker mi su mu?', solution: sol, lab: salt <= 30 && salt >= 5 && water <= 60 && salt % 5 === 0 && water % 5 === 0 ? { scene: 'kap', state: { seker: salt, su: water } } : undefined, data: { kind, M, p, q: kind === 'oran' ? undefined : q, w: kind === 'oran' ? w : undefined },
        });
      },
    },
  ],
  patterns: [
    {
      id: 'yuzdenin-yuzdesi', title: 'Yüzdenin yüzdesi', exam: 'TYT',
      see: '“Öğrencilerin %40’ı kız, **kızların** %25’i voleybol oynuyor.”',
      move: 'Oranları çarp: $0{,}40 \\cdot 0{,}25 = 0{,}10$.',
      trap: 'İkinci yüzde bütünün değil bir önceki grubun yüzdesi.',
      make: (rng) => {
        const kind = pick(rng, ['bul', 'tamam']); const [N, p, q] = until(rng, () => [20 * int(rng, 5, 50), 5 * int(rng, 4, 16), 5 * int(rng, 2, 16)], ([n, a, b]) => Number.isInteger((n * a) / 100) && Number.isInteger((n * a * b) / 10000) && a !== b && (n * a * b) / 10000 >= 5); const girls = (N * p) / 100; const v = (girls * q) / 100; const right = kind === 'bul' ? v : N;
        return quiz(rng, {
          stem: kind === 'bul' ? `${N} öğrencili bir okulda öğrencilerin %${ek(p, 'si')} kızdır. Kızların %${ek(q, 'si')} voleybol oynadığına göre voleybol oynayan kaç kız vardır?` : `Bir okulda öğrencilerin %${ek(p, 'si')} kızdır ve kızların %${ek(q, 'si')} voleybol oynuyor. Voleybol oynayan ${v} kız olduğuna göre okulda kaç öğrenci vardır?`, right, valid: (x) => x > 0, step: kind === 'bul' ? 2 : 20,
          wrong: kind === 'bul' ? [[whole((N * q) / 100), 'İkinci yüzde okulun değil kızların yüzdesi.'], [girls, 'Bu bütün kızlar.'], [whole((N * Math.abs(p - q)) / 100), 'Yüzdeler çıkarılmaz, çarpılır.'], [v * 10, null]] : [[girls, 'Bu kız sayısı; okula geç.'], [whole((v * 100) / q) === girls ? whole((v * 100) / p) : whole((v * 100) / q), 'Bir adımı atladın: iki orana da böl.'], [whole(fix((v * 100) / (p + q))), 'Yüzdeler toplanmaz.'], [N + 40, null]],
          solution: [`Oran $\\dfrac{${p}}{100} \\cdot \\dfrac{${q}}{100} = \\dfrac{${say(fix((p * q) / 100)).replace(',', '{,}')}}{100}$.`, kind === 'bul' ? `${N} öğrencinin bu kadarı: ${v}.` : `Kızlar $${v} \\div ${say(q / 100).replace(',', '{,}')} = ${girls}$, okul $${girls} \\div ${say(p / 100).replace(',', '{,}')} = ${N}$.`], data: { kind, p, q, v: kind === 'bul' ? undefined : v, N: kind === 'bul' ? N : undefined },
        });
      },
    },
    {
      id: 'toplam-degisir', title: 'Yeni gelen, bütünü de büyütür', exam: 'TYT',
      see: '“%40’ı kız; 10 kız daha gelince %50’si kız oldu.”',
      move: 'Erkek sayısı değişmedi. Erkeklerin yüzdesini iki durumda da yaz.',
      trap: 'Gelen 10 kişi yalnız kızlara değil mevcuda da eklenir.',
      make: (rng) => {
        const [p, q, m, N] = until(rng, () => { const [a, b, c] = [5 * int(rng, 2, 14), 5 * int(rng, 3, 16), int(rng, 2, 30)]; return [a, b, c, (c * (100 - b)) / (b - a)]; }, ([a, b, , n]) => b > a && Number.isInteger(n) && n >= 12 && n <= 200 && Number.isInteger((n * a) / 100)); const boys = N - (N * p) / 100;
        return quiz(rng, {
          stem: `Bir kurstaki öğrencilerin %${ek(p, 'si')} kızdır. Kursa ${m} kız öğrenci daha gelince kızların oranı %${q} oluyor. Başlangıçta kursta kaç öğrenci vardı?`, right: N, valid: (v) => v > 0,
          wrong: [[whole((m * 100) / (q - p)), 'Bütünü sabit saydın; mevcut da arttı.'], [N + m, 'Bu son mevcut.'], [boys, 'Bu erkek sayısı.'], [N + 5, null]],
          solution: [`Erkek sayısı aynı: önce %${100 - p}, sonra %${100 - q}.`, `$${say((100 - p) / 100).replace(',', '{,}')}N = ${say((100 - q) / 100).replace(',', '{,}')}(N + ${m})$.`, `$N = ${N}$.`], data: { p, q, m },
        });
      },
    },
    {
      id: 'taban-cevir', title: 'Artışın tersi aynı yüzde değil', exam: 'TYT',
      see: '“80’den 100’e yüzde kaç artış?” ya da “%25 zamdan sonra eski fiyata dönmek için…”',
      move: 'Farkı, **değişimden önceki** değere böl.',
      trap: 'Artışta küçük, azalışta büyük sayıya bölersin; yüzdeler eşit çıkmaz.',
      make: (rng) => {
        const kind = pick(rng, ['degisim', 'don']);
        if (kind === 'don') {
          const [p, up, r] = pick(rng, [[25, true, 20], [100, true, 50], [60, true, 37.5], [300, true, 75], [150, true, 60], [20, false, 25], [50, false, 100], [60, false, 150], [75, false, 300], [80, false, 400], [37.5, false, 60], [400, true, 80]]);
          return quiz(rng, {
            stem: `Bir ürünün fiyatı %${say(p)} ${up ? 'artırılıyor' : 'azaltılıyor'}. Eski fiyata dönmek için yeni fiyat yüzde kaç ${up ? 'azaltılmalıdır' : 'artırılmalıdır'}?`, right: r, valid: (v) => v > 0 && (!up || v < 100), step: 5,
            wrong: [[p < 100 || !up ? p : undefined, 'Bütün değişti; aynı yüzde geri getirmez.'], [up ? 100 - r : fix(r / 2), null], [up ? fix(r / 2) : fix(100 - p), null], [r + 5, null]],
            solution: [`100 lira ${say(fix(100 + (up ? p : -p)))} lira oldu; fark ${say(p)} lira.`, `$\\dfrac{${say(p).replace(',', '{,}')}}{${say(fix(100 + (up ? p : -p))).replace(',', '{,}')}} = ${say(fix(r / 100)).replace(',', '{,}')}$: %${say(r)}.`], data: { kind, p, up },
          });
        }
        const [a, b, r] = until(rng, () => { const [x, y] = [5 * int(rng, 4, 60), 5 * int(rng, 4, 60)]; return [x, y, (Math.abs(y - x) * 100) / x]; }, ([x, y, v]) => x !== y && x !== 100 && Number.isInteger(v) && v >= 5 && v <= 200 && v !== 100); const up = b > a;
        return quiz(rng, {
          stem: `Bir kitabın fiyatı ${a} liradan ${b} liraya ${up ? 'çıkıyor' : 'iniyor'}. Fiyat yüzde kaç ${up ? 'artmıştır' : 'azalmıştır'}?`, right: r, valid: (v) => v > 0, step: 5,
          wrong: [[whole((Math.abs(b - a) * 100) / b), 'Yeni fiyata böldün; eski fiyata böl.'], [Math.abs(b - a), 'Bu lira farkı, yüzde değil.'], [whole((b * 100) / a), 'Bu yeni fiyatın eskiye oranı.'], [r + 10, null]],
          solution: [`Fark ${Math.abs(b - a)} lira.`, `$\\dfrac{${Math.abs(b - a)}}{${a}} = \\dfrac{${r}}{100}$: %${r}.`], data: { kind, a, b },
        });
      },
    },
    {
      id: 'dok-doldur', title: 'Bir kısmını dök, su ile tamamla', exam: 'TYT',
      see: '“40 litrenin 10 litresi dökülüp yerine su konuyor.”',
      move: 'Kalan madde oranı $\\dfrac{V - d}{V}$. Bütün yine $V$ olduğundan yüzde bu oranla çarpılır.',
      trap: 'Dökülen sıvı saf su değildir; içindeki madde de gider.',
      make: (rng) => {
        const [V, p, d, twice, r] = until(rng, () => { const [v, a, k, t] = [10 * int(rng, 2, 20), 5 * int(rng, 4, 18), 5 * int(rng, 1, 20), rng() < 0.3]; const f = (v - k) / v; return [v, a, k, t, fix(a * f * (t ? f : 1))]; }, ([v, , k, , x]) => k < v && Number.isInteger(x) && x >= 3); const one = fix((p * (V - d)) / V); const left = Number.isInteger(fix((100 * (V - d)) / V)) ? tex(fix((V - d) / V)) : tex(rat(V - d, V));
        return quiz(rng, {
          stem: `%${p} alkollü ${V} litre karışımın ${d} litresi dökülüp yerine aynı miktarda su ekleniyor.${twice ? ' İşlem bir kez daha tekrarlanıyor.' : ''} Son karışımın alkol oranı yüzde kaçtır?`, right: r, valid: (v) => v > 0 && v < 100,
          wrong: [[twice ? whole(one) : whole(fix((p * V) / (V + d))), twice ? 'Bu ilk işlemden sonraki oran.' : 'Bütün büyümedi; dökülen kadar eklendi.'], [p, 'Dökülenle birlikte alkol de gitti.'], [whole(fix(p - (100 * d) / V)), 'Dökülen saf alkol değil.'], [r + 2, null]],
          solution: [`Bir işlemde alkolün $\\dfrac{${V - d}}{${V}}$ kadarı kalır.`, `$${p} \\cdot ${left}${twice ? ` \\cdot ${left}` : ''} = ${r}$: %${r}.`], data: { V, p, d, twice },
        });
      },
    },
    {
      id: 'kuru-yas', title: 'Yaş üzüm kuruyunca', exam: 'TYT',
      see: '“%80’i su olan 100 kg yaş üzüm, kuruyunca %20’si su oluyor.”',
      move: 'Sudan başka kısım değişmez: 20 kg. O, kuru üzümün %80’i.',
      trap: '$80 - 20 = 60$ kg su gitti demek yanlış; yüzdelerin bütünleri farklı.',
      make: (rng) => {
        const [M, s1, s2, x] = until(rng, () => { const [m, a, b] = [10 * int(rng, 4, 60), 5 * int(rng, 11, 19), 5 * int(rng, 1, 8)]; return [m, a, b, (m * (100 - a)) / (100 - b)]; }, ([m, a, , v]) => Number.isInteger(v) && Number.isInteger((m * (100 - a)) / 100)); const dry = (M * (100 - s1)) / 100; const [fruit, inFruit] = pick(rng, [['üzüm', 'üzümde'], ['kayısı', 'kayısıda'], ['incir', 'incirde']]);
        return quiz(rng, {
          stem: `%${ek(s1, 'si')} su olan ${M} kg yaş ${fruit} kurutulunca su oranı %${s2} oluyor. Kaç kg kuru ${fruit} elde edilir?`, right: x, valid: (v) => v > 0 && v < M,
          wrong: [[whole(M - (M * (s1 - s2)) / 100), 'Yüzdelerin bütünleri farklı, çıkarılmaz.'], [dry, `Bu susuz kısım; kuru ${inFruit} de %${s2} su var.`], [whole((M * s2) / 100), null], [x + 5, null]],
          solution: [`Susuz kısım: $${M} \\cdot ${say((100 - s1) / 100).replace(',', '{,}')} = ${dry}$ kg, değişmez.`, `Bu, kuru ürünün %${ek(100 - s2, 'si')}.`, `$${dry} \\div ${say((100 - s2) / 100).replace(',', '{,}')} = ${x}$ kg.`], data: { M, s1, s2 },
        });
      },
    },
  ],
  real: [
    { code: 'TYT-0662', stop: 'yuzde', first: 'Tahta kasaların toplam kg’ı bütünün %60’ı; önce bütünü bul.' },
    { code: 'TYT-0686', stop: 'yuzde', first: '9 lira hangi fiyatın %15’i? Bir kareyi bul.', steps: ['100 karenin 15’i 9 TL ediyor: bir kare $9 : 15 = 0{,}6$ TL.', 'Fiyatın tamamı $100 \\cdot 0{,}6 = 60$ TL.', 'Ödenen $60 - 9 = 51$ TL.'] },
    { code: 'TYT-0654', stop: 'carpan', first: 'Art arda iki kaybı iki çarpanla yaz: $\\times 0{,}8$ ve $\\times 0{,}9$.', steps: ['Tarife göre $x \\cdot 0{,}8 \\cdot 0{,}9 = 720$: $x = 1000$ g yaş mısır.', 'Doğru oranla $1000 \\cdot 0{,}7 \\cdot 0{,}9 = 630$ g.'] },
    { code: 'TYT-0739', stop: 'sabit', first: 'Her maddenin **kalan** miktarını ayrı ayrı yaz, sonra eşitle.', steps: ['Kap 100 birim olsun. Kalan tuz $80 \\cdot 0{,}84 = 67{,}2$.', 'Kalan karabiber $x \\cdot 0{,}96 = 67{,}2$.', '$x = 70$: kabın %70’i.'] },
    { code: 'TYT-0728', first: 'İç içe yüzdeler: her oran bir önceki grubun oranı.', steps: ['İlk anda basılan, işaretlenenin %20’sinin %60’ı: $0{,}2 \\cdot 0{,}6 = 0{,}12$.', 'Sonunda $0{,}8 \\cdot 0{,}8 = 0{,}64$.', 'Aradaki $0{,}52$, eklenen 39 kâğıt: $39 : 0{,}52 = 75$ sayfa.'] },
    { code: 'TYT-0709', first: 'Önce ilk toplamı bul; yeni oylar toplamı da artırır.', steps: ['Adana ile Diyarbakır’ın payı $100 - 35 - 40 = 25$, yani %25. Bu $3 + 2 = 5$ oy; toplam 20 oy.', 'Edirne: 20’nin %35’i 7 oy.', 'Son durumda Edirne $7 + 4 = 11$, toplam $20 + 5 = 25$.', '$\\dfrac{11}{25} = \\dfrac{44}{100}$: %44.'] },
    { code: 'TYT-0661', first: 'Yüzdenin bütünü hangi yağ? Önce onun miktarını bul.' },
    { code: 'TYT-0698', first: 'Yüzdeyi dakikaya çevir: 108 dakikanın %25’i.' },
    { code: 'TYT-0697', first: 'Bir sayfadaki soru sayısına $q$ de; %20’nin bütünü anketin tamamı.', steps: ['Sayfada $q$ soru olsun. $q + 3$, $6q$’nun %20’si: $q + 3 = 1{,}2q$.', '$0{,}2q = 3$, $q = 15$. Anket 90 soru.', '5. sayfada 3 soru: $4 \\cdot 15 + 3 = 63$. $\\dfrac{63}{90} = \\dfrac{70}{100}$: %70.'] },
    { code: 'TYT-0719', first: 'Dünkü yüzdeden dünkü toplamı bul, sonra iki günün toplamına geç.', steps: ['Dün: annem, babam, Kerem $1 + 1 + 2 = 4$ görüşme, yani %40’ı. Toplam 10; Erhan $a = 4$, Ahmet $b = 2$.', 'Bugün $2 + 1 + c + 4 + 3 + 3 = 13 + c$. İki gün $23 + c$.', '$4 + c = \\dfrac{24}{100}(23 + c)$: $100 + 25c = 138 + 6c$, $19c = 38$.', '$c = 2$.'] },
    { code: 'TYT-0675', first: 'Azalma yüzdesinin bütünü, başlangıçtaki 3 katlı binalar.', steps: ['95 bina 2 katlı olsa 190 kat ederdi. $240 - 190 = 50$: 50 bina 3 katlı.', 'Yeni 15 bina 75 kat getirdi, toplam 34 arttı: yıkılanlar $75 - 34 = 41$ kat.', '15 bina 2 katlı olsa 30 kat; $41 - 30 = 11$ bina 3 katlı.', '$\\dfrac{11}{50} = \\dfrac{22}{100}$: %22 azaldı.'] },
    { code: 'TYT-0688', first: 'İçecek almayanları da say; iki grubun ortağına sınır koy.', steps: ['Ortak = soğuk + sıcak + içmeyen $- 100$. Ortak olanlar iki kez sayıldığı için 100’ü aşan kısım.', 'En az: $52 + 67 + 0 - 100 = 19$.', 'En çok: $60 + 72 + 4 - 100 = 36$.', '%19 ile %36 arası.'] },
    { code: 'TYT-0716', first: 'Dilimlerin toplamı %100; eksik dilimi bul.', steps: ['Bilinen dilimler: $15{,}6 + 8{,}2 + 12{,}8 + 43{,}4 = 80$.', '$100 - 80 = 20$: %20.'] },
  ],
};
